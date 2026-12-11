/* « associer-boites » : quatre histogrammes et quatre boîtes à moustaches à apparier. Les séries sont
   des notes sur 20 (40 étudiants par partiel, inventées) : une symétrique, une étirée vers la droite,
   une étirée vers la gauche, et une compacte avec une seule note isolée. On touche un histogramme puis
   une boîte (ou l'inverse) ; une bonne paire reste affichée, une mauvaise est signalée. Au clavier, Tab
   et Entrée suffisent.

   Les deux séries étirées n'ont aucune valeur atypique : leur queue allonge une moustache. Seule la
   série avec une note isolée en a une, dessinée seule. Asymétrique ne veut donc pas dire « avec une
   valeur extrême ». Les boîtes sont calculées sur les séries elles-mêmes (W.gxBoite : quartiles de
   l'appli, moustaches selon la règle la plus courante), et les histogrammes ont des classes de 2 points,
   [0 ; 2[, [2 ; 4[… (aucune note ne vaut 20, qui tomberait dans une classe [20 ; 22[).
   Les séries sont dans SERIES ci-dessous (vérifiées en python : effectifs, quartiles, moustaches).

   Contenu (dans le fichier de la notion) : les messages.
     <div data-widget="associer-boites" data-config='{"id": "associer"}'>
       <p data-cas="depart">…</p> <p data-cas="choisi-h">…</p> <p data-cas="choisi-b">…</p>
       <p data-cas="faux">…</p> <p data-cas="symetrique">…</p> <p data-cas="droite">…</p>
       <p data-cas="gauche">…</p> <p data-cas="atypique">…</p> <p data-cas="fin">…</p>
     </div>
   {lettre} est remplacé par la lettre de l'histogramme choisi. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  // Dans l'ordre des histogrammes A, B, C, D
  const SERIES = [
    { id: 'droite', notes: [2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 12, 13, 14] },
    { id: 'symetrique', notes: [3, 4, 5, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8, 9, 9, 9, 9, 9, 10, 10, 10, 10, 11, 11, 11, 11, 11, 12, 12, 12, 12, 13, 13, 13, 13, 14, 14, 15, 16, 17] },
    { id: 'atypique', notes: [2, 9, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 14, 14, 14, 14, 14, 14, 15, 15, 15, 16, 16] },
    { id: 'gauche', notes: [6, 8, 8, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12, 12, 13, 13, 13, 13, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15, 16, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18] }
  ];
  const LETTRES = ['A', 'B', 'C', 'D'];
  const MAXN = 20;     // haut commun des quatre histogrammes (effectif)

  W['associer-boites'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const textes = W.reTextes(racine);
    const series = (cfg.series || SERIES).map((s, i) => Object.assign({ i, lettre: LETTRES[i], boite: W.gxBoite(s.notes), classes: W.gxClasses(s.notes, 2) }, s));
    let ordre = [];               // ordre d'affichage des boîtes
    let trouves = new Set();
    let selH = -1;
    let selB = -1;

    racine.classList.add('w-associer-boites');
    racine.innerHTML = `
      <div class="gx-as-rangee">
        <p class="gx-as-lib" id="${'as-h-' + (cfg.id || 'a')}">Histogrammes</p>
        <div class="gx-as-grille" role="group" aria-labelledby="${'as-h-' + (cfg.id || 'a')}"></div>
      </div>
      <div class="gx-as-rangee">
        <p class="gx-as-lib" id="${'as-b-' + (cfg.id || 'a')}">Boîtes à moustaches</p>
        <div class="gx-as-grille" role="group" aria-labelledby="${'as-b-' + (cfg.id || 'a')}"></div>
      </div>
      <p class="gq-msg gx-as-msg" aria-live="polite"></p>
      <div class="gx-as-bas">
        <ul class="gx-as-points" aria-hidden="true">${series.map(() => '<li></li>').join('')}</ul>
        <span class="gx-as-compte"></span>
        <button type="button" class="btn-lien" data-recommencer>Recommencer</button>
      </div>`;
    const [grilleH, grilleB] = racine.querySelectorAll('.gx-as-grille');
    const msg = racine.querySelector('.gx-as-msg');
    const compte = racine.querySelector('.gx-as-compte');

    // ---------- Les vignettes ----------
    const VW = 220;
    const VH = 112;
    const px = 12;
    const X = v => px + (v / 20) * (VW - 2 * px);
    function vignetteHisto(s) {
      const svg = el('svg', { class: 're-svg gx-svg gx-vignette', viewBox: `0 0 ${VW} ${VH}`, 'aria-hidden': 'true', focusable: 'false' });
      const y0 = VH - 22;
      const u = (y0 - 8) / MAXN;
      el('line', { class: 'gx-repere', x1: px, x2: VW - px, y1: y0 - 10 * u, y2: y0 - 10 * u }, svg);
      s.classes.classes.forEach(c => {
        if (c.n) el('rect', { class: 'gx-barre', x: X(c.a).toFixed(2), y: (y0 - c.n * u).toFixed(2), width: (X(c.b) - X(c.a)).toFixed(2), height: (c.n * u).toFixed(2) }, svg);
      });
      el('line', { class: 'gx-zero', x1: px, x2: VW - px, y1: y0, y2: y0 }, svg);
      [0, 10, 20].forEach(v => { const t = el('text', { class: 'gx-v-lib', x: X(v), y: VH - 6 }, svg); t.textContent = f(v); });
      return svg;
    }
    function vignetteBoite(s) {
      const svg = el('svg', { class: 're-svg gx-svg gx-vignette', viewBox: `0 0 ${VW} ${VH}`, 'aria-hidden': 'true', focusable: 'false' });
      const y0 = VH - 22;
      el('line', { class: 're-axe-ligne', x1: px, x2: VW - px, y1: y0, y2: y0 }, svg);
      [0, 5, 10, 15, 20].forEach(v => {
        el('line', { class: 're-tick', x1: X(v), x2: X(v), y1: y0, y2: y0 + 4 }, svg);
        if (v % 10 === 0) { const t = el('text', { class: 'gx-v-lib', x: X(v), y: VH - 6 }, svg); t.textContent = f(v); }
      });
      W.gxDessinerBoite(svg, s.boite, { X, y: y0 / 2 + 4, h: 30, r: 4.5 });
      return svg;
    }
    const decrireH = s => `Histogramme ${s.lettre}. Effectifs par classe de 2 points, de 0 à 20 : ${s.classes.classes.map(c => f(c.n)).join(', ')} (premières classes vides omises : la première classe est ${W.gxClasseTexte(s.classes.classes[0].a, s.classes.classes[0].b)}).`;
    const decrireB = (s, j) => {
      const b = s.boite;
      return `Boîte ${j + 1}. Moustache de ${f(b.moustacheBasse)} à ${f(b.q1)}, boîte de ${f(b.q1)} à ${f(b.q3)} avec la médiane à ${f(b.mediane)}, moustache de ${f(b.q3)} à ${f(b.moustacheHaute)}. ${b.atypiques.length ? `Valeur atypique, dessinée seule : ${W.listeFr(b.atypiques.map(v => f(v)))}.` : 'Aucune valeur atypique.'}`;
    };

    const cartesH = series.map(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gx-carte';
      b.dataset.h = s.i;
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<span class="gx-badge" aria-hidden="true">${s.lettre}</span>`;
      b.appendChild(vignetteHisto(s));
      b.setAttribute('aria-label', decrireH(s));
      grilleH.appendChild(b);
      return b;
    });
    const cartesB = series.map(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gx-carte gx-carte-b';
      b.dataset.b = s.i;
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="gx-badge gx-badge-vide" aria-hidden="true">?</span>';
      b.appendChild(vignetteBoite(s));
      return b;
    });

    // Les boîtes dans un ordre mélangé, aucune sous son histogramme
    function melanger() {
      do { ordre = W.gqMelanger(series.map(s => s.i)); } while (ordre.some((v, j) => v === j));
      grilleB.textContent = '';
      ordre.forEach((i, j) => {
        const b = cartesB[i];
        b.setAttribute('aria-label', decrireB(series[i], j));
        grilleB.appendChild(b);
      });
    }

    function maj() {
      cartesH.forEach((b, i) => {
        const ok = trouves.has(i);
        b.classList.toggle('gx-trouve', ok);
        b.disabled = ok;
        b.setAttribute('aria-pressed', String(selH === i));
      });
      cartesB.forEach((b, i) => {
        const ok = trouves.has(i);
        b.classList.toggle('gx-trouve', ok);
        b.disabled = ok;
        b.setAttribute('aria-pressed', String(selB === i));
        const badge = b.querySelector('.gx-badge');
        badge.textContent = ok ? series[i].lettre : '?';
        badge.classList.toggle('gx-badge-vide', !ok);
      });
      racine.querySelectorAll('.gx-as-points li').forEach((li, j) => li.classList.toggle('gx-ok', j < trouves.size));
      compte.textContent = `${trouves.size} paire${trouves.size > 1 ? 's' : ''} sur ${series.length}`;
      racine.dataset.etat = JSON.stringify({
        ordre: ordre.map(i => series[i].id), trouves: [...trouves].map(i => series[i].id), selH, selB,
        boites: series.map(s => ({ id: s.id, q1: s.boite.q1, mediane: s.boite.mediane, q3: s.boite.q3, moustaches: [s.boite.moustacheBasse, s.boite.moustacheHaute], atypiques: s.boite.atypiques })),
        classes: series.map(s => s.classes.classes.map(c => [c.a, c.n]))
      });
    }
    function dire(cas, o) {
      msg.innerHTML = W.reRemplir(textes[cas] || '', o || {});
      msg.classList.toggle('gq-ok', cas !== 'faux' && !cas.startsWith('choisi') && cas !== 'depart');
      msg.classList.toggle('gq-ko', cas === 'faux');
    }

    function essayer() {
      if (selH < 0 || selB < 0) return;
      const h = selH;
      const b = selB;
      selH = -1;
      selB = -1;
      if (h === b) {
        trouves.add(h);
        maj();
        if (trouves.size === series.length) dire('fin');
        else dire(series[h].id);
        // Le focus va à la prochaine carte encore libre
        const suivante = cartesH.find((x, i) => !trouves.has(i));
        if (suivante) suivante.focus({ preventScroll: true });
        else racine.querySelector('[data-recommencer]').focus({ preventScroll: true });
      } else {
        maj();
        dire('faux');
        const carte = cartesB[b];
        carte.classList.remove('gx-rate');
        void carte.offsetWidth;
        carte.classList.add('gx-rate');
      }
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.h !== undefined) {
        const i = +b.dataset.h;
        selH = selH === i ? -1 : i;
        if (selB >= 0 && selH >= 0) { essayer(); return; }
        maj();
        dire(selH >= 0 ? 'choisi-h' : 'depart', { lettre: series[i].lettre });
      } else if (b.dataset.b !== undefined) {
        const i = +b.dataset.b;
        selB = selB === i ? -1 : i;
        if (selH >= 0 && selB >= 0) { essayer(); return; }
        maj();
        dire(selB >= 0 ? 'choisi-b' : 'depart');
      } else if (b.hasAttribute('data-recommencer')) {
        trouves = new Set();
        selH = -1;
        selB = -1;
        melanger();
        maj();
        dire('depart');
        cartesH[0].focus({ preventScroll: true });
      }
    });
    racine.addEventListener('animationend', e => { if (e.target.classList.contains('gx-rate')) e.target.classList.remove('gx-rate'); });

    melanger();
    maj();
    dire('depart');
  };
})();
