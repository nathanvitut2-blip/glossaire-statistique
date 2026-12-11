/* Outils partagés par les graphiques de la notion « Étendue, quartiles et écart interquartile ».

   W.dispersion(valeurs)   étendue, médiane, quartiles et écart interquartile d'une série.
                           Règle des deux moitiés : on range les valeurs, on coupe la série en deux à la
                           médiane (avec un nombre impair de valeurs, la médiane n'entre dans aucune des
                           deux moitiés), puis Q1 est la médiane de la moitié basse et Q3 celle de la
                           moitié haute. La même règle sert partout dans la notion et dans ses questions.
   W.eqRangee(boite)       une rangée de jetons (une valeur par jeton), que l'on range dans l'ordre puis
                           que l'on coupe en deux, puis en quatre. Utilisée par « decoupe » et « calcul-quartiles ».
   W.eqGraphe(svg, o)      des points sur un axe gradué, avec la médiane, les quartiles, la bande de
                           l'écart interquartile et le trait de l'étendue. Utilisé par « etalement » et « trajet ».
   W.eqSeg(groupe, choix)  un petit sélecteur à deux ou trois boutons (rôle radio), utilisable aux flèches. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const mediane = t => (t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2);

  W.dispersion = function (valeurs) {
    const tri = [...valeurs].sort((a, b) => a - b);
    const n = tri.length;
    if (!n) return { n: 0, tri };
    const h = Math.floor(n / 2);
    const bas = n > 1 ? tri.slice(0, h) : tri;
    const haut = n > 1 ? tri.slice(n - h) : tri;
    const r = { n, h, tri, min: tri[0], max: tri[n - 1], mediane: mediane(tri), q1: mediane(bas), q3: mediane(haut) };
    r.etendue = r.max - r.min;
    r.iqr = r.q3 - r.q1;
    // Rang (à partir de 0) de chaque coupure dans la série rangée : un entier tombe sur une valeur,
    // un nombre en ,5 tombe entre deux valeurs.
    r.pos = { mediane: (n - 1) / 2, q1: (h - 1) / 2, q3: n - h + (h - 1) / 2 };
    return r;
  };

  // ---------- Sélecteur à boutons radio ----------
  W.eqSeg = function (groupe, choix) {
    const boutons = [...groupe.querySelectorAll('[role="radio"]')];
    function cocher(b, focus) {
      boutons.forEach(x => {
        const oui = x === b;
        x.setAttribute('aria-checked', String(oui));
        x.tabIndex = oui ? 0 : -1;
      });
      if (focus) b.focus();
      choix(b.dataset.valeur);
    }
    groupe.addEventListener('click', e => {
      const b = e.target.closest('[role="radio"]');
      if (b && b.getAttribute('aria-checked') !== 'true') cocher(b, false);
    });
    groupe.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const k = boutons.indexOf(document.activeElement);
      cocher(boutons[(k + d + boutons.length) % boutons.length], true);
    });
    boutons.forEach(x => { x.tabIndex = x.getAttribute('aria-checked') === 'true' ? 0 : -1; });
    return { choisir: v => { const b = boutons.find(x => x.dataset.valeur === v); if (b) cocher(b, false); } };
  };

  // ---------- La rangée de jetons ----------
  // etat : { trie, etendue, mediane, quartiles, groupes: 'moities' | 'quarts', iqr }
  W.eqRangee = function (boite, o) {
    o = o || {};
    const fmt = W.fmt;
    const nomPl = o.noms || 'valeurs';
    boite.classList.add('eq-rangee');
    boite.innerHTML = `
      <div class="eq-r-zone" aria-hidden="true">
        <div class="eq-coupes"></div>
        <div class="eq-jetons"></div>
        <div class="eq-acc-ligne eq-acc-a"></div>
        <div class="eq-acc-ligne eq-acc-b"></div>
      </div>
      <p class="sr-only eq-r-texte"></p>`;
    const zone = boite.querySelector('.eq-r-zone');
    const jetons = boite.querySelector('.eq-jetons');
    const coupes = boite.querySelector('.eq-coupes');
    const ligneA = boite.querySelector('.eq-acc-a');
    const ligneB = boite.querySelector('.eq-acc-b');
    const texte = boite.querySelector('.eq-r-texte');
    const elJetons = new Map();
    let items = [];
    let etat = {};

    // Les trois coupures et leurs étiquettes
    const COUPES = [
      { k: 'mediane', lib: 'Médiane', rangee: 0 },
      { k: 'q1', lib: 'Q1', rangee: 1 },
      { k: 'q3', lib: 'Q3', rangee: 1 }
    ];
    const elCoupes = {};
    COUPES.forEach(c => {
      const t = document.createElement('div');
      t.className = `eq-coupe eq-c-${c.k} rang-${c.rangee}`;
      t.innerHTML = '<span class="eq-coupe-trait"></span><span class="eq-coupe-lib"></span>';
      coupes.appendChild(t);
      elCoupes[c.k] = t;
    });

    function accolade(ligne, classe, x1, x2, lib) {
      const a = document.createElement('div');
      a.className = 'eq-acc ' + classe;
      a.style.left = x1 + 'px';
      a.style.width = Math.max(2, x2 - x1) + 'px';
      a.innerHTML = `<span class="eq-acc-trait"></span><span class="eq-acc-lib">${lib}</span>`;
      ligne.appendChild(a);
      // L'étiquette, plus large que son accolade au bord de la rangée, est ramenée dans le cadre
      const el = a.lastChild;
      const lw = el.offsetWidth;
      const centre = (x1 + x2) / 2;
      const dx = Math.min((zone.clientWidth || 600) - 2 - (centre + lw / 2), Math.max(2 - (centre - lw / 2), 0));
      if (dx) el.style.marginLeft = dx + 'px';
      return a;
    }

    function maj(nouveaux, nouvelEtat) {
      if (nouveaux) items = nouveaux;
      if (nouvelEtat) etat = nouvelEtat;
      const n = items.length;
      if (!n) return;
      const d = W.dispersion(items.map(it => it.v));
      const largeur = zone.clientWidth || 600;
      const etroit = largeur < 460;
      const g = etroit ? 2 : 6;
      const E = etroit ? 8 : 20;
      const wJ = Math.max(15, Math.min(etroit ? 30 : 58, (largeur - 4 - (n - 1) * g - 3 * E) / n));
      boite.style.setProperty('--eq-j', wJ + 'px');
      boite.classList.toggle('eq-serre', wJ < 26);

      // Ordre d'affichage : celui du tableau, ou rangé (à égalité, l'ordre du tableau)
      const ordre = items.map((it, i) => i);
      if (etat.trie) ordre.sort((a, b) => items[a].v - items[b].v || a - b);
      const rang = new Map();
      ordre.forEach((i, r) => rang.set(i, r));

      // Coupures actives et décalages qu'elles créent
      const actives = [];
      if (etat.trie && etat.mediane) actives.push(d.pos.mediane);
      if (etat.trie && etat.quartiles) actives.push(d.pos.q1, d.pos.q3);
      const decalage = r => actives.reduce((s, p) => s + (r > p ? E : r === p ? E / 2 : 0), 0);
      const total = n * wJ + (n - 1) * g + actives.length * E;
      const x0 = (largeur - total) / 2;
      const xJ = r => x0 + r * (wJ + g) + decalage(r);
      const centre = r => xJ(r) + wJ / 2;
      const xCoupe = p => (Number.isInteger(p) ? centre(p) : (xJ(Math.floor(p)) + wJ + xJ(Math.ceil(p))) / 2);

      // Groupe de chaque rang : 0 à 3 (quarts), ou coupure (tombe pile sur une valeur)
      const groupe = r => {
        if (!etat.trie) return '';
        const cles = [];
        if (etat.etendue && (r === 0 || r === n - 1)) cles.push('eq-extreme');
        if (etat.mediane && r === d.pos.mediane) cles.push('eq-sur-mediane');
        if (etat.quartiles && (r === d.pos.q1 || r === d.pos.q3)) cles.push('eq-sur-quartile');
        if (etat.iqr && r >= d.pos.q1 && r <= d.pos.q3) cles.push('eq-centre');
        return cles.join(' ');
      };

      // Jetons : créés une fois, puis déplacés (transition CSS sur transform)
      const vivants = new Set(items.map(it => it.id));
      for (const [id, e] of elJetons) {
        if (vivants.has(id)) continue;
        // Le jeton qui s'en va s'efface avant d'être retiré
        e.classList.add('eq-part');
        elJetons.delete(id);
        setTimeout(() => e.remove(), 400);
      }
      items.forEach((it, i) => {
        let e = elJetons.get(it.id);
        const r = rang.get(i);
        if (!e) {
          e = document.createElement('span');
          e.className = 'eq-jeton';
          jetons.appendChild(e);
          elJetons.set(it.id, e);
          e.style.transform = `translateX(${xJ(r)}px)`;
          e.classList.add('eq-neuf');
          requestAnimationFrame(() => requestAnimationFrame(() => e.classList.remove('eq-neuf')));
        }
        e.textContent = fmt(it.v);
        e.className = 'eq-jeton ' + groupe(r) + (e.classList.contains('eq-neuf') ? ' eq-neuf' : '');
        e.style.transform = `translateX(${xJ(r)}px)`;
      });

      // Coupures
      const vals = { mediane: d.mediane, q1: d.q1, q3: d.q3 };
      COUPES.forEach(c => {
        const t = elCoupes[c.k];
        const vis = etat.trie && (c.k === 'mediane' ? etat.mediane : etat.quartiles);
        t.classList.toggle('visible', !!vis);
        t.classList.toggle('sur-valeur', Number.isInteger(d.pos[c.k]));
        t.style.transform = `translateX(${xCoupe(d.pos[c.k])}px)`;
        t.querySelector('.eq-coupe-lib').textContent = `${c.lib} ${fmt(vals[c.k])}`;
      });
      // Les étiquettes Q1 et Q3 ne sortent jamais du cadre
      requestAnimationFrame(() => {
        COUPES.forEach(c => {
          const lib = elCoupes[c.k].querySelector('.eq-coupe-lib');
          const x = xCoupe(d.pos[c.k]);
          const lw = lib.offsetWidth;
          const dx = Math.min(largeur - 2 - (x + lw / 2), Math.max(2 - (x - lw / 2), 0));
          lib.style.marginLeft = dx + 'px';
        });
      });

      // Accolades : moitiés, quarts, écart interquartile (ligne A) et étendue (ligne B)
      ligneA.textContent = '';
      ligneB.textContent = '';
      if (etat.trie) {
        const bord = (r1, r2) => [xJ(r1), xJ(r2) + wJ];
        const compte = (r1, r2) => { const k = r2 - r1 + 1; return `${k} ${k > 1 ? nomPl : nomPl.replace(/s$/, '')}`; };
        const tranches = [];
        if (etat.iqr) {
          accolade(ligneA, 'eq-acc-iqr', xCoupe(d.pos.q1), xCoupe(d.pos.q3), `Écart interquartile ${fmt(d.iqr)}`);
        } else if (etat.groupes === 'quarts') {
          const p = [-1, d.pos.q1, d.pos.mediane, d.pos.q3, n];
          for (let k = 0; k < 4; k++) tranches.push([Math.floor(p[k]) + 1, Math.ceil(p[k + 1]) - 1]);
        } else if (etat.groupes === 'moities') {
          const p = d.pos.mediane;
          tranches.push([0, Math.ceil(p) - 1], [Math.floor(p) + 1, n - 1]);
        }
        tranches.forEach(([r1, r2]) => {
          if (r2 < r1) return;
          const [a, b] = bord(r1, r2);
          accolade(ligneA, 'eq-acc-groupe', a, b, compte(r1, r2));
        });
        if (etat.etendue) accolade(ligneB, 'eq-acc-etendue', centre(0), centre(n - 1), `Étendue ${fmt(d.etendue)}`);
      }

      // Pour les lecteurs d'écran
      const liste = W.listeFr((etat.trie ? d.tri : items.map(it => it.v)).map(fmt));
      texte.textContent = `${n} ${nomPl}${etat.trie ? ' rangées dans l\'ordre' : ''} : ${liste}.`;
      return d;
    }

    let largeurVue = 0;
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        const w = Math.round(zone.clientWidth);
        if (w && Math.abs(w - largeurVue) > 1) {
          largeurVue = w;
          boite.classList.add('eq-sans-transition');
          maj();
          requestAnimationFrame(() => requestAnimationFrame(() => boite.classList.remove('eq-sans-transition')));
        }
      }).observe(zone);
    }
    return { maj };
  };

  // ---------- Des points sur un axe, avec la dispersion ----------
  // o : { min, max, pas, unite, titre }
  // dessiner(points, opts) : points = [{ id, v, classe }], opts = { marge, focusable, nom, pileMin }
  // (pileMin : hauteur minimale des piles de points, pour garder la même hauteur d'une série à l'autre)
  W.eqGraphe = function (svg, o) {
    const el = W.svg;
    const fmt = W.fmt;
    const { min, max } = o;
    const pas = o.pas || 1;
    const zone = el('rect', { class: 'eq-zone' }, svg);
    const gGrille = el('g', { class: 'eq-axe' }, svg);
    const gBas = el('g', { class: 'eq-bas' }, svg);
    const gMarq = el('g', { class: 'eq-marq' }, svg);
    const gMarge = el('g', { class: 'eq-marge' }, svg);
    const gPts = el('g', { class: 'eq-pts' }, svg);
    const dots = new Map();
    const G = {};

    function geometrie() {
      G.w = Math.max(260, Math.round(svg.parentElement.clientWidth || 600));
      G.px = G.w < 420 ? 16 : 26;
      G.pw = G.w - 2 * G.px;
      G.nPas = Math.round((max - min) / pas);
      G.pxPas = G.pw / G.nPas;
      G.r = Math.max(6, Math.min(10, G.pxPas * 0.42));
      G.hautLib = 2 * 26 + 6;
    }
    const X = v => G.px + ((v - min) / (max - min)) * G.pw;
    const arrondi = v => +Math.min(max, Math.max(min, min + Math.round((v - min) / pas) * pas)).toFixed(6);
    const valeurA = x => arrondi(min + ((x - G.px) / G.pw) * (max - min));

    // Étiquette en forme de pastille, gardée dans le cadre ; renvoie sa boîte [x0, x1]
    function pastille(g, x, y, texte, classe, ancre) {
      const gg = el('g', { class: 'eq-pastille ' + classe }, g);
      const rect = el('rect', { y, height: 21, rx: 10.5 }, gg);
      const t = el('text', { y: y + 15 }, gg);
      t.textContent = texte;
      const lw = (t.getComputedTextLength() || texte.length * 6.6) + 18;
      let x0 = ancre === 'fin' ? x - lw : ancre === 'debut' ? x : x - lw / 2;
      x0 = Math.min(G.w - 3 - lw, Math.max(3, x0));
      rect.setAttribute('x', x0);
      rect.setAttribute('width', lw);
      t.setAttribute('x', x0 + lw / 2);
      return [x0, x0 + lw, gg, rect, t];
    }

    // Les points trop proches pour tenir côte à côte s'empilent : une même valeur, ou, sur un écran
    // étroit, deux valeurs voisines. Chaque point garde sa position exacte sur l'axe.
    function empiler(points) {
      const tri = [...points].sort((a, b) => a.v - b.v || a.id - b.id);
      const seuil = 2 * G.r - 0.5;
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

    function dessiner(points, opts) {
      opts = opts || {};
      const d = W.dispersion(points.map(p => p.v));
      const { rang, maxPile } = empiler(points);
      const pasY = 2 * G.r + 2;
      const yAxe = G.hautLib + Math.max(4, maxPile + 1, opts.pileMin || 0) * pasY;
      const yIqr = yAxe + 34;
      const yEt = yIqr + 22;
      const h = yEt + 16;
      G.yAxe = yAxe;
      G.h = h;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', h);
      zone.setAttribute('width', G.w);
      zone.setAttribute('height', h);

      // Axe gradué
      gGrille.textContent = '';
      el('line', { class: 'eq-axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: yAxe, y2: yAxe }, gGrille);
      const tous = [1, 2, 5, 10, 20, 50, 100];
      const pasLib = tous.find(k => k * G.pxPas >= 30) || 200;
      const pasTick = tous.find(k => k * G.pxPas >= 7) || pasLib;
      for (let i = 0; i <= G.nPas; i++) {
        if (i % pasTick && i % pasLib) continue;
        const v = +(min + i * pas).toFixed(6);
        const majeur = i % pasLib === 0;
        const x = X(v);
        el('line', { class: 'eq-tick', x1: x, x2: x, y1: yAxe, y2: yAxe + (majeur ? 6 : 3) }, gGrille);
        if (majeur) el('text', { class: 'eq-axe-lib', x, y: yAxe + 20 }, gGrille).textContent = fmt(v);
      }

      // Sous l'axe : la bande de l'écart interquartile et le trait de l'étendue
      gBas.textContent = '';
      if (d.n) {
        el('rect', { class: 'eq-bande-iqr', x: X(d.q1) - 1, y: yIqr - 5, width: Math.max(2, X(d.q3) - X(d.q1) + 2), height: 10, rx: 5 }, gBas);
        const g = el('g', { class: 'eq-trait-et' }, gBas);
        el('line', { x1: X(d.min), x2: X(d.max), y1: yEt, y2: yEt }, g);
        el('line', { x1: X(d.min), x2: X(d.min), y1: yEt - 6, y2: yEt + 6 }, g);
        el('line', { x1: X(d.max), x2: X(d.max), y1: yEt - 6, y2: yEt + 6 }, g);
      }

      // Repères : la médiane (rangée du haut), Q1 et Q3 (rangée du dessous)
      gMarq.textContent = '';
      if (d.n) {
        const yM = 4;
        const yQ = 4 + 26;
        const traits = el('g', {}, gMarq);
        el('line', { class: 'eq-l-med', x1: X(d.mediane), x2: X(d.mediane), y1: yM + 20, y2: yAxe }, traits);
        el('line', { class: 'eq-l-q', x1: X(d.q1), x2: X(d.q1), y1: yQ + 20, y2: yAxe }, traits);
        el('line', { class: 'eq-l-q', x1: X(d.q3), x2: X(d.q3), y1: yQ + 20, y2: yAxe }, traits);
        pastille(gMarq, X(d.mediane), yM, `Médiane ${fmt(d.mediane)}`, 'eq-p-med');
        // Q1 et Q3 : si leurs étiquettes se chevauchent, on les écarte de part et d'autre
        const a = pastille(gMarq, X(d.q1), yQ, `Q1 ${fmt(d.q1)}`, 'eq-p-q');
        const b = pastille(gMarq, X(d.q3), yQ, `Q3 ${fmt(d.q3)}`, 'eq-p-q');
        if (a[1] + 4 > b[0]) {
          a[2].remove();
          b[2].remove();
          const mil = (X(d.q1) + X(d.q3)) / 2;
          const bb = pastille(gMarq, Math.max(mil + 2, 0), yQ, `Q3 ${fmt(d.q3)}`, 'eq-p-q', 'debut');
          pastille(gMarq, Math.min(mil - 2, bb[0] - 4), yQ, `Q1 ${fmt(d.q1)}`, 'eq-p-q', 'fin');
        }
      }

      // Ligne de départ (activité du trajet)
      gMarge.textContent = '';
      if (opts.marge !== undefined) {
        const x = X(opts.marge);
        el('line', { class: 'eq-l-marge', x1: x, x2: x, y1: G.hautLib - 6, y2: yAxe + 8 }, gMarge);
      }

      // Points
      const vivants = new Set(points.map(p => p.id));
      for (const [id, g] of dots) {
        if (!vivants.has(id)) { g.remove(); dots.delete(id); }
      }
      for (const p of points) {
        let g = dots.get(p.id);
        if (!g) {
          const attrs = { class: 'eq-pt', 'data-id': p.id };
          if (opts.focusable) Object.assign(attrs, { tabindex: 0, role: 'slider', 'aria-valuemin': min, 'aria-valuemax': max });
          g = el('g', attrs, gPts);
          el('circle', { class: 'eq-hit', cx: 0, cy: 0 }, g);
          el('circle', { class: 'eq-vis', cx: 0, cy: 0 }, g);
          dots.set(p.id, g);
        }
        g.firstChild.setAttribute('r', Math.max(20, G.r + 9));
        g.lastChild.setAttribute('r', G.r);
        const y = yAxe - G.r - 3 - rang.get(p.id) * pasY;
        g.style.transform = `translate(${X(p.v)}px, ${y}px)`;
        g.setAttribute('class', 'eq-pt' + (p.classe ? ' ' + p.classe : ''));
        if (opts.focusable) {
          g.setAttribute('aria-valuenow', p.v);
          g.setAttribute('aria-valuetext', `${opts.nom || 'valeur'} ${fmt(p.v)}`);
          g.setAttribute('aria-label', `${opts.nom || 'valeur'} ${fmt(p.v)}`);
        }
      }
      return d;
    }

    geometrie();
    const hauteurPile = valeurs => empiler(valeurs.map((v, id) => ({ id, v }))).maxPile;
    return { G, X, valeurA, arrondi, dessiner, geometrie, hauteurPile };
  };
})();
