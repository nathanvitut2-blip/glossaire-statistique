/* Outils partagés par les graphiques de la notion « Graphiques pour les variables quantitatives ».

   W.gxClasses(valeurs, largeur, origine)   les classes d'un histogramme, toutes de même largeur :
                             [origine + k × largeur ; origine + (k + 1) × largeur[. Chaque classe contient sa
                             borne de gauche et exclut sa borne de droite : une valeur égale à une borne tombe
                             dans la classe qui commence à cette borne. Renvoie les classes de la première
                             à la dernière non vide (celles du milieu peuvent être vides) :
                             { largeur, classes: [{ a, b, n, valeurs }], max (le plus grand effectif) }.
   W.gxPolygone(c)           les sommets du polygone de fréquences de ces classes : un point au milieu de
                             chaque classe, à la hauteur de sa barre, plus un point à hauteur 0 au milieu de
                             la classe vide de chaque côté, qui ferme le polygone. [{ x, n }]
   W.gxBoite(valeurs)        les nombres d'une boîte à moustaches. Médiane et quartiles par W.dispersion
                             (02-dispersion.js), la méthode de toute l'appli. Moustaches selon la règle la plus
                             courante (Tukey) : deux limites à 1,5 fois l'écart interquartile de la boîte,
                             Q1 − 1,5 × EIQ et Q3 + 1,5 × EIQ ; chaque moustache va jusqu'à la valeur la plus
                             éloignée qui reste entre ces limites (limites comprises), et chaque valeur au-delà
                             est une valeur atypique, dessinée seule.
   W.gxIndices(valeurs)      effectif, moyenne et écart-type (on divise par n, comme dans toute l'appli).
   W.gxEchelle(max, nMax)    une graduation lisible à partir de 0 : { pas, M } avec M > max, au plus nMax
                             intervalles environ.
   W.gxEmpiler(xs, seuil)    pour des positions x à l'écran, le rang de chaque point dans sa pile : deux
                             points plus proches que seuil se superposent. Chaque point garde son x exact.
   W.gxAxeX(g, o)            un axe horizontal gradué (classes re- de style.css) :
                             o = { X, min, max, y, pas, pasTick, w, nom, unite }.
   W.gxAxeY(g, o)            un axe vertical d'effectifs qui part de 0, avec ses lignes de repère :
                             o = { Y, M, pas, x0, x1, nom, yNom }.
   W.gxDessinerBoite(g, b, o)  une boîte à moustaches horizontale : o = { X, y (centre), h (hauteur de la
                             boîte), r (rayon des valeurs atypiques), classe }. Renvoie ses éléments.
   W.gxClasseTexte(a, b)     « [450 ; 500[ », avec des espaces insécables.
   W.gxHeure(h)              7,25 → « 7 h 15 ».
   W.gxGroupe(nom)           la classe de couleur d'une condition de l'étude sur la musique, la même dans
                             tous les graphiques de la notion (couleurs dans le bloc CSS de la notion).
   Les autres outils viennent des notions précédentes : W.svg, W.alea, W.memo (01-statistiques.js),
   W.dispersion, W.eqSeg (02-dispersion.js), W.veSuivreLargeur (03-ecart-type.js), W.reFmt, W.reTextes,
   W.reRemplir, W.reReduit, W.rePas, W.rePastille (05-representer.js), W.gqAnimer, W.gqDouce,
   W.gqMelanger, W.gqLargeur (06-qualitatives.js). trois-conditions.js emprunte aussi W.ccTextes à la notion
   suivante (08-comparer.js), pour que « écart-type » ne se coupe pas en fin de ligne. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const NB = ' ';

  W.gxClasses = function (valeurs, largeur, origine) {
    const o = origine || 0;
    const w = largeur;
    const tri = [...valeurs].sort((x, y) => x - y);
    if (!tri.length) return { largeur: w, classes: [], max: 0 };
    const k0 = Math.floor((tri[0] - o) / w);
    const k1 = Math.floor((tri[tri.length - 1] - o) / w);
    const classes = [];
    for (let k = k0; k <= k1; k++) classes.push({ k, a: o + k * w, b: o + (k + 1) * w, n: 0, valeurs: [] });
    tri.forEach(v => {
      const c = classes[Math.floor((v - o) / w) - k0];
      c.n++;
      c.valeurs.push(v);
    });
    return { largeur: w, origine: o, classes, max: Math.max(...classes.map(c => c.n)) };
  };

  W.gxPolygone = function (c) {
    const l = c.classes;
    if (!l.length) return [];
    const w = c.largeur;
    return [{ x: l[0].a - w / 2, n: 0 }, ...l.map(k => ({ x: (k.a + k.b) / 2, n: k.n })), { x: l[l.length - 1].b + w / 2, n: 0 }];
  };

  W.gxBoite = function (valeurs) {
    const d = W.dispersion(valeurs);
    const marge = 1.5 * d.iqr;
    const limiteBasse = d.q1 - marge;
    const limiteHaute = d.q3 + marge;
    const dedans = d.tri.filter(v => v >= limiteBasse && v <= limiteHaute);
    return Object.assign({}, d, {
      marge, limiteBasse, limiteHaute,
      moustacheBasse: dedans[0],
      moustacheHaute: dedans[dedans.length - 1],
      atypiques: d.tri.filter(v => v < limiteBasse || v > limiteHaute)
    });
  };

  W.gxIndices = function (valeurs) {
    const n = valeurs.length;
    const somme = valeurs.reduce((a, b) => a + b, 0);
    const moyenne = somme / n;
    const variance = valeurs.reduce((a, v) => a + (v - moyenne) * (v - moyenne), 0) / n;
    return { n, somme, moyenne, variance, et: Math.sqrt(variance) };
  };

  W.gxEchelle = function (max, nMax) {
    const pas = W.rePas(Math.max(1, max), nMax || 5);
    return { pas, M: Math.ceil((max + 0.5) / pas) * pas };
  };

  W.gxEmpiler = function (xs, seuil) {
    const ordre = xs.map((x, i) => i).sort((a, b) => xs[a] - xs[b] || a - b);
    const derniers = [];
    const rangs = new Array(xs.length);
    ordre.forEach(i => {
      let j = 0;
      while (j < derniers.length && xs[i] - derniers[j] < seuil) j++;
      derniers[j] = xs[i];
      rangs[i] = j;
    });
    return { rangs, hauteur: derniers.length };
  };

  W.gxAxeX = function (g, o) {
    const el = W.svg;
    el('line', { class: 're-axe-ligne', x1: o.X(o.min) - 6, x2: o.X(o.max) + 6, y1: o.y, y2: o.y }, g);
    const pasTick = o.pasTick || o.pas;
    const libs = [];
    for (let v = Math.ceil(o.min / pasTick) * pasTick; v <= o.max + 1e-9; v += pasTick) {
      const vv = +v.toFixed(6);
      const majeur = Math.abs(vv / o.pas - Math.round(vv / o.pas)) < 1e-6;
      el('line', { class: 're-tick', x1: o.X(vv), x2: o.X(vv), y1: o.y, y2: o.y + (majeur ? 6 : 3) }, g);
      if (!majeur) continue;
      const t = el('text', { class: 're-axe-lib', x: o.X(vv), y: o.y + 20 }, g);
      t.textContent = W.reFmt(vv);
      // Un nombre au bord du graphique est décalé juste assez pour rester dans le cadre
      const demi = (t.getComputedTextLength() || 0) / 2;
      if (o.w && demi) t.setAttribute('x', Math.min(o.w - 2 - demi, Math.max(2 + demi, o.X(vv))));
      libs.push({ v: vv, t });
    }
    if (o.nom) {
      const t = el('text', { class: 're-axe-nom', x: (o.X(o.min) + o.X(o.max)) / 2, y: o.y + 42 }, g);
      t.textContent = o.nom;
      if (o.w) W.gqCentrer(t, (o.X(o.min) + o.X(o.max)) / 2, o.w);
    }
    return libs;
  };

  W.gxAxeY = function (g, o) {
    const el = W.svg;
    for (let v = 0; v <= o.M + 1e-9; v += o.pas) {
      const y = o.Y(v);
      el('line', { class: v === 0 ? 'gx-zero' : 'gx-repere', x1: o.x0, x2: o.x1, y1: y, y2: y }, g);
      const t = el('text', { class: 'gx-grad', x: o.x0 - 7, y: y + 4 }, g);
      t.textContent = W.reFmt(v);
    }
    if (o.nom) {
      const t = el('text', { class: 'gx-axe-y', x: 2, y: o.yNom }, g);
      t.textContent = o.nom;
    }
  };

  W.gxDessinerBoite = function (g, b, o) {
    const el = W.svg;
    const { X, y, h } = o;
    const gg = el('g', { class: 'gx-boite ' + (o.classe || '') }, g);
    const E = {};
    E.mBas = el('line', { class: 'gx-moustache', x1: X(b.moustacheBasse), x2: X(b.q1), y1: y, y2: y }, gg);
    E.mHaut = el('line', { class: 'gx-moustache', x1: X(b.q3), x2: X(b.moustacheHaute), y1: y, y2: y }, gg);
    E.cBas = el('line', { class: 'gx-moustache', x1: X(b.moustacheBasse), x2: X(b.moustacheBasse), y1: y - h * 0.3, y2: y + h * 0.3 }, gg);
    E.cHaut = el('line', { class: 'gx-moustache', x1: X(b.moustacheHaute), x2: X(b.moustacheHaute), y1: y - h * 0.3, y2: y + h * 0.3 }, gg);
    E.boite = el('rect', { class: 'gx-boite-rect', x: X(b.q1), y: y - h / 2, width: Math.max(1, X(b.q3) - X(b.q1)), height: h, rx: Math.min(6, h / 4) }, gg);
    E.mediane = el('line', { class: 'gx-boite-med', x1: X(b.mediane), x2: X(b.mediane), y1: y - h / 2, y2: y + h / 2 }, gg);
    E.atypiques = b.atypiques.map(v => el('circle', { class: 'gx-atypique', cx: X(v), cy: y, r: o.r || 5 }, gg));
    E.g = gg;
    return E;
  };

  W.gxClasseTexte = (a, b) => `[${W.reFmt(a)}${NB};${NB}${W.reFmt(b)}[`;

  W.gxHeure = function (h) {
    const tot = Math.round(h * 60);
    const hh = Math.floor(tot / 60);
    const mm = tot % 60;
    return `${hh}${NB}h${mm ? NB + String(mm).padStart(2, '0') : ''}`;
  };

  const GROUPES = { 'Aucune musique': 'gx-aucune', 'Musique classique': 'gx-classique', 'Musique rock': 'gx-rock' };
  W.gxGroupe = (nom, i) => GROUPES[nom] || ['gx-aucune', 'gx-classique', 'gx-rock'][(i || 0) % 3];
})();
