/* Graphique « distribution » : une grande série de temps de réaction, en histogramme.
   Un curseur règle l'asymétrie (l'étalement vers les valeurs lentes) ; on choisit le nombre de participants
   et on peut ajouter des participants très lents. La moyenne, la médiane et le mode suivent en direct.

   Les temps sont tirés selon une loi « ex-gaussienne » (une courbe normale + une traîne vers la droite),
   la forme habituelle des temps de réaction. Les temps plus longs que max gardent leur valeur dans la
   moyenne et la médiane, mais ne sont pas dessinés. Le bilan dit combien sortent du graphique.

   Réglages (data-config) :
     min, max, classe     bornes de l'axe et largeur des barres (en ms)
     mu, sigma            centre et dispersion de la partie normale
     asymetrie            étalement de départ (ms), asymetrieMax : maximum du curseur
     tailles, n           nombres de participants proposés, et celui de départ
     valeurLente          temps d'un participant « très lent »
     id                   identifiant pour mémoriser les défis réussis */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W.distribution = function (racine, cfg) {
    const { fmt, svg: el } = W;
    const min = cfg.min ?? 200;
    const max = cfg.max ?? 1500;
    const classe = cfg.classe ?? 20;
    const mu = cfg.mu ?? 420;
    const sigma = cfg.sigma ?? 45;
    const tauMax = cfg.asymetrieMax ?? 300;
    const tailles = cfg.tailles || [50, 500, 5000];
    const valLent = cfg.valeurLente ?? 1450;
    const MAX_LENTS = 10;
    let tau = cfg.asymetrie ?? 120;
    let n = cfg.n || 500;
    let lents = 0;
    const visible = { moyenne: true, mediane: true, mode: true };
    const nbClasses = Math.round((max - min) / classe);
    const uid = 'dist-' + Math.random().toString(36).slice(2, 8);
    const ms = x => fmt(Math.round(x)) + ' ms';
    const msHtml = x => fmt(Math.round(x)) + '<span class="unite">ms</span>';

    const DEFIS = [
      { id: 'confondus', texte: 'Trouvez un réglage où la moyenne, la médiane et le mode sont à moins de 15 ms les uns des autres.', test: s => Math.max(s.moyenne, s.mediane, s.mode) - Math.min(s.moyenne, s.mediane, s.mode) < 15 },
      { id: 'ecart', texte: 'Faites passer la moyenne plus de 80 ms au-dessus de la médiane.', test: s => s.moyenne - s.mediane > 80 },
      { id: 'lent', texte: 'Avec 50 participants, ajoutez au moins 3 participants très lents et comparez ce que font la moyenne et la médiane.', test: s => s.n <= 60 && s.lents >= 3 }
    ];

    // Tirages de base, gardés d'un réglage à l'autre pour que le curseur déforme la même série.
    let Z, E;
    function tirer() {
      const N = Math.max(...tailles);
      Z = new Float64Array(N);
      E = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        const u = 1 - Math.random();
        Z[i] = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
        E[i] = -Math.log(1 - Math.random());
      }
    }

    function calculer() {
      const v = new Float64Array(n + lents);
      for (let i = 0; i < n; i++) v[i] = Math.max(min, mu + sigma * Z[i] + tau * E[i]);
      for (let j = 0; j < lents; j++) v[n + j] = valLent;
      const tri = Float64Array.from(v).sort();
      const N = tri.length;
      let somme = 0;
      const comptes = new Array(nbClasses).fill(0);
      let hors = 0; // temps plus longs que la fin de l'axe, comptés dans les calculs mais pas dessinés
      for (const x of tri) {
        somme += x;
        if (x > max) hors++;
        else comptes[Math.min(nbClasses - 1, Math.floor((x - min) / classe))]++;
      }
      let kMode = 0;
      comptes.forEach((c, k) => { if (c > comptes[kMode]) kMode = k; });
      return {
        n: N,
        lents,
        hors,
        moyenne: somme / N,
        mediane: N % 2 ? tri[(N - 1) / 2] : (tri[N / 2 - 1] + tri[N / 2]) / 2,
        mode: min + (kMode + 0.5) * classe,
        classeModale: [min + kMode * classe, min + (kMode + 1) * classe],
        comptes
      };
    }

    const motAsym = t => (t === 0 ? 'Aucune' : t <= 60 ? 'Légère' : t <= 150 ? 'Modérée' : t <= 240 ? 'Forte' : 'Très forte');

    racine.classList.add('w-serie', 'w-dist');
    racine.innerHTML = `
      <div class="w-indices">
        ${[['moyenne', 'Moyenne'], ['mediane', 'Médiane'], ['mode', 'Mode']].map(([k, lib]) => `
          <button type="button" class="indice" data-k="${k}" aria-pressed="true">
            <span class="indice-tete"><span class="pastille"></span>${lib}<span class="bascule"></span></span>
            <span class="indice-val">–</span>
            ${k === 'mode' ? '<span class="indice-sous"></span>' : ''}
          </button>`).join('')}
      </div>
      <div class="w-graphe">
        <p class="w-graphe-titre">Temps de réaction (ms) · nombre de participants par tranche de ${classe} ms</p>
        <svg class="w-svg" role="img" aria-label="Histogramme des temps de réaction"></svg>
      </div>
      <div class="w-dist-reglages">
        <div class="reglage">
          <div class="reglage-tete"><label for="${uid}">Asymétrie vers les temps lents</label><output for="${uid}"></output></div>
          <input type="range" id="${uid}" min="0" max="${tauMax}" step="10" value="${tau}">
        </div>
        <div class="reglage">
          <span class="reglage-lib">Nombre de participants</span>
          <div class="seg" role="radiogroup" aria-label="Nombre de participants">
            ${tailles.map(t => `<button type="button" role="radio" data-n="${t}">${fmt(t)}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="w-presets" role="group" aria-label="Actions">
        <button type="button" data-lent>Ajouter un participant très lent (${fmt(valLent)}\u00a0ms)</button>
        <button type="button" data-sans-lents>Retirer les participants très lents</button>
        <button type="button" data-tirage>Nouveau tirage</button>
      </div>
      <p class="w-expl w-dist-bilan" aria-live="polite"></p>
      <div class="w-carte w-defis">
        <h3>Défis</h3>
        <ul></ul>
        <p class="total"></p>
      </div>`;

    const svg = racine.querySelector('svg');
    const curseur = racine.querySelector('input[type=range]');
    const sortie = racine.querySelector('output');
    const bilan = racine.querySelector('.w-dist-bilan');
    const btnSansLents = racine.querySelector('[data-sans-lents]');
    const btnLent = racine.querySelector('[data-lent]');
    const gGrille = el('g', { class: 'grille' }, svg);
    const gBarres = el('g', { class: 'barres' }, svg);
    const gAxe = el('g', { class: 'axe' }, svg);
    const gMarq = el('g', { class: 'marq' }, svg);
    const barres = Array.from({ length: nbClasses }, () => el('rect', { class: 'barre' }, gBarres));
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + (cfg.id || 'distribution'));

    let G = {};
    function geometrie() {
      const w = Math.max(260, Math.round(svg.parentElement.clientWidth || 600));
      const gauche = 40;
      const droite = 16;
      G = { w, gauche, pw: w - gauche - droite, hautLib: 3 * 25 + 6, hPlot: w < 480 ? 150 : 190 };
      G.yAxe = G.hautLib + G.hPlot;
      G.h = G.yAxe + 36;
      svg.setAttribute('viewBox', `0 0 ${w} ${G.h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', G.h);
      dessinerAxe();
    }
    const X = v => G.gauche + ((v - min) / (max - min)) * G.pw;

    function dessinerAxe() {
      gAxe.textContent = '';
      el('line', { class: 'axe-ligne', x1: G.gauche - 4, x2: G.gauche + G.pw + 4, y1: G.yAxe, y2: G.yAxe }, gAxe);
      const pasLib = [100, 200, 250, 500].find(p => (p / (max - min)) * G.pw >= 46) || 500;
      for (let v = Math.ceil(min / 100) * 100; v <= max; v += 100) {
        const majeur = v % pasLib === 0;
        el('line', { class: 'axe-tick', x1: X(v), x2: X(v), y1: G.yAxe, y2: G.yAxe + (majeur ? 6 : 3) }, gAxe);
        if (majeur) el('text', { class: 'axe-lib', x: X(v), y: G.yAxe + 21 }, gAxe).textContent = fmt(v);
      }
    }

    // Graduation verticale « ronde » : 1, 2 ou 5 × 10^k
    function pasRond(maxi) {
      const brut = maxi / 3;
      const p10 = Math.pow(10, Math.floor(Math.log10(Math.max(1, brut))));
      return [1, 2, 5, 10].map(k => k * p10).find(p => p >= brut) || p10 * 10;
    }

    function dessiner() {
      const s = calculer();
      const maxi = Math.max(...s.comptes, 1);
      const pas = pasRond(maxi);
      const plafond = Math.ceil(maxi / pas) * pas;
      const Y = c => G.yAxe - (c / plafond) * G.hPlot;

      gGrille.textContent = '';
      for (let c = pas; c <= plafond; c += pas) {
        el('line', { class: 'grille-ligne', x1: G.gauche, x2: G.gauche + G.pw, y1: Y(c), y2: Y(c) }, gGrille);
        el('text', { class: 'axe-lib grille-lib', x: G.gauche - 8, y: Y(c) + 4 }, gGrille).textContent = fmt(c);
      }
      const lb = G.pw / nbClasses;
      s.comptes.forEach((c, k) => {
        const r = barres[k];
        const y = Y(c);
        r.setAttribute('x', G.gauche + k * lb + 0.5);
        r.setAttribute('width', Math.max(1, lb - 1));
        r.setAttribute('y', y);
        r.setAttribute('height', G.yAxe - y);
        r.classList.toggle('modale', visible.mode && min + (k + 0.5) * classe === s.mode);
      });

      W.marqueurs(gMarq, [
        { k: 'moyenne', vals: [s.moyenne], texte: 'Moyenne ' + fmt(Math.round(s.moyenne)), visible: visible.moyenne },
        { k: 'mediane', vals: [s.mediane], texte: 'Médiane ' + fmt(Math.round(s.mediane)), visible: visible.mediane },
        { k: 'mode', vals: [s.mode], texte: 'Mode ≈ ' + fmt(s.mode), visible: visible.mode }
      ], { X, yAxe: G.yAxe, w: G.w });

      racine.querySelectorAll('.indice').forEach(b => {
        const k = b.dataset.k;
        b.querySelector('.indice-val').innerHTML = k === 'mode' ? '≈ ' + msHtml(s.mode) : msHtml(s[k]);
        b.setAttribute('aria-pressed', String(visible[k]));
        b.querySelector('.bascule').textContent = visible[k] ? 'Affichée' : 'Masquée';
      });
      racine.querySelector('.indice-sous').textContent = `barre ${fmt(s.classeModale[0])} à ${fmt(s.classeModale[1])}`;
      sortie.textContent = motAsym(tau);
      racine.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.n === n)));
      btnSansLents.hidden = !lents;
      btnLent.disabled = lents >= MAX_LENTS;

      // Écart calculé sur les valeurs arrondies, celles qu'affichent les indices
      const ecart = Math.round(s.moyenne) - Math.round(s.mediane);
      const constat = `La moyenne est <strong class="c-moyenne">${ms(Math.abs(ecart))}</strong> ${ecart > 0 ? 'au-dessus' : 'en dessous'} de la médiane`;
      let texte;
      if (Math.abs(ecart) < 5) texte = 'La moyenne et la médiane sont presque égales. ' + (!tau && !lents ? `Sans asymétrie ni participant très lent, les temps s'étalent autant d'un côté que de l'autre.` : 'Ici, les temps lents sont trop rares ou trop proches des autres pour tirer nettement la moyenne vers la droite.');
      else if (!tau && !lents) texte = `${constat}. Sans asymétrie ni participant très lent, ce petit écart vient seulement du hasard du tirage. Faites un nouveau tirage pour le voir changer.`;
      else if (ecart < 0) texte = `${constat}. Ici, le hasard du tirage cache l'effet des temps lents, qui tirent d'habitude la moyenne vers la droite. Faites un nouveau tirage pour le voir changer.`;
      else texte = `${constat}, parce que les temps les plus lents la tirent vers la droite. La médiane, elle, ne dépend que du temps du milieu.`;
      if (s.hors) texte += ` ${fmt(s.hors)} participant${s.hors > 1 ? 's ont' : ' a'} mis plus de ${ms(max)} et ${s.hors > 1 ? 'sortent' : 'sort'} du graphique.`;
      bilan.innerHTML = `${fmt(s.n)} participants${lents ? `, dont ${lents} très lent${lents > 1 ? 's' : ''}` : ''}. ${texte}`;
      majDefis(s);
    }

    curseur.addEventListener('input', () => { tau = +curseur.value; dessiner(); });
    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || !racine.contains(b)) return;
      if (b.classList.contains('indice')) visible[b.dataset.k] = !visible[b.dataset.k];
      else if (b.dataset.n) n = +b.dataset.n;
      else if (b.hasAttribute('data-lent')) lents = Math.min(MAX_LENTS, lents + 1);
      else if (b.hasAttribute('data-sans-lents')) lents = 0;
      else if (b.hasAttribute('data-tirage')) tirer();
      else return;
      dessiner();
    });

    tirer();
    geometrie();
    dessiner();
    if (window.ResizeObserver) {
      let largeur = G.w;
      new ResizeObserver(() => {
        const w = Math.round(svg.parentElement.clientWidth);
        if (w && Math.abs(w - largeur) > 1) { largeur = w; geometrie(); dessiner(); }
      }).observe(svg.parentElement);
    }
  };
})();
