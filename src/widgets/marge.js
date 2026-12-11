/* « marge » : la marge d'erreur d'un sondage selon le nombre de personnes interrogées.
   Un candidat obtient 52 % dans le sondage. La marge (95 %) vaut 1,96 × √(p(1 − p) / n) : 9,8 points pour
   100 personnes, 4,9 pour 400, 3,1 pour 1 000 et 1,5 pour 4 000. On voit si la zone passe sous 50 %.
   Même langage visuel que « tirages » et « serie-points » (W.marqueurs, graphique à la largeur réelle).
   Contenu : <div data-widget="marge" data-config='{"id": "marge-sondage"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const TAILLES = [100, 400, 1000, 4000];
  const P = 52, A0 = 36, A1 = 68;     // résultat du sondage et bornes de l'axe, en %
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fn = n => n.toLocaleString('fr-FR');

  W.marge = function (racine, cfg) {
    const el = W.svg;
    let k = 2;

    racine.classList.add('w-tir', 'w-marge');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-n">Personnes interrogées</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-n">${TAILLES.map((n, i) =>
            `<button type="button" role="radio" data-taille="${i}" aria-checked="${i === k}">${fn(n)}</button>`).join('')}</div>
        </div>
      </div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Résultat du sondage</span><span class="indice-val">${P} %</span></div>
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Marge d'erreur</span><span class="indice-val" data-v="m"></span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">Intentions de vote pour le candidat, en %</p><svg class="w-svg" role="img"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>`;

    const svg = racine.querySelector('svg');
    const verdict = racine.querySelector('.qt-verdict');
    let G = {};
    const X = v => G.px + (v - A0) / (A1 - A0) * G.pw;

    function dessiner() {
      const w = Math.max(260, Math.round(svg.parentElement.clientWidth || 600));
      G = { w, px: 22, pw: w - 44, hautLib: 3 * 25 + 6 };
      G.yAxe = G.hautLib + 56;
      const h = G.yAxe + 32;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('width', w); svg.setAttribute('height', h);
      svg.textContent = '';

      const n = TAILLES[k], m = 196 * Math.sqrt(P / 100 * (1 - P / 100) / n);
      const bas = P - m, haut = P + m;
      el('rect', { class: 'tir-zone', x: X(bas), width: X(haut) - X(bas), y: G.hautLib - 6, height: G.yAxe - G.hautLib + 6 }, svg);
      el('line', { class: 'axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: G.yAxe, y2: G.yAxe }, svg);
      const pasLib = G.pw < 420 ? 8 : 4;
      for (let v = A0; v <= A1; v += 2) {
        const lib = (v - A0) % pasLib === 0;
        el('line', { class: 'axe-tick', x1: X(v), x2: X(v), y1: G.yAxe, y2: G.yAxe + (lib ? 6 : 3) }, svg);
        if (lib) el('text', { class: 'axe-lib', x: X(v), y: G.yAxe + 21 }, svg).textContent = v + ' %';
      }
      W.marqueurs(el('g', { class: 'marq' }, svg), [
        { k: 'mediane', vals: [50], texte: 'Majorité 50 %', visible: true },
        { k: 'moyenne', vals: [P], texte: `Sondage ${P} %`, visible: true },
        { k: 'mode', vals: [bas, haut], texte: `Marge : de ${f1(bas)} à ${f1(haut)} %`, visible: true }
      ], { X, yAxe: G.yAxe, w });
      el('circle', { class: 'mg-point', cx: X(P), cy: G.yAxe - 28, r: 8 }, svg);
      svg.setAttribute('aria-label', `Sondage de ${fn(n)} personnes : ${P} %, marge de plus ou moins ${f1(m)} points, de ${f1(bas)} à ${f1(haut)} %.`);

      racine.querySelector('[data-v="m"]').textContent = `± ${f1(m)} pt`;
      verdict.innerHTML = `Avec ${fn(n)} personnes, la marge est de <strong>${f1(m)}&nbsp;points</strong>. `
        + (bas < 50
          ? `La zone descend sous 50&nbsp;%. Une vraie part inférieure à la moitié reste donc compatible avec ce sondage. On ne peut pas dire que le candidat est en tête.`
          : `La zone reste au-dessus de 50&nbsp;%. Ce sondage indique donc que le candidat est en tête, à condition que l'échantillon ne soit pas biaisé.`)
        + (k < TAILLES.length - 1 ? ` Essayez ${fn(TAILLES[k + 1])} personnes, soit quatre fois plus. La marge est divisée par deux.` : '');
    }

    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-taille]');
      if (!t || +t.dataset.taille === k) return;
      k = +t.dataset.taille;
      racine.querySelectorAll('[data-taille]').forEach(b => b.setAttribute('aria-checked', String(b === t)));
      dessiner();
    });

    dessiner();
    if (window.ResizeObserver) {
      let largeur = G.w;
      new ResizeObserver(() => {
        const w = Math.round(svg.parentElement.clientWidth);
        if (w && Math.abs(w - largeur) > 1) { largeur = w; dessiner(); }
      }).observe(svg.parentElement);
    }
  };
})();
