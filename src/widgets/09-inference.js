/* Outils partagés par les graphiques de la partie « L'inférence statistique » (tirages, hasard, cent-etudes).
   Même langage visuel que « serie-points » : dessin à la largeur réelle du cadre, textes de 12 px, un point
   par valeur, étiquettes arrondies (W.marqueurs). Couleurs de la partie : population ou « aucune
   différence » en sarcelle (tirets, k mediane), ce que l'on observe en orange (k moyenne), zone des 95 % en
   violet (k mode).

   W.infPopulation()          les 5 000 étudiants simulés (heures de sommeil, moyenne 7,0 h, écart-type
                              1,2 h avant de borner à 4-10 h, d'où 1,14 h environ), graine fixe : { pop, moyenne }.
   W.infTirer(pop, n)         n valeurs tirées au hasard, sans remise.
   W.infEtude(ecart)          { sans, avec } : les 20 + 20 heures de sommeil de l'étude, écart entre moyennes = ecart.
   W.infMoyenne(v)            la moyenne.
   W.infZone95(valeurs)       { bas, haut } : 95 % des valeurs sont entre les deux (2,5 % de chaque côté).
   W.infGraphe(svgs, o)       géométrie d'un axe horizontal, o = { min, max, etiquettes (lignes d'étiquettes
                              au-dessus, 2 par défaut), hPlot (hauteur des points, 190 ou 150 sur téléphone) }.
                              Renvoie G : G.X(v), G.mesurer() (règle le viewBox de chaque svg à la largeur
                              du cadre), G.suivre(dessiner) (mesure, dessine, et redessine si la largeur change).
   W.infAxe(s, G, o)          l'axe : o = { pas, pasLib, fmt, nom }.
   W.infPoints(s, G, valeurs, o)  un point par valeur, empilés en colonnes ; ils rétrécissent si une
                              colonne dépasse la hauteur. o = { rMax, classe, pasFixe (largeur d'une colonne,
                              en px), y (ligne de base), h (hauteur), anim (indice du premier point qui
                              apparaît en grossissant), dernier (indice du point cerclé), classePoint(i) }.
   W.infVide(s, G, texte)     un texte au milieu d'un graphique encore vide. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const el = (...a) => W.svg(...a);

  let POP = null;
  W.infPopulation = function () {
    if (POP) return POP;
    const r = W.alea(11);
    const pop = Array.from({ length: 5000 }, () => {
      let v;
      do { v = 7 + 1.2 * W.gauss(r); } while (v < 4 || v > 10);
      return Math.round(v * 10) / 10;
    });
    return (POP = { pop, moyenne: W.infMoyenne(pop) });
  };

  W.infTirer = function (pop, n) {
    const a = pop.slice();
    for (let j = 0; j < n; j++) {
      const p = j + Math.floor(Math.random() * (a.length - j));
      [a[j], a[p]] = [a[p], a[j]];
    }
    return a.slice(0, n);
  };

  // Les deux groupes de l'étude réalisée (« hasard », « deux-modeles ») : moyenne 7,3 h chacun avant décalage,
  // écart-type 1,16 et 1,17 h. Le groupe « écran au lit » est décalé de l'écart choisi.
  const SANS = [5.1, 5.7, 6.0, 6.1, 6.3, 6.4, 6.7, 7.1, 7.2, 7.2, 7.3, 7.4, 7.5, 8.0, 8.0, 8.3, 8.8, 8.8, 9.0, 9.1];
  const AVEC = [5.5, 5.7, 6.1, 6.5, 6.5, 6.6, 6.6, 6.7, 6.8, 6.9, 7.0, 7.1, 7.6, 7.6, 8.0, 8.2, 8.8, 8.8, 9.4, 9.6];
  W.infEtude = ecart => ({ sans: SANS, avec: AVEC.map(x => +(x - ecart).toFixed(1)) });

  W.infMoyenne = v => v.reduce((a, b) => a + b, 0) / v.length;

  W.infZone95 = function (valeurs) {
    const tri = [...valeurs].sort((a, b) => a - b);
    return { bas: tri[Math.floor(tri.length * 0.025)], haut: tri[Math.ceil(tri.length * 0.975) - 1] };
  };

  W.infGraphe = function (svgs, o) {
    const G = { min: o.min, max: o.max };
    G.X = v => G.px + (Math.min(G.max, Math.max(G.min, v)) - G.min) / (G.max - G.min) * G.pw;
    G.mesurer = function () {
      const w = Math.max(260, Math.round(svgs[0].parentElement.clientWidth || 600));
      Object.assign(G, { w, px: 22, pw: w - 44, etroit: w < 480, hautLib: (o.etiquettes ?? 2) * 25 + 6 });
      G.hPlot = typeof o.hPlot === 'function' ? o.hPlot(G) : o.hPlot || (G.etroit ? 150 : 190);
      G.yAxe = G.hautLib + G.hPlot;
      G.h = G.yAxe + 46;
      svgs.forEach(s => { s.setAttribute('viewBox', `0 0 ${w} ${G.h}`); s.setAttribute('width', w); s.setAttribute('height', G.h); });
    };
    G.suivre = function (dessiner) {
      G.mesurer();
      dessiner();
      if (!window.ResizeObserver) return;
      let largeur = G.w;
      new ResizeObserver(() => {
        const w = Math.round(svgs[0].parentElement.clientWidth);
        if (w && Math.abs(w - largeur) > 1) { largeur = w; G.mesurer(); dessiner(); }
      }).observe(svgs[0].parentElement);
    };
    return G;
  };

  W.infAxe = function (s, G, o) {
    const y = G.yAxe, fmt = o.fmt || W.reFmt;
    el('line', { class: 'axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: y, y2: y }, s);
    const n = Math.round((G.max - G.min) / o.pas), k = Math.round(o.pasLib / o.pas);
    for (let i = 0; i <= n; i++) {
      const v = G.min + i * o.pas, lib = i % k === 0;
      el('line', { class: 'axe-tick', x1: G.X(v), x2: G.X(v), y1: y, y2: y + (lib ? 6 : 3) }, s);
      if (lib) el('text', { class: 'axe-lib', x: G.X(v), y: y + 21 }, s).textContent = fmt(+v.toFixed(6));
    }
    if (o.nom) el('text', { class: 'axe-lib tir-unite', x: G.px + G.pw / 2, y: y + 40 }, s).textContent = o.nom;
  };

  // Colonnes de points centrées sur une grille de pas « pas » (en px). Sans pas imposé, la grille suit la
  // taille des points, qui rétrécissent tant qu'une colonne dépasse la hauteur ; ensuite ils se tassent.
  function empiler(G, valeurs, rMax, pasFixe, h) {
    let rr = pasFixe ? Math.min(rMax, (pasFixe - 1.5) / 2) : rMax;
    for (;;) {
      const pas = pasFixe || 2 * rr + 1.5, piles = new Map();
      let haut = 0;
      const pos = valeurs.map((v, i) => [G.X(v), i]).sort((a, b) => a[0] - b[0]).map(([x, i]) => {
        const b = Math.round((x - G.px) / pas), rang = piles.get(b) || 0;
        piles.set(b, rang + 1);
        haut = Math.max(haut, rang + 1);
        return { x: G.px + b * pas, rang, i };
      });
      const dy = 2 * rr + 1.5;
      if (haut * dy <= h) return { r: rr, dy, pos };
      if (pasFixe || rr <= 1.8) {
        const dy2 = h / haut;
        return { r: Math.max(1.6, Math.min(rr, (dy2 - 0.5) / 2)), dy: dy2, pos };
      }
      rr = Math.max(1.8, rr * 0.85);
    }
  }

  W.infPoints = function (s, G, valeurs, o) {
    const y = o.y ?? G.yAxe, h = o.h ?? G.hPlot;
    const { r, dy, pos } = empiler(G, valeurs, o.rMax || 7, o.pasFixe, h);
    const g = el('g', { class: 'inf-pts ' + (o.classe || '') }, s);
    pos.forEach(p => {
      const c = el('circle', { cx: p.x, cy: y - r - 2 - p.rang * dy, r }, g);
      const cl = o.classePoint && o.classePoint(p.i);
      if (cl) c.classList.add(cl);
      if (p.i === o.dernier) c.classList.add('dernier');
      if (p.i >= (o.anim ?? Infinity)) { c.classList.add('vient'); c.style.animationDelay = Math.min(400, (p.i - o.anim) * 5) + 'ms'; }
    });
    return g;
  };

  W.infVide = function (s, G, texte) {
    el('text', { class: 'tir-vide', x: G.px + G.pw / 2, y: G.hautLib + G.hPlot / 2 + 10 }, s).textContent = texte;
  };
})();
