/* « test-f » : construire le F d'une comparaison de modèles. F = [PRE / (PA − PC)] / [(1 − PRE) / (n − PA)], le gain par
   paramètre ajouté rapporté à l'erreur qui reste par degré de liberté. La courbe est la loi F (ddl PA − PC et n − PA) :
   les F que donne le hasard seul. La zone violette à droite du F observé est la p-valeur.
   Études (sorties de jamovi déjà montrées) : sommeil et note PRE 0,439, 1 et 28, F 21,9 = 4,684² ; écran au lit 0,136,
   1 et 38, F 5,98, p 0,019 ; musique 0,114, 2 et 87, F 5,6, p 0,005 ; pointure et note 0,021, 1 et 28, F 0,60, p 0,44.
   « Et si l'étude avait eu… » garde la même PRE avec moitié moins ou deux fois plus de personnes.
   Défis : un F sous 1 ; l'écran avec deux fois plus d'étudiants ; les quatre études lues.
   Contenu : <div data-widget="test-f" data-config='{"id": "f-quatre"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const ETUDES = [
    { nom: 'Sommeil et note', pre: 0.4393, g: 1, n: 30, qui: 'étudiants' },
    { nom: 'Écran au lit', pre: 0.1359, g: 1, n: 40, qui: 'étudiants' },
    { nom: 'Musique', pre: 0.1135, g: 2, n: 90, qui: 'participants' },
    { nom: 'Pointure et note', pre: 0.0211, g: 1, n: 30, qui: 'étudiants' }
  ];
  const FACTEURS = [0.5, 1, 2];
  const fr = (v, d) => v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fp = p => (p < 0.001 ? 'moins de 0,001' : fr(p, 3));

  // Loi F : densité et probabilité au-delà de x, par la fonction bêta incomplète (fraction continue, Numerical Recipes).
  const lnG = x => {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, s = 1.000000000190015;
    c.forEach(v => { s += v / ++y; });
    return Math.log(2.5066282746310005 * s / x) - (x + 5.5) + (x + 0.5) * Math.log(x + 5.5);
  };
  const lnB = (a, b) => lnG(a) + lnG(b) - lnG(a + b);
  function betacf(a, b, x) {
    let c = 1, d = 1 - (a + b) * x / (a + 1), h;
    d = 1 / d; h = d;
    for (let m = 1; m < 200; m++) {
      for (const aa of [m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)), -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))]) {
        d = 1 + aa * d; d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d);
        c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
        h *= d * c;
      }
    }
    return h;
  }
  const ibeta = (a, b, x) => {
    if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
    const bt = Math.exp(a * Math.log(x) + b * Math.log(1 - x) - lnB(a, b));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  };
  const fQueue = (f, d1, d2) => ibeta(d2 / 2, d1 / 2, d2 / (d2 + d1 * f));
  const fDens = (x, d1, d2) => Math.exp((d1 / 2) * Math.log(d1 * x) + (d2 / 2) * Math.log(d2) - ((d1 + d2) / 2) * Math.log(d1 * x + d2) - Math.log(x) - lnB(d1 / 2, d2 / 2));
  W.fQueue = fQueue;   // p-valeur d'un F, réutilisable

  W['test-f'] = function (racine, cfg) {
    const el = W.svg;
    let k = 1, j = 1;
    const lues = ETUDES.map(() => false), fait = { double: false };
    const calc = () => {
      const e = ETUDES[k], n = Math.round(e.n * FACTEURS[j]), d2 = n - e.g - 1, f = (e.pre / e.g) / ((1 - e.pre) / d2);
      return { e, n, d1: e.g, d2, f, p: fQueue(f, e.g, d2) };
    };

    const DEFIS = [
      { id: 'sous1', texte: 'Trouvez l’étude dont le F est plus petit que 1. Que vaut alors la p-valeur ?', test: () => lues[3] },
      { id: 'double', texte: 'Pour l’écran au lit, gardez la même PRE avec deux fois plus d’étudiants. Que devient la p-valeur ?', test: () => fait.double },
      { id: 'toutes', texte: 'Lisez le F des quatre études, telles qu’elles ont été menées.', test: () => lues.every(Boolean) }
    ];

    racine.classList.add('w-tir', 'w-tf');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-e">Étude</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-e">${ETUDES.map((e, i) =>
            `<button type="button" role="radio" data-etude="${i}" aria-checked="${i === k}">${e.nom}</button>`).join('')}</div>
        </div>
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-n">Et si l’étude avait eu, avec la même PRE…</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-n">${FACTEURS.map((v, i) =>
            `<button type="button" role="radio" data-fois="${i}" aria-checked="${i === j}" data-lib="${i}"></button>`).join('')}</div>
        </div>
      </div>
      <div class="tf-calcul">
        <div class="w-carte tf-bloc" data-k="moyenne"><h3>Gain par paramètre ajouté</h3><p data-v="haut"></p></div>
        <div class="tf-div" aria-hidden="true">÷</div>
        <div class="w-carte tf-bloc" data-k="mediane"><h3>Erreur qui reste, par degré de liberté</h3><p data-v="bas"></p></div>
        <div class="tf-div" aria-hidden="true">=</div>
        <div class="w-carte tf-bloc tf-f" data-k="mode"><h3>F</h3><p data-v="f"></p></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre" data-v="titre"></p><svg class="w-svg" role="img"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const svg = racine.querySelector('svg'), verdict = racine.querySelector('.qt-verdict');
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const G = W.infGraphe([svg], { min: 0, max: 8, etiquettes: 2, hPlot: g => (g.etroit ? 150 : 180) });
    const set = (c, t) => { racine.querySelector(`[data-v="${c}"]`).innerHTML = t; };

    function dessiner() {
      const { e, n, d1, d2, f, p } = calc();
      if (j === 1) lues[k] = true;
      if (k === 1 && j === 2) fait.double = true;
      racine.querySelectorAll('[data-lib]').forEach(b => { b.textContent = `${Math.round(e.n * FACTEURS[+b.dataset.lib])} ${e.qui}${+b.dataset.lib === 1 ? ' (vrai)' : ''}`; });
      set('haut', `PRE / (PA − PC)<br>${fr(e.pre, 3)} / ${d1} = <strong>${fr(e.pre / d1, 3)}</strong>`);
      set('bas', `(1 − PRE) / (n − PA)<br>${fr(1 - e.pre, 3)} / ${d2} = <strong>${fr((1 - e.pre) / d2, 4)}</strong>`);
      set('f', `<strong>${fr(f, 2)}</strong><br>ddl ${d1} et ${d2}`);
      set('titre', `Les F que donne le hasard seul, avec ${d1} et ${d2} degrés de liberté · violet : la p-valeur`);

      G.max = Math.max(6, Math.min(30, Math.ceil(f * 1.25)));
      svg.textContent = '';
      const N = 160, x0 = d1 === 1 ? G.max / N : 0.0001, pts = [];
      let yMax = 0;
      for (let i = 0; i <= N; i++) { const x = Math.max(x0, i / N * G.max), y = fDens(x, d1, d2); pts.push([x, y]); if (x >= 0.25) yMax = Math.max(yMax, y); }
      const Y = y => G.yAxe - Math.min(1, y / yMax) * G.hPlot;
      const queue = pts.filter(([x]) => x >= f);
      if (queue.length) el('path', { class: 'tf-queue', d: `M${G.X(f)} ${G.yAxe}L${G.X(f)} ${Y(fDens(f, d1, d2))}` + queue.map(([x, y]) => `L${G.X(x)} ${Y(y)}`).join('') + `L${G.X(G.max)} ${G.yAxe}Z` }, svg);
      el('path', { class: 'tf-courbe', d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${G.X(x)} ${Y(y)}`).join('') }, svg);
      if (queue.length) {
        el('path', { class: 'tf-bord', d: `M${G.X(f)} ${Y(fDens(f, d1, d2))}` + queue.map(([x, y]) => `L${G.X(x)} ${Y(y)}`).join('') }, svg);
        const xl = Math.min(G.X(f) + 8, G.px + G.pw - 4);
        el('text', { class: 'axe-lib tf-p', x: xl, y: G.yAxe - 10 }, svg).textContent = `p = ${fp(p)}`;
      }
      W.infAxe(svg, G, { pas: G.max > 12 ? 2 : 1, pasLib: G.max > 12 ? 4 : 2, nom: 'valeur de F', fmt: String });
      W.marqueurs(el('g', { class: 'marq' }, svg), [
        { k: 'mediane', vals: [1], texte: 'F = 1', visible: true },
        { k: 'moyenne', vals: [Math.min(f, G.max)], texte: `F observé ${fr(f, 2)}${f > G.max ? ' →' : ''}`, visible: true }
      ], { X: G.X, yAxe: G.yAxe, w: G.w });
      svg.setAttribute('aria-label', `Loi F à ${d1} et ${d2} degrés de liberté. F observé ${fr(f, 2)}, p-valeur ${fp(p)}.`);

      let t = `Avec ${n} ${e.qui}, F = ${fr(f, 2)} et p = <strong>${fp(p)}</strong>. `;
      if (f < 1) t += 'Le gain par paramètre est plus petit que l’erreur qui reste par degré de liberté. Le hasard seul donne souvent un tel F, donc on garde le modèle compact.';
      else if (p <= 0.05) t += `Le gain par paramètre vaut ${fr(f, 1)} fois l’erreur qui reste par degré de liberté. Le hasard seul donne rarement un F aussi grand, donc on retient le modèle augmenté.`;
      else t += 'Le gain dépasse un peu ce que le hasard donne en moyenne, mais pas assez pour être rare. On garde le modèle compact.';
      if (j !== 1) t += ` La PRE n’a pas bougé, ${fr(e.pre, 3)}, mais les degrés de liberté de l’erreur ont changé, et la p-valeur avec eux.`;
      else if (d1 === 1) t += ` Avec un seul paramètre ajouté, F est le carré du t : √${fr(f, 2)} = ${fr(Math.sqrt(f), 2)}.`;
      verdict.innerHTML = t;
      majDefis();
    }

    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-etude]'), b = ev.target.closest('[data-fois]');
      if (t) { k = +t.dataset.etude; j = 1; }
      else if (b) j = +b.dataset.fois;
      else return;
      racine.querySelectorAll('[data-etude]').forEach(x => x.setAttribute('aria-checked', String(+x.dataset.etude === k)));
      racine.querySelectorAll('[data-fois]').forEach(x => x.setAttribute('aria-checked', String(+x.dataset.fois === j)));
      dessiner();
    });
    G.suivre(dessiner);
  };
})();
