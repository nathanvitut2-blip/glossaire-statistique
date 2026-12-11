/* Outils partagés par les graphiques de la notion « Pourquoi représenter les données ».

   W.reFmt(x, dec)            un nombre à la française (virgule, espace des milliers, signe −), avec dec
                              décimales au plus (2 par défaut).
   W.reIndices(valeurs)       effectif, moyenne et écart-type d'une série. On divise par le nombre de
                              valeurs n, comme partout dans l'appli.
   W.reTextes(racine)         les paragraphes <p data-cas="…"> placés dans un widget par le fichier de la
                              notion, rangés par cas ({ cas: html }). Ils sont retirés du widget.
   W.reRemplir(texte, o)      remplace chaque {cle} du texte par o.cle.
   W.reReduit()               vrai quand l'appareil demande des animations réduites.
   W.reRadios(groupe, choix)  des boutons role="radio" : un clic ou les flèches cochent un bouton, et
                              choix(valeur) est appelé. Contrairement à W.eqSeg, aucun bouton n'a besoin
                              d'être coché au départ (le premier reçoit alors la tabulation).
   W.reNotion(id)             le titre d'une notion du sommaire, et si elle est déjà en ligne.
   W.reVignette(type)         une petite image (SVG) d'un type de graphique : barres, secteurs,
                              barres-ordonnees, histogramme, polygone, boite, nuage, barres-erreur,
                              barres-groupees, ordonnees-groupees, aucun. Ce sont des dessins
                              schématiques, sans données.
   W.rePas(etendue, nMax)     un pas de graduation lisible (1, 2 ou 5 fois une puissance de 10) qui donne
                              au plus nMax intervalles sur l'étendue.
   W.rePastille(g, x, y, texte, classe, w)   une étiquette arrondie centrée sur x, gardée dans le cadre
                              (de 3 à w − 3) ; renvoie { x0, x1 }.
   Les couleurs viennent des classes CSS (bloc « Notion pourquoi-representer » de style.css). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const formats = {};
  W.reFmt = function (x, dec) {
    const k = dec ?? 2;
    if (!formats[k]) formats[k] = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: k });
    const v = Math.abs(x) < 0.5 * Math.pow(10, -k) ? 0 : x;
    return formats[k].format(v).replace('-', '−');
  };

  W.reIndices = function (valeurs) {
    const n = valeurs.length;
    const somme = valeurs.reduce((a, b) => a + b, 0);
    const moyenne = somme / n;
    const variance = valeurs.reduce((a, v) => a + (v - moyenne) ** 2, 0) / n;
    return { n, somme, moyenne, variance, et: Math.sqrt(variance) };
  };

  W.reTextes = function (racine) {
    const t = {};
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => { t[p.dataset.cas] = p.innerHTML.trim(); p.remove(); });
    return t;
  };

  W.reRemplir = (texte, o) => String(texte || '').replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));

  W.reReduit = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  W.reRadios = function (groupe, choix) {
    const boutons = [...groupe.querySelectorAll('[role="radio"]')];
    function tabulation() {
      const coche = boutons.find(x => x.getAttribute('aria-checked') === 'true');
      boutons.forEach(x => { x.tabIndex = x === (coche || boutons[0]) ? 0 : -1; });
    }
    function cocher(b, focus) {
      boutons.forEach(x => x.setAttribute('aria-checked', String(x === b)));
      tabulation();
      if (focus) b.focus();
      choix(b.dataset.valeur);
    }
    groupe.addEventListener('click', e => {
      const b = e.target.closest('[role="radio"]');
      if (b && b.getAttribute('aria-checked') !== 'true') cocher(b, false);
    });
    groupe.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) {
        // Espace ou Entrée cochent le bouton qui a le focus (utile quand rien n'est encore coché)
        if ((e.key === ' ' || e.key === 'Enter') && boutons.includes(document.activeElement)) {
          e.preventDefault();
          if (document.activeElement.getAttribute('aria-checked') !== 'true') cocher(document.activeElement, true);
        }
        return;
      }
      e.preventDefault();
      const k = boutons.indexOf(document.activeElement);
      const coche = boutons.findIndex(x => x.getAttribute('aria-checked') === 'true');
      // Sans bouton coché, la première flèche coche le bouton qui a le focus
      const cible = coche < 0 && k >= 0 ? k : (k + d + boutons.length) % boutons.length;
      cocher(boutons[cible], true);
    });
    tabulation();
    return {
      choisir: v => { const b = boutons.find(x => x.dataset.valeur === v); if (b) cocher(b, false); },
      vider: () => { boutons.forEach(x => x.setAttribute('aria-checked', 'false')); tabulation(); }
    };
  };

  W.reNotion = function (id) {
    const S = window.SOMMAIRE || { chapitres: [] };
    const C = window.CONTENUS || {};
    for (const ch of S.chapitres) {
      const n = ch.notions.find(x => x.id === id);
      if (n) return { id, titre: n.titre, dispo: Object.prototype.hasOwnProperty.call(C, id) };
    }
    return null;
  };

  W.rePas = function (etendue, nMax) {
    for (let e = -3; e < 7; e++) {
      for (const b of [1, 2, 5]) {
        const p = b * Math.pow(10, e);
        if (etendue / p <= nMax + 1e-9) return p;
      }
    }
    return etendue;
  };

  W.rePastille = function (g, x, y, texte, classe, w) {
    const gg = W.svg('g', { class: 're-pastille ' + (classe || '') }, g);
    const rect = W.svg('rect', { y, height: 21, rx: 10.5 }, gg);
    const t = W.svg('text', { y: y + 15 }, gg);
    t.textContent = texte;
    const lw = (t.getComputedTextLength() || texte.length * 6.6) + 18;
    const x0 = Math.min(w - 3 - lw, Math.max(3, x - lw / 2));
    rect.setAttribute('x', x0);
    rect.setAttribute('width', lw);
    t.setAttribute('x', x0 + lw / 2);
    return { x0, x1: x0 + lw };
  };

  // ---------- Vignettes des types de graphiques (viewBox 120 × 80, ligne de base à y = 70) ----------
  const base = '<path class="re-v-axe" d="M12 70H112M12 70V8"/>';
  const barres = (hs, x0, lb, ecart, classe) => hs.map((h, i) => `<rect class="${classe || 're-v-a'}" x="${x0 + i * (lb + ecart)}" y="${70 - h}" width="${lb}" height="${h}" rx="2"/>`).join('');
  const VIGNETTES = {
    barres: base + barres([34, 52, 22, 42], 22, 16, 9),
    secteurs: '<circle class="re-v-a" cx="60" cy="40" r="30"/><path class="re-v-b" d="M60 40V10A30 30 0 0 1 86 55Z"/><path class="re-v-c" d="M60 40L86 55A30 30 0 0 1 45.2 66Z"/><path class="re-v-sep" d="M60 40V10M60 40L86 55M60 40L45.2 66"/>',
    'barres-ordonnees': base + barres([14, 24, 36, 48, 56], 20, 13, 7) + '<path class="re-v-fleche" d="M22 76H104M99 73l5 3-5 3"/>',
    histogramme: base + barres([8, 20, 38, 52, 40, 22, 10], 16, 13, 0),
    polygone: base + '<path class="re-v-ligne" d="M16 68L29.5 62L42.5 50L55.5 32L68.5 18L81.5 30L94.5 48L107.5 62"/>' + [[29.5, 62], [42.5, 50], [55.5, 32], [68.5, 18], [81.5, 30], [94.5, 48]].map(([x, y]) => `<circle class="re-v-pt" cx="${x}" cy="${y}" r="2.6"/>`).join(''),
    boite: base + [[34, 22, 30, 44, 54, 64], [78, 14, 24, 34, 42, 58]].map(([x, mn, q1, md, q3, mx]) => `<path class="re-v-trait" d="M${x} ${70 - mn}V${70 - q1}M${x} ${70 - q3}V${70 - mx}M${x - 6} ${70 - mn}H${x + 6}M${x - 6} ${70 - mx}H${x + 6}"/><rect class="re-v-boite" x="${x - 12}" y="${70 - q3}" width="24" height="${q3 - q1}" rx="2"/><path class="re-v-med" d="M${x - 12} ${70 - md}H${x + 12}"/>`).join(''),
    nuage: base + [[22, 60], [28, 54], [34, 58], [40, 47], [46, 50], [52, 42], [57, 46], [62, 36], [68, 40], [73, 31], [79, 34], [85, 24], [90, 28], [96, 18], [102, 22]].map(([x, y]) => `<circle class="re-v-pt" cx="${x}" cy="${y}" r="3"/>`).join(''),
    'barres-erreur': base + barres([38, 30, 48], 24, 18, 14) + [[33, 38, 9], [65, 30, 8], [97, 48, 10]].map(([x, h, e]) => `<path class="re-v-erreur" d="M${x} ${70 - h - e}V${70 - h + e}M${x - 5} ${70 - h - e}H${x + 5}M${x - 5} ${70 - h + e}H${x + 5}"/>`).join(''),
    'barres-groupees': base + [[30, 44], [48, 26], [18, 36]].map(([a, b], k) => barres([a], 20 + k * 31, 11, 0) + barres([b], 32 + k * 31, 11, 0, 're-v-b')).join(''),
    'ordonnees-groupees': base + [0, 1].map(k => barres(k ? [12, 22, 34, 44] : [26, 34, 24, 14], 18 + k * 48, 9, 2, k ? 're-v-b' : 're-v-a')).join('') + '<path class="re-v-fleche" d="M18 76H55M50 73l5 3-5 3M66 76H103M98 73l5 3-5 3"/>',
    aucun: '<rect class="re-v-vide" x="14" y="8" width="92" height="64" rx="10"/><path class="re-v-croix" d="M48 28l24 24M72 28L48 52"/>'
  };
  W.reVignette = function (type) {
    const t = VIGNETTES[type] ? type : 'aucun';
    return `<svg class="re-vignette" data-type="${t}" viewBox="0 0 120 80" aria-hidden="true" focusable="false">${VIGNETTES[t]}</svg>`;
  };
})();
