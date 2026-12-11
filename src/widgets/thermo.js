/* Celsius ou Kelvin ? Deux thermomètres côte à côte mesurent les mêmes températures A et B, l'un en
   degrés Celsius (échelle d'intervalle, zéro arbitraire), l'autre en kelvins (échelle de rapport,
   zéro absolu). Chaque barre part du zéro de son échelle : l'écart entre A et B est le même dans les
   deux échelles, mais le rapport B ÷ A n'a de sens qu'en kelvins. Avec 0 °C ou des températures
   négatives, le rapport en °C devient impossible ou absurde.

   Contenu (dans le fichier de la notion) :
     <div data-widget="thermo" data-config='{"id": "thermo"}'></div>
   Réglages facultatifs : "a" et "b", les températures de départ en °C (10 et 20 par défaut). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  // Intl écrit le signe moins avec un trait d'union : on le remplace par le vrai signe « − »
  const moins = t => t.replace('-', '−');
  const fmt0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  const f0 = { format: v => moins(fmt0.format(v)) };

  const ZERO_ABSOLU = 273.15;
  const MIN = -273;  // °C
  const MAX = 330;   // °C
  const KMAX = 620;  // haut de l'échelle dessinée (K)

  // Un rapport lisible : jamais NaN ni Infinity (le cas « division par zéro » est traité avant)
  function rapport(r) {
    r += 0; // −0 devient 0
    const a = Math.abs(r);
    if (a !== 0 && a < 0.01) return (r < 0 ? '−' : '') + 'moins de 0,01';
    const d = a >= 100 ? 0 : a >= 10 ? 1 : 2;
    return moins(new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d }).format(r));
  }
  const degres = c => `${f0.format(c)}\u00a0°C`;
  // Kelvins arrondis à l'unité, sauf sous 10 K, où les 0,15 K comptent (−273 °C donne 0,15 K, pas 0 K)
  const fmt2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const kelvins = c => {
    const k = c + ZERO_ABSOLU;
    return `${k < 10 ? fmt2.format(k) : f0.format(Math.round(k))}\u00a0K`;
  };
  // « Vraiment le double » à 0,001 près, pour que les kelvins arrondis du message fassent bien le double
  const estDouble = r => Math.abs(r - 2) < 0.001;
  // « B est 2 fois plus chaud que A », dans le bon sens
  function fois(r) {
    if (Math.abs(r - 1) < 0.005) return 'A et B ont la même température';
    return r > 1 ? `B est ${rapport(r)} fois plus chaud que A` : `A est ${rapport(1 / r)} fois plus chaud que B`;
  }

  const DEFIS = [
    { id: 'double', texte: 'Laissez A à 10\u00a0°C et réglez B pour qu’il fasse vraiment deux fois plus chaud.', test: s => s.a === 10 && estDouble(s.rK) },
    { id: 'zero', texte: 'Mettez A à 0\u00a0°C, puis regardez le rapport en °C.', test: s => s.a === 0 },
    { id: 'signes', texte: 'Passez une seule des deux températures sous 0\u00a0°C.', test: s => s.a * s.b < 0 },
    { id: 'absolu', texte: 'Descendez jusqu’au zéro absolu, le plus froid possible.', test: s => Math.min(s.a, s.b) <= MIN }
  ];

  W.thermo = function (racine, cfg) {
    const id = cfg.id || 'thermo';
    const borne = v => Math.max(MIN, Math.min(MAX, Math.round(v)));
    const val = { a: borne(cfg.a ?? 10), b: borne(cfg.b ?? 20) };

    racine.classList.add('w-thermo');
    racine.innerHTML = `
      <div class="th-haut">
        <figure class="th-figure">
          <svg class="th-svg" role="img"></svg>
          <figcaption class="w-aide">Chaque barre part du zéro de son échelle. Le rapport compare la longueur des deux barres.</figcaption>
        </figure>
        <div class="th-panneau">
          <div class="th-reglages">
            ${['a', 'b'].map(k => `
              <div class="reglage th-reglage th-${k}">
                <div class="reglage-tete"><label for="${id}-${k}"><i class="th-pt" aria-hidden="true"></i>Température ${k.toUpperCase()}</label><output for="${id}-${k}"></output></div>
                <div class="th-curseur">
                  <button type="button" class="th-pas" data-k="${k}" data-d="-1" aria-label="Baisser la température ${k.toUpperCase()} d'un degré">−</button>
                  <input type="range" id="${id}-${k}" data-k="${k}" min="${MIN}" max="${MAX}" step="1" value="${val[k]}">
                  <button type="button" class="th-pas" data-k="${k}" data-d="1" aria-label="Monter la température ${k.toUpperCase()} d'un degré">+</button>
                </div>
              </div>`).join('')}
          </div>
          <table class="th-table">
            <thead><tr><th></th><th scope="col">En °C</th><th scope="col">En kelvins</th></tr></thead>
            <tbody>
              <tr class="th-a"><th scope="row"><i class="th-pt" aria-hidden="true"></i>A</th><td data-c="a"></td><td data-kv="a"></td></tr>
              <tr class="th-b"><th scope="row"><i class="th-pt" aria-hidden="true"></i>B</th><td data-c="b"></td><td data-kv="b"></td></tr>
              <tr class="th-ecart"><th scope="row">Écart B − A</th><td data-c="ecart"></td><td data-kv="ecart"></td></tr>
              <tr class="th-rapport"><th scope="row">Rapport B ÷ A</th><td data-c="rapport"></td><td data-kv="rapport"></td></tr>
            </tbody>
          </table>
          <p class="qt-verdict th-verdict" aria-live="polite"></p>
        </div>
      </div>
      <div class="w-carte w-defis th-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>
      <p class="w-aide">Le zéro absolu vaut exactement −273,15\u00a0°C. Au plus bas du curseur, −273\u00a0°C, il reste donc 0,15\u00a0K. Les valeurs en kelvins sont arrondies à l'unité, sauf sous 10\u00a0K.</p>`;

    const svg = racine.querySelector('.th-svg');
    const verdict = racine.querySelector('.th-verdict');
    const cellule = (k, q) => racine.querySelector(`[data-${k}="${q}"]`);
    const majDefis = W.creerDefis(racine.querySelector('.th-defis'), DEFIS, 'defis:' + id);
    const el = W.svg;

    // ---------- Dessin ----------
    let G = null;
    let gFixe;
    let gMobile;
    function geometrie() {
      const w = Math.max(260, Math.round(svg.parentElement.clientWidth || 360));
      if (G && G.w === w) return;
      const h = w < 340 ? 400 : 440;
      const cote = Math.min(96, Math.max(84, Math.round(w * 0.26)));
      G = { w, h, haut: 62, bas: h - 34, tube: 46, xC: cote, xK: w - cote };
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      svg.textContent = '';
      gFixe = el('g', {}, svg);
      gMobile = el('g', {}, svg);
      dessinerFixe();
      dessiner();
    }
    const y = k => G.bas - (k / KMAX) * (G.bas - G.haut);

    function dessinerFixe() {
      const t2 = G.tube / 2;
      [['C', G.xC, '°C', 'Celsius'], ['K', G.xK, 'K', 'Kelvin']].forEach(([q, x, sym, nom]) => {
        el('text', { class: 'th-titre', x, y: 22, 'text-anchor': 'middle' }, gFixe).textContent = sym;
        el('text', { class: 'th-sous', x, y: 40, 'text-anchor': 'middle' }, gFixe).textContent = nom;
        el('rect', { class: 'th-tube', x: x - t2, y: G.haut - 8, width: G.tube, height: G.bas - G.haut + 16, rx: 14 }, gFixe);
      });
      // Graduations : °C à gauche, kelvins à droite
      for (let c = -200; c <= 300; c += 100) {
        const yy = y(c + ZERO_ABSOLU);
        el('line', { class: 'th-tick' + (c === 0 ? ' zero' : ''), x1: G.xC - t2 - 6, x2: c === 0 ? G.xC + t2 : G.xC - t2, y1: yy, y2: yy }, gFixe);
        const t = el('text', { class: 'th-lib' + (c === 0 ? ' zero' : ''), x: G.xC - t2 - 10, y: yy + 4, 'text-anchor': 'end', 'data-y': yy }, gFixe);
        t.textContent = f0.format(c);
      }
      for (let k = 0; k <= 600; k += 100) {
        const yy = y(k);
        el('line', { class: 'th-tick' + (k === 0 ? ' zero' : ''), x1: k === 0 ? G.xK - t2 : G.xK + t2, x2: G.xK + t2 + 6, y1: yy, y2: yy }, gFixe);
        const t = el('text', { class: 'th-lib' + (k === 0 ? ' zero' : ''), x: G.xK + t2 + 10, y: yy + 4, 'text-anchor': 'start', 'data-y': yy }, gFixe);
        t.textContent = f0.format(k);
      }
      // Les deux zéros, nommés
      const nGele = el('text', { class: 'th-note', x: G.xC - t2 - 10, y: y(ZERO_ABSOLU) + 17, 'text-anchor': 'end', 'data-y': y(ZERO_ABSOLU) + 13 }, gFixe);
      nGele.textContent = 'l\'eau gèle';
      const nAbsolu = el('text', { class: 'th-note', x: G.xK + t2 + 10, y: y(0) + 17, 'text-anchor': 'start', 'data-y': y(0) + 13 }, gFixe);
      nAbsolu.textContent = 'zéro absolu';
      // Sur un écran étroit, les notes restent dans le cadre
      const long = t => (t.getComputedTextLength && t.getComputedTextLength()) || t.textContent.length * 6;
      nGele.setAttribute('x', Math.max(G.xC - t2 - 10, long(nGele) - 4));
      // Pas la place à droite du tube : la note passe sous le tube des kelvins
      if (G.xK + t2 + 10 + long(nAbsolu) > G.w) {
        nAbsolu.setAttribute('x', G.xK);
        nAbsolu.setAttribute('y', G.bas + 25);
        nAbsolu.setAttribute('text-anchor', 'middle');
        nAbsolu.setAttribute('data-y', G.bas + 21);
      }
    }

    function dessiner() {
      if (!G) return;
      gMobile.textContent = '';
      const t2 = G.tube / 2;
      const kA = val.a + ZERO_ABSOLU;
      const kB = val.b + ZERO_ABSOLU;
      const yZeroC = y(ZERO_ABSOLU);
      // Les barres : 4 px d'écart au centre du tube, A à gauche, B à droite
      [['a', kA, -15], ['b', kB, 2]].forEach(([k, kv, dx]) => {
        const yy = y(kv);
        el('rect', { class: `th-barre ${k}`, x: G.xK + dx, y: yy, width: 13, height: Math.max(0, G.bas - yy), rx: 3 }, gMobile);
        const neg = kv < ZERO_ABSOLU;
        el('rect', { class: `th-barre ${k}${neg ? ' neg' : ''}`, x: G.xC + dx, y: Math.min(yy, yZeroC), width: 13, height: Math.max(1.5, Math.abs(yZeroC - yy)), rx: 3 }, gMobile);
      });
      // Les lignes des deux températures, d'un tube à l'autre
      let yA = y(kA);
      let yB = y(kB);
      [['a', yA], ['b', yB]].forEach(([k, yy]) => el('line', { class: `th-niveau ${k}`, x1: G.xC - t2, x2: G.xK + t2, y1: yy, y2: yy }, gMobile));
      // Étiquettes : écartées si les deux températures sont trop proches
      let lA = yA;
      let lB = yB;
      const lim = (v, marge = 0) => Math.max(G.haut - 4 + marge, Math.min(G.bas + 6 - marge, v));
      if (Math.abs(lA - lB) < 26) {
        const m = lim((lA + lB) / 2, 13); // les deux pastilles (20 px de haut) restent entières et séparées
        const haut = val.a >= val.b ? 'a' : 'b';
        if (haut === 'a') { lA = m - 13; lB = m + 13; } else { lB = m - 13; lA = m + 13; }
      }
      lA = lim(lA);
      lB = lim(lB);
      // Les graduations trop proches d'une étiquette s'effacent
      gFixe.querySelectorAll('.th-lib, .th-note').forEach(t => {
        const ty = +t.getAttribute('data-y');
        t.style.opacity = Math.min(Math.abs(ty - lA), Math.abs(ty - lB)) < 13 ? 0 : 1;
      });
      [['a', lA, val.a], ['b', lB, val.b]].forEach(([k, ly, c]) => {
        pastille(G.xC - t2 - 8, ly, degres(c), 'end', k);
        pastille(G.xK + t2 + 8, ly, kelvins(c), 'start', k);
      });
      // Les lettres A et B, au milieu, décalées pour ne jamais se cacher
      const mil = (G.xC + G.xK) / 2;
      [['a', yA, -14], ['b', yB, 14]].forEach(([k, yy, dx]) => {
        el('circle', { class: `th-lettre-fond ${k}`, cx: mil + dx, cy: yy, r: 10 }, gMobile);
        el('text', { class: 'th-lettre', x: mil + dx, y: yy + 4, 'text-anchor': 'middle' }, gMobile).textContent = k.toUpperCase();
      });
      svg.setAttribute('aria-label', `Deux thermomètres. A vaut ${degres(val.a)}, soit ${kelvins(val.a)}. B vaut ${degres(val.b)}, soit ${kelvins(val.b)}.`);
    }

    function pastille(x, yy, texte, ancre, k) {
      const g = el('g', { class: `th-pastille ${k}` }, gMobile);
      const r = el('rect', { y: yy - 10, height: 20, rx: 10 }, g);
      const t = el('text', { x, y: yy + 4, 'text-anchor': ancre }, g);
      t.textContent = texte;
      const lw = (t.getComputedTextLength() || texte.length * 6.4) + 14;
      const x0 = ancre === 'end' ? x - lw + 7 : x - 7;
      r.setAttribute('x', x0);
      r.setAttribute('width', lw);
    }

    // ---------- Chiffres et verdict ----------
    function maj() {
      const { a, b } = val;
      const kA = a + ZERO_ABSOLU;
      const kB = b + ZERO_ABSOLU;
      const rK = kB / kA;
      racine.querySelectorAll('input[type=range]').forEach(i => { if (+i.value !== val[i.dataset.k]) i.value = val[i.dataset.k]; });
      racine.querySelectorAll('output').forEach(o => {
        const k = o.htmlFor.value.slice(-1);
        o.textContent = `${degres(val[k])} · ${kelvins(val[k])}`;
      });
      cellule('c', 'a').textContent = degres(a);
      cellule('c', 'b').textContent = degres(b);
      cellule('kv', 'a').textContent = kelvins(a);
      cellule('kv', 'b').textContent = kelvins(b);
      cellule('c', 'ecart').textContent = `${f0.format(b - a)}\u00a0°C`;
      cellule('kv', 'ecart').textContent = `${f0.format(b - a)}\u00a0K`;
      const cR = cellule('c', 'rapport');
      const absurde = a === 0 || (a !== b && (a < 0 || b <= 0)); // deux températures égales : le rapport 1 reste juste
      cR.textContent = a === 0 ? 'impossible' : rapport(b / a);
      cR.classList.toggle('th-absurde', absurde);
      cellule('kv', 'rapport').textContent = rapport(rK);

      let texte;
      if (a === 0) {
        texte = `<strong>En °C, le rapport est impossible à calculer, car on ne peut pas diviser par zéro.</strong> Pourtant, à 0\u00a0°C, la chaleur n'a pas disparu. Ce zéro marque seulement la température où l'eau gèle. En kelvins, aucun problème, ${fois(rK)}.`;
      } else if (a === b) {
        texte = '<strong>Les deux températures sont égales.</strong> L\'écart est nul et le rapport vaut 1, dans les deux échelles.';
      } else if (b === 0) {
        texte = `<strong>En °C, le rapport vaut 0, comme si B n'avait plus aucune chaleur.</strong> Il fait pourtant seulement 0\u00a0°C. En kelvins, ${fois(rK)}.`;
      } else if (a * b < 0) {
        texte = `<strong>En °C, le rapport est négatif, ce qui ne veut rien dire.</strong> Une température ne peut pas être un nombre négatif de fois plus chaude qu'une autre. En kelvins, ${fois(rK)}.`;
      } else if (a < 0 && b < 0) {
        texte = `<strong>Sous zéro, le rapport en °C va même dans le mauvais sens.</strong> Il dirait que ${fois(b / a)}, alors que c'est l'inverse. En kelvins, ${fois(rK)}.`;
      } else if (estDouble(rK)) {
        texte = `<strong>Bravo, il fait vraiment deux fois plus chaud en B qu'en A.</strong> ${kelvins(b)}, c'est bien le double de ${kelvins(a)}. En degrés Celsius, cela donne ${degres(b)}, bien plus que ${degres(2 * a)}.`;
      } else {
        texte = `<strong>En °C, on croirait que ${fois(b / a)}. En réalité, ${fois(rK)}.</strong> L'écart, lui, est le même dans les deux échelles. Il ne dépend pas de l'endroit où l'on met le zéro.`;
      }
      verdict.innerHTML = texte;
      majDefis({ a, b, rK });
      dessiner();
    }

    // ---------- Commandes ----------
    racine.addEventListener('input', e => {
      const i = e.target.closest('input[type=range]');
      if (!i) return;
      val[i.dataset.k] = borne(+i.value);
      maj();
    });
    racine.addEventListener('click', e => {
      const b = e.target.closest('.th-pas');
      if (!b) return;
      val[b.dataset.k] = borne(val[b.dataset.k] + +b.dataset.d);
      maj();
    });

    geometrie();
    maj();
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        if (!racine.isConnected) { ro.disconnect(); return; }
        if (svg.parentElement.clientWidth) geometrie();
      });
      ro.observe(svg.parentElement);
    }
  };
})();
