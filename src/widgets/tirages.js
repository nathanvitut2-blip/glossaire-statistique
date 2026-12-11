/* « tirages » : un échantillon face à la population, puis la même étude refaite des centaines de fois.
   Même langage visuel que « serie-points » (notion moyenne, médiane, mode) : cartes de chiffres, un point par
   valeur, étiquettes arrondies sur les lignes (W.marqueurs), graphique dessiné à la largeur réelle.
   Couleurs : population en sarcelle (tirets), échantillons en orange, zone des 95 % en violet.
     Graphique 1 : les étudiants du dernier échantillon, un point par étudiant.
     Graphique 2 : les moyennes de tous les échantillons de la taille choisie, un point par échantillon.
     « Vos résultats » : la largeur de la zone des 95 % pour chaque taille déjà essayée (10, 40, 160).
   Population : W.infPopulation() (09-inference.js), les 5 000 mêmes étudiants dans toute la partie.
   Contenu : <div data-widget="tirages" data-config='{"id": "tirages-sommeil"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const TAILLES = [10, 40, 160];
  const A0 = 4, A1 = 10;              // bornes de l'axe, en heures
  const MAX_MOY = 500;                // moyennes gardées par taille
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const signe = v => { const a = Math.round(v * 10) / 10; return (a > 0 ? '+' : a < 0 ? '−' : '') + f1(Math.abs(a)); };

  W.tirages = function (racine, cfg) {
    const el = W.svg;
    const { pop, moyenne: vraie } = W.infPopulation();
    let k = 1, moyennes = [], ech = null, nouveaux = 0;
    const res = [null, null, null];     // zone des 95 % trouvée pour chaque taille
    const fait = { loin: false, pile: false };

    const DEFIS = [
      { id: 'pile', texte: 'Trouvez un échantillon de 10 étudiants dont la moyenne tombe à moins de 0,05 h de celle de la population.', test: () => fait.pile },
      { id: 'loin', texte: 'Trouvez un échantillon de 10 étudiants dont la moyenne s’écarte d’au moins 0,6 h de celle de la population.', test: () => fait.loin },
      { id: 'trois', texte: 'Remplissez les trois lignes de « Vos résultats ».', test: () => res.every(Boolean) }
    ];

    racine.classList.add('w-tir');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-n">Étudiants interrogés</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-n">${TAILLES.map((n, i) =>
            `<button type="button" role="radio" data-taille="${i}" aria-checked="${i === k}">${n}</button>`).join('')}</div>
        </div>
        <button type="button" class="btn primaire" data-tirer="1">Interroger un échantillon</button>
        <button type="button" class="btn secondaire" data-tirer="100">Refaire 100 fois</button>
        <button type="button" class="btn-lien ec-effacer" data-effacer>Tout effacer</button>
      </div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="mediane"><span class="indice-tete"><span class="pastille"></span>Population<span class="bascule">5 000 étudiants</span></span><span class="indice-val">${f1(vraie)} h</span></div>
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Cet échantillon<span class="bascule" data-v="ecart"></span></span><span class="indice-val" data-v="ech">–</span></div>
        <div class="indice tir-ind"><span class="indice-tete">Échantillons tirés</span><span class="indice-val" data-v="nb">0</span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre" data-t="1"></p><svg class="w-svg" role="img"></svg></div>
      <div class="w-graphe"><p class="w-graphe-titre" data-t="2"></p><svg class="w-svg" role="img"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-bas">
        <div class="w-carte tir-res">
          <h3>Vos résultats</h3>
          <p class="w-expl">Largeur de la zone où tombent 95&nbsp;% des moyennes, selon le nombre d'étudiants interrogés.</p>
          <ul></ul>
        </div>
        <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>
      </div>`;

    const [s1, s2] = racine.querySelectorAll('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const ulRes = racine.querySelector('.tir-res ul');
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);

    const G = W.infGraphe([s1, s2], { min: A0, max: A1 });
    const axe = sv => W.infAxe(sv, G, { pas: 0.5, pasLib: 1, nom: 'heures de sommeil par nuit' });

    const zone95 = () => (moyennes.length < 100 ? null : W.infZone95(moyennes));

    // ---------- Dessin ----------
    function dessiner() {
      const n = TAILLES[k], z = zone95();
      if (z) res[k] = z;

      // Graphique 1 : le dernier échantillon
      s1.textContent = '';
      racine.querySelector('[data-t="1"]').textContent = ech
        ? `Le dernier échantillon : ${n} étudiants, un point par étudiant`
        : `Un échantillon de ${n} étudiants, un point par étudiant`;
      axe(s1);
      const g1 = el('g', { class: 'marq' }, s1);
      if (ech) {   // une colonne par dixième d'heure, ou par groupe de dixièmes sur un écran étroit
        const p01 = G.pw / ((A1 - A0) * 10);
        W.infPoints(s1, G, ech.valeurs, { rMax: 9, anim: nouveaux ? 0 : Infinity, pasFixe: Math.ceil(11 / p01) * p01 });
      }
      else W.infVide(s1, G, 'Cliquez sur « Interroger un échantillon »');
      W.marqueurs(g1, [
        { k: 'mediane', vals: [vraie], texte: `Population ${f1(vraie)} h`, visible: true },
        { k: 'moyenne', vals: ech ? [ech.m] : [], texte: ech ? `Cet échantillon ${f1(ech.m)} h` : '', visible: !!ech }
      ], { X: G.X, yAxe: G.yAxe, w: G.w });

      // Graphique 2 : une moyenne par échantillon
      s2.textContent = '';
      racine.querySelector('[data-t="2"]').textContent = moyennes.length
        ? `Les moyennes de ${moyennes.length} échantillon${moyennes.length > 1 ? 's' : ''} de ${n} étudiants, un point par échantillon`
        : `Les moyennes des échantillons de ${n} étudiants, un point par échantillon`;
      if (z) el('rect', { class: 'tir-zone', x: G.X(z.bas), width: Math.max(2, G.X(z.haut) - G.X(z.bas)), y: G.hautLib - 6, height: G.yAxe - G.hautLib + 6 }, s2);
      axe(s2);
      const g2 = el('g', { class: 'marq' }, s2);
      if (moyennes.length) W.infPoints(s2, G, moyennes, { classe: 'orange', anim: moyennes.length - nouveaux, dernier: moyennes.length - 1 });
      else W.infVide(s2, G, 'Chaque échantillon interrogé ajoutera ici un point');
      W.marqueurs(g2, [
        { k: 'mediane', vals: [vraie], texte: `Population ${f1(vraie)} h`, visible: true },
        { k: 'mode', vals: z ? [z.bas, z.haut] : [], texte: z ? `95 % des moyennes : de ${f1(z.bas)} à ${f1(z.haut)} h` : '', visible: !!z }
      ], { X: G.X, yAxe: G.yAxe, w: G.w });

      s1.setAttribute('aria-label', ech
        ? `Échantillon de ${n} étudiants : moyenne ${f1(ech.m)} heures. Population : ${f1(vraie)} heures.`
        : `Aucun échantillon. Population : ${f1(vraie)} heures.`);
      s2.setAttribute('aria-label', moyennes.length
        ? `${moyennes.length} moyennes d'échantillons de ${n} étudiants.` + (z ? ` 95 % entre ${f1(z.bas)} et ${f1(z.haut)} heures.` : '')
        : 'Aucune moyenne pour le moment.');
      nouveaux = 0;
      panneaux(z);
    }

    function panneaux(z) {
      const n = TAILLES[k];
      racine.querySelector('[data-v="ech"]').textContent = ech ? f1(ech.m) + ' h' : '–';
      racine.querySelector('[data-v="ecart"]').textContent = ech ? `écart ${signe(ech.m - vraie)} h` : '';
      racine.querySelector('[data-v="nb"]').textContent = moyennes.length;
      racine.querySelectorAll('[data-tirer]').forEach(b => { b.disabled = moyennes.length >= MAX_MOY; });

      const pct = v => ((v - A0) / (A1 - A0) * 100).toFixed(2) + '%';
      ulRes.innerHTML = TAILLES.map((t, i) => {
        const z2 = res[i];
        return `<li class="${i === k ? 'actif' : ''}"><span class="tir-res-n">${t} étudiants</span>
          <span class="tir-piste"><i style="left:${pct(vraie)}"></i>${z2 ? `<b style="left:${pct(z2.bas)};width:${pct(A0 + z2.haut - z2.bas)}"></b>` : ''}</span>
          <span class="tir-res-v">${z2 ? f1(z2.haut - z2.bas) + '&nbsp;h' : '<em>à faire</em>'}</span></li>`;
      }).join('');

      let t;
      if (!ech) {
        t = `Les 5&nbsp;000 étudiants dorment en moyenne <strong>${f1(vraie)}&nbsp;h</strong>. Une vraie recherche n'en interroge qu'une partie. Cliquez sur « Interroger un échantillon ».`;
      } else {
        const e = ech.m - vraie;
        t = `<strong>Ces ${n} étudiants dorment en moyenne ${f1(ech.m)}&nbsp;h</strong>, ${Math.abs(e) < 0.05 ? 'presque exactement comme la population.' : `soit ${f1(Math.abs(e))}&nbsp;h ${e > 0 ? 'de plus' : 'de moins'} que la population. Cet écart vient du seul hasard du tirage.`}`;
        if (moyennes.length < 5) t += ' Interrogez d\'autres échantillons : la moyenne change à chaque fois, et chacune s\'ajoute en point au second graphique.';
        else if (!z) t += ' Cliquez sur « Refaire 100 fois » pour voir où tombent les moyennes quand on refait l\'étude un grand nombre de fois.';
        else {
          t += ` Sur ${moyennes.length} échantillons, 95&nbsp;% des moyennes tombent entre <strong>${f1(z.bas)} et ${f1(z.haut)}&nbsp;h</strong> (zone violette).`;
          if (res.every(Boolean)) t += ` Avec 10 étudiants, cette zone fait ${f1(res[0].haut - res[0].bas)}&nbsp;h de large. Avec 40, ${f1(res[1].haut - res[1].bas)}&nbsp;h. Avec 160, ${f1(res[2].haut - res[2].bas)}&nbsp;h. Chaque fois que l'on interroge quatre fois plus d'étudiants, elle est environ divisée par deux.`;
          else t += ` Choisissez maintenant ${TAILLES.filter((_, i) => !res[i]).join(' puis ')} étudiants et recommencez, puis comparez dans « Vos résultats ».`;
        }
      }
      if (moyennes.length >= MAX_MOY) t += ` Vous avez atteint ${MAX_MOY} échantillons, le maximum pour une taille.`;
      verdict.innerHTML = t;
      majDefis();
    }

    function tirer() {
      const n = TAILLES[k], a = pop.slice();
      for (let j = 0; j < n; j++) {   // n étudiants au hasard, sans remise
        const p = j + Math.floor(Math.random() * (a.length - j));
        [a[j], a[p]] = [a[p], a[j]];
      }
      const valeurs = a.slice(0, n);
      ech = { valeurs, m: valeurs.reduce((s, v) => s + v, 0) / n };
      moyennes.push(ech.m);
      if (n === 10) {
        fait.pile = fait.pile || Math.abs(ech.m - vraie) < 0.05;
        fait.loin = fait.loin || Math.abs(ech.m - vraie) >= 0.6;
      }
    }

    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-taille]');
      if (t) {
        if (+t.dataset.taille === k) return;
        k = +t.dataset.taille; moyennes = []; ech = null;
        racine.querySelectorAll('[data-taille]').forEach(b => b.setAttribute('aria-checked', String(b === t)));
        return dessiner();
      }
      const b = ev.target.closest('[data-tirer]');
      if (b) {
        const avant = moyennes.length;
        for (let j = 0; j < +b.dataset.tirer && moyennes.length < MAX_MOY; j++) tirer();
        nouveaux = moyennes.length - avant;
        dessiner();
      } else if (ev.target.closest('[data-effacer]')) {
        moyennes = []; ech = null; res.fill(null);
        dessiner();
      }
    });

    G.suivre(dessiner);
  };
})();
