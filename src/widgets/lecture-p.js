/* « lecture-p » : une même p-valeur lue par Fisher et par Neyman et Pearson. Cinq équipes ont refait l'étude des
   écrans au lit et obtenu chacune une p-valeur. Le graphique les place sur une échelle où les petites valeurs sont
   étirées (logarithme, de 0,001 à 1). Le fond sarcelle s'éclaircit vers la gauche : plus p est petit, moins les
   données sont compatibles avec H₀ (lecture continue de Fisher). La zone violette va jusqu'au seuil α choisi : une
   p-valeur dedans fait rejeter H₀ (décision de Neyman et Pearson). Pour l'étude choisie, deux cartes donnent les
   deux lectures. Changer α après avoir lu une étude déclenche une mise en garde : α doit être fixé avant.
   Défis : lire Jade et Yanis (0,048 et 0,052), lire les cinq études, changer α après coup.
   Contenu : <div data-widget="lecture-p" data-config='{"id": "…", "etudes": [{"qui": "Nora", "p": 0.003}]}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const ALPHAS = [0.01, 0.05, 0.1], LIGNE = 36, GRAD = [0.001, 0.01, 0.05, 0.1, 1];
  const fp = v => v.toLocaleString('fr-FR', { maximumSignificantDigits: 2 });
  const pct = a => fp(a * 100) + ' %';

  function fisher(p) {
    const fois = p < 0.01 ? `moins d’une fois sur 100` : `environ ${fp(p * 100)} fois sur 100`;
    const base = `Si H₀ était vraie, un écart au moins aussi grand apparaîtrait ${fois}. `;
    if (p <= 0.001) return base + 'Les données sont <strong>très peu compatibles</strong> avec H₀. Fisher y verrait un signal fort contre l’hypothèse nulle.';
    if (p <= 0.01) return base + 'Les données sont <strong>peu compatibles</strong> avec H₀. C’est un signal net contre l’hypothèse nulle, que d’autres études devront confirmer.';
    if (p <= 0.1) return base + 'Les données sont <strong>un peu surprenantes</strong> si H₀ est vraie. C’est un signal modeste, qui demande d’autres études.';
    return base + 'Les données sont <strong>tout à fait compatibles</strong> avec H₀. Il n’y a pas de signal contre l’hypothèse nulle, ce qui ne prouve pas qu’elle est vraie.';
  }

  W['lecture-p'] = function (racine, cfg) {
    const el = W.svg, E = cfg.etudes;
    let k = -1, a = 1, aDepart = null, triche = false;
    const lus = E.map(() => false);
    const jade = E.findIndex(e => e.p === 0.048), yanis = E.findIndex(e => e.p === 0.052);

    const DEFIS = [
      { id: 'jumeaux', texte: 'Lisez les études de Jade et de Yanis. Que disent les deux lectures ?', test: () => lus[jade] && lus[yanis] },
      { id: 'toutes', texte: 'Lisez les cinq études.', test: () => lus.every(Boolean) },
      { id: 'triche', texte: 'Après avoir lu une étude, changez le seuil α. Que diraient Neyman et Pearson ?', test: () => triche }
    ];

    racine.classList.add('w-tir', 'w-lp');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-a">Seuil α, fixé avant l’étude</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-a">${ALPHAS.map((v, i) =>
            `<button type="button" role="radio" data-alpha="${i}" aria-checked="${i === a}">${pct(v)}</button>`).join('')}</div>
        </div>
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-e">Étude de…</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-e">${E.map((e, i) =>
            `<button type="button" role="radio" data-etude="${i}" aria-checked="false">${e.qui}</button>`).join('')}</div>
        </div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">Les p-valeurs des cinq équipes · sarcelle : compatibilité avec H₀ · violet : zone où l’on rejette H₀</p><svg class="w-svg" role="img"></svg></div>
      <div class="w-bas">
        <div class="w-carte lp-carte" data-k="mediane"><h3>La lecture de Fisher</h3><p data-v="fisher"></p></div>
        <div class="w-carte lp-carte" data-k="mode"><h3>La lecture de Neyman et Pearson</h3><p data-v="np"></p></div>
      </div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const svg = racine.querySelector('svg'), verdict = racine.querySelector('.qt-verdict');
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const G = W.infGraphe([svg], { min: -3, max: 0, etiquettes: 1, hPlot: E.length * LIGNE });
    const X = p => G.X(Math.log10(p));
    const set = (c, t) => { racine.querySelector(`[data-v="${c}"]`).innerHTML = t; };

    function dessiner() {
      const al = ALPHAS[a], haut = G.hautLib, bas = G.yAxe;
      svg.textContent = '';
      const g = el('linearGradient', { id: cfg.id + '-grad', x1: 0, x2: 1, y1: 0, y2: 0 }, el('defs', {}, svg));
      el('stop', { offset: 0, style: 'stop-color: var(--c-mediane); stop-opacity: 0.03' }, g);
      el('stop', { offset: 1, style: 'stop-color: var(--c-mediane); stop-opacity: 0.32' }, g);
      el('rect', { x: G.px, y: haut, width: G.pw, height: bas - haut, fill: `url(#${cfg.id}-grad)`, rx: 8 }, svg);
      el('rect', { class: 'tir-zone', x: G.px, y: haut - 6, width: X(al) - G.px, height: bas - haut + 6 }, svg);
      el('text', { class: 'axe-lib lp-bout', x: G.px + 4, y: haut - 10 }, svg).textContent = G.etroit ? '← moins compatible' : '← moins compatible avec H₀';
      el('text', { class: 'axe-lib lp-bout lp-droite', x: G.px + G.pw - 4, y: haut - 10 }, svg).textContent = G.etroit ? 'plus compatible →' : 'plus compatible avec H₀ →';

      el('line', { class: 'axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: bas, y2: bas }, svg);
      GRAD.forEach(v => {
        el('line', { class: 'axe-tick', x1: X(v), x2: X(v), y1: bas, y2: bas + 6 }, svg);
        if (!(G.etroit && v === 0.1)) el('text', { class: 'axe-lib', x: X(v), y: bas + 21 }, svg).textContent = fp(v);
      });
      el('text', { class: 'axe-lib tir-unite', x: G.px + G.pw / 2, y: bas + 40 }, svg).textContent = 'p-valeur (les petites valeurs sont étirées)';
      el('line', { class: 'lp-alpha', x1: X(al), x2: X(al), y1: haut - 6, y2: bas }, svg);

      E.forEach((e, i) => {
        const y = haut + (i + 0.5) * LIGNE, x = X(e.p), gauche = x > G.px + G.pw * 0.6;
        const r = el('g', { class: 'lp-ligne' + (i === k ? ' actif' : ''), 'data-etude': i }, svg);
        el('rect', { class: 'lp-zone', x: G.px, y: y - LIGNE / 2, width: G.pw, height: LIGNE }, r);
        el('circle', { class: 'lp-pt', cx: x, cy: y, r: i === k ? 8 : 6 }, r);
        el('text', { class: 'axe-lib lp-nom' + (gauche ? ' lp-droite' : ''), x: x + (gauche ? -13 : 13), y: y + 4 }, r).textContent = `${e.qui} · p = ${fp(e.p)}`;
      });
      svg.setAttribute('aria-label', E.map(e => `${e.qui}, p = ${fp(e.p)}`).join(' ; ') + `. Seuil α = ${pct(al)}.`);

      if (k < 0) {
        set('fisher', 'Choisissez une étude.');
        set('np', 'Choisissez une étude.');
        verdict.innerHTML = 'Fixez d’abord le seuil α, puis choisissez une étude, sur le graphique ou avec les boutons, pour lire sa p-valeur des deux façons.';
      } else {
        const p = E[k].p, rejet = p <= al;
        set('fisher', fisher(p));
        let np = rejet
          ? `p = ${fp(p)} est sous α = ${pct(al)}. <strong>On rejette H₀</strong>. La valeur exacte de p ne compte pas, seule compte la décision.`
          : `p = ${fp(p)} est au-dessus de α = ${pct(al)}. <strong>On ne rejette pas H₀</strong>, ce qui ne prouve pas que H₀ est vraie.`;
        np += aDepart !== null && a !== aDepart
          ? ` <strong>Mais</strong> α valait ${pct(ALPHAS[aDepart])} quand vous avez lu la première étude. Le changer après avoir vu les p-valeurs, c’est ce que Neyman et Pearson interdisent. La règle ne garantit alors plus aucun taux d’erreur.`
          : ` Sur un très grand nombre d’études où H₀ est vraie, cette règle rejette H₀ à tort dans ${pct(al)} des cas.`;
        set('np', np);
        verdict.innerHTML = lus[jade] && lus[yanis]
          ? `Jade (0,048) et Yanis (0,052) ont presque la même p-valeur. Pour Fisher, leurs résultats se valent. Pour Neyman et Pearson avec α = ${pct(al)}, ${(0.048 <= al) === (0.052 <= al) ? 'les deux décisions sont ici les mêmes, mais avec α = 5 % l’une rejette H₀ et l’autre non' : 'l’une rejette H₀ et l’autre non'}.`
          : `Étude de ${E[k].qui}. Comparez les deux cartes.`;
      }
      racine.querySelectorAll('[data-etude]').forEach(b => b.tagName === 'BUTTON' && b.setAttribute('aria-checked', String(+b.dataset.etude === k)));
      majDefis();
    }

    racine.addEventListener('click', ev => {
      const e = ev.target.closest('[data-etude]'), al = ev.target.closest('[data-alpha]');
      if (e) {
        k = +e.dataset.etude; lus[k] = true;
        if (aDepart === null) aDepart = a;
      } else if (al) {
        a = +al.dataset.alpha;
        if (aDepart !== null && a !== aDepart) triche = true;
        al.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === al)));
      } else return;
      dessiner();
    });
    G.suivre(dessiner);
  };
})();
