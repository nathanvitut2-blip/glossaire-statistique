/* « entonnoir » : combien d'étudiants faut-il interroger ? On interroge, un par un ou par dizaines, des
   étudiants tirés parmi les 5 000 de W.infPopulation (jusqu'à 300). Le graphique pose le nombre d'étudiants
   en abscisse et les heures de sommeil en ordonnée : un point pâle par étudiant, la moyenne de ceux déjà
   interrogés en orange, et la zone qui, dans environ 19 cas sur 20, contient la vraie moyenne, en violet (un entonnoir qui se
   resserre). On choisit quand s'arrêter, puis « Révéler la vraie moyenne » la montre et dit si elle est dans
   la zone. Chaque révélation est notée dans « Vos révélations ».
   Marge : t × s / √n, avec s l'écart-type des étudiants interrogés et t ≈ 1,96 + 2,4/df + 2,9/df² (df = n − 1,
   valeur du t de Student à 95 %, exacte à 0,01 près dès 6 degrés de liberté, trop petite de 0,035 à df = 4). Elle n'est montrée qu'à partir de
   5 étudiants. Attendu : environ 95 % des révélations dans la zone, quelle que soit la taille, si n est fixé d'avance
   (simulé : 92 à 94 % quand on s'arrête sur la largeur de la zone).
   Défis : une marge d'au plus 0,3 h (environ 55 étudiants), une révélation à 15 étudiants ou moins, dix révélations.
   Contenu : <div data-widget="entonnoir" data-config='{"id": "entonnoir-sommeil"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const MAX = 300, MIN = 5, A0 = 4, A1 = 10;
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const t95 = df => 1.96 + 2.4 / df + 2.9 / (df * df);

  W.entonnoir = function (racine, cfg) {
    const el = W.svg;
    const { pop, moyenne: vraie } = W.infPopulation();
    let ordre, stats, n = 0, revele = false;
    const reveles = [];   // { n, m, dedans }

    const DEFIS = [
      { id: 'precis', texte: 'Révélez la vraie moyenne avec une marge d’au plus ± 0,3 h. Combien d’étudiants faut-il ?', test: () => reveles.some(r => r.m <= 0.3) },
      { id: 'peu', texte: 'Révélez la vraie moyenne avec 15 étudiants ou moins. Était-elle dans la zone ?', test: () => reveles.some(r => r.n <= 15) },
      { id: 'dix', texte: 'Faites 10 révélations. Combien de fois la vraie moyenne était-elle dans la zone ?', test: () => reveles.length >= 10 }
    ];

    function recommencer() {
      ordre = W.infTirer(pop, MAX);
      let somme = 0, carres = 0;
      stats = ordre.map((v, i) => {   // stats[i] : moyenne et marge des i + 1 premiers étudiants
        somme += v; carres += v * v;
        const k = i + 1, m = somme / k, s = Math.sqrt(Math.max(0, (carres - k * m * m) / (k - 1)));
        return { m, marge: k < MIN ? null : t95(k - 1) * s / Math.sqrt(k) };
      });
      n = 0; revele = false;
    }
    recommencer();

    racine.classList.add('w-tir', 'w-ent');
    racine.innerHTML = `
      <div class="qt-reglages">
        <button type="button" class="btn secondaire" data-plus="1">+ 1 étudiant</button>
        <button type="button" class="btn secondaire" data-plus="10">+ 10</button>
        <button type="button" class="btn secondaire" data-plus="50">+ 50</button>
        <button type="button" class="btn primaire" data-reveler>Révéler la vraie moyenne</button>
        <button type="button" class="btn-lien ec-effacer" data-recommencer>Nouvelle étude</button>
      </div>
      <div class="w-indices">
        <div class="indice tir-ind"><span class="indice-tete">Étudiants interrogés<span class="bascule">sur ${MAX} au plus</span></span><span class="indice-val" data-v="n"></span></div>
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Moyenne trouvée</span><span class="indice-val" data-v="m"></span></div>
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Marge<span class="bascule" data-v="zone"></span></span><span class="indice-val" data-v="marge"></span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">Un point par étudiant · orange : la moyenne des étudiants interrogés · violet : la zone qui, dans environ 19 cas sur 20, contient la vraie moyenne</p><svg class="w-svg" role="img"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-bas">
        <div class="w-carte tir-res"><h3>Vos révélations</h3><p class="w-expl">La vraie moyenne était-elle dans la zone violette ?</p><ul class="en-rev"></ul></div>
        <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>
      </div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const svg = racine.querySelector('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const G = W.infGraphe([svg], { min: 0, max: MAX, etiquettes: 0, hPlot: g => (g.etroit ? 170 : 230) });
    const Y = h => G.yAxe - (Math.min(A1, Math.max(A0, h)) - A0) / (A1 - A0) * G.hPlot;
    const set = (v, t) => { racine.querySelector(`[data-v="${v}"]`).textContent = t; };

    function dessiner() {
      svg.textContent = '';
      for (let h = A0 + 1; h < A1; h++) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(h), y2: Y(h) }, svg);
        el('text', { class: 'axe-lib en-yl', x: G.px + 2, y: Y(h) - 4 }, svg).textContent = h + ' h';
      }
      W.infAxe(svg, G, { pas: 25, pasLib: 50, nom: 'nombre d’étudiants interrogés', fmt: String });
      const s = n ? stats[n - 1] : null, z = s && s.marge !== null;
      if (z) {   // entonnoir : de MIN étudiants jusqu'à n
        const h = stats.slice(MIN - 1, n), x = i => G.X(MIN + i);
        el('polygon', { class: 'en-zone', points: [...h.map((q, i) => `${x(i)},${Y(q.m + q.marge)}`), ...h.map((q, i) => `${x(h.length - 1 - i)},${Y(h[h.length - 1 - i].m - h[h.length - 1 - i].marge)}`)].join(' ') }, svg);
      }
      if (revele) {
        el('line', { class: 'en-vraie', x1: G.px, x2: G.px + G.pw, y1: Y(vraie), y2: Y(vraie) }, svg);
        el('text', { class: 'axe-lib en-vl', x: G.px + G.pw, y: Y(vraie) - 6 }, svg).textContent = `Population ${f1(vraie)} h`;
      }
      ordre.slice(0, n).forEach((v, i) => el('circle', { class: 'en-pt', cx: G.X(i + 1), cy: Y(v), r: 2.2 }, svg));
      if (n > 1) el('polyline', { class: 'en-moy', points: stats.slice(0, n).map((q, i) => `${G.X(i + 1)},${Y(q.m)}`).join(' ') }, svg);
      if (n) el('circle', { class: 'en-now', cx: G.X(n), cy: Y(s.m), r: 5.5 }, svg);
      else W.infVide(svg, G, 'Interrogez un premier étudiant');
      svg.setAttribute('aria-label', n ? `${n} étudiants interrogés, moyenne ${f1(s.m)} heures` + (z ? `, marge plus ou moins ${f1(s.marge)} heure.` : '.') : 'Aucun étudiant interrogé.');

      set('n', n || '–');
      set('m', n ? f1(s.m) + ' h' : '–');
      set('marge', z ? '± ' + f1(s.marge) + ' h' : '–');
      set('zone', z ? `de ${f1(s.m - s.marge)} à ${f1(s.m + s.marge)} h` : '');
      racine.querySelectorAll('[data-plus]').forEach(b => { b.disabled = revele || n >= MAX; });
      racine.querySelector('[data-reveler]').disabled = revele || !z;

      let t;
      if (!n) t = `Les 5 000 étudiants ont une moyenne de sommeil que vous ne connaissez pas. Interrogez-les, un par un ou par dizaines. La zone violette est construite pour contenir la vraie moyenne dans environ 19 études sur 20. Arrêtez-vous quand vous la jugez assez précise, puis révélez la vraie moyenne.`;
      else if (!z) t = `Avec ${n} étudiant${n > 1 ? 's' : ''}, on ne peut pas encore construire la zone. Interrogez-en au moins ${MIN}.`;
      else if (!revele) t = `<strong>Ces ${n} étudiants dorment ${f1(s.m)}&nbsp;h en moyenne.</strong> Une zone construite comme celle-ci contient la vraie moyenne dans environ 19 cas sur 20. Pour ces ${n} étudiants, elle va de ${f1(s.m - s.marge)} à ${f1(s.m + s.marge)}&nbsp;h. `
        + (n < 40 ? 'La zone est encore large et un seul étudiant de plus la déplace beaucoup.' : 'La zone se resserre de moins en moins vite, car chaque étudiant de plus apporte moins que le précédent.');
      else {
        const r = reveles[reveles.length - 1];
        t = `La vraie moyenne est de <strong>${f1(vraie)}&nbsp;h</strong>. Avec ${n} étudiants, la zone allait de ${f1(s.m - s.marge)} à ${f1(s.m + s.marge)}&nbsp;h : ` + (r.dedans
          ? 'elle contenait la vraie moyenne.' : 'elle <strong>ne la contenait pas</strong>. Cela arrive environ une fois sur vingt, quel que soit le nombre d’étudiants.')
          + ' Cliquez sur « Nouvelle étude » pour recommencer.';
      }
      verdict.innerHTML = t;
      racine.querySelector('.en-rev').innerHTML = reveles.length
        ? reveles.slice(-6).reverse().map(r => `<li class="${r.dedans ? 'ok' : 'ko'}"><span>${r.n} étudiants</span><span>± ${f1(r.m)}&nbsp;h</span><b>${r.dedans ? 'dedans' : 'dehors'}</b></li>`).join('')
        : '<li><em>Aucune pour le moment</em></li>';
      majDefis();
    }

    racine.addEventListener('click', ev => {
      const p = ev.target.closest('[data-plus]');
      if (p) n = Math.min(MAX, n + +p.dataset.plus);
      else if (ev.target.closest('[data-reveler]')) {
        const s = stats[n - 1];
        revele = true;
        reveles.push({ n, m: s.marge, dedans: Math.abs(s.m - vraie) <= s.marge });
      } else if (ev.target.closest('[data-recommencer]')) recommencer();
      else return;
      dessiner();
    });

    G.suivre(dessiner);
  };
})();
