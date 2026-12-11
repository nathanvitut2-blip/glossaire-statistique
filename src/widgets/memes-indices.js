/* « memes-indices » : quatre groupes de 40 participants (scores inventés à un test d'attention, en points) qui ont
   exactement le même effectif, la même moyenne (500 points) et le même écart-type (80 points, en divisant par n),
   mais des formes très différentes : en cloche, en deux groupes, étirée vers la droite avec une valeur
   extrême, plate. Un point par participant ; les points qui se touchent s'empilent, chacun gardant sa
   valeur exacte sur l'axe. Quand on change de groupe, les indices sont recalculés (ils ne bougent pas)
   et chaque point glisse vers sa nouvelle place : le plus bas d'un groupe vers le plus bas de
   l'autre, et ainsi de suite. La ligne orange est la moyenne, la bande violette va de la moyenne moins
   l'écart-type à la moyenne plus l'écart-type, comme dans « Variance et écart-type ».

   Construction des séries (vérifiée en python, au caractère près) : une forme de départ (quantiles d'une
   loi normale, de deux petites cloches, d'une loi exponentielle avec une valeur extrême, valeurs
   régulièrement espacées), une transformation linéaire pour obtenir une moyenne de 500 et un écart-type
   de 80, un arrondi au point près, puis une retouche de 1 ou 2 points sur quelques valeurs pour que la
   somme fasse exactement 20 000 et la somme des carrés des écarts à la moyenne exactement 256 000.
   Si vous modifiez une série, gardez ces deux sommes, sinon les indices ne seront plus identiques.

   Contenu (dans le fichier de la notion) : le message de chaque groupe, montré sous le graphique
   ({max} est remplacé par la plus grande valeur du groupe).
     <div data-widget="memes-indices" data-config='{"id": "memes-indices"}'>
       <p data-cas="cloche">…</p> <p data-cas="deux">…</p> <p data-cas="etiree">…</p> <p data-cas="plate">…</p>
     </div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const SERIES = [
    { id: 'cloche', nom: 'Groupe A', valeurs: [318, 355, 375, 390, 401, 411, 420, 428, 437, 442, 448, 454, 460, 466, 471, 477, 482, 488, 492, 497, 503, 508, 512, 518, 523, 529, 534, 540, 546, 552, 558, 563, 572, 580, 589, 599, 610, 625, 645, 682] },
    { id: 'deux', nom: 'Groupe B', valeurs: [382, 393, 399, 403, 406, 410, 413, 416, 419, 421, 424, 427, 429, 431, 435, 438, 442, 447, 453, 464, 536, 547, 553, 558, 562, 565, 569, 571, 573, 576, 579, 581, 584, 587, 590, 594, 597, 601, 607, 618] },
    { id: 'etiree', nom: 'Groupe C', valeurs: [432, 434, 435, 437, 439, 441, 442, 444, 446, 448, 450, 453, 455, 457, 459, 461, 465, 467, 470, 473, 476, 480, 483, 487, 491, 495, 500, 505, 510, 516, 523, 531, 539, 549, 561, 576, 597, 628, 693, 852] },
    { id: 'plate', nom: 'Groupe D', valeurs: [365, 372, 379, 386, 393, 399, 407, 413, 420, 427, 434, 441, 446, 455, 462, 469, 476, 483, 490, 497, 503, 510, 517, 524, 531, 538, 545, 554, 559, 566, 573, 580, 587, 593, 601, 607, 614, 621, 628, 635] }
  ];
  const MIN = 300;
  const MAX = 900;

  W['memes-indices'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const textes = W.reTextes(racine);
    const series = (cfg.series || SERIES).map(s => Object.assign({ tri: [...s.valeurs].sort((a, b) => a - b), ind: W.reIndices(s.valeurs) }, s));
    const uid = 'mi-' + Math.random().toString(36).slice(2, 7);
    let k = 0;

    racine.classList.add('w-memes-indices');
    racine.innerHTML = `
      <div class="re-mi-haut">
        <span class="re-lib" id="${uid}">Groupe affiché</span>
        <div class="seg eq-seg re-seg" role="radiogroup" aria-labelledby="${uid}">
          ${series.map((s, i) => `<button type="button" role="radio" data-valeur="${i}" aria-checked="${i === k}">${s.nom.replace(/^(\S+\s)/, '<span class="re-mi-mot">$1</span>')}</button>`).join('')}
        </div>
      </div>
      <div class="re-mi-corps">
        <div class="re-graphe">
          <p class="re-graphe-titre"><span class="re-mi-nom"></span> · un point par participant</p>
          <svg class="re-svg" role="img"></svg>
        </div>
        <div class="re-mi-panneau">
          <dl class="re-mi-indices">
            <div class="re-ind"><dt>Participants</dt><dd data-k="n"></dd></div>
            <div class="re-ind re-ind-moy"><dt><i aria-hidden="true"></i>Moyenne</dt><dd data-k="moyenne"></dd></div>
            <div class="re-ind re-ind-et"><dt><i aria-hidden="true"></i>Écart-type</dt><dd data-k="et"></dd></div>
          </dl>
          <p class="re-mi-note">Recalculés pour chaque groupe</p>
        </div>
      </div>
      <p class="re-msg" aria-live="polite"></p>`;

    const boite = racine.querySelector('.re-graphe');
    const svg = boite.querySelector('svg');
    const nom = racine.querySelector('.re-mi-nom');
    const msg = racine.querySelector('.re-msg');
    const dds = [...racine.querySelectorAll('.re-mi-indices dd')];
    const G = {};
    let points = [];

    const X = v => G.px + (v - MIN) / (MAX - MIN) * G.pw;

    // Les points trop proches pour tenir côte à côte s'empilent ; chacun garde sa position exacte
    function empiler(tri) {
      const seuil = 2 * G.r + 1;
      const derniers = [];
      return tri.map(v => {
        const x = X(v);
        let j = 0;
        while (j < derniers.length && x - derniers[j] < seuil) j++;
        derniers[j] = x;
        return { v, x, rang: j };
      });
    }

    // Le cadre, l'axe, la moyenne et la bande ne dépendent pas du groupe : on les dessine une fois par largeur
    function construire() {
      svg.textContent = '';
      G.w = Math.max(260, Math.round(boite.clientWidth || 600));
      G.px = G.w < 420 ? 14 : 22;
      G.pw = G.w - 2 * G.px;
      G.r = Math.max(4, Math.min(9.5, G.pw / (MAX - MIN) * 7));
      G.pasY = 2 * G.r + 1.5;
      G.piles = series.map(s => empiler(s.tri));
      const pileMax = Math.max(...G.piles.map(p => Math.max(...p.map(q => q.rang)) + 1));
      G.yHaut = 60;
      G.yAxe = G.yHaut + pileMax * G.pasY + 6;
      G.h = G.yAxe + 52;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
      const { moyenne: m, et } = series[0].ind;

      const gBande = el('g', { class: 're-bande' }, svg);
      el('rect', { x: X(m - et), y: G.yHaut - 8, width: X(m + et) - X(m - et), height: G.yAxe - G.yHaut + 8, rx: 6 }, gBande);
      el('line', { class: 're-bord', x1: X(m - et), x2: X(m - et), y1: G.yHaut - 8, y2: G.yAxe }, gBande);
      el('line', { class: 're-bord', x1: X(m + et), x2: X(m + et), y1: G.yHaut - 8, y2: G.yAxe }, gBande);

      const gAxe = el('g', { class: 're-axe' }, svg);
      el('line', { class: 're-axe-ligne', x1: G.px - 6, x2: G.px + G.pw + 6, y1: G.yAxe, y2: G.yAxe }, gAxe);
      const pasLib = G.w < 420 ? 200 : 100;
      for (let v = MIN; v <= MAX; v += 50) {
        const majeur = (v - MIN) % pasLib === 0;
        el('line', { class: 're-tick', x1: X(v), x2: X(v), y1: G.yAxe, y2: G.yAxe + (majeur ? 6 : 3) }, gAxe);
        if (majeur) el('text', { class: 're-axe-lib', x: X(v), y: G.yAxe + 21 }, gAxe).textContent = f(v);
      }
      el('text', { class: 're-axe-nom', x: G.px + G.pw / 2, y: G.yAxe + 44 }, gAxe).textContent = 'Score à un test d\'attention (points)';

      el('line', { class: 're-l-moy', x1: X(m), x2: X(m), y1: 25, y2: G.yAxe }, svg);
      const gPts = el('g', { class: 're-pts' }, svg);
      points = series[0].tri.map((v, i) => {
        const c = el('circle', { class: 're-pt', cx: 0, cy: 0, r: G.r }, gPts);
        c.style.transitionDelay = `${i * 3}ms`;
        return c;
      });
      const gLib = el('g', { class: 're-libs' }, svg);
      W.rePastille(gLib, X(m), 4, 'Moyenne', 're-p-moy', G.w);
      W.rePastille(gLib, X(m), 31, 'Moyenne ± écart-type', 're-p-et', G.w);
    }

    function placer() {
      G.piles[k].forEach((q, i) => {
        points[i].style.transform = `translate(${q.x.toFixed(2)}px, ${(G.yAxe - G.r - 3 - q.rang * G.pasY).toFixed(2)}px)`;
      });
    }

    function afficher(change) {
      const s = series[k];
      nom.textContent = s.nom;
      const affiche = { n: f(s.ind.n, 0), moyenne: `${f(s.ind.moyenne, 1)} points`, et: `${f(s.ind.et, 1)} points` };
      dds.forEach(d => { d.textContent = affiche[d.dataset.k]; });
      const max = s.tri[s.tri.length - 1];
      msg.innerHTML = W.reRemplir(textes[s.id] || '', { max: f(max) });
      placer();
      svg.setAttribute('aria-label', `${s.nom} : ${s.ind.n} scores, de ${f(s.tri[0])} à ${f(max)} points, un point par participant. Moyenne ${affiche.moyenne}, écart-type ${affiche.et}. Valeurs : ${s.tri.map(v => f(v)).join(', ')} points.`);
      racine.dataset.etat = JSON.stringify({ groupe: s.id, valeurs: s.tri, affiche, r: G.r, x: G.piles[k].map(q => +q.x.toFixed(2)), rangs: G.piles[k].map(q => q.rang) });
      if (change && !W.reReduit()) {
        // Les indices viennent d'être recalculés : un bref signal, sans que les nombres changent
        racine.classList.remove('re-recalcul');
        void racine.offsetWidth;
        racine.classList.add('re-recalcul');
      }
    }

    function redessiner() {
      svg.classList.add('re-sans-transition');
      construire();
      afficher(false);
      void svg.getBoundingClientRect();
      requestAnimationFrame(() => svg.classList.remove('re-sans-transition'));
    }

    W.eqSeg(racine.querySelector('.re-seg'), v => { k = +v; afficher(true); });
    racine.addEventListener('animationend', e => { if (e.target.closest('.re-mi-indices')) racine.classList.remove('re-recalcul'); });
    redessiner();
    W.veSuivreLargeur(boite, redessiner);
  };
})();
