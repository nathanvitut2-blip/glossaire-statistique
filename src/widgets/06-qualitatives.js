/* Outils partagés par les graphiques de la notion « Graphiques pour les variables qualitatives ».

   W.gqCouleur(nom, i)       la classe de couleur d'une catégorie (gq-c1 à gq-c9, définies dans le bloc
                             « Notion graphiques-qualitatives » de style.css). Une catégorie garde la même
                             couleur dans toute la notion : la table COULEURS ci-dessous associe un nom à
                             une couleur. Un nom absent de la table prend la couleur de son rang i.
   W.gqPct(n, total)         la proportion n ÷ total, en pourcentage : { v, dixiemes, exact, texte }. Le
                             texte a une décimale au plus (26,7 %), aucune quand le pourcentage tombe
                             juste (30 %). dixiemes est l'arrondi en dixièmes de point, un entier.
   W.gqSommeAffichee(ns, total)  la somme des pourcentages tels qu'ils sont affichés (au dixième près),
                             calculée sur des entiers : { dixiemes, texte, juste }. Des arrondis peuvent
                             donner 99,9 % ou 100,1 % ; juste vaut alors false et le graphique le dit.
   W.gqAngle(n, total)       l'angle d'une part, sa proportion × 360° : { v, exact, texte } (texte avec
                             une décimale au plus, précédé de « environ » s'il a fallu arrondir).
   W.gqSecteur(cx, cy, ri, ro, a0, a1)  le chemin SVG d'une part de disque (ri = 0) ou d'anneau, de
                             l'angle a0 à l'angle a1 > a0 (radians ; 0 à 3 heures, angles croissants dans
                             le sens des aiguilles d'une montre, comme à l'écran).
   W.gqLargeur(texte, police)  la largeur d'un texte en pixels, mesurée sur un canevas.
   W.gqEtiquettesCercle(parts, o)  place une étiquette par part autour d'un camembert, à gauche ou à
                             droite selon le côté de la part, sans chevauchement ; renvoie les positions
                             et un rayon réduit si les étiquettes ne tiennent pas dans la largeur.
   W.gqAnimer(duree, etape, fin)   appelle etape(u) à chaque image, u allant de 0 à 1 pendant duree ms
                             (requestAnimationFrame seulement pendant l'animation, rien ne tourne
                             ensuite), puis fin(). Immédiat quand l'appareil demande des animations
                             réduites. Renvoie une fonction qui arrête l'animation.
   W.gqCentrer(texte, x, w)  centre un texte SVG sur x sans le laisser sortir du cadre (de 2 à w − 2).
   W.gqDouce(u)              une courbe d'accélération douce (lente au début et à la fin).
   W.gqMelanger(liste, r)    une copie mélangée de la liste (r : un générateur comme W.alea).
   Les autres outils viennent des notions précédentes : W.reFmt, W.reTextes, W.reRemplir, W.reReduit,
   W.reRadios, W.rePas (05-representer.js), W.svg, W.alea (01-statistiques.js), W.veSuivreLargeur
   (03-ecart-type.js). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  // Une couleur par catégorie, la même dans tous les graphiques de la notion
  const COULEURS = {
    'Tram': 1, 'Bus': 2, 'À pied': 3, 'Vélo': 4, 'Voiture': 5, 'Train': 6, 'Trottinette': 7, 'Covoiturage': 8, 'Autre': 9,
    'Instagram': 4, 'Snapchat': 6, 'TikTok': 3, 'Facebook': 1, 'LinkedIn': 8
  };
  W.gqCouleur = (nom, i) => 'gq-c' + (COULEURS[nom] || (i % 8) + 1);

  W.gqPct = function (n, total) {
    const exact = (n * 100) % total === 0;
    const dixiemes = Math.round((n * 1000) / total);
    return { v: (n * 100) / total, dixiemes, exact, texte: W.reFmt(dixiemes / 10, 1) + '\u00a0%' };
  };

  W.gqSommeAffichee = function (ns, total) {
    const dixiemes = ns.reduce((s, n) => s + W.gqPct(n, total).dixiemes, 0);
    return { dixiemes, juste: dixiemes === 1000, texte: W.reFmt(dixiemes / 10, 1) + '\u00a0%' };
  };

  W.gqAngle = function (n, total) {
    const exact = (n * 3600) % total === 0;
    const v = Math.round((n * 3600) / total) / 10;
    return { v, exact, texte: (exact ? '' : 'environ ') + W.reFmt(v, 1) + '°' };
  };

  const pt = (cx, cy, r, a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  W.gqSecteur = function (cx, cy, ri, ro, a0, a1) {
    const d = a1 - a0;
    if (d <= 1e-6) return '';
    // Un tour complet ne se dessine pas d'un seul arc : on le coupe en deux moitiés
    if (d >= 2 * Math.PI - 1e-6) {
      const m = a0 + Math.PI;
      return W.gqSecteur(cx, cy, ri, ro, a0, m) + ' ' + W.gqSecteur(cx, cy, ri, ro, m, a0 + 2 * Math.PI);
    }
    const grand = d > Math.PI ? 1 : 0;
    const R = ro.toFixed(2);
    if (ri <= 0.05) return `M${cx.toFixed(2)} ${cy.toFixed(2)}L${pt(cx, cy, ro, a0)}A${R} ${R} 0 ${grand} 1 ${pt(cx, cy, ro, a1)}Z`;
    const r = ri.toFixed(2);
    return `M${pt(cx, cy, ro, a0)}A${R} ${R} 0 ${grand} 1 ${pt(cx, cy, ro, a1)}L${pt(cx, cy, ri, a1)}A${r} ${r} 0 ${grand} 0 ${pt(cx, cy, ri, a0)}Z`;
  };

  let canevas = null;
  W.gqLargeur = function (texte, police) {
    try {
      canevas = canevas || document.createElement('canvas').getContext('2d');
      canevas.font = police || '600 12px system-ui, sans-serif';
      return canevas.measureText(String(texte)).width;
    } catch (e) {
      return String(texte).length * 7;
    }
  };

  // parts : [{ a (angle du milieu de la part), largeur (de l'étiquette) }]
  // o : { cx, cy, r, w, h, haut (hauteur d'une étiquette), rMin }
  W.gqEtiquettesCercle = function (parts, o) {
    const haut = o.haut || 18;
    const marge = 4;
    function placer(r) {
      const res = parts.map((p, i) => {
        const droite = Math.cos(p.a) >= 0;
        return { i, droite, ax: o.cx + (r + 2) * Math.cos(p.a), ay: o.cy + (r + 2) * Math.sin(p.a), y: o.cy + (r + 16) * Math.sin(p.a), largeur: p.largeur };
      });
      // Chaque côté : on range de haut en bas, puis on écarte les étiquettes qui se chevauchent
      [true, false].forEach(cote => {
        const l = res.filter(e => e.droite === cote).sort((a, b) => a.y - b.y);
        const yMin = haut / 2 + marge;
        const yMax = o.h - haut / 2 - marge;
        for (let k = 0; k < l.length; k++) l[k].y = Math.max(l[k].y, k ? l[k - 1].y + haut : yMin);
        for (let k = l.length - 1; k >= 0; k--) l[k].y = Math.min(l[k].y, k < l.length - 1 ? l[k + 1].y - haut : yMax);
        for (let k = 0; k < l.length; k++) l[k].y = Math.max(l[k].y, k ? l[k - 1].y + haut : yMin);
      });
      // L'étiquette longe le cercle : près du haut et du bas, elle se rapproche de l'axe vertical
      res.forEach(e => {
        const dy = e.y - o.cy;
        const R = r + 14;
        const dx = Math.abs(dy) < R ? Math.sqrt(R * R - dy * dy) : 0;
        e.x = o.cx + (e.droite ? 1 : -1) * Math.max(dx, 10);
        e.bout = e.droite ? e.x + 4 + e.largeur : e.x - 4 - e.largeur;
      });
      return res;
    }
    let r = o.r;
    let res = placer(r);
    const deborde = l => l.some(e => e.bout > o.w - 2 || e.bout < 2);
    while (deborde(res) && r > (o.rMin || 30)) {
      r -= 4;
      res = placer(r);
    }
    return { r, etiquettes: res };
  };

  // Un texte SVG centré sur x, ramené dans le cadre [2, w − 2] s'il en sortirait
  W.gqCentrer = function (texte, x, w) {
    let L = 0;
    try { L = texte.getComputedTextLength(); } catch (e) { L = 0; }
    if (L > 0) texte.setAttribute('x', Math.max(L / 2 + 2, Math.min(w - L / 2 - 2, x)).toFixed(1));
    return texte;
  };

  W.gqDouce = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

  W.gqAnimer = function (duree, etape, fin) {
    let arret = false;
    if (W.reReduit() || !(duree > 0)) {
      etape(1);
      if (fin) fin();
      return () => {};
    }
    const t0 = performance.now();
    function image(t) {
      if (arret) return;
      const u = Math.min(1, (t - t0) / duree);
      etape(u);
      if (u < 1) requestAnimationFrame(image);
      else if (fin) fin();
    }
    requestAnimationFrame(image);
    return () => { arret = true; };
  };

  W.gqMelanger = function (liste, r) {
    const l = [...liste];
    const hasard = r || Math.random;
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(hasard() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
})();
