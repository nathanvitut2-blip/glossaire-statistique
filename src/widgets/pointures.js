/* « pointures » : un magasin de chaussures prépare sa commande pour ses 1 000 prochaines clientes. Leurs
   pointures (inventées) suivent une loi normale de moyenne 38,5 et d'écart-type 2 : une barre par
   pointure, avec le nombre de clientes attendu, et la courbe en cloche par-dessus. On choisit la part de
   clientes à servir (environ 68 %, 95 % ou 99,7 %) : la bande « moyenne ± 1, 2 ou 3 écarts-types » se
   colore, et l'on lit les pointures à commander, le nombre de boîtes, et les clientes qui repartiront
   sans leur pointure. Avec une moyenne en x,5 et un écart-type entier, chaque bande tombe pile entre
   deux pointures.
   Nombre de clientes pour une pointure p : 1 000 × la part de la loi normale entre p − 0,5 et p + 0,5,
   arrondi à l'unité (de 32 à 45, le total fait 1 000).

   Contenu (dans le fichier de la notion) :
     <div data-widget="pointures" data-config='{"id": "pointures"}'></div>
   Réglages facultatifs : "moyenne" (38.5), "et" (2), "clientes" (1000). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const PARTS = [
    { k: 1, lib: '68 %' },
    { k: 2, lib: '95 %' },
    { k: 3, lib: '99,7 %' }
  ];

  W.pointures = function (racine, cfg) {
    const el = W.svg;
    const fmt = W.fmt;
    const moy = cfg.moyenne ?? 38.5;
    const et = cfg.et ?? 2;
    const n = cfg.clientes ?? 1000;
    const pMin = Math.floor(moy - 3.5 * et);
    const pMax = Math.ceil(moy + 3.5 * et);
    const pointures = [];
    for (let p = pMin; p <= pMax; p++) pointures.push({ p, c: Math.round(n * W.noPart(p - 0.5, p + 0.5, moy, et)) });
    const vues = pointures.filter(x => x.c > 0);
    let k = 1;
    const uid = 'po-' + Math.random().toString(36).slice(2, 7);

    racine.classList.add('w-pointures');
    racine.innerHTML = `
      <div class="no-po-haut">
        <span class="no-po-lib" id="${uid}">Part des clientes à servir</span>
        <div class="seg eq-seg no-seg-bandes" role="radiogroup" aria-labelledby="${uid}">
          ${PARTS.map(x => `<button type="button" role="radio" data-valeur="${x.k}" aria-checked="${x.k === k}"><strong>${x.lib}</strong><small>± ${x.k} <span class="no-insecable">écart${x.k > 1 ? 's' : ''}-type${x.k > 1 ? 's' : ''}</span></small></button>`).join('')}
        </div>
      </div>
      <div class="no-graphe">
        <p class="no-graphe-titre">Nombre de clientes attendues par pointure, sur ${fmt(n)}</p>
        <svg class="no-svg" role="img"></svg>
      </div>
      <dl class="no-po-chiffres">
        <div class="no-po-ch no-ch-pointures"><dt>Pointures à commander</dt><dd></dd></div>
        <div class="no-po-ch no-ch-boites"><dt>Boîtes</dt><dd></dd></div>
        <div class="no-po-ch no-ch-sans"><dt>Clientes sans leur pointure</dt><dd></dd></div>
      </dl>
      <p class="sr-only" aria-live="polite"></p>`;

    const boite = racine.querySelector('.no-graphe');
    const svg = boite.querySelector('svg');
    const annonce = racine.querySelector('[aria-live]');
    const dd = [...racine.querySelectorAll('dd')];

    function dessiner(annoncer) {
      svg.textContent = '';
      const w = Math.max(260, Math.round(boite.clientWidth || 600));
      const etroit = w < 420;
      const px = etroit ? 8 : 20;
      const yTop = 62;
      const hp = etroit ? 150 : 190;
      const yAxe = yTop + hp;
      const h = yAxe + 26;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      const a = vues[0].p - 0.5;
      const b = vues[vues.length - 1].p + 0.5;
      const X = x => px + (x - a) / (b - a) * (w - 2 * px);
      const pas = (w - 2 * px) / (b - a);
      const cMax = Math.max(...vues.map(x => x.c), n * W.noDensite(moy, moy, et));
      const Y = c => yAxe - c / cMax * hp * 0.94;
      const lo = moy - k * et;
      const hi = moy + k * et;
      const dedans = vues.filter(x => x.p > lo && x.p < hi);
      const boites = dedans.reduce((s, x) => s + x.c, 0);

      // La bande choisie, derrière les barres
      const gB = el('g', { class: 'no-po-bande' }, svg);
      el('rect', { x: X(lo), y: 42, width: X(hi) - X(lo), height: yAxe - 42, rx: 6 }, gB);
      el('line', { class: 'no-l-borne', x1: X(lo), x2: X(lo), y1: 42, y2: yAxe }, gB);
      el('line', { class: 'no-l-borne', x1: X(hi), x2: X(hi), y1: 42, y2: yAxe }, gB);
      // Barres et effectifs
      const gBar = el('g', { class: 'no-po-barres' }, svg);
      const lb = Math.min(pas * 0.74, 46);
      const libC = pas >= 21;
      vues.forEach(x => {
        const dans = x.p > lo && x.p < hi;
        const hh = Math.max(1.5, yAxe - Y(x.c));
        el('rect', { class: dans ? 'no-dans' : '', x: X(x.p) - lb / 2, y: yAxe - hh, width: lb, height: hh, rx: Math.min(4, lb / 4) }, gBar);
        if (dans && libC) el('text', { class: 'no-po-c', x: X(x.p), y: yAxe - hh - 5 }, gBar).textContent = fmt(x.c);
        el('text', { class: 'no-axe-lib' + (dans ? ' no-dans' : ''), x: X(x.p), y: yAxe + 18 }, svg).textContent = x.p;
      });
      el('line', { class: 'no-axe-ligne', x1: X(a) - 4, x2: X(b) + 4, y1: yAxe, y2: yAxe }, svg);
      // La courbe en cloche, la moyenne, et la part de clientes servies
      el('path', { class: 'no-courbe no-courbe-fine', d: W.noChemin(x => n * W.noDensite(x, moy, et), a, b, X, Y, 160) }, svg);
      el('line', { class: 'no-l-moy', x1: X(moy), x2: X(moy), y1: 24, y2: yAxe }, svg);
      const gL = el('g', { class: 'no-libs' }, svg);
      el('path', { class: 'no-cote', d: `M${X(lo) + 1} 42H${X(hi) - 1}M${X(lo) + 7} 37.5L${X(lo) + 1} 42L${X(lo) + 7} 46.5M${X(hi) - 7} 37.5L${X(hi) - 1} 42L${X(hi) - 7} 46.5` }, gL);
      W.noPastille(gL, X(moy), 4, `Moyenne ${W.noFmt(moy, 1)}`, 'no-p-moy', w);
      W.noPastille(gL, X(moy), 31.5, `${PARTS[k - 1].lib} des clientes`, 'no-p-pct', w);

      const de = dedans[0].p;
      const jusqua = dedans[dedans.length - 1].p;
      dd[0].textContent = `${de} à ${jusqua}`;
      dd[1].textContent = fmt(boites);
      dd[2].textContent = fmt(n - boites);
      const phrase = `Pour servir environ ${PARTS[k - 1].lib} des clientes, il faut les pointures ${de} à ${jusqua}, soit ${fmt(boites)} boîtes. ${fmt(n - boites)} clientes ne trouveront pas leur pointure.`;
      svg.setAttribute('aria-label', `Nombre de clientes attendues par pointure : ${vues.map(x => `${x.p} : ${x.c}`).join(', ')}. ${phrase}`);
      if (annoncer === true) annonce.textContent = phrase;
      racine.dataset.etat = JSON.stringify({ k, de, jusqua, boites, sans: n - boites, comptes: vues.map(x => [x.p, x.c]) });
    }

    W.eqSeg(racine.querySelector('.no-seg-bandes'), v => { k = +v; dessiner(true); });
    dessiner();
    W.veSuivreLargeur(boite, () => dessiner());
  };
})();
