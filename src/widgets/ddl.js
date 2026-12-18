/* « ddl » : une droite pour très peu de points. On tire des étudiants d'une population où la pointure n'a AUCUN lien
   avec la note (pointure ~ 39 ± 2,2, note ~ 10 ± 3,4, tirées séparément, Math.random). Pour chaque échantillon, la
   droite au plus près donne une PRE contre le modèle nul. Avec 2 étudiants, la droite passe par les deux points :
   PRE = 1 à chaque fois. Sans lien, la PRE moyenne vaut (PA − PC) / (n − PC) = 1 / (n − 1) : 0,5 pour 3, 0,25 pour 5,
   0,11 pour 10, 0,034 pour 30. Le second graphique montre, pour chaque taille, la PRE moyenne mesurée et, après
   50 tirages, cette valeur attendue.
   Défis : voir la PRE de 1 avec 2 étudiants ; 100 tirages de 3 et de 30 ; mesurer les cinq tailles.
   Contenu : <div data-widget="ddl" data-config='{"id": "ddl-pointure"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const TAILLES = [2, 3, 5, 10, 30];
  const f2 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function tirer(n) {
    for (;;) {
      const xs = Array.from({ length: n }, () => Math.round((39 + 2.2 * W.gauss(Math.random)) * 2) / 2);
      const ys = xs.map(() => Math.min(20, Math.max(0, Math.round((10 + 3.4 * W.gauss(Math.random)) * 2) / 2)));
      const mx = W.infMoyenne(xs), my = W.infMoyenne(ys), sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
      const c = ys.reduce((s, y) => s + (y - my) ** 2, 0);
      if (!sxx || !c) continue;   // deux pointures ou deux notes identiques : pas de droite ni de PRE, on retire
      const b = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / sxx, a = my - b * mx;
      const e = ys.reduce((s, y, i) => s + (y - a - b * xs[i]) ** 2, 0);
      return { xs, ys, my, a, b, pre: Math.max(0, (c - e) / c) };
    }
  }

  W.ddl = function (racine, cfg) {
    const el = W.svg;
    let k = 0, ech = null;
    const pres = TAILLES.map(() => []);
    const moy = i => (pres[i].length ? W.infMoyenne(pres[i]) : null);

    const DEFIS = [
      { id: 'deux', texte: 'Tirez quelques échantillons de 2 étudiants. Pourquoi la PRE vaut-elle toujours 1 ?', test: () => pres[0].length >= 3 },
      { id: 'trois', texte: 'Tirez 100 échantillons de 3 étudiants, puis 100 de 30. Comparez leurs PRE moyennes.', test: () => pres[1].length >= 100 && pres[4].length >= 100 },
      { id: 'tout', texte: 'Mesurez la PRE moyenne pour les cinq tailles d’échantillon.', test: () => pres.every(p => p.length >= 50) }
    ];

    racine.classList.add('w-tir', 'w-dr', 'w-ddl');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-n">Étudiants par échantillon</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-n">${TAILLES.map((n, i) =>
            `<button type="button" role="radio" data-taille="${i}" aria-checked="${i === k}">${n}</button>`).join('')}</div>
        </div>
        <button type="button" class="btn primaire" data-tirer="1">Tirer des étudiants</button>
        <button type="button" class="btn secondaire" data-tirer="100">Refaire 100 fois</button>
      </div>
      <div class="w-indices">
        <div class="indice" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>PRE de cet échantillon</span><span class="indice-val" data-v="pre">–</span></div>
        <div class="indice" data-k="mode"><span class="indice-tete"><span class="pastille"></span>PRE moyenne</span><span class="indice-val" data-v="moy">–</span></div>
        <div class="indice" data-k="mediane"><span class="indice-tete"><span class="pastille"></span>Degrés de liberté de l’erreur</span><span class="indice-val" data-v="ddl"></span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">L’échantillon tiré · tirets : le modèle nul · violet : la droite au plus près</p><svg class="w-svg" role="img"></svg></div>
      <div class="w-graphe"><p class="w-graphe-titre">PRE moyenne selon le nombre d’étudiants, alors que la pointure n’a aucun lien avec la note · tirets : la valeur attendue</p><svg class="w-svg" role="img"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const [s1, s2] = racine.querySelectorAll('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const G = W.infGraphe([s1], { min: 33, max: 45, etiquettes: 0, hPlot: g => (g.etroit ? 170 : 200) });
    const G2 = W.infGraphe([s2], { min: 0, max: TAILLES.length, etiquettes: 1, hPlot: g => (g.etroit ? 150 : 170) });
    const set = (c, t) => { racine.querySelector(`[data-v="${c}"]`).textContent = t; };

    function nuage() {
      const Y = v => G.yAxe - Math.min(20, Math.max(0, v)) / 20 * G.hPlot;
      s1.textContent = '';
      for (let v = 5; v < 20; v += 5) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(v), y2: Y(v) }, s1);
        el('text', { class: 'axe-lib en-yl en-yr', x: G.px + G.pw - 2, y: Y(v) - 4 }, s1).textContent = v;
      }
      W.infAxe(s1, G, { pas: 1, pasLib: 2, nom: 'pointure · note sur 20', fmt: String });
      if (!ech) return W.infVide(s1, G, 'Tirez des étudiants pour voir leur droite');
      el('line', { class: 'pre-compact', x1: G.px, x2: G.px + G.pw, y1: Y(ech.my), y2: Y(ech.my) }, s1);
      const f = x => ech.a + ech.b * x, [va, vb] = W.drVisible(33, 45, f, 0, 20);
      el('line', { class: 'dr-droite', x1: G.X(va), y1: Y(f(va)), x2: G.X(vb), y2: Y(f(vb)) }, s1);
      ech.xs.forEach((x, i) => el('circle', { class: 'dr-pt', cx: G.X(x), cy: Y(ech.ys[i]), r: TAILLES[k] > 10 ? 3.5 : 5 }, s1));
    }

    function colonnes() {
      const larg = G2.pw / TAILLES.length, Y = v => G2.yAxe - v * G2.hPlot;
      s2.textContent = '';
      [0.25, 0.5, 0.75, 1].forEach(v => {
        el('line', { class: 'en-grille', x1: G2.px, x2: G2.px + G2.pw, y1: Y(v), y2: Y(v) }, s2);
        el('text', { class: 'axe-lib en-yl en-yr', x: G2.px + G2.pw - 2, y: Y(v) - 4 }, s2).textContent = f2(v);
      });
      el('line', { class: 'axe-ligne', x1: G2.px - 8, x2: G2.px + G2.pw + 8, y1: G2.yAxe, y2: G2.yAxe }, s2);
      TAILLES.forEach((n, i) => {
        const cx = G2.px + (i + 0.5) * larg, w = Math.min(46, larg * 0.55), m = moy(i);
        if (m !== null) {
          el('rect', { class: 'ddl-col' + (i === k ? ' actif' : ''), x: cx - w / 2, y: Y(m), width: w, height: G2.yAxe - Y(m), rx: 5 }, s2);
          el('text', { class: 'axe-lib ddl-val', x: cx, y: Y(m) - 6 }, s2).textContent = f2(m);
        }
        if (pres[i].length >= 50) el('line', { class: 'ddl-attendu', x1: cx - w / 2 - 6, x2: cx + w / 2 + 6, y1: Y(1 / (n - 1)), y2: Y(1 / (n - 1)) }, s2);
        el('text', { class: 'axe-lib', x: cx, y: G2.yAxe + 20 }, s2).textContent = n;
      });
      el('text', { class: 'axe-lib tir-unite', x: G2.px + G2.pw / 2, y: G2.yAxe + 40 }, s2).textContent = 'nombre d’étudiants par échantillon';
      s2.setAttribute('aria-label', TAILLES.map((n, i) => `${n} étudiants : ${moy(i) === null ? 'pas encore mesuré' : 'PRE moyenne ' + f2(moy(i))}`).join(' ; ') + '.');
    }

    function dessiner() {
      const n = TAILLES[k], m = moy(k), nb = pres[k].length;
      nuage(); colonnes();
      set('pre', ech ? f2(ech.pre) : '–');
      set('moy', m === null ? '–' : f2(m));
      set('ddl', `${n} − 2 = ${n - 2}`);
      s1.setAttribute('aria-label', ech ? `${n} étudiants, PRE ${f2(ech.pre)}.` : 'Aucun échantillon.');
      let t;
      if (!ech) t = 'Dans cette population, la pointure n’a aucun lien avec la note. Tirez des étudiants et regardez quelle part de l’erreur la droite retire quand même.';
      else if (n === 2) t = 'Avec 2 étudiants, la droite passe exactement par les deux points. Son erreur vaut 0 et la PRE vaut 1, quels que soient les étudiants. La droite a utilisé 2 paramètres, il ne reste <strong>aucun degré de liberté</strong> pour l’erreur.';
      else if (nb < 50) t = `PRE = ${f2(ech.pre)} pour cet échantillon de ${n}, sans aucun lien dans la population. Refaites le tirage plusieurs fois pour voir la PRE moyenne.`;
      else t = `Sur ${nb} échantillons de ${n}, la droite retire en moyenne ${f2(m)} de l’erreur, sans aucun lien. La théorie annonce 1 / (n − 1) = ${f2(1 / (n - 1))}. Avec ${n - 2} degré${n - 2 > 1 ? 's' : ''} de liberté pour l’erreur, ${n <= 5 ? 'la PRE gonfle beaucoup par le seul hasard.' : 'le hasard pèse moins.'}`;
      verdict.innerHTML = t;
      majDefis();
    }

    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-taille]'), b = ev.target.closest('[data-tirer]');
      if (t) {
        k = +t.dataset.taille; ech = null;
        t.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === t)));
      } else if (b) {
        for (let i = 0; i < +b.dataset.tirer; i++) { ech = tirer(TAILLES[k]); pres[k].push(ech.pre); }
      } else return;
      dessiner();
    });
    G2.suivre(() => {});
    G.suivre(dessiner);
  };
})();
