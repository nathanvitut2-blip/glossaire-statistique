/* « estimations » : un paramètre et ses estimations. Population fabriquée comme les 30 étudiants de « droite »
   (heures de sommeil de 4,5 à 9,5 h, note = 6 + 1,5 × (heures − 4,5) + bruit d'écart-type 2,1, arrondie au
   demi-point, bornée de 1 à 19,5) : la vraie pente vaut donc β₁ = 1,5. Chaque clic tire un échantillon de 10, 30
   ou 100 étudiants et calcule sa pente b₁ (moindres carrés). Les b₁ s'empilent dans le second graphique, centrés
   sur 1,5 ; leur écart-type est l'erreur standard, théoriquement 2,1 / (1,44 × √n) : environ 0,5 (n = 10), 0,27 (30),
   0,15 (100). La vraie droite ne se montre que sur demande : dans une vraie étude, elle reste inconnue.
   Contenu : <div data-widget="estimations" data-config='{"id": "estimations-pente"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const TAILLES = [10, 30, 100], BETA = 1.5, B0 = 0, B1 = 3, MAX = 1000;
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  const f2 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace('-', '−');
  const vraie = h => 6 + BETA * (h - 4.5);

  function tirer(n) {
    const pts = Array.from({ length: n }, () => {
      const h = Math.round((4.5 + 5 * Math.random()) * 10) / 10;
      return [h, Math.min(19.5, Math.max(1, Math.round((vraie(h) + 2.1 * W.gauss(Math.random)) * 2) / 2))];
    });
    const mx = W.infMoyenne(pts.map(p => p[0])), my = W.infMoyenne(pts.map(p => p[1]));
    const b1 = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
    return { pts, b1, b0: my - b1 * mx };
  }
  const et = v => { const m = W.infMoyenne(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length); };

  W.estimations = function (racine, cfg) {
    const el = W.svg;
    let k = 1, ech = null, pentes = [], montrer = false, nouveaux = 0;
    const res = [null, null, null];   // erreur standard mesurée pour chaque taille, après 100 échantillons
    const fait = { loin: false };

    const DEFIS = [
      { id: 'cent', texte: 'Tirez au moins 100 échantillons de 30 étudiants. Autour de quelle valeur les b₁ se regroupent-ils ?', test: () => res[1] !== null },
      { id: 'taille', texte: 'Mesurez l’erreur standard pour 10 et pour 100 étudiants. Laquelle est la plus petite ?', test: () => res[0] !== null && res[2] !== null },
      { id: 'loin', texte: 'Trouvez un échantillon de 10 étudiants dont la pente s’écarte d’au moins 1 point de la vraie pente.', test: () => fait.loin }
    ];

    racine.classList.add('w-tir', 'w-dr');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-n">Étudiants par échantillon</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-n">${TAILLES.map((n, i) =>
            `<button type="button" role="radio" data-taille="${i}" aria-checked="${i === k}">${n}</button>`).join('')}</div>
        </div>
        <button type="button" class="btn primaire" data-tirer="1">Tirer un échantillon</button>
        <button type="button" class="btn secondaire" data-tirer="100">Refaire 100 fois</button>
        <label class="es-voir"><input type="checkbox" data-voir> Montrer la vraie droite</label>
      </div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>b₁ de cet échantillon<span class="bascule">son estimation de la pente</span></span><span class="indice-val" data-v="b1">–</span></div>
        <div class="indice tir-ind" data-k="mediane"><span class="indice-tete"><span class="pastille"></span>β₁, la vraie pente<span class="bascule">inconnue en vrai</span></span><span class="indice-val" data-v="beta">?</span></div>
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Erreur standard<span class="bascule">écart-type des b₁</span></span><span class="indice-val" data-v="es">–</span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre" data-t="1"></p><svg class="w-svg" role="img"></svg></div>
      <div class="w-graphe"><p class="w-graphe-titre" data-t="2"></p><svg class="w-svg" role="img"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const [s1, s2] = racine.querySelectorAll('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const G = W.infGraphe([s1], { min: 4, max: 10, etiquettes: 0, hPlot: g => (g.etroit ? 180 : 220) });
    const G2 = W.infGraphe([s2], { min: B0, max: B1 });
    const Y = v => G.yAxe - Math.min(20, Math.max(0, v)) / 20 * G.hPlot;
    const set = (c, t) => { racine.querySelector(`[data-v="${c}"]`).textContent = t; };

    function dessiner() {
      const n = TAILLES[k];
      s1.textContent = '';
      for (let v = 5; v < 20; v += 5) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(v), y2: Y(v) }, s1);
        el('text', { class: 'axe-lib en-yl en-yr', x: G.px + G.pw - 2, y: Y(v) - 4 }, s1).textContent = v;
      }
      W.infAxe(s1, G, { pas: 0.5, pasLib: 1, nom: 'heures de sommeil · note sur 20', fmt: String });
      if (montrer) el('line', { class: 'es-vraie', x1: G.X(4), y1: Y(vraie(4)), x2: G.X(10), y2: Y(vraie(10)) }, s1);
      if (ech) {
        ech.pts.forEach(p => el('circle', { class: 'dr-pt', cx: G.X(p[0]), cy: Y(p[1]), r: n > 30 ? 3 : 4 }, s1));
        const f = h => ech.b0 + ech.b1 * h, [va, vb] = W.drVisible(4, 10, f, 0, 20);
        el('line', { class: 'dr-droite', x1: G.X(va), y1: Y(f(va)), x2: G.X(vb), y2: Y(f(vb)) }, s1);
      } else W.infVide(s1, G, 'Tirez un échantillon pour voir ses étudiants');

      racine.querySelector('[data-t="1"]').textContent = 'L’échantillon tiré · un point par étudiant · violet : sa droite' + (montrer ? ' · tirets : la vraie droite' : '');
      s2.textContent = '';
      racine.querySelector('[data-t="2"]').textContent = `Les pentes b₁ de ${pentes.length || 'vos'} échantillon${pentes.length > 1 || !pentes.length ? 's' : ''} de ${n} étudiants, un point par échantillon`;
      W.infAxe(s2, G2, { pas: 0.25, pasLib: 0.5, nom: 'pente b₁ (points de note par heure de sommeil)', fmt: v => f1(v) });
      if (pentes.length) W.infPoints(s2, G2, pentes.map(v => Math.min(B1, Math.max(B0, v))), {   // ponytail: les rares pentes hors de 0-3 se posent au bord
        classe: 'orange', anim: pentes.length - nouveaux, dernier: pentes.length - 1 });
      else W.infVide(s2, G2, 'Chaque échantillon ajoutera ici sa pente');
      W.marqueurs(el('g', { class: 'marq' }, s2), [{ k: 'mediane', vals: [BETA], texte: 'β₁ = 1,5', visible: montrer }], { X: G2.X, yAxe: G2.yAxe, w: G2.w });
      nouveaux = 0;

      const e = pentes.length >= 20 ? et(pentes) : null;
      if (pentes.length >= 100) res[k] = e;
      set('b1', ech ? f2(ech.b1) : '–');
      set('beta', montrer ? '1,50' : '?');
      set('es', e === null ? '–' : f2(e));
      s1.setAttribute('aria-label', ech ? `Échantillon de ${n} étudiants, pente estimée ${f2(ech.b1)}.` : 'Aucun échantillon.');
      s2.setAttribute('aria-label', `${pentes.length} pentes estimées.` + (e === null ? '' : ` Écart-type ${f2(e)}.`));
      const autres = TAILLES.map((t, j) => j !== k && res[j] !== null ? `avec ${t} étudiants, elle valait ${f2(res[j])}` : '').filter(Boolean).map((t, j) => j ? t : t[0].toUpperCase() + t.slice(1));
      let v;
      if (!ech) v = 'Dans la population, la note monte d’un certain nombre de points pour chaque heure de sommeil en plus. Ce nombre, β₁, est un <strong>paramètre</strong>. Tirez un échantillon pour en obtenir une <strong>estimation</strong>, b₁.';
      else if (pentes.length < 20) v = `Cet échantillon donne b₁ = <strong>${f2(ech.b1)}</strong>. Tirez-en d’autres. Chacun donne une estimation un peu différente.`;
      else v = `Les ${pentes.length} estimations se regroupent autour de ${f2(W.infMoyenne(pentes))}, avec un écart-type de <strong>${f2(e)}</strong>. Cet écart-type est l’<strong>erreur standard</strong> de b₁.` + (autres.length ? ` ${autres.join(', ')}. Plus l’échantillon est grand, plus les estimations se resserrent autour de β₁.` : ' Changez la taille des échantillons et comparez.');
      verdict.innerHTML = v;
      majDefis();
    }

    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-taille]'), b = ev.target.closest('[data-tirer]');
      if (t) {
        k = +t.dataset.taille; pentes = []; ech = null;
        t.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === t)));
      } else if (b) {
        const n = TAILLES[k];
        for (let i = 0; i < +b.dataset.tirer && pentes.length < MAX; i++) {
          ech = tirer(n); pentes.push(ech.b1); nouveaux++;
          if (n === 10 && Math.abs(ech.b1 - BETA) >= 1) fait.loin = true;
        }
      } else return;
      dessiner();
    });
    racine.querySelector('[data-voir]').addEventListener('change', ev => { montrer = ev.target.checked; dessiner(); });

    G2.suivre(() => {});
    G.suivre(dessiner);
  };
})();
