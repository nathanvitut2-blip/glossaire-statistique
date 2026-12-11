/* « hasard » : ce que fait un test. Une étude compare le sommeil de 20 étudiants sans écran au lit et de 20
   étudiants qui regardent un écran au lit (données inventées). Le hasard seul pourrait-il produire l'écart
   observé ? On simule des études où il n'y a aucune différence dans la population : les deux groupes de 20
   sont tirés parmi les mêmes 5 000 étudiants (W.infPopulation). Chaque point du second graphique est
   l'écart entre les deux moyennes d'une étude simulée. La part des écarts au moins aussi grands que
   l'écart observé, dans un sens ou dans l'autre, estime la p-valeur (test bilatéral).
   Chiffres (écart-type de la population 1,14 h, donc écart-type des écarts 0,36 h) : p ≈ 0,41 pour 0,3 h,
   0,013 pour 0,9 h, 0,001 pour 1,2 h. Le t de Student sur les deux groupes donne 0,42, 0,019 et 0,002.
   Les études simulées ne dépendent pas de l'écart observé : on les garde quand on le change.
   Contenu : <div data-widget="hasard" data-config='{"id": "hasard-ecrans"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const N = 20, MAX = 1000;
  const ECARTS = [0.3, 0.9, 1.2];
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  const f3 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  W.hasard = function (racine, cfg) {
    const el = W.svg;
    const { pop } = W.infPopulation();
    let k = 1, ecarts = [], nouveaux = 0;
    const vus = new Set(), fait = { grand: false, uneHeure: false };
    const obs = () => ECARTS[k];

    const DEFIS = [
      { id: 'grand', texte: 'Obtenez, par le seul hasard, un écart d’au moins 0,6\u00a0h entre les deux groupes.', test: () => fait.grand },
      { id: 'heure', texte: 'Obtenez, par le seul hasard, un écart d’au moins 1\u00a0h. Combien d’études faut-il\u00a0?', test: () => fait.uneHeure },
      { id: 'trois', texte: 'Regardez les trois écarts observés, avec au moins 200 études simulées.', test: () => vus.size === ECARTS.length }
    ];

    racine.classList.add('w-tir', 'w-hasard');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-e">Écart observé dans l'étude</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-e">${ECARTS.map((e, i) =>
            `<button type="button" role="radio" data-ecart="${i}" aria-checked="${i === k}">${f1(e)} h</button>`).join('')}</div>
        </div>
        <button type="button" class="btn primaire" data-simuler="1">Simuler une étude</button>
        <button type="button" class="btn secondaire" data-simuler="100">Simuler 100 fois</button>
        <button type="button" class="btn-lien ec-effacer" data-effacer>Tout effacer</button>
      </div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Écart observé<span class="bascule">dans l'étude</span></span><span class="indice-val" data-v="obs"></span></div>
        <div class="indice tir-ind"><span class="indice-tete">Études simulées<span class="bascule">hasard seul</span></span><span class="indice-val" data-v="n">0</span></div>
        <div class="indice tir-ind"><span class="indice-tete">p-valeur estimée<span class="bascule" data-v="sur"></span></span><span class="indice-val" data-v="p">–</span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">L'étude réalisée : 20 étudiants par groupe, un point par étudiant</p><svg class="w-svg" role="img"></svg></div>
      <p class="w-expl inf-amorce">Et si l'écran ne changeait rien ? Pour le savoir, on simule des études où les deux groupes viennent de la même population, sans aucune différence. Chaque point du graphique suivant est l'écart d'une de ces études. On regarde ensuite si l'écart de la vraie étude se perd parmi eux.</p>
      <div class="w-graphe"><p class="w-graphe-titre" data-t="2"></p><svg class="w-svg" role="img"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const [s1, s2] = racine.querySelectorAll('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const hDots = G => (G.etroit ? 58 : 54);
    const G1 = W.infGraphe([s1], { min: 4, max: 10, etiquettes: 0, hPlot: G => 2 * (22 + hDots(G)) + 34 });
    const G2 = W.infGraphe([s2], { min: -1.5, max: 1.5, etiquettes: 3 });

    // ---------- Graphique 1 : les deux groupes de l'étude réalisée ----------
    function etude() {
      s1.textContent = '';
      const G = G1, h = hDots(G), p01 = G.pw / 60, pas = Math.ceil(11 / p01) * p01;
      const groupes = [
        { nom: 'Sans écran au lit', classe: 'gx-aucune', v: W.infEtude(0).sans },
        { nom: 'Écran au lit', classe: 'gx-classique', v: W.infEtude(obs()).avec }
      ];
      const hauts = [G.hautLib, G.hautLib + 22 + h + 34];
      const bases = hauts.map(t => t + 22 + h);
      const moys = groupes.map(g => W.infMoyenne(g.v));
      groupes.forEach((g, i) => {
        const gg = el('g', { class: 'hs-rang ' + g.classe }, s1);
        el('text', { class: 'hs-nom', x: G.px, y: hauts[i] + 14 }, gg).textContent = g.nom;
        el('text', { class: 'hs-moy-lib', x: G.px + G.pw, y: hauts[i] + 14 }, gg).textContent = `moyenne ${f1(moys[i])} h`;
        if (i === 0) el('line', { class: 'gx-repere', x1: G.px - 8, x2: G.px + G.pw + 8, y1: bases[0], y2: bases[0] }, gg);
        el('line', { class: 'hs-moy', x1: G.X(moys[i]), x2: G.X(moys[i]), y1: hauts[i] + 20, y2: bases[i] }, gg);
        W.infPoints(gg, G, g.v, { rMax: 7, pasFixe: pas, y: bases[i], h });
      });
      // L'écart entre les deux moyennes, en orange, comme dans le second graphique
      const x0 = G.X(moys[0]), x1 = G.X(moys[1]), yb = bases[0] + 19;
      el('path', { class: 'hs-ecart', d: `M${x0},${bases[0] + 3}V${yb}H${x1}V${hauts[1] + 20}` }, s1);
      const lib = el('text', { class: 'hs-ecart-lib', x: (x0 + x1) / 2, y: yb - 5 }, s1);
      lib.textContent = `écart ${f1(moys[0] - moys[1])} h`;
      W.infAxe(s1, G, { pas: 0.5, pasLib: 1, nom: 'heures de sommeil par nuit' });
      s1.setAttribute('aria-label', `Sans écran au lit : moyenne ${f1(moys[0])} heures. Écran au lit : moyenne ${f1(moys[1])} heures. Écart : ${f1(moys[0] - moys[1])} heure.`);
    }

    // ---------- Graphique 2 : les écarts produits par le seul hasard ----------
    function simulees() {
      s2.textContent = '';
      const G = G2, n = ecarts.length, o = obs();
      racine.querySelector('[data-t="2"]').textContent = n
        ? `Si le hasard seul jouait : l'écart de ${n} étude${n > 1 ? 's' : ''} simulée${n > 1 ? 's' : ''}, un point par étude`
        : 'Si le hasard seul jouait : un point par étude simulée';
      const z = n >= 100 ? W.infZone95(ecarts) : null;
      if (z) el('rect', { class: 'tir-zone', x: G.X(z.bas), width: G.X(z.haut) - G.X(z.bas), y: G.hautLib - 6, height: G.yAxe - G.hautLib + 6 }, s2);
      W.infAxe(s2, G, { pas: 0.25, pasLib: 0.5, nom: 'écart entre les deux moyennes (h)' });
      const gm = el('g', { class: 'marq' }, s2);
      if (n) W.infPoints(s2, G, ecarts, { rMax: 6, anim: n - nouveaux, dernier: n - 1, classePoint: i => (Math.abs(ecarts[i]) >= o - 1e-9 ? 'loin' : '') });
      else W.infVide(s2, G, 'Chaque étude simulée ajoutera ici un point');
      W.marqueurs(gm, [
        { k: 'mediane', vals: [0], texte: 'Aucune différence', visible: true },
        { k: 'mode', vals: z ? [z.bas, z.haut] : [], texte: '95 % des écarts dus au hasard', visible: !!z },
        { k: 'moyenne', vals: [-o, o], texte: `Écart observé ± ${f1(o)} h`, visible: true }
      ], { X: G.X, yAxe: G.yAxe, w: G.w });
      s2.setAttribute('aria-label', n
        ? `${n} écarts d'études simulées sans aucune différence dans la population, centrés sur 0.` + (z ? ` 95 % entre ${f1(z.bas)} et ${f1(z.haut)} heure.` : '')
        : 'Aucune étude simulée pour le moment.');
    }

    function panneaux() {
      const n = ecarts.length, o = obs();
      const loin = ecarts.filter(e => Math.abs(e) >= o - 1e-9).length;
      const p = loin / n;
      if (n >= 200) vus.add(k);
      racine.querySelector('[data-v="obs"]').textContent = f1(o) + ' h';
      racine.querySelector('[data-v="n"]').textContent = n.toLocaleString('fr-FR');
      racine.querySelector('[data-v="p"]').textContent = n < 20 ? '–' : loin ? f3(p) : '< ' + f3(1 / n);
      racine.querySelector('[data-v="sur"]').textContent = n ? `${loin} sur ${n.toLocaleString('fr-FR')}` : '';
      racine.querySelectorAll('[data-simuler]').forEach(b => { b.disabled = n >= MAX; });

      let t;
      const d = n ? ecarts[n - 1] : 0;
      if (!n) {
        t = `Dans l'étude réalisée, les étudiants sans écran au lit dorment <strong>${f1(o)}&nbsp;h de plus</strong> que les autres. Le hasard du tirage pourrait-il, à lui seul, produire un tel écart&nbsp;? Simulez une étude où il n'y a aucune différence dans la population, en tirant les deux groupes de 20 parmi les mêmes 5&nbsp;000 étudiants.`;
      } else if (n < 100) {
        t = `<strong>Dans cette étude simulée, l'écart vaut ${f1(Math.abs(d))}&nbsp;h</strong>, alors que les deux groupes viennent de la même population. C'est la variabilité d'échantillonnage, vue dans la notion « À quoi sert l'inférence ? ».`
          + (n < 5 ? ' Simulez-en d\'autres.' : ' Cliquez sur « Simuler 100 fois » pour voir quels écarts le hasard seul produit.');
      } else {
        t = `Sur ${n.toLocaleString('fr-FR')} études où seul le hasard joue, ${loin ? (loin === 1 ? 'une seule donne' : loin + ' donnent') : 'aucune ne donne'} un écart au moins aussi grand que ${f1(o)}&nbsp;h, dans un sens ou dans l'autre${loin ? ' (points orange)' : ''}. La p-valeur ${loin ? 'vaut donc environ <strong>' + f3(p) : 'est donc inférieure à <strong>' + f3(1 / n)}</strong>.`;
        const se = Math.sqrt(Math.max(p, 1 / n) * (1 - p) / n);
        if (Math.abs(p - 0.05) < 2 * se) t += ' C\'est trop proche de 5&nbsp;% pour trancher. Simulez encore pour préciser l\'estimation.';
        else if (p < 0.05) t += ' C\'est moins que le seuil de 5&nbsp;%. Un écart au moins aussi grand serait rare si le hasard seul jouait. On rejette l\'hypothèse nulle, et l\'on dit que l\'écart est <strong>significatif</strong>.';
        else t += ' C\'est plus que le seuil de 5&nbsp;%. Le hasard seul produit assez souvent un écart au moins aussi grand. On ne rejette pas l\'hypothèse nulle. Cela ne prouve pas pour autant qu\'il n\'y a aucune différence.';
        if (vus.size < ECARTS.length) t += ' Changez l\'écart observé. Les études simulées restent les mêmes, seule la comparaison change.';
      }
      if (n >= MAX) t += ` Vous avez atteint ${MAX.toLocaleString('fr-FR')} études simulées, le maximum.`;
      verdict.innerHTML = t;
      majDefis();
    }

    function dessiner() { etude(); simulees(); panneaux(); nouveaux = 0; }

    function simuler() {
      const a = W.infTirer(pop, 2 * N);
      const e = W.infMoyenne(a.slice(0, N)) - W.infMoyenne(a.slice(N));
      ecarts.push(e);
      if (Math.abs(e) >= 0.6) fait.grand = true;
      if (Math.abs(e) >= 1) fait.uneHeure = true;
    }

    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-ecart]');
      if (t) {
        if (+t.dataset.ecart === k) return;
        k = +t.dataset.ecart;
        racine.querySelectorAll('[data-ecart]').forEach(b => b.setAttribute('aria-checked', String(b === t)));
        return dessiner();
      }
      const b = ev.target.closest('[data-simuler]');
      if (b) {
        const avant = ecarts.length;
        for (let j = 0; j < +b.dataset.simuler && ecarts.length < MAX; j++) simuler();
        nouveaux = ecarts.length - avant;
        dessiner();
      } else if (ev.target.closest('[data-effacer]')) {
        ecarts = [];
        dessiner();
      }
    });

    G1.suivre(() => { G2.mesurer(); dessiner(); });
  };
})();
