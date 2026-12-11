/* « deux-modeles » : un test compare deux modèles. Même étude que « hasard » (20 étudiants sans écran au lit,
   20 avec, W.infEtude). Modèle 1 : on prédit le même sommeil pour tous, la moyenne des 40. Modèle 2 : on prédit
   la moyenne du groupe de l'étudiant. L'erreur d'un étudiant est l'écart entre son sommeil et la prédiction,
   l'erreur totale additionne les carrés de ces écarts. Le modèle 2 ne fait jamais pire que le modèle 1, même
   quand les deux groupes viennent de la même population : la question est de savoir si la baisse dépasse ce que
   le hasard produit. Le second graphique simule des études sans aucune différence (deux groupes de 20 tirés
   parmi les 5 000 étudiants de W.infPopulation) et place la baisse d'erreur de chacune.
   Avec deux groupes de 20, baisse = 10 × écart² : 0,3 h → 0,9 ; 0,9 h → 8,1 ; 1,2 h → 14,4 h². Erreur totale du
   modèle 1 : 52,4 ; 59,6 ; 65,9. Du modèle 2 : 51,5. La p-valeur est celle de « hasard » (même ordre d'écarts).
   Contenu : <div data-widget="deux-modeles" data-config='{"id": "deux-modeles"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const N = 20, MAX = 1000;
  const ECARTS = [0.3, 0.9, 1.2];
  const f = d => v => v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const f1 = f(1), f2 = f(2), f3 = f(3);
  const ss = (v, m) => v.reduce((s, x) => s + (x - m) ** 2, 0);
  const erreurs = (a, b) => {
    const t = a.concat(b);
    return { tous: ss(t, W.infMoyenne(t)), groupes: ss(a, W.infMoyenne(a)) + ss(b, W.infMoyenne(b)) };
  };

  W['deux-modeles'] = function (racine, cfg) {
    const el = W.svg;
    const { pop } = W.infPopulation();
    let k = 1, modele = 1, traits = false, baisses = [], nouveaux = 0, compatible = false, grand = false;
    const vus = new Set();

    const DEFIS = [
      { id: 'six', texte: 'Regardez l’erreur totale des deux prédictions pour chacun des trois écarts observés.', test: () => vus.size === 2 * ECARTS.length },
      { id: 'hasard', texte: 'Obtenez, par le seul hasard, une baisse d’erreur d’au moins 4 h².', test: () => grand },
      { id: 'compat', texte: 'Avec au moins 200 études simulées, trouvez l’écart observé dont la baisse d’erreur n’a rien de surprenant.', test: () => compatible }
    ];

    racine.classList.add('w-tir', 'w-hasard', 'w-deux');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-m">Je prédis le sommeil d'un étudiant…</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-m">
            <button type="button" role="radio" data-modele="1" aria-checked="true">Même prédiction pour tous</button>
            <button type="button" role="radio" data-modele="2" aria-checked="false">Selon le groupe</button>
          </div>
        </div>
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-e">Écart observé dans l'étude</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-e">${ECARTS.map((e, i) =>
            `<button type="button" role="radio" data-ecart="${i}" aria-checked="${i === k}">${f1(e)} h</button>`).join('')}</div>
        </div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">Chaque point est un étudiant. Le trait vertical est la prédiction.</p><svg class="w-svg" role="img"></svg>
        <label class="dm-traits"><input type="checkbox" data-traits> Montrer l'erreur de chaque étudiant</label></div>
      <div class="w-graphe dm-barres"><p class="w-graphe-titre">Erreur totale : plus la barre est courte, mieux la prédiction marche</p>
        <div class="dm-barre" data-b="1"><span>Même prédiction pour tous</span><i><b></b></i><em></em></div>
        <div class="dm-barre" data-b="2"><span>Prédiction selon le groupe</span><i><b></b></i><em></em></div></div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Erreur totale<span class="bascule" data-v="modele"></span></span><span class="indice-val" data-v="err"></span></div>
        <div class="indice tir-ind"><span class="indice-tete">Baisse d'erreur<span class="bascule">avec le groupe, en moins</span></span><span class="indice-val" data-v="baisse"></span></div>
        <div class="indice tir-ind"><span class="indice-tete">p-valeur estimée<span class="bascule" data-v="sur"></span></span><span class="indice-val" data-v="p">–</span></div>
      </div>
      <p class="w-expl inf-amorce">Le modèle 2 fait toujours un peu mieux, même sans vraie différence. Pour savoir si sa baisse d'erreur compte, on simule des études où les deux groupes viennent de la même population. Chaque point du graphique suivant est la baisse d'erreur d'une de ces études.</p>
      <div class="qt-reglages">
        <button type="button" class="btn primaire" data-simuler="1">Simuler une étude</button>
        <button type="button" class="btn secondaire" data-simuler="100">Simuler 100 fois</button>
        <button type="button" class="btn-lien ec-effacer" data-effacer>Tout effacer</button>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre" data-t="2"></p><svg class="w-svg" role="img"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const [s1, s2] = racine.querySelectorAll('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const v = nom => racine.querySelector(`[data-v="${nom}"]`);
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const hDots = G => (G.etroit ? 58 : 54);
    const G1 = W.infGraphe([s1], { min: 4, max: 10, etiquettes: 0, hPlot: G => 2 * (22 + hDots(G)) + 34 });
    const G2 = W.infGraphe([s2], { min: 0, max: 16, etiquettes: 3 });
    const donnees = () => { const e = W.infEtude(ECARTS[k]); return { e, M: W.infMoyenne(e.sans.concat(e.avec)), ...erreurs(e.sans, e.avec) }; };

    // ---------- Graphique 1 : les erreurs de chaque étudiant ----------
    function etude() {
      s1.textContent = '';
      const G = G1, h = hDots(G), p01 = G.pw / 60, pas = Math.ceil(11 / p01) * p01;
      const { e, M } = donnees();
      const groupes = [
        { nom: 'Sans écran au lit', classe: 'gx-aucune', v: e.sans },
        { nom: 'Écran au lit', classe: 'gx-classique', v: e.avec }
      ];
      const hauts = [G.hautLib, G.hautLib + 22 + h + 34];
      const bases = hauts.map(t => t + 22 + h);
      const preds = groupes.map(g => (modele === 1 ? M : W.infMoyenne(g.v)));
      groupes.forEach((g, i) => {
        const gg = el('g', { class: 'hs-rang ' + g.classe }, s1);
        el('text', { class: 'hs-nom', x: G.px, y: hauts[i] + 14 }, gg).textContent = g.nom;
        el('text', { class: 'hs-moy-lib', x: G.px + G.pw, y: hauts[i] + 14 }, gg).textContent = `prédiction ${f2(preds[i])} h`;
        if (i === 0) el('line', { class: 'gx-repere', x1: G.px - 8, x2: G.px + G.pw + 8, y1: bases[0], y2: bases[0] }, gg);
        if (modele === 2) el('line', { class: 'hs-moy', x1: G.X(preds[i]), x2: G.X(preds[i]), y1: hauts[i] + 20, y2: bases[i] }, gg);
        const pts = W.infPoints(gg, G, g.v, { rMax: 7, pasFixe: pas, y: bases[i], h });
        if (traits) [...pts.children].forEach(c => pts.parentNode.insertBefore(
          el('line', { class: 'dm-err', x1: c.getAttribute('cx'), x2: G.X(preds[i]), y1: c.getAttribute('cy'), y2: c.getAttribute('cy') }), pts));
      });
      if (modele === 1) el('line', { class: 'dm-tous', x1: G.X(M), x2: G.X(M), y1: hauts[0] + 20, y2: bases[1] }, s1);
      W.infAxe(s1, G, { pas: 0.5, pasLib: 1, nom: 'heures de sommeil par nuit' });
      s1.setAttribute('aria-label', (modele === 1 ? 'Même prédiction pour tous. ' : 'Prédiction selon le groupe. ') + (modele === 1
        ? `Prédiction de ${f2(M)} heures pour tous les étudiants.`
        : `Prédiction de ${f2(preds[0])} heures sans écran au lit et de ${f2(preds[1])} heures avec écran.`));
    }

    // ---------- Graphique 2 : les baisses d'erreur produites par le seul hasard ----------
    function simulees(obs) {
      s2.textContent = '';
      const G = G2, n = baisses.length;
      racine.querySelector('[data-t="2"]').textContent = n
        ? `Si le hasard seul jouait : la baisse d'erreur de ${n} étude${n > 1 ? 's' : ''} simulée${n > 1 ? 's' : ''}, un point par étude`
        : 'Si le hasard seul jouait : un point par étude simulée';
      const p95 = n >= 100 ? [...baisses].sort((a, b) => a - b)[Math.ceil(n * 0.95) - 1] : null;
      if (p95 !== null) el('rect', { class: 'tir-zone', x: G.X(0), width: G.X(p95) - G.X(0), y: G.hautLib - 6, height: G.yAxe - G.hautLib + 6 }, s2);
      W.infAxe(s2, G, { pas: 1, pasLib: 2, nom: 'baisse de l’erreur totale (h²)' });
      const gm = el('g', { class: 'marq' }, s2);
      if (n) W.infPoints(s2, G, baisses, { rMax: 6, anim: n - nouveaux, dernier: n - 1, classePoint: i => (baisses[i] >= obs - 1e-9 ? 'loin' : '') });
      else W.infVide(s2, G, 'Chaque étude simulée ajoutera ici un point');
      W.marqueurs(gm, [
        { k: 'mediane', vals: [0], texte: 'Aucune baisse', visible: true },
        { k: 'mode', vals: p95 === null ? [] : [p95], texte: '95 % des baisses dues au hasard', visible: p95 !== null },
        { k: 'moyenne', vals: [obs], texte: `Baisse observée ${f1(obs)} h²`, visible: true }
      ], { X: G.X, yAxe: G.yAxe, w: G.w });
      s2.setAttribute('aria-label', n ? `${n} baisses d'erreur d'études simulées sans aucune différence dans la population.` : 'Aucune étude simulée pour le moment.');
    }

    function panneaux(d) {
      const n = baisses.length, obs = d.tous - d.groupes;
      const loin = baisses.filter(b => b >= obs - 1e-9).length, p = loin / n;
      vus.add(k + '-' + modele);
      if (n >= 200 && p >= 0.05) compatible = true;
      const max = 66;
      [[1, d.tous], [2, d.groupes]].forEach(([m, e]) => {
        const r = racine.querySelector(`[data-b="${m}"]`);
        r.classList.toggle('actif', m === modele);
        r.querySelector('b').style.width = (100 * e / max) + '%';
        r.querySelector('em').textContent = f1(e) + ' h²';
      });
      v('modele').textContent = modele === 1 ? 'même prédiction' : 'selon le groupe';
      v('err').textContent = f1(modele === 1 ? d.tous : d.groupes) + ' h²';
      v('baisse').textContent = modele === 1 ? '–' : f1(obs) + ' h²';
      v('p').textContent = n < 20 ? '–' : loin ? f3(p) : '< ' + f3(1 / n);
      v('sur').textContent = n ? `${loin} sur ${n.toLocaleString('fr-FR')}` : '';
      racine.querySelectorAll('[data-simuler]').forEach(b => { b.disabled = n >= MAX; });

      let t;
      if (!n) {
        t = modele === 1
          ? `On répond <strong>${f2(d.M)}&nbsp;h</strong> pour tout le monde, la moyenne des 40 étudiants. Beaucoup d'étudiants dorment bien plus ou bien moins, donc l'erreur est grande. Cochez « Montrer l'erreur » pour la voir, puis passez à « Selon le groupe ».`
          : `On répond la moyenne du groupe de l'étudiant. La barre de l'erreur totale raccourcit, de ${f1(d.tous)} à ${f1(d.groupes)}, soit <strong>${f1(obs)}&nbsp;h² de moins</strong>. Est-ce plus que ce que le hasard donnerait&nbsp;? Simulez des études où les deux groupes sont identiques dans la population.`;
      } else if (n < 100) {
        t = `Dans cette étude simulée, les deux groupes sont identiques dans la population, et pourtant tenir compte du groupe fait baisser l'erreur de <strong>${f1(baisses[n - 1])}&nbsp;h²</strong>. Il y a toujours une petite baisse, parce que les moyennes des groupes s'ajustent au hasard du tirage.`
          + (n < 5 ? ' Simulez-en d\'autres.' : ' Cliquez sur « Simuler 100 fois » pour voir ce que le hasard seul produit.');
      } else {
        t = `Sur ${n.toLocaleString('fr-FR')} études où seul le hasard joue, ${loin ? (loin === 1 ? 'une seule donne' : loin + ' donnent') : 'aucune ne donne'} une baisse d'erreur au moins aussi grande que ${f1(obs)}&nbsp;h²${loin ? ' (points orange)' : ''}. La p-valeur ${loin ? 'vaut donc environ <strong>' + f3(p) : 'est donc inférieure à <strong>' + f3(1 / n)}</strong>.`;
        const se = Math.sqrt(Math.max(p, 1 / n) * (1 - p) / n);
        if (Math.abs(p - 0.05) < 2 * se) t += ' C\'est trop proche de 5&nbsp;% pour trancher. Simulez encore pour préciser l\'estimation.';
        else if (p < 0.05) t += ' C\'est moins que le seuil de 5&nbsp;%. Tenir compte du groupe réduit l\'erreur bien plus que le hasard ne le ferait, donc on le retient.';
        else t += ' C\'est plus que le seuil de 5&nbsp;%. Le hasard seul réduit souvent l\'erreur autant. On garde la réponse simple, la même pour tous.';
        if (vus.size < 2 * ECARTS.length) t += ' Changez l\'écart observé ou la prédiction. Les études simulées restent les mêmes.';
      }
      if (n >= MAX) t += ` Vous avez atteint ${MAX.toLocaleString('fr-FR')} études simulées, le maximum.`;
      verdict.innerHTML = t;
      majDefis();
    }

    function dessiner() {
      const d = donnees();
      etude();
      simulees(d.tous - d.groupes);
      panneaux(d);
      nouveaux = 0;
    }

    function simuler() {
      const a = W.infTirer(pop, 2 * N), e = erreurs(a.slice(0, N), a.slice(N));
      baisses.push(e.tous - e.groupes);
      if (e.tous - e.groupes >= 4) grand = true;
    }

    racine.addEventListener('change', ev => {
      if (ev.target.matches('[data-traits]')) { traits = ev.target.checked; dessiner(); }
    });
    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-ecart], [data-modele]');
      if (t) {
        const nouveau = +(t.dataset.ecart ?? t.dataset.modele);
        if (nouveau === (t.dataset.ecart !== undefined ? k : modele)) return;
        if (t.dataset.ecart !== undefined) k = nouveau; else modele = nouveau;
        t.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b === t)));
        return dessiner();
      }
      const b = ev.target.closest('[data-simuler]');
      if (b) {
        const avant = baisses.length;
        for (let j = 0; j < +b.dataset.simuler && baisses.length < MAX; j++) simuler();
        nouveaux = baisses.length - avant;
        dessiner();
      } else if (ev.target.closest('[data-effacer]')) {
        baisses = [];
        dessiner();
      }
    });

    G1.suivre(() => { G2.mesurer(); dessiner(); });
  };
})();
