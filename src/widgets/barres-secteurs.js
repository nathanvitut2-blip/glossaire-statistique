/* « barres-secteurs » : les mêmes réponses (une variable nominale) en diagramme en barres ou en
   diagramme en secteurs. Le passage de l'un à l'autre montre ce qu'est un camembert : les barres se
   mettent bout à bout et forment une bande qui vaut 100 %, puis la bande s'enroule en cercle. Chaque
   part reçoit ainsi un angle égal à sa proportion × 360°. Les parts commencent à midi et tournent dans
   le sens inverse des aiguilles d'une montre, dans l'ordre des barres de haut en bas.
   Les barres sont horizontales : leurs noms se lisent même quand il y en a beaucoup. Leur axe part de 0.
   Un réglage change le nombre de parts : les catégories les plus rares sont regroupées dans la dernière
   catégorie (« Autre »). Toucher une barre ou une part (ou les flèches du clavier, le graphique ayant le
   focus) affiche son effectif, sa proportion et, sur le camembert, son angle.
   Le passage d'une vue à l'autre dure moins d'une seconde (requestAnimationFrame seulement pendant ce
   temps) ; il est immédiat quand l'appareil demande des animations réduites.

   Contenu (dans le fichier de la notion) :
     <div data-widget="barres-secteurs" data-config='{"id": "…", "unite": "étudiants",
          "categories": ["À pied", …, "Autre"], "effectifs": [34, …, 2], "parts": 5}'>
       <p data-cas="depart">…</p> <p data-cas="barres">…</p> <p data-cas="secteurs">…</p>
       <p data-cas="parts-barres">…</p> <p data-cas="parts-secteurs">…</p> <p data-cas="trop-secteurs">…</p>
       <p data-cas="lecture">…</p> <p data-cas="angle">…</p>
     </div>
   Les catégories sont dans l'ordre du questionnaire ; la dernière sert à regrouper les plus rares.
   "parts" est le nombre de parts à l'ouverture (au moins 3). Sur le camembert, « trop-secteurs »
   remplace « parts-secteurs » à partir de 8 parts (TROP). Avec les réponses de la promo de la notion,
   les deux plus petites parts y font alors 14,4° et 10,8°, contre 21,6° et 25,2° à 7 parts.
   Dans les messages, {k} est le nombre de parts ; dans « lecture », {nom}, {n}, {total} et {pct}
   décrivent la part touchée ; dans « angle », {pct} et {angle}. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const POLICE = '600 12.5px system-ui, sans-serif';
  const FIN_A = 0.4;      // part de la transition pendant laquelle les barres se mettent bout à bout
  const TROP = 8;         // à partir de ce nombre de parts, le camembert affiche « trop-secteurs »

  W['barres-secteurs'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const textes = W.reTextes(racine);
    const noms = cfg.categories || [];
    const eff = (cfg.effectifs || []).map(Number);
    if (noms.length < 3 || eff.length !== noms.length) return;
    const N = eff.reduce((a, b) => a + b, 0);
    const unite = cfg.unite || 'personnes';
    const kMin = 3;
    const kMax = noms.length;
    const autre = noms.length - 1;
    let k = Math.max(kMin, Math.min(kMax, cfg.parts || 5));
    let vue = 'barres';
    let t = 0;               // 0 : barres, 1 : secteurs
    let arreter = () => {};
    let anime = false;
    let sel = null;          // nom de la catégorie lue
    let parts = [];
    const G = {};
    const uid = 'bs-' + Math.random().toString(36).slice(2, 7);

    racine.classList.add('w-barres-secteurs');
    racine.innerHTML = `
      <div class="gq-bs-haut">
        <div class="seg eq-seg gq-seg" role="radiogroup" aria-label="Type de graphique">
          <button type="button" role="radio" data-valeur="barres" aria-checked="true">Barres</button>
          <button type="button" role="radio" data-valeur="secteurs" aria-checked="false">Secteurs</button>
        </div>
        <div class="gq-pas" role="group" aria-labelledby="${uid}-k">
          <span class="gq-lib" id="${uid}-k">Nombre de parts</span>
          <button type="button" class="gq-pas-btn" data-pas="-1" aria-label="Une part de moins">−</button>
          <output class="gq-pas-val" aria-live="off"></output>
          <button type="button" class="gq-pas-btn" data-pas="1" aria-label="Une part de plus">+</button>
        </div>
      </div>
      <div class="gq-cadre gq-bs-cadre">
        <svg class="re-svg gq-svg gq-bs-svg" tabindex="0" role="img"></svg>
        <p class="gq-lecture" aria-live="polite"></p>
      </div>
      <p class="gq-msg" aria-live="polite"></p>`;

    const svg = racine.querySelector('svg');
    const cadre = racine.querySelector('.gq-bs-cadre');
    const lecture = racine.querySelector('.gq-lecture');
    const msg = racine.querySelector('.gq-msg');
    const sortieK = racine.querySelector('.gq-pas-val');
    const boutonsPas = [...racine.querySelectorAll('[data-pas]')];

    // Les parts affichées : les k − 1 catégories les plus fréquentes, la dernière regroupe toutes les autres
    function calculerParts() {
      const rang = [...noms.keys()].filter(i => i !== autre).sort((a, b) => eff[b] - eff[a] || a - b);
      const gardees = new Set(rang.slice(0, k - 1));
      const regroupees = rang.slice(k - 1);
      const liste = [...noms.keys()].filter(i => gardees.has(i)).map(i => ({ nom: noms[i], n: eff[i], i, detail: '' }));
      const nAutre = N - liste.reduce((s, p) => s + p.n, 0);
      const details = regroupees.sort((a, b) => a - b).map(i => noms[i].toLowerCase());
      liste.push({ nom: noms[autre], n: nAutre, i: autre, detail: details.length ? W.listeFr(details.concat(['autres moyens'])) : '' });
      let cumul = 0;
      parts = liste.map(p => {
        const q = Object.assign(p, { p: p.n / N, S: cumul / N, pct: W.gqPct(p.n, N), angle: W.gqAngle(p.n, N) });
        cumul += p.n;
        return q;
      });
    }

    function geometrie() {
      const w = Math.max(260, Math.round(cadre.clientWidth || 600) - 2);
      const etroit = w < 460;
      G.w = w;
      G.h = etroit ? 300 : 340;
      // Barres horizontales
      G.lw = Math.max(...parts.map(p => W.gqLargeur(p.nom, POLICE))) + 12;
      G.x0 = G.lw + 8;
      G.xR = w - (etroit ? 22 : 34);
      G.top = 12;
      G.basAxe = 50;
      const maxPct = Math.max(...parts.map(p => p.p * 100));
      G.pas = W.rePas(maxPct, etroit ? 4 : 6);
      G.amax = Math.ceil(maxPct / G.pas - 1e-9) * G.pas;
      G.sx = (G.xR - G.x0) / G.amax;
      G.band = (G.h - G.top - G.basAxe) / parts.length;
      G.bt = Math.min(28, G.band * 0.66);
      // La bande des 100 %
      G.xb0 = 14;
      G.bw = w - 28;
      G.bh = 34;
      G.yb = G.h / 2 - G.bh / 2;
      // Le camembert et ses étiquettes
      G.cx = w / 2;
      G.cy = G.h / 2;
      if (etroit) {
        // Sur un écran étroit, le cercle se décale vers le côté où les noms sont les plus courts
        const larg = cote => Math.max(0, ...parts.filter(p => (Math.cos(angleMilieu(p)) >= 0) === cote).map(p => W.gqLargeur(p.nom, POLICE)));
        G.cx = Math.round((w + larg(false) - larg(true)) / 2);
      }
      const rMax = Math.min(G.h / 2 - 26, etroit ? 100 : 132);
      const pose = W.gqEtiquettesCercle(parts.map(p => ({ a: angleMilieu(p), largeur: W.gqLargeur(p.nom, POLICE) })), { cx: G.cx, cy: G.cy, r: rMax, w, h: G.h, haut: 19, rMin: 44 });
      G.r = pose.r;
      G.etiquettes = pose.etiquettes;
      svg.setAttribute('viewBox', `0 0 ${w} ${G.h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', G.h);
    }

    // Angle (repère de l'écran, 0 à 3 heures) de la position s ∈ [0, 1] sur la bande enroulée en cercle
    const angleS = (s, theta) => Math.PI / 2 + (0.5 - s) * theta;
    const angleMilieu = p => angleS(p.S + p.p / 2, 2 * Math.PI);
    const lerp = (a, b, u) => a + (b - a) * u;
    const yLigne = i => G.top + i * G.band + (G.band - G.bt) / 2;

    // La forme de chaque part pour un avancement t de la transition (0 : barres, 1 : secteurs)
    function forme(p, i, tt) {
      if (tt <= FIN_A) {
        const u = W.gqDouce(tt / FIN_A);
        const x = lerp(G.x0, G.xb0 + p.S * G.bw, u);
        const y = lerp(yLigne(i), G.yb, u);
        const lg = lerp(p.p * 100 * G.sx, p.p * G.bw, u);
        const ht = lerp(G.bt, G.bh, u);
        return `M${x.toFixed(2)} ${y.toFixed(2)}h${lg.toFixed(2)}v${ht.toFixed(2)}h${(-lg).toFixed(2)}Z`;
      }
      const v = W.gqDouce((tt - FIN_A) / (1 - FIN_A));
      const c = Math.max(v, 0.002);
      const theta = 2 * Math.PI * c;
      const L = lerp(G.bw, 2 * Math.PI * G.r, c);
      const ro = L / theta;
      const ep = lerp(G.bh, G.r, c);
      const ax = lerp(G.xb0 + G.bw / 2, G.cx, v);
      const ay = lerp(G.yb + G.bh, G.cy + G.r, v);
      return W.gqSecteur(ax, ay - ro, Math.max(0, ro - ep), ro, angleS(p.S + p.p, theta), angleS(p.S, theta));
    }

    // Tout ce qui ne bouge pas pendant la transition : axe des barres, étiquettes du camembert
    function construire() {
      svg.textContent = '';
      G.gBarres = el('g', { class: 'gq-bs-axe' }, svg);
      for (let v = 0; v <= G.amax + 1e-9; v += G.pas) {
        const x = G.x0 + v * G.sx;
        el('line', { class: v ? 'gq-ligne' : 're-axe-ligne', x1: x, x2: x, y1: G.top - 4, y2: G.h - G.basAxe + 4 }, G.gBarres);
        el('text', { class: 're-axe-lib', x, y: G.h - G.basAxe + 21 }, G.gBarres).textContent = f(v) + '\u00a0%';
      }
      const nomAxe = el('text', { class: 're-axe-nom', x: (G.x0 + G.xR) / 2, y: G.h - 8 }, G.gBarres);
      nomAxe.textContent = `Pourcentage des ${f(N)}\u00a0${unite}`;
      W.gqCentrer(nomAxe, (G.x0 + G.xR) / 2, G.w);
      G.nomsBarres = parts.map((p, i) => {
        const tx = el('text', { class: 'gq-bs-nom', x: G.x0 - 8, y: yLigne(i) + G.bt / 2 + 4.5, 'text-anchor': 'end' }, G.gBarres);
        tx.textContent = p.nom;
        return tx;
      });
      G.gParts = el('g', { class: 'gq-bs-parts' }, svg);
      G.formes = parts.map(p => el('path', { class: 'gq-part ' + W.gqCouleur(p.nom, p.i) }, G.gParts));
      // Le contour de la part lue, par-dessus toutes les parts (aucune voisine n'en cache un bord)
      G.contour = el('path', { class: 'gq-contour', 'aria-hidden': 'true' }, svg);
      G.gSect = el('g', { class: 'gq-bs-etiq' }, svg);
      G.nomsSecteurs = G.etiquettes.map(e => {
        const p = parts[e.i];
        const g = el('g', { class: 'gq-etiq' }, G.gSect);
        const a = angleMilieu(p);
        const coude = { x: G.cx + (G.r + 8) * Math.cos(a), y: G.cy + (G.r + 8) * Math.sin(a) };
        el('polyline', { class: 'gq-trait', points: `${e.ax.toFixed(1)},${e.ay.toFixed(1)} ${coude.x.toFixed(1)},${coude.y.toFixed(1)} ${e.x.toFixed(1)},${e.y.toFixed(1)}` }, g);
        const tx = el('text', { class: 'gq-bs-nom', x: e.x + (e.droite ? 4 : -4), y: e.y + 4.5, 'text-anchor': e.droite ? 'start' : 'end' }, g);
        tx.textContent = p.nom;
        return { g, tx, e };
      });
    }

    function contour() {
      const iSel = parts.findIndex(p => p.nom === sel);
      G.contour.setAttribute('d', iSel >= 0 ? G.formes[iSel].getAttribute('d') : '');
    }

    function dessiner() {
      parts.forEach((p, i) => G.formes[i].setAttribute('d', forme(p, i, t)));
      contour();
      svg.classList.toggle('gq-vue-barres', t === 0);
      svg.classList.toggle('gq-vue-secteurs', t === 1);
    }

    function marquer() {
      const iSel = parts.findIndex(p => p.nom === sel);
      G.formes.forEach((x, i) => { x.classList.toggle('gq-choisie', i === iSel); x.classList.toggle('gq-pale', iSel >= 0 && i !== iSel); });
      G.nomsBarres.forEach((x, i) => x.classList.toggle('gq-choisie', i === iSel));
      G.nomsSecteurs.forEach(o => o.g.classList.toggle('gq-choisie', o.e.i === iSel));
      contour();
      if (iSel < 0) {
        lecture.innerHTML = `Touchez ${vue === 'barres' ? 'une barre' : 'une part'} pour la lire.`;
        return;
      }
      const p = parts[iSel];
      const nom = p.detail ? `${p.nom} (${p.detail})` : p.nom;
      let t1 = W.reRemplir(textes.lecture || '{nom}, {n} sur {total}, soit {pct}.', { nom, n: f(p.n), total: f(N), pct: p.pct.texte });
      if (vue === 'secteurs') t1 += ' ' + W.reRemplir(textes.angle || '{pct} × 360° = {angle}.', { pct: p.pct.texte, angle: p.angle.texte });
      lecture.innerHTML = t1;
    }

    function decrire() {
      const liste = parts.map(p => `${p.nom} ${p.pct.texte}`).join(', ');
      svg.setAttribute('aria-label', `${vue === 'barres' ? 'Diagramme en barres' : 'Diagramme en secteurs'} de ${k} parts : ${liste}. Flèches pour lire chaque part.`);
      sortieK.textContent = String(k);
      boutonsPas[0].disabled = k <= kMin;
      boutonsPas[1].disabled = k >= kMax;
      racine.dataset.etat = JSON.stringify({
        vue, k, t, sel,
        parts: parts.map(p => ({ nom: p.nom, n: p.n, pct: p.pct.texte, angle: p.angle.v, angleTexte: p.angle.texte, detail: p.detail })),
        total: N, amax: G.amax, pas: G.pas, sx: +G.sx.toFixed(4), x0: G.x0, r: G.r, cx: G.cx, cy: G.cy
      });
    }

    function tout() {
      calculerParts();
      geometrie();
      construire();
      dessiner();
      marquer();
      decrire();
    }

    function message(cas) {
      msg.innerHTML = W.reRemplir(textes[cas] || '', { k: f(k) });
    }

    function allerVers(but) {
      arreter();
      const depart = t;
      const duree = 900 * Math.abs(but - depart);
      anime = true;
      svg.classList.add('gq-en-cours');
      arreter = W.gqAnimer(duree, u => { t = lerp(depart, but, u); dessiner(); }, () => {
        t = but;
        anime = false;
        svg.classList.remove('gq-en-cours');
        dessiner();
        marquer();
        decrire();
      });
    }

    W.eqSeg(racine.querySelector('.gq-seg'), v => {
      vue = v;
      message(v);
      decrire();
      marquer();
      allerVers(v === 'secteurs' ? 1 : 0);
    });

    boutonsPas.forEach(b => b.addEventListener('click', () => {
      const k2 = Math.max(kMin, Math.min(kMax, k + +b.dataset.pas));
      if (k2 === k) return;
      k = k2;
      if (anime) { arreter(); anime = false; svg.classList.remove('gq-en-cours'); t = vue === 'secteurs' ? 1 : 0; }
      tout();
      message(vue === 'barres' ? 'parts-barres' : k >= TROP ? 'trop-secteurs' : 'parts-secteurs');
      if (b.disabled) boutonsPas[b === boutonsPas[0] ? 1 : 0].focus();
    }));

    // Toucher le graphique : la part la plus proche (sur les barres, la ligne ; sur le camembert, l'angle)
    function partSous(ev) {
      const R = svg.getBoundingClientRect();
      const kx = G.w / R.width;
      const x = (ev.clientX - R.left) * kx;
      const y = (ev.clientY - R.top) * kx;
      if (t === 0) {
        if (y > G.h - G.basAxe + 6) return -1;
        return Math.max(0, Math.min(parts.length - 1, Math.floor((y - G.top) / G.band)));
      }
      if (t === 1) {
        // Une étiquette touchée désigne sa part
        const e = G.etiquettes.find(o => Math.abs(y - o.y) < 11 && (o.droite ? x >= o.x - 6 && x <= o.bout + 6 : x <= o.x + 6 && x >= o.bout - 6));
        if (e) return e.i;
        const a = Math.atan2(y - G.cy, x - G.cx);
        // Position sur le cercle : 0 à midi, en tournant dans le sens inverse des aiguilles d'une montre
        let s = (1.5 * Math.PI - a) / (2 * Math.PI);
        s = ((s % 1) + 1) % 1;
        return parts.findIndex(p => s >= p.S && s < p.S + p.p);
      }
      return -1;
    }
    svg.addEventListener('click', ev => {
      const i = partSous(ev);
      if (i < 0) return;
      sel = parts[i].nom;
      marquer();
      decrire();
    });
    svg.addEventListener('keydown', ev => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
      const n = parts.length;
      let i = parts.findIndex(p => p.nom === sel);
      if (d) i = i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n;
      else if (ev.key === 'Home') i = 0;
      else if (ev.key === 'End') i = n - 1;
      else return;
      ev.preventDefault();
      sel = parts[i].nom;
      marquer();
      decrire();
    });

    tout();
    message('depart');
    W.veSuivreLargeur(cadre, () => { if (anime) { arreter(); anime = false; svg.classList.remove('gq-en-cours'); t = vue === 'secteurs' ? 1 : 0; } tout(); });
  };
})();
