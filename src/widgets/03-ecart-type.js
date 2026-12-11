/* Outils partagés par les graphiques de la notion « Variance et écart-type ».

   W.ecartType(valeurs)   moyenne, écarts à la moyenne, carrés des écarts, variance et écart-type d'une
                          série. On divise par le nombre de valeurs n, comme dans le glossaire (la même
                          règle sert partout dans la notion et dans ses questions). varianceN1 et etN1
                          sont les valeurs qu'on obtiendrait en divisant par n − 1, comme beaucoup de
                          logiciels : elles servent seulement à reconnaître cette erreur dans l'activité.
   W.veFmt(x, dec)        un nombre à la française, arrondi à dec décimales au plus.
   W.veGraphe(svg, o)     des points sur un axe gradué, empilés quand ils se touchent, avec la ligne de
                          la moyenne, la bande « moyenne ± écart-type », une bande estimée en pointillés,
                          des barres sous l'axe (écart-type, écart interquartile) et un repère vertical.
                          Utilisé par « ecart-iqr », « estime-ecart » et « amphis ». */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const net = x => Math.round(x * 1e9) / 1e9;

  W.ecartType = function (valeurs) {
    const n = valeurs.length;
    if (!n) return { n: 0 };
    const somme = net(valeurs.reduce((a, b) => a + b, 0));
    const moyenne = net(somme / n);
    const ecarts = valeurs.map(v => net(v - moyenne));
    const carres = ecarts.map(e => net(e * e));
    const sommeCarres = net(carres.reduce((a, b) => a + b, 0));
    const variance = net(sommeCarres / n);
    const et = Math.sqrt(variance);
    const varianceN1 = n > 1 ? net(sommeCarres / (n - 1)) : NaN;
    return { n, somme, moyenne, ecarts, carres, sommeCarres, variance, et, varianceN1, etN1: Math.sqrt(varianceN1) };
  };

  const formats = {};
  W.veFmt = function (x, dec) {
    const k = dec ?? 2;
    if (!formats[k]) formats[k] = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: k });
    // Pas de « −0 » quand un nombre très proche de zéro est arrondi
    const v = Math.abs(x) < 0.5 * Math.pow(10, -k) ? 0 : x;
    return formats[k].format(v);
  };

  // Graduations lisibles : 1, 2, 5, 10, 20, 50… choisies selon la place disponible
  function pasRond(etendue, pxParUnite, minPx) {
    const base = [1, 2, 5];
    for (let e = -3; e < 6; e++) {
      for (const b of base) {
        const p = b * Math.pow(10, e);
        if (p * pxParUnite >= minPx) return p;
      }
    }
    return etendue;
  }

  // ---------- Des points sur un axe ----------
  // o : { min, max, pas (arrondi des valeurs déplacées), rangs (rangées d'étiquettes en haut, 0 à 2),
  //       rayon: [min, max] }
  W.veGraphe = function (svg, o) {
    const el = W.svg;
    const fmt = W.fmt;
    const { min, max } = o;
    const pas = o.pas || 1;
    const rangs = o.rangs ?? 2;
    const [rMin, rMax] = o.rayon || [6, 10];
    const zone = el('rect', { class: 've-zone' }, svg);
    const gBandes = el('g', { class: 've-bandes' }, svg);
    const gAxe = el('g', { class: 've-axe' }, svg);
    const gSous = el('g', { class: 've-sous' }, svg);
    const gLignes = el('g', { class: 've-lignes' }, svg);
    const gPts = el('g', { class: 've-pts' }, svg);
    const gLib = el('g', { class: 've-libs' }, svg);
    const dots = new Map();
    const G = {};

    function geometrie() {
      G.w = Math.max(260, Math.round(svg.parentElement.clientWidth || 600));
      G.px = G.w < 420 ? 16 : 26;
      G.pw = G.w - 2 * G.px;
      G.pxUnite = G.pw / (max - min);
      G.r = Math.max(rMin, Math.min(rMax, G.pxUnite * pas * 0.42));
      G.hautLib = rangs ? rangs * 26 + 6 : 12;
    }
    const X = v => G.px + ((v - min) / (max - min)) * G.pw;
    const arrondi = v => +Math.min(max, Math.max(min, min + Math.round((v - min) / pas) * pas)).toFixed(6);
    const valeurA = x => arrondi(min + ((x - G.px) / G.pw) * (max - min));

    // Étiquette en forme de pastille, gardée dans le cadre
    function pastille(x, rang, texte, classe) {
      const y = 4 + rang * 26;
      const g = el('g', { class: 've-pastille ' + classe }, gLib);
      const rect = el('rect', { y, height: 21, rx: 10.5 }, g);
      const t = el('text', { y: y + 15 }, g);
      t.textContent = texte;
      const lw = (t.getComputedTextLength() || texte.length * 6.6) + 18;
      const x0 = Math.min(G.w - 3 - lw, Math.max(3, x - lw / 2));
      rect.setAttribute('x', x0);
      rect.setAttribute('width', lw);
      t.setAttribute('x', x0 + lw / 2);
      return g;
    }

    // Les points trop proches pour tenir côte à côte s'empilent ; chacun garde sa position exacte.
    function empiler(points) {
      const tri = [...points].sort((a, b) => a.v - b.v || a.id - b.id);
      const seuil = 2 * G.r + 1;
      const dernier = [];
      const rang = new Map();
      for (const p of tri) {
        const x = X(p.v);
        let k = 0;
        while (k < dernier.length && x - dernier[k] < seuil) k++;
        dernier[k] = x;
        rang.set(p.id, k);
      }
      return { rang, maxPile: dernier.length };
    }

    function bande(classe, a, b, y0, y1) {
      const x0 = X(Math.max(min, a));
      const x1 = X(Math.min(max, b));
      const g = el('g', { class: classe }, gBandes);
      el('rect', { x: x0, y: y0, width: Math.max(0, x1 - x0), height: y1 - y0, rx: 6 }, g);
      el('line', { class: 've-bord', x1: x0, x2: x0, y1: y0, y2: y1 }, g);
      el('line', { class: 've-bord', x1: x1, x2: x1, y1: y0, y2: y1 }, g);
      return g;
    }

    // d : { moyenne, pMoyenne, bande: [a, b], pBande, estime: [a, b], sous: [{ classe, a, b }],
    //       repere: { v, texte, rang }, focusable, nom, pileMin }
    function dessiner(points, d) {
      d = d || {};
      const { rang, maxPile } = empiler(points);
      const pasY = 2 * G.r + 2;
      const yHaut = G.hautLib;
      const yAxe = yHaut + Math.max(3, maxPile + 1, d.pileMin || 0) * pasY;
      const sous = d.sous || [];
      const h = yAxe + 32 + sous.length * 18 + (sous.length ? 6 : 0);
      G.yAxe = yAxe;
      G.h = h;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', h);
      zone.setAttribute('width', G.w);
      zone.setAttribute('height', h);

      // Bandes, derrière les points
      gBandes.textContent = '';
      if (d.bande) bande('ve-bande', d.bande[0], d.bande[1], yHaut - 4, yAxe);
      if (d.estime) bande('ve-estime', d.estime[0], d.estime[1], yHaut - 4, yAxe);

      // Axe gradué
      gAxe.textContent = '';
      el('line', { class: 've-axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: yAxe, y2: yAxe }, gAxe);
      const pLib = pasRond(max - min, G.pxUnite, G.w < 420 ? 30 : 38);
      const pTick = pasRond(max - min, G.pxUnite, 7);
      const debut = Math.ceil(min / pTick - 1e-9) * pTick;
      for (let v = debut; v <= max + 1e-9; v += pTick) {
        const vv = +v.toFixed(6);
        const majeur = Math.abs(vv / pLib - Math.round(vv / pLib)) < 1e-6;
        const x = X(vv);
        el('line', { class: 've-tick', x1: x, x2: x, y1: yAxe, y2: yAxe + (majeur ? 6 : 3) }, gAxe);
        if (majeur) el('text', { class: 've-axe-lib', x, y: yAxe + 20 }, gAxe).textContent = fmt(vv);
      }

      // Barres sous l'axe
      gSous.textContent = '';
      sous.forEach((s, k) => {
        const y = yAxe + 36 + k * 18;
        const x0 = X(Math.max(min, s.a));
        const x1 = X(Math.min(max, s.b));
        el('rect', { class: 've-barre ' + s.classe, x: x0 - 1, y: y - 5, width: Math.max(2, x1 - x0 + 2), height: 10, rx: 5 }, gSous);
      });

      // Ligne de la moyenne et repère vertical
      gLignes.textContent = '';
      if (d.moyenne !== undefined && d.moyenne !== null) {
        el('line', { class: 've-l-moy', x1: X(d.moyenne), x2: X(d.moyenne), y1: d.pMoyenne ? 24 : yHaut - 6, y2: yAxe }, gLignes);
      }
      if (d.repere) {
        const yR = 4 + (d.repere.rang || 0) * 26;
        el('line', { class: 've-l-repere', x1: X(d.repere.v), x2: X(d.repere.v), y1: yR + 20, y2: yAxe + 8 }, gLignes);
      }

      // Points
      const vivants = new Set(points.map(p => p.id));
      for (const [id, g] of dots) {
        if (!vivants.has(id)) { g.remove(); dots.delete(id); }
      }
      for (const p of points) {
        let g = dots.get(p.id);
        if (!g) {
          const attrs = { class: 've-pt', 'data-id': p.id };
          if (d.focusable) Object.assign(attrs, { tabindex: 0, role: 'slider', 'aria-valuemin': min, 'aria-valuemax': max });
          g = el('g', attrs, gPts);
          el('circle', { class: 've-hit', cx: 0, cy: 0 }, g);
          el('circle', { class: 've-vis', cx: 0, cy: 0 }, g);
          dots.set(p.id, g);
        }
        g.firstChild.setAttribute('r', Math.max(20, G.r + 9));
        g.lastChild.setAttribute('r', G.r);
        const y = yAxe - G.r - 3 - rang.get(p.id) * pasY;
        g.style.transform = `translate(${X(p.v)}px, ${y}px)`;
        g.setAttribute('class', 've-pt' + (p.classe ? ' ' + p.classe : ''));
        g.dataset.v = p.v;
        if (d.focusable) {
          g.setAttribute('aria-valuenow', p.v);
          g.setAttribute('aria-valuetext', `${d.nom || 'valeur'} ${fmt(p.v)}`);
          g.setAttribute('aria-label', `${d.nom || 'valeur'} ${fmt(p.v)}`);
        }
      }

      // Étiquettes, au-dessus de tout
      gLib.textContent = '';
      if (d.moyenne !== undefined && d.moyenne !== null && d.pMoyenne) pastille(X(d.moyenne), 0, d.pMoyenne, 've-p-moy');
      if (d.bande && d.pBande) pastille((X(d.bande[0]) + X(d.bande[1])) / 2, 1, d.pBande, 've-p-et');
      if (d.repere && d.repere.texte) pastille(X(d.repere.v), d.repere.rang || 0, d.repere.texte, 've-p-repere');
      return { yAxe, h };
    }

    geometrie();
    const hauteurPile = valeurs => empiler(valeurs.map((v, id) => ({ id, v }))).maxPile;
    return { G, X, valeurA, arrondi, dessiner, geometrie, hauteurPile };
  };

  // Redessine un graphique quand la largeur de son cadre change (rotation du téléphone, fenêtre redimensionnée)
  W.veSuivreLargeur = function (boite, rafraichir) {
    if (!window.ResizeObserver) return;
    let largeur = Math.round(boite.clientWidth);
    new ResizeObserver(() => {
      const w = Math.round(boite.clientWidth);
      if (w && Math.abs(w - largeur) > 1) { largeur = w; rafraichir(); }
    }).observe(boite);
  };
})();
