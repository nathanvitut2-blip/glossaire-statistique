/* Outils de calcul partagés par tous les graphiques interactifs. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

  W.fmt = x => nf.format(x);

  // « 10 », « 10 et 14 », « 8, 10 et 14 »
  W.listeFr = arr => (arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' et ' + arr[arr.length - 1]);

  // Moyenne, médiane, mode(s) et fréquences d'une liste de nombres.
  // Si aucune valeur ne se répète (toutes différentes), il n'y a pas de mode. Si plusieurs valeurs sont à égalité, ce sont toutes des modes.
  W.statistiques = function (valeurs) {
    const n = valeurs.length;
    if (!n) return { n: 0, tri: [], modes: [], freq: new Map() };
    const tri = [...valeurs].sort((a, b) => a - b);
    const somme = tri.reduce((a, b) => a + b, 0);
    const moyenne = somme / n;
    const mediane = n % 2 ? tri[(n - 1) / 2] : (tri[n / 2 - 1] + tri[n / 2]) / 2;
    const freq = new Map();
    tri.forEach(v => freq.set(v, (freq.get(v) || 0) + 1));
    const fmax = Math.max(...freq.values());
    let modes = [...freq].filter(([, f]) => f === fmax).map(([v]) => v);
    if (fmax === 1 && freq.size > 1) modes = [];
    return { n, tri, somme, moyenne, mediane, modes, fmax, freq };
  };

  W.svg = function (tag, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  // Monte un graphique interactif (une seule fois) à partir de son élément <div data-widget="...">.
  W.monter = function (el) {
    if (el.dataset.monte) return;
    const f = W[el.dataset.widget];
    if (typeof f !== 'function') return;
    let cfg = {};
    try { cfg = JSON.parse(el.dataset.config || '{}'); } catch (err) { console.warn('Réglages illisibles pour', el.dataset.widget, err); }
    el.dataset.monte = '1';
    f(el, cfg);
  };

  // Lignes verticales de la moyenne, de la médiane et du mode, avec leur étiquette sur une rangée fixe.
  // defs : [{ k, vals, texte, visible }] ; o : { X, yAxe, w, haut }
  const TIRETS = { moyenne: '', mediane: '7 5', mode: '2 5' };
  W.marqueurs = function (g, defs, o) {
    g.textContent = '';
    defs.forEach((d, ligne) => {
      if (!d.visible || !d.vals.length) return;
      const gg = W.svg('g', { class: 'm m-' + d.k }, g);
      const yLib = (o.haut || 4) + ligne * 25;
      const xs = d.vals.map(o.X);
      xs.forEach(x => W.svg('line', { x1: x, x2: x, y1: yLib + 19, y2: o.yAxe, 'stroke-dasharray': TIRETS[d.k] || '' }, gg));
      const rect = W.svg('rect', { y: yLib, height: 20, rx: 10 }, gg);
      const t = W.svg('text', { y: yLib + 14 }, gg);
      t.textContent = d.texte;
      const lw = (t.getComputedTextLength() || d.texte.length * 6.6) + 18;
      const cx = xs.reduce((a, b) => a + b, 0) / xs.length;
      const x0 = Math.min(o.w - 4 - lw, Math.max(4, cx - lw / 2));
      rect.setAttribute('x', x0);
      rect.setAttribute('width', lw);
      t.setAttribute('x', x0 + lw / 2);
    });
  };

  // Liste de défis cochés automatiquement ; une fois réussi, un défi reste coché (mémorisé dans le navigateur).
  const COCHE = '<svg viewBox="0 0 12 12"><path d="M2.5 6.5l2.3 2.3 4.7-5"/></svg>';
  W.creerDefis = function (conteneur, liste, cle) {
    const ul = conteneur.querySelector('ul');
    const total = conteneur.querySelector('.total');
    const reussis = new Set(W.memo.lire(cle, []));
    let dejaAffiches = new Set(reussis);
    return function (s) {
      liste.forEach(d => { if (d.test(s)) reussis.add(d.id); });
      ul.innerHTML = liste.map(d => {
        const ok = reussis.has(d.id);
        const vient = ok && !dejaAffiches.has(d.id);
        return `<li class="${ok ? 'ok' : ''} ${vient ? 'vient' : ''}"><span class="coche" aria-hidden="true">${ok ? COCHE : ''}</span><span class="texte-defi">${d.texte}${ok ? '<span class="sr-only"> Réussi.</span>' : ''}</span></li>`;
      }).join('');
      total.textContent = `Défis réussis : ${reussis.size} sur ${liste.length}`;
      dejaAffiches = new Set(reussis);
      // Rien n'est enregistré tant qu'aucun défi n'est réussi.
      if (reussis.size) W.memo.ecrire(cle, [...reussis]);
    };
  };

  // Générateur pseudo-aléatoire à graine fixe (mulberry32) : les mêmes « données simulées » à chaque visite.
  W.alea = function (graine) {
    let a = graine >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // Tirage selon la loi normale centrée réduite (Box-Muller), à partir d'un générateur r.
  W.gauss = function (r) {
    let u = 0;
    while (!u) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
  };

  W.memo = {
    lire(cle, defaut) {
      try {
        const v = localStorage.getItem('glossaire-stat:' + cle);
        return v === null ? defaut : JSON.parse(v);
      } catch (e) {
        return defaut;
      }
    },
    ecrire(cle, valeur) {
      try {
        localStorage.setItem('glossaire-stat:' + cle, JSON.stringify(valeur));
      } catch (e) { /* stockage indisponible : on continue sans */ }
    },
    retirer(cle) {
      try { localStorage.removeItem('glossaire-stat:' + cle); } catch (e) { /* rien à faire */ }
    },
    // Tout ce que le glossaire a enregistré sur cet appareil (clés sans le préfixe).
    cles() {
      try {
        return Object.keys(localStorage).filter(k => k.startsWith('glossaire-stat:')).map(k => k.slice(15));
      } catch (e) {
        return [];
      }
    },
    effacer() {
      this.cles().forEach(k => {
        try { localStorage.removeItem('glossaire-stat:' + k); } catch (e) { /* rien à faire */ }
      });
    }
  };
})();
