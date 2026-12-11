/* « zone-cloche » : la loi normale des QI (moyenne 100, écart-type 15), avec deux bornes à faire glisser
   (au doigt, à la souris, ou au clavier avec les flèches ; Page précédente et Page suivante sautent d'un
   écart-type). L'aire sous la courbe entre les deux bornes est colorée, et la part des QI qu'elle
   représente s'affiche en direct. Un toucher ailleurs sur le graphique y amène la borne la plus proche.
   Des défis (cochés automatiquement, mémorisés dans le navigateur) font retrouver 68 %, 95 % et 99,7 %,
   la tranche entre la moyenne et un écart-type au-dessus, et la part au-dessus de deux écarts-types.

   Contenu (dans le fichier de la notion) :
     <div data-widget="zone-cloche" data-config='{"id": "zone"}'></div>
   Réglages facultatifs : "a" et "b" (les bornes de départ, 90 et 110).
   Les défis (texte et condition de réussite) se modifient ici, dans DEFIS. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const MOY = 100;
  const ET = 15;
  const MIN = 40;
  const MAX = 160;
  const sym = (s, tol) => Math.abs(s.a + s.b - 2 * MOY) <= tol;
  const DEFIS = [
    { id: '68', texte: 'Encadrez environ 68 % des QI, de façon symétrique autour de 100.', test: s => sym(s, 1) && s.p >= 0.665 && s.p <= 0.70 },
    { id: '95', texte: 'Faites de même avec environ 95 % des QI.', test: s => sym(s, 2) && s.p >= 0.94 && s.p <= 0.965 },
    { id: '997', texte: 'Puis avec presque tous les QI, environ 99,7 %.', test: s => sym(s, 2) && s.p >= 0.996 && s.p <= 0.998 },
    { id: 'tranche', texte: 'Trouvez la part des QI entre 100 et 115.', test: s => s.a === 100 && s.b === 115 },
    { id: '130', texte: 'Trouvez la part des QI au-dessus de 130, en poussant l’autre borne tout à droite.', test: s => s.a === 130 && s.b === MAX }
  ];

  W['zone-cloche'] = function (racine, cfg) {
    const el = W.svg;
    const id = cfg.id || 'zone';
    const bornes = { a: Math.max(MIN, Math.min(MAX - 1, cfg.a ?? 90)), b: 0 };
    bornes.b = Math.max(bornes.a + 1, Math.min(MAX, cfg.b ?? 110));

    racine.classList.add('w-zone-cloche');
    racine.innerHTML = `
      <div class="no-zo-lecture">
        <p class="no-zo-pct"><strong></strong> <span></span></p>
      </div>
      <div class="no-graphe no-zo-graphe">
        <p class="no-graphe-titre">QI de la population, moyenne 100, écart-type 15</p>
        <svg class="no-svg" role="group" aria-label="Courbe en cloche des QI, avec deux bornes à déplacer"></svg>
      </div>
      <p class="w-aide">Faites glisser les poignées, ou touchez le graphique. Au clavier, choisissez une poignée avec Tab, puis utilisez les flèches.</p>
      <div class="w-carte w-defis no-zo-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>
      <p class="sr-only" aria-live="polite"></p>`;

    const boite = racine.querySelector('.no-zo-graphe');
    const svg = boite.querySelector('svg');
    const lecture = racine.querySelector('.no-zo-pct');
    const annonce = racine.querySelector('[aria-live]');
    const majDefis = W.creerDefis(racine.querySelector('.no-zo-defis'), DEFIS, 'defis:' + id);

    // Groupes créés une fois : les poignées gardent le focus pendant qu'on les déplace
    const gAire = el('g', {}, svg);
    const aire = el('path', { class: 'no-aire' }, gAire);
    const zone = el('path', { class: 'no-zone' }, gAire);
    const lMoy = el('line', { class: 'no-l-moy no-l-fine' }, svg);
    const courbe = el('path', { class: 'no-courbe' }, svg);
    const gAxe = el('g', { class: 'no-axe' }, svg);
    const gLib = el('g', { class: 'no-libs' }, svg);
    const poignees = {};
    ['a', 'b'].forEach(c => {
      const g = el('g', { class: 'no-poignee', tabindex: 0, role: 'slider', 'aria-valuemin': MIN, 'aria-valuemax': MAX, 'aria-label': c === 'a' ? 'Borne de gauche' : 'Borne de droite', 'data-borne': c }, svg);
      el('line', { class: 'no-p-ligne' }, g);
      el('circle', { class: 'no-p-zone', r: 22 }, g);
      el('circle', { class: 'no-p-anneau', r: 15 }, g);
      el('circle', { class: 'no-p-rond', r: 10 }, g);
      poignees[c] = g;
    });

    const G = {};
    function geometrie() {
      G.w = Math.max(260, Math.round(boite.clientWidth || 600));
      G.px = G.w < 420 ? 18 : 30;
      G.yTop = 34;
      G.hp = G.w < 420 ? 150 : 190;
      G.yAxe = G.yTop + G.hp;
      G.h = G.yAxe + 36;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
      G.X = x => G.px + (x - MIN) / (MAX - MIN) * (G.w - 2 * G.px);
      const dMax = W.noDensite(MOY, MOY, ET);
      G.Y = d => G.yAxe - d / dMax * G.hp * 0.94;
      const dens = x => W.noDensite(x, MOY, ET);
      aire.setAttribute('d', `M${G.X(MIN)} ${G.yAxe}` + W.noChemin(dens, MIN, MAX, G.X, G.Y, 200).replace(/^M/, 'L') + `L${G.X(MAX)} ${G.yAxe}Z`);
      courbe.setAttribute('d', W.noChemin(dens, MIN, MAX, G.X, G.Y, 240));
      lMoy.setAttribute('x1', G.X(MOY));
      lMoy.setAttribute('x2', G.X(MOY));
      lMoy.setAttribute('y1', G.Y(dens(MOY)) - 6);
      lMoy.setAttribute('y2', G.yAxe);
      gAxe.textContent = '';
      // Un nombre tous les 15 points (un écart-type), ou tous les 30 sur un écran étroit
      const serre = (G.X(MOY + ET) - G.X(MOY)) < 36;
      W.noAxe(gAxe, { X: G.X, min: MIN, max: MAX, y: G.yAxe, w: G.w, pas: serre ? 2 * ET : ET, pasTick: 5, origine: MOY, yLib: 27 });
      Object.values(poignees).forEach(g => {
        const l = g.querySelector('line');
        l.setAttribute('y1', 26);
        l.setAttribute('y2', G.yAxe);
      });
    }
    const valeurA = x => Math.round(MIN + (x - G.px) / (G.w - 2 * G.px) * (MAX - MIN));

    // « entre 85 et 115 », ou « au-dessus de 130 » quand la borne de droite est tout au bout
    const decrire = (a, b) => (b === MAX && a > MIN ? `au-dessus de ${a}` : a === MIN && b < MAX ? `en dessous de ${b}` : `entre ${a} et ${b}`);

    let dernier = '';
    function maj() {
      const { a, b } = bornes;
      const p = W.noPart(a, b, MOY, ET);
      const pct = W.noPct(p);
      const dens = x => W.noDensite(x, MOY, ET);
      zone.setAttribute('d', `M${G.X(a).toFixed(1)} ${G.yAxe}` + W.noChemin(dens, a, b, G.X, G.Y, 100).replace(/^M/, 'L') + `L${G.X(b).toFixed(1)} ${G.yAxe}Z`);
      ['a', 'b'].forEach(c => {
        const g = poignees[c];
        g.setAttribute('transform', `translate(${G.X(bornes[c])} 0)`);
        g.querySelectorAll('circle').forEach(e => e.setAttribute('cy', G.yAxe));
        g.setAttribute('aria-valuenow', bornes[c]);
        g.setAttribute('aria-valuetext', `${bornes[c]}, soit ${pct} des QI ${decrire(a, b)}`);
      });
      gLib.textContent = '';
      const pa = W.noPastille(gLib, G.X(a), 4, String(a), 'no-p-zone-lib', G.w);
      const pb = W.noPastille(gLib, G.X(b), 4, String(b), 'no-p-zone-lib', G.w);
      W.noEcarter(pa, pb, (G.X(a) + G.X(b)) / 2, G.w);
      lecture.querySelector('strong').textContent = pct;
      lecture.querySelector('span').textContent = `des QI ${decrire(a, b)}`;
      racine.dataset.etat = JSON.stringify({ a, b, pct });
      const cle = a + '-' + b;
      if (cle !== dernier) {
        // Annonce aux lecteurs d'écran après un déplacement (pas au chargement)
        if (dernier) {
          clearTimeout(maj.t);
          maj.t = setTimeout(() => { annonce.textContent = `${pct} des QI ${decrire(a, b)}.`; }, 400);
        }
        dernier = cle;
        majDefis({ a, b, p });
      }
    }

    function regler(c, v) {
      const lim = c === 'a' ? [MIN, bornes.b - 1] : [bornes.a + 1, MAX];
      const nv = Math.max(lim[0], Math.min(lim[1], Math.round(v)));
      if (nv !== bornes[c]) { bornes[c] = nv; maj(); }
    }

    // ---------- Au doigt et à la souris ----------
    // Sur une poignée, on la tient tout de suite. Ailleurs, la borne la plus proche ne vient qu'après un
    // toucher bref ou un glissement horizontal : un glissement vertical fait défiler la page.
    let tenue = null;
    const xy = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * (G.w / r.width), e.clientY]; };
    const prendre = () => {
      tenue.attente = false;
      poignees[tenue.c].classList.add('no-tenue');
      poignees[tenue.c].focus({ preventScroll: true });
    };
    svg.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const g = e.target.closest('.no-poignee');
      const [x, y] = xy(e);
      const c = g ? g.dataset.borne : (Math.abs(x - G.X(bornes.a)) <= Math.abs(x - G.X(bornes.b)) ? 'a' : 'b');
      tenue = { c, dx: g ? x - G.X(bornes[c]) : 0, x0: x, y0: y, attente: !g };
      svg.setPointerCapture(e.pointerId);
      if (g) { e.preventDefault(); prendre(); }
    });
    svg.addEventListener('pointermove', e => {
      if (!tenue) return;
      const [x, y] = xy(e);
      if (tenue.attente) {
        if (Math.abs(x - tenue.x0) < 6 || Math.abs(x - tenue.x0) < Math.abs(y - tenue.y0)) return;
        prendre();
      }
      regler(tenue.c, valeurA(x - tenue.dx));
    });
    const lacher = e => {
      if (!tenue) return;
      if (tenue.attente && e && e.type === 'pointerup') { prendre(); regler(tenue.c, valeurA(xy(e)[0])); }
      poignees[tenue.c].classList.remove('no-tenue');
      tenue = null;
    };
    svg.addEventListener('pointerup', lacher);
    svg.addEventListener('pointercancel', () => { if (tenue) poignees[tenue.c].classList.remove('no-tenue'); tenue = null; });
    svg.addEventListener('lostpointercapture', () => { if (tenue && !tenue.attente) lacher(); });

    // ---------- Au clavier ----------
    svg.addEventListener('keydown', e => {
      const g = e.target.closest('.no-poignee');
      if (!g) return;
      const c = g.dataset.borne;
      const v = bornes[c];
      const pas = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -ET, PageUp: ET }[e.key];
      if (pas) regler(c, v + pas);
      else if (e.key === 'Home') regler(c, MIN);
      else if (e.key === 'End') regler(c, MAX);
      else return;
      e.preventDefault();
    });

    geometrie();
    maj();
    W.veSuivreLargeur(boite, () => { geometrie(); maj(); });
  };
})();
