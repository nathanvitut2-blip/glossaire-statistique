/* Outils partagés par les graphiques de la notion « Comparer plusieurs conditions ».

   W.ccMusique               les temps de réaction des trois groupes de l'étude sur la musique et la
                             concentration, 30 participants par groupe : { series, noms, courts }. Ce sont
                             exactement les séries de trois-conditions.js (notion « Graphiques pour les
                             variables quantitatives »), recopiées ici. La moyenne et l'écart-type de
                             chaque groupe (on divise par n) tombent exactement sur ceux du tableau du
                             glossaire : 520 et 80 ms, 490 et 75 ms, 560 et 85 ms. Si vous les changez,
                             changez-les aussi dans trois-conditions.js, et relisez les textes de la notion.
   W.ccIndices(valeurs)      effectif, moyenne et écart-type (W.gxIndices), plus les bornes de la barre
                             d'erreur, bas = M − ET et haut = M + ET, dedans, le nombre de valeurs comprises
                             entre ces deux bornes (bornes comprises), min et max.
   W.ccDedans(valeurs, a, b) le nombre de valeurs v telles que a ≤ v ≤ b.
   W.ccEchelle(max, nMax)    un axe vertical qui part de 0 : { pas, M }, où M est le premier multiple du pas
                             qui atteint max, avec au plus nMax intervalles environ (pas de 1, 2 ou 5 fois une
                             puissance de 10, W.rePas).
   W.ccEssaim(ys, r, demi, zone)  des points posés en essaim, chacun à sa hauteur exacte : du plus bas au
                             plus haut, chaque point prend la place libre la plus proche du milieu, sans
                             toucher les autres (tantôt à droite, tantôt à gauche). Entre zone[0] et zone[1]
                             (la hauteur de la barre d'erreur), le milieu reste libre : la barre passe entre
                             les points sans en cacher. Renvoie le décalage horizontal de chaque point. demi
                             limite la demi-largeur de l'essaim ; au-delà, il se resserre et les points se
                             chevauchent un peu.
   W.ccInsecable(html)       entoure « écart-type », « petit-déjeuner », « M − ET » et « M + ET » d'un span qui ne se coupe pas en
                             fin de ligne (hors des balises) ; W.ccTextes(racine) fait comme W.reTextes, puis
                             applique W.ccInsecable à chaque texte.
   W.ccCouleur(nom, i)       la classe de couleur d'un groupe : les trois conditions de la musique gardent
                             celles de la notion précédente (gx-aucune, gx-classique, gx-rock), les autres
                             groupes prennent cc-g1, cc-g2… (bloc « Notion comparer-conditions » de style.css).
   W.ccColonnes(svg, o)      un diagramme en barres des moyennes, une colonne par groupe, avec, au choix,
                             les barres, les barres d'erreur (± 1 écart-type) et un point par participant.
                             L'axe vertical part toujours de 0. Une barre d'erreur qui descendrait sous 0
                             s'arrête sur l'axe, avec une petite flèche vers le bas. Sous chaque colonne, le
                             nom du groupe et sa moyenne. o = { nomAxe, unite, dec }. Renvoie :
                               geometrie(w)      à appeler quand la largeur change ;
                               dessiner(e)       e = { groupes: [{ nom, court, classe, valeurs }], M, pas,
                                                 barres, erreur, points, choix (numéro de colonne ou null),
                                                 bande (la bande M ± ET de la colonne choisie), ligne (une
                                                 valeur de référence, tracée en tirets), classePoint(i, v, j)
                                                 (une classe de plus pour un point), apparait ('erreur' ou
                                                 'points' : ce calque apparaît en fondu) } ;
                               colonne(ev)       le numéro de la colonne sous le doigt ou la souris, ou −1 ;
                               plusProche(ev, rayon)  le point dessiné le plus proche { i, j, v }, ou null ;
                               G                 la géométrie (largeur, hauteur, Y, xc…), pour les tests.
   Les autres outils viennent des notions précédentes : W.svg (01-statistiques.js), W.reFmt, W.rePas
   (05-representer.js), W.gqLargeur (06-qualitatives.js), W.gxIndices, W.gxAxeY,
   W.gxGroupe (07-quantitatives.js). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const NB = ' ';

  W.ccMusique = {
    series: [
      [380, 394, 419, 426, 439, 441, 448, 457, 477, 480, 485, 487, 498, 504, 511, 513, 523, 525, 535, 542, 557, 561, 567, 580, 597, 607, 611, 646, 681, 709],
      [364, 386, 391, 398, 416, 419, 419, 435, 436, 450, 457, 460, 461, 469, 477, 478, 497, 498, 506, 524, 527, 530, 542, 543, 559, 560, 592, 596, 629, 681],
      [419, 429, 448, 460, 468, 479, 488, 496, 503, 505, 515, 525, 534, 542, 542, 549, 569, 578, 582, 595, 595, 608, 623, 626, 636, 653, 669, 680, 720, 764]
    ],
    noms: ['Aucune musique', 'Musique classique', 'Musique rock'],
    courts: ['Sans musique', 'Classique', 'Rock']
  };

  W.ccDedans = (valeurs, a, b) => valeurs.filter(v => v >= a - 1e-9 && v <= b + 1e-9).length;

  W.ccIndices = function (valeurs) {
    const I = W.gxIndices(valeurs);
    I.bas = I.moyenne - I.et;
    I.haut = I.moyenne + I.et;
    I.dedans = W.ccDedans(valeurs, I.bas, I.haut);
    I.min = Math.min(...valeurs);
    I.max = Math.max(...valeurs);
    return I;
  };

  W.ccEchelle = function (max, nMax) {
    const pas = W.rePas(Math.max(1e-6, max), nMax || 6);
    return { pas, M: Math.max(pas, Math.ceil(max / pas - 1e-9) * pas) };
  };

  W.ccEssaim = function (ys, r, demi, zone) {
    const d0 = 2 * r + 1;
    const libre = r + 1.5;
    function poser(ordre) {
      const xs = ys.map(() => 0);
      const places = [];
      ordre.forEach((i, k) => {
        const y = ys[i];
        // Les places déjà prises à cette hauteur (et le passage de la barre d'erreur, dans sa zone)
        const pris = [];
        if (zone && y >= zone[0] - r && y <= zone[1] + r) pris.push([-libre, libre]);
        places.forEach(q => {
          const dy = Math.abs(q.y - y);
          if (dy < d0) { const w = Math.sqrt(d0 * d0 - dy * dy); pris.push([q.x - w, q.x + w]); }
        });
        const libreEn = x => pris.every(([a, b]) => x <= a + 1e-6 || x >= b - 1e-6);
        // La place libre la plus proche du milieu ; à égalité, tantôt à droite, tantôt à gauche
        let best = null;
        [0, ...pris.flat()].forEach(x => {
          if (!libreEn(x)) return;
          if (best === null || Math.abs(x) < Math.abs(best) - 1e-6 || (Math.abs(Math.abs(x) - Math.abs(best)) <= 1e-6 && (k % 2 ? x < best : x > best))) best = x;
        });
        xs[i] = best;
        places.push({ x: best, y });
      });
      return xs;
    }
    const indices = ys.map((y, i) => i);
    let xs = poser([...indices].sort((a, b) => ys[a] - ys[b] || a - b));
    let ext = Math.max(0, ...xs.map(Math.abs));
    if (ext > demi) {
      // Trop tassé pour tenir : les points du milieu d'abord, les plus éloignés ensuite, pour que l'essaim
      // reste à plat au lieu de dessiner une guirlande
      const tri = [...ys].sort((a, b) => a - b);
      const med = tri[Math.floor(tri.length / 2)];
      xs = poser([...indices].sort((a, b) => Math.abs(ys[a] - med) - Math.abs(ys[b] - med) || a - b));
      ext = Math.max(0, ...xs.map(Math.abs));
    }
    const k = ext > demi ? demi / ext : 1;
    return xs.map(x => x * k);
  };


  // Les mots composés à ne pas couper en fin de ligne (« écart-/type » se lit mal)
  W.ccInsecable = function (html) {
    return String(html || '').split(/(<[^>]*>)/).map((t, i) => (i % 2 ? t : t.replace(/petits?-déjeuners?|écarts?-types?|M[ \u00a0\u202f][−+][ \u00a0\u202f]ET/g, '<span class="cc-insecable">$&</span>'))).join('');
  };
  W.ccTextes = function (racine) {
    const t = W.reTextes(racine);
    Object.keys(t).forEach(k => { t[k] = W.ccInsecable(t[k]); });
    return t;
  };

  const COULEURS = { 'Avec petit-déjeuner': 'cc-g1', 'Sans petit-déjeuner': 'cc-g2' };
  W.ccCouleur = function (nom, i) {
    if (COULEURS[nom]) return COULEURS[nom];
    if (W.ccMusique.noms.includes(nom)) return W.gxGroupe(nom, i);
    return 'cc-g' + ((i % 3) + 1);
  };

  // Le chemin d'une barre aux coins du haut arrondis, posée sur l'axe
  function barre(x, y, w, y0) {
    const r = Math.max(0, Math.min(7, w / 4, (y0 - y) / 2));
    return `M${x.toFixed(2)} ${y0.toFixed(2)}V${(y + r).toFixed(2)}Q${x.toFixed(2)} ${y.toFixed(2)} ${(x + r).toFixed(2)} ${y.toFixed(2)}H${(x + w - r).toFixed(2)}Q${(x + w).toFixed(2)} ${y.toFixed(2)} ${(x + w).toFixed(2)} ${(y + r).toFixed(2)}V${y0.toFixed(2)}Z`;
  }

  W.ccColonnes = function (svg, o) {
    const el = W.svg;
    const f = W.reFmt;
    const dec = o.dec ?? 1;
    const unite = o.unite ? NB + o.unite : '';
    const uid = 'cc-' + Math.random().toString(36).slice(2, 7);
    const G = { pts: [] };

    function geometrie(w) {
      G.w = Math.max(250, Math.round(w || 600));
      G.etroit = G.w < 480;
      G.axR = 8;
      G.top = 30;
      G.ph = G.etroit ? 230 : G.w > 640 ? 290 : 260;
      G.y0 = G.top + G.ph;
      G.h = G.y0 + 48;
      G.r = o.r ? o.r(G) : (G.etroit ? 3.4 : 4.2);
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
    }

    function dessiner(e) {
      const n = e.groupes.length;
      G.M = e.M;
      G.pas = e.pas;
      // La marge de gauche suit la plus longue graduation (« 6 000 » prend plus de place que « 800 »)
      G.axL = Math.max(34, Math.round(W.gqLargeur(f(e.M), '500 12px system-ui, sans-serif')) + 14);
      G.pw = G.w - G.axL - G.axR;
      G.colW = G.pw / n;
      G.bw = Math.min(G.colW * 0.56, 120);
      G.demi = Math.min(G.colW * 0.42, G.bw / 2 + 16);
      G.xc = i => G.axL + G.colW * (i + 0.5);
      G.Y = v => G.y0 - (v / G.M) * G.ph;
      const Y = G.Y;
      const groupes = e.groupes.map((g, i) => Object.assign({ i, I: W.ccIndices(g.valeurs) }, g));
      G.groupes = groupes;
      // Les noms sous les colonnes : le nom court sur petit écran ; s'il déborde encore, sur deux lignes
      const place = G.colW - 6;
      const largeurNom = t => W.gqLargeur(t, '700 12.5px system-ui, sans-serif');
      const noms = groupes.map(g => {
        let nom = G.etroit && g.court ? g.court : g.nom;
        if (largeurNom(nom) > place && g.court) nom = g.court;
        const esp = [...nom].map((c, j) => (c === ' ' ? j : -1)).filter(j => j > 0);
        if (largeurNom(nom) <= place || !esp.length) return [nom];
        const j = esp.reduce((a, b) => (Math.abs(b - nom.length / 2) < Math.abs(a - nom.length / 2) ? b : a));
        return [nom.slice(0, j), nom.slice(j + 1)];
      });
      const plus = (Math.max(...noms.map(l => l.length)) - 1) * 16;
      // La moyenne sous le nom, sans l'unité si la place manque (l'unité reste dans le titre de l'axe)
      const moys = groupes.map(g => `M = ${f(g.I.moyenne, dec)}`);
      const avecUnite = unite && moys.every(t => W.gqLargeur(t + unite, '600 12px system-ui, sans-serif') <= G.colW - 4);
      if (G.h !== G.y0 + 48 + plus) {
        G.h = G.y0 + 48 + plus;
        svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
        svg.setAttribute('height', G.h);
      }
      svg.textContent = '';

      const defs = el('defs', {}, svg);
      const clip = el('clipPath', { id: uid + '-clip' }, defs);
      el('rect', { x: G.axL - 2, y: G.top - 14, width: G.pw + 4, height: G.ph + 14.5 }, clip);

      // Le repère de la colonne choisie, sous tout le reste
      if (e.choix !== null && e.choix !== undefined) {
        el('rect', { class: 'cc-choix', x: (G.xc(e.choix) - G.colW / 2 + 4).toFixed(1), y: G.top - 12, width: (G.colW - 8).toFixed(1), height: G.ph + 50 + plus, rx: 12 }, svg);
      }
      const gY = el('g', { class: 'gx-axe-eff' }, svg);
      W.gxAxeY(gY, { Y, M: e.M, pas: e.pas, x0: G.axL, x1: G.axL + G.pw, nom: o.nomAxe || '', yNom: 13 });

      const plot = el('g', { 'clip-path': `url(#${uid}-clip)` }, svg);
      // La bande M ± ET de la colonne choisie
      if (e.bande && e.choix !== null && e.choix !== undefined) {
        const g = groupes[e.choix];
        const yh = Y(g.I.haut);
        const yb = Y(Math.max(0, g.I.bas));
        const x0 = G.xc(e.choix) - G.colW / 2 + 10;
        const gb = el('g', { class: 'cc-bande' }, plot);
        el('rect', { x: x0.toFixed(1), y: yh.toFixed(1), width: (G.colW - 20).toFixed(1), height: Math.max(1, yb - yh).toFixed(1), rx: 6 }, gb);
        el('line', { class: 'cc-bande-bord', x1: x0.toFixed(1), x2: (x0 + G.colW - 20).toFixed(1), y1: yh.toFixed(1), y2: yh.toFixed(1) }, gb);
        if (g.I.bas >= 0) el('line', { class: 'cc-bande-bord', x1: x0.toFixed(1), x2: (x0 + G.colW - 20).toFixed(1), y1: yb.toFixed(1), y2: yb.toFixed(1) }, gb);
      }
      // Les barres des moyennes
      const gBarres = el('g', { class: 'cc-barres' + (e.barres === false ? ' cc-cache' : '') + (e.points ? ' cc-sous-points' : '') }, plot);
      groupes.forEach(g => {
        const gg = el('g', { class: g.classe }, gBarres);
        el('path', { class: 'cc-barre', d: barre(G.xc(g.i) - G.bw / 2, Y(g.I.moyenne), G.bw, G.y0) }, gg);
      });
      // Une ligne de référence (en tirets, dans la couleur de la moyenne)
      if (e.ligne !== undefined && e.ligne !== null) {
        el('line', { class: 'cc-ligne', x1: G.axL, x2: G.axL + G.pw, y1: Y(e.ligne).toFixed(2), y2: Y(e.ligne).toFixed(2) }, plot);
      }
      // Les participants
      G.pts = [];
      if (e.points) {
        const gPts = el('g', { class: 'cc-points' + (e.apparait === 'points' ? ' cc-apparait' : '') }, plot);
        groupes.forEach(g => {
          const gg = el('g', { class: g.classe }, gPts);
          const ys = g.valeurs.map(v => Y(v));
          const zone = [Y(Math.min(G.M, g.I.haut)), Math.min(G.y0, Y(g.I.bas))];
          const dx = W.ccEssaim(ys, G.r, G.demi, zone);
          g.valeurs.forEach((v, j) => {
            const x = G.xc(g.i) + dx[j];
            const extra = e.classePoint ? e.classePoint(g.i, v, j) : '';
            el('circle', { class: 'cc-pt' + (extra ? ' ' + extra : ''), cx: x.toFixed(2), cy: ys[j].toFixed(2), r: G.r }, gg);
            // Un point désigné (suspect, corrigé) est entouré d'un anneau
            if (/cc-pt-(suspect|corrige)/.test(extra)) el('circle', { class: 'cc-anneau ' + extra.replace(/cc-pt-/g, 'cc-anneau-'), cx: x.toFixed(2), cy: ys[j].toFixed(2), r: G.r + 5 }, gg);
            G.pts.push({ i: g.i, j, v, x, y: ys[j] });
          });
        });
      }
      // Les barres d'erreur, par-dessus les points
      if (e.erreur) {
        const gE = el('g', { class: 'cc-erreurs' + (e.apparait === 'erreur' ? ' cc-apparait' : '') }, svg);
        const cap = Math.max(10, Math.min(28, G.bw * 0.36));
        groupes.forEach(g => {
          const x = G.xc(g.i);
          const yh = Y(Math.min(G.M, g.I.haut));
          const coupe = g.I.bas < 0;
          const yb = coupe ? G.y0 : Y(g.I.bas);
          const gg = el('g', { class: 'cc-erreur' + (coupe ? ' cc-coupee' : '') }, gE);
          let d = `M${x.toFixed(2)} ${yh.toFixed(2)}V${yb.toFixed(2)}M${(x - cap / 2).toFixed(2)} ${yh.toFixed(2)}H${(x + cap / 2).toFixed(2)}`;
          if (!coupe) d += `M${(x - cap / 2).toFixed(2)} ${yb.toFixed(2)}H${(x + cap / 2).toFixed(2)}`;
          el('path', { class: 'cc-erreur-halo', d }, gg);
          el('path', { class: 'cc-erreur-trait', d }, gg);
          // Sous 0, la barre continue hors du graphique : une flèche vers le bas, posée sur l'axe
          if (coupe) el('path', { class: 'cc-erreur-fleche', d: `M${(x - 6).toFixed(2)} ${(G.y0 - 9).toFixed(2)}L${x.toFixed(2)} ${(G.y0 - 1).toFixed(2)}L${(x + 6).toFixed(2)} ${(G.y0 - 9).toFixed(2)}` }, gg);
        });
      }
      // Sous chaque colonne, le nom du groupe et sa moyenne
      const gN = el('g', { class: 'cc-noms' }, svg);
      groupes.forEach(g => {
        const x = G.xc(g.i).toFixed(1);
        const t = el('text', { class: 'cc-nom ' + g.classe, x, y: G.y0 + 20 }, gN);
        noms[g.i].forEach((l, j) => { el('tspan', { x, dy: j ? 16 : 0 }, t).textContent = l; });
        const m = el('text', { class: 'cc-moy', x, y: G.y0 + 38 + plus }, gN);
        m.textContent = moys[g.i] + (avecUnite ? unite : '');
      });
      return groupes;
    }

    function versSvg(ev) {
      const R = svg.getBoundingClientRect();
      const k = G.w / (R.width || G.w);
      return [(ev.clientX - R.left) * k, (ev.clientY - R.top) * k];
    }

    function colonne(ev) {
      const [x, y] = versSvg(ev);
      if (y < G.top - 16 || y > G.h) return -1;
      const i = Math.floor((x - G.axL) / G.colW);
      return i >= 0 && G.groupes && i < G.groupes.length ? i : -1;
    }

    function plusProche(ev, rayon) {
      const [x, y] = versSvg(ev);
      let best = null;
      let dmin = rayon;
      G.pts.forEach(p => {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d <= dmin) { dmin = d; best = p; }
      });
      return best;
    }

    return { G, geometrie, dessiner, colonne, plusProche };
  };
})();
