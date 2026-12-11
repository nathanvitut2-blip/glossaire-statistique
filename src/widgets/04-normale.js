/* Outils partagés par les graphiques de la notion « La loi normale ».

   W.noRepartition(z)       part des valeurs situées sous z écarts-types de la moyenne, pour une loi
                            normale (de 0 à 1). Approximation d'Abramowitz et Stegun (formule 7.1.26),
                            précise à 2 dix-millionièmes près : largement assez pour des pourcentages
                            arrondis.
   W.noPart(a, b, m, s)     part des valeurs comprises entre a et b, pour une loi normale de moyenne m et
                            d'écart-type s (de 0 à 1).
   W.noDensite(x, m, s)     hauteur de la courbe en cloche en x (l'aire totale sous la courbe vaut 1).
   W.noPct(p)               un pourcentage arrondi comme partout dans la notion : à l'unité entre 10 et
                            99 %, au dixième en dehors (68 %, 95 %, 99,7 %, 2,3 %, 0,1 %).
   W.noFmt(x, dec)          un nombre à la française, avec dec décimales au plus.
   W.noPasRond(etendue, pxParUnite, minPx)   un pas de graduation lisible (1, 2, 5, 10, 20…).
   W.noChemin(f, a, b, X, Y, n)              le tracé SVG d'une courbe y = f(x) entre a et b.
   W.noPastille(g, x, y, texte, classe, w, ancre)   une étiquette arrondie, gardée dans le cadre
                            (de 3 à w − 3) ; renvoie { x0, x1, g }.
   W.noEcarter(a, b, milieu, w)   écarte deux pastilles d'une même rangée qui se chevauchent.
   W.noAxe(g, o)            un axe gradué : o = { X, min, max, y, w, pas (entre deux nombres), pasTick
                            (entre deux graduations), pasMin (écart minimal entre deux nombres, quand pas
                            n'est pas donné), origine (une graduation passe par elle), yLib (hauteur des
                            nombres sous l'axe, 20 par défaut) } ;
                            renvoie les nombres écrits : [{ v, x, t }].
   Les couleurs viennent des classes CSS (bloc « Notion loi-normale » de style.css). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  // ---------- Calculs ----------
  function erf(x) {
    const signe = x < 0 ? -1 : 1;
    const a = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * a);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
    return signe * y;
  }
  W.noRepartition = z => 0.5 * (1 + erf(z / Math.SQRT2));
  W.noPart = (a, b, m, s) => Math.max(0, W.noRepartition((b - m) / s) - W.noRepartition((a - m) / s));
  W.noDensite = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

  const formats = {};
  W.noFmt = function (x, dec) {
    const k = dec ?? 2;
    if (!formats[k]) formats[k] = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: k });
    const v = Math.abs(x) < 0.5 * Math.pow(10, -k) ? 0 : x;
    return formats[k].format(v).replace('-', '−');
  };

  W.noPct = function (p) {
    const v = p * 100;
    if (v <= 0) return '0 %';
    if (v < 0.05) return 'moins de 0,1 %';
    if (v >= 99.95) return 'plus de 99,9 %';
    return W.noFmt(v, v < 10 || v > 99 ? 1 : 0) + ' %';
  };

  // ---------- Dessin ----------
  W.noPasRond = function (etendue, pxParUnite, minPx) {
    for (let e = -3; e < 6; e++) {
      for (const b of [1, 2, 5]) {
        const p = b * Math.pow(10, e);
        if (p * pxParUnite >= minPx) return p;
      }
    }
    return etendue;
  };

  W.noChemin = function (f, a, b, X, Y, n) {
    const k = n || 120;
    let d = '';
    for (let i = 0; i <= k; i++) {
      const x = a + (b - a) * i / k;
      d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1);
    }
    return d;
  };

  W.noPastille = function (g, x, y, texte, classe, w, ancre) {
    const gg = W.svg('g', { class: 'no-pastille ' + (classe || '') }, g);
    const rect = W.svg('rect', { y, height: 21, rx: 10.5 }, gg);
    const t = W.svg('text', { y: y + 15 }, gg);
    t.textContent = texte;
    const lw = (t.getComputedTextLength() || texte.length * 6.6) + 18;
    let x0 = ancre === 'fin' ? x - lw : ancre === 'debut' ? x : x - lw / 2;
    x0 = Math.min(w - 3 - lw, Math.max(3, x0));
    rect.setAttribute('x', x0);
    rect.setAttribute('width', lw);
    t.setAttribute('x', x0 + lw / 2);
    return { x0, x1: x0 + lw, g: gg, rect, t };
  };

  // Deux pastilles de la même rangée qui se chevauchent sont écartées de part et d'autre de « milieu »
  W.noEcarter = function (a, b, milieu, w) {
    if (a.x1 + 4 <= b.x0) return;
    const la = a.x1 - a.x0;
    const lb = b.x1 - b.x0;
    let xa = milieu - 2 - la;
    let xb = milieu + 2;
    if (xa < 3) { xb += 3 - xa; xa = 3; }
    if (xb + lb > w - 3) { xa -= xb + lb - (w - 3); xb = w - 3 - lb; }
    [[a, xa], [b, xb]].forEach(([p, x0]) => {
      p.rect.setAttribute('x', x0);
      p.t.setAttribute('x', x0 + (p.x1 - p.x0) / 2);
      p.x1 = x0 + (p.x1 - p.x0);
      p.x0 = x0;
    });
  };

  W.noAxe = function (g, o) {
    const { X, min, max, y } = o;
    W.svg('line', { class: 'no-axe-ligne', x1: X(min) - 6, x2: X(max) + 6, y1: y, y2: y }, g);
    const pxU = Math.abs(X(max) - X(min)) / (max - min);
    const pLib = o.pas || Math.max(o.pasMin || 0, W.noPasRond(max - min, pxU, o.w < 420 ? 34 : 44));
    const pTick = o.pasTick || W.noPasRond(max - min, pxU, 8);
    const libs = [];
    const o0 = o.origine || 0;
    const debut = o0 + Math.ceil((min - o0) / pTick - 1e-9) * pTick;
    for (let v = debut; v <= max + 1e-9; v += pTick) {
      const vv = +v.toFixed(6);
      const majeur = Math.abs((vv - o0) / pLib - Math.round((vv - o0) / pLib)) < 1e-6;
      W.svg('line', { class: 'no-tick', x1: X(vv), x2: X(vv), y1: y, y2: y + (majeur ? 6 : 3) }, g);
      if (majeur) {
        const t = W.svg('text', { class: 'no-axe-lib', x: X(vv), y: y + (o.yLib || 20) }, g);
        t.textContent = W.noFmt(vv, 2);
        // Un nombre au bord du graphique est décalé juste assez pour rester dans le cadre
        const demi = (t.getComputedTextLength() || 0) / 2;
        const xx = o.w && demi ? Math.min(o.w - 2 - demi, Math.max(2 + demi, X(vv))) : X(vv);
        if (xx !== X(vv)) { t.setAttribute('x', xx); t.setAttribute('data-x', X(vv)); }
        libs.push({ v: vv, x: X(vv), t });
      }
    }
    return libs;
  };
})();
