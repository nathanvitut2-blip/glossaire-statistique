/* Graphique « serie-points » : une série de valeurs posées sur un axe, que l'étudiant déplace,
   ajoute ou retire. La moyenne, la médiane et le mode sont recalculés et redessinés en direct.

   Réglages (data-config) :
     min, max, pas      bornes de l'axe et pas d'arrondi
     nom, nomPluriel    « note », « notes »
     titre              légende au-dessus du graphique
     valeurs            série de départ
     exemples           [{ lib, valeurs }] boutons de séries toutes prêtes
     hasard             true pour proposer une série tirée au hasard
     id                 identifiant pour mémoriser les défis réussis
   Les défis ne se valident qu'après un geste de l'étudiant (glisser, ajouter, retirer, clavier). Une série
   toute prête (de départ, d'exemple ou au hasard) ne coche rien. Les défis qu'elle réussit déjà restent
   bloqués jusqu'à ce qu'un geste les défasse. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const INDICES = [
    { k: 'moyenne', lib: 'Moyenne', tirets: '' },
    { k: 'mediane', lib: 'Médiane', tirets: '7 5' },
    { k: 'mode', lib: 'Mode', tirets: '2 5' }
  ];

  W['serie-points'] = function (racine, cfg) {
    const { fmt, listeFr, statistiques, svg: el } = W;
    const min = cfg.min ?? 0;
    const max = cfg.max ?? 20;
    const pas = cfg.pas ?? 1;
    const nom = cfg.nom || 'valeur';
    const noms = cfg.nomPluriel || nom + 's';
    const MAXN = cfg.maxValeurs || 60;
    const cleDefis = 'defis:' + (cfg.id || 'serie');
    const exemples = cfg.exemples || [];

    const DEFIS = [
      { id: 'egales', texte: `Rendez la moyenne et la médiane égales, avec au moins 4 ${noms}.`, cond: s => s.n >= 4 && Math.abs(s.moyenne - s.mediane) < 1e-9 },
      { id: 'bimodale', texte: 'Créez une série qui a exactement deux modes.', cond: s => s.modes.length === 2 },
      { id: 'ecart', texte: `Éloignez la moyenne de la médiane d'au moins ${fmt(3 * pas)} point${3 * pas > 1 ? 's' : ''}.`, cond: s => s.n >= 2 && Math.abs(s.moyenne - s.mediane) >= 3 * pas - 1e-9 }
    ];
    // Défis que la série toute prête réussit déjà, en attente d'un geste qui les défasse
    let bloques = new Set();
    DEFIS.forEach(d => { d.test = s => d.cond(s) && !bloques.has(d.id); });
    const bloquer = () => {
      const s = statistiques(pts.map(p => p.v));
      bloques = new Set(DEFIS.filter(d => d.cond(s)).map(d => d.id));
    };

    let uid = 0;
    const nouveau = v => ({ id: ++uid, v });
    let pts = (cfg.valeurs || []).map(nouveau);
    const visible = { moyenne: true, mediane: true, mode: true };
    let onglet = 'moyenne';
    let drag = null;
    let finGlisse = 0;

    racine.classList.add('w-serie');
    racine.innerHTML = `
      <div class="w-indices">${INDICES.map(i => `
        <button type="button" class="indice" data-k="${i.k}" aria-pressed="true">
          <span class="indice-tete"><span class="pastille"></span>${i.lib}<span class="bascule"></span></span>
          <span class="indice-val">–</span>
        </button>`).join('')}
      </div>
      <div class="w-graphe">
        ${cfg.titre ? `<p class="w-graphe-titre">${cfg.titre}</p>` : ''}
        <svg class="w-svg" role="group" aria-label="Graphique des ${noms}"></svg>
      </div>
      <p class="w-aide">Touchez l'axe pour ajouter une ${nom}. Faites glisser un point pour le déplacer, ou vers le bas, hors du cadre, pour le retirer.</p>
      <ul class="w-chips" aria-label="Les ${noms} de la série"></ul>
      <div class="w-presets" role="group" aria-label="Séries d'exemple">
        <span class="lib">Essayer :</span>
        ${exemples.map((e, i) => `<button type="button" data-exemple="${i}">${e.lib}</button>`).join('')}
        ${cfg.hasard ? '<button type="button" data-hasard>Une classe au hasard</button>' : ''}
        <button type="button" data-vider>Tout effacer</button>
      </div>
      <div class="w-bas">
        <div class="w-carte w-calculs">
          <div class="seg" role="tablist" aria-label="Voir le calcul">
            ${INDICES.map(i => `<button type="button" role="tab" data-onglet="${i.k}">${i.lib}</button>`).join('')}
          </div>
          <div class="w-calc-corps" role="tabpanel"></div>
        </div>
        <div class="w-carte w-defis">
          <h3>Défis</h3>
          <ul></ul>
          <p class="total"></p>
        </div>
      </div>
      <p class="sr-only" aria-live="polite"></p>`;

    const svg = racine.querySelector('svg');
    const ulChips = racine.querySelector('.w-chips');
    const corpsCalc = racine.querySelector('.w-calc-corps');
    const annonce = racine.querySelector('[aria-live]');

    const zone = el('rect', { class: 'zone' }, svg);
    const gAxe = el('g', { class: 'axe' }, svg);
    const gMarq = el('g', { class: 'marq' }, svg);
    const gPts = el('g', { class: 'pts' }, svg);
    const dots = new Map();

    // ---------- Géométrie ----------
    let G = {};
    function geometrie() {
      const w = Math.max(260, Math.round(svg.parentElement.clientWidth || 600));
      const px = 22;
      const pw = w - 2 * px;
      const nPas = Math.round((max - min) / pas);
      const pxPas = pw / nPas;
      const r = Math.max(6.5, Math.min(11, pxPas * 0.42));
      G = { w, px, pw, nPas, pxPas, r, hautLib: 3 * 25 + 4, yAxe: 0 };
    }
    const X = v => G.px + ((v - min) / (max - min)) * G.pw;
    const arrondi = v => +Math.min(max, Math.max(min, min + Math.round((v - min) / pas) * pas)).toFixed(6);
    const valeurA = x => arrondi(min + ((x - G.px) / G.pw) * (max - min));

    // ---------- Dessin ----------
    function dessiner() {
      const s = statistiques(pts.map(p => p.v));
      const ordre = [...pts].sort((a, b) => a.v - b.v || a.id - b.id);
      const pile = new Map();
      const rang = new Map();
      let maxPile = 0;
      for (const p of ordre) {
        const k = pile.get(p.v) || 0;
        pile.set(p.v, k + 1);
        rang.set(p.id, k);
        maxPile = Math.max(maxPile, k + 1);
      }
      const pasY = 2 * G.r + 2;
      const yAxe = G.hautLib + Math.max(5, maxPile + 1) * pasY;
      const h = yAxe + 36;
      G.yAxe = yAxe;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', h);
      zone.setAttribute('width', G.w);
      zone.setAttribute('height', yAxe + 14);

      dessinerAxe(yAxe);
      dessinerMarqueurs(s, yAxe);
      dessinerPoints(rang, yAxe, pasY, h);
      majPanneaux(s);
    }

    function dessinerAxe(y) {
      gAxe.textContent = '';
      el('line', { class: 'axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: y, y2: y }, gAxe);
      const tous = [1, 2, 5, 10, 20, 50, 100];
      const pasLib = tous.find(k => k * G.pxPas >= 28) || 200;
      const pasTick = tous.find(k => k * G.pxPas >= 7) || pasLib;
      for (let i = 0; i <= G.nPas; i++) {
        if (i % pasTick && i % pasLib) continue;
        const v = +(min + i * pas).toFixed(6);
        const x = X(v);
        const majeur = i % pasLib === 0;
        el('line', { class: 'axe-tick', x1: x, x2: x, y1: y, y2: y + (majeur ? 6 : 3) }, gAxe);
        if (majeur) el('text', { class: 'axe-lib', x, y: y + 21 }, gAxe).textContent = fmt(v);
      }
    }

    function dessinerMarqueurs(s, yAxe) {
      if (!s.n) { gMarq.textContent = ''; return; }
      W.marqueurs(gMarq, [
        { k: 'moyenne', vals: [s.moyenne], texte: 'Moyenne ' + fmt(s.moyenne), visible: visible.moyenne },
        { k: 'mediane', vals: [s.mediane], texte: 'Médiane ' + fmt(s.mediane), visible: visible.mediane },
        { k: 'mode', vals: s.modes, texte: (s.modes.length > 1 ? 'Modes ' : 'Mode ') + listeFr(s.modes.map(fmt)), visible: visible.mode }
      ], { X, yAxe, w: G.w });
    }

    function dessinerPoints(rang, yAxe, pasY, h) {
      const vivants = new Set(pts.map(p => p.id));
      for (const [id, g] of dots) {
        if (!vivants.has(id)) { g.remove(); dots.delete(id); }
      }
      for (const p of pts) {
        let g = dots.get(p.id);
        if (!g) {
          g = el('g', { class: 'pt nouveau', tabindex: 0, role: 'slider', 'data-id': p.id, 'aria-valuemin': min, 'aria-valuemax': max }, gPts);
          el('circle', { class: 'hit', cx: 0, cy: 0 }, g);
          el('circle', { class: 'vis', cx: 0, cy: 0 }, g);
          dots.set(p.id, g);
          requestAnimationFrame(() => requestAnimationFrame(() => g.classList.remove('nouveau')));
        }
        g.firstChild.setAttribute('r', G.r + 9);
        g.lastChild.setAttribute('r', G.r);
        const enMain = drag && drag.id === p.id;
        let y = yAxe - G.r - 3 - rang.get(p.id) * pasY;
        if (enMain && drag.retirer) y = Math.min(drag.y, h - G.r - 2);
        g.style.transform = `translate(${X(p.v)}px, ${y}px)`;
        g.classList.toggle('drag', !!enMain);
        g.classList.toggle('retirer', !!(enMain && drag.retirer));
        g.setAttribute('aria-valuenow', p.v);
        g.setAttribute('aria-label', `${nom} ${fmt(p.v)}`);
      }
    }

    // ---------- Panneaux autour du graphique ----------
    function majPanneaux(s) {
      racine.querySelectorAll('.indice').forEach(b => {
        const k = b.dataset.k;
        let val = '–';
        if (s.n) val = k === 'moyenne' ? fmt(s.moyenne) : k === 'mediane' ? fmt(s.mediane) : (s.modes.length ? listeFr(s.modes.map(fmt)) : 'Aucun');
        b.querySelector('.indice-val').textContent = val;
        b.setAttribute('aria-pressed', String(visible[k]));
        b.querySelector('.bascule').textContent = visible[k] ? 'Affichée' : 'Masquée';
        const lib = INDICES.find(i => i.k === k).lib;
        b.setAttribute('aria-label', `${lib} : ${val}. ${visible[k] ? 'Masquer' : 'Afficher'} sur le graphique`);
      });

      const tri = [...pts].sort((a, b) => a.v - b.v || a.id - b.id);
      ulChips.innerHTML = tri.map(p => `<li class="chip"><span>${fmt(p.v)}</span><button type="button" data-retire="${p.id}" aria-label="Retirer ${fmt(p.v)}">×</button></li>`).join('')
        + (pts.length < MAXN ? '<li><button type="button" class="chip chip-ajout" data-ajoute>+ Ajouter</button></li>' : '');

      majCalculs(s);
      DEFIS.forEach(d => { if (!d.cond(s)) bloques.delete(d.id); });
      majDefis(s);
      if (!drag) annonce.textContent = s.n ? `Moyenne ${fmt(s.moyenne)}, médiane ${fmt(s.mediane)}, ${s.modes.length ? 'mode ' + listeFr(s.modes.map(fmt)) : 'pas de mode'}.` : `Aucune ${nom}.`;
    }

    function majCalculs(s) {
      racine.querySelectorAll('[data-onglet]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.onglet === onglet)));
      let h;
      if (!s.n) {
        h = `<p class="w-expl">Ajoutez au moins une ${nom} pour voir le calcul.</p>`;
      } else if (onglet === 'moyenne') {
        h = `<p class="calc">(${s.tri.map(fmt).join(' + ')}) ÷ ${s.n} = <span class="c-moyenne">${fmt(s.moyenne)}</span></p>
             <p class="w-expl">On additionne les ${s.n} ${s.n > 1 ? noms : nom} (total ${fmt(s.somme)}), puis on divise par leur nombre.</p>`;
      } else if (onglet === 'mediane') {
        const impair = s.n % 2 === 1;
        const i1 = impair ? (s.n - 1) / 2 : s.n / 2 - 1;
        const i2 = impair ? i1 : s.n / 2;
        h = `<ol class="rangs" aria-label="Les ${noms} rangées dans l'ordre">${s.tri.map((v, i) => `<li class="${i === i1 || i === i2 ? 'milieu' : ''}">${fmt(v)}</li>`).join('')}</ol>`
          + (s.n === 1
            ? `<p class="w-expl">Une seule ${nom}, qui est donc aussi la médiane.</p>`
            : impair
            ? `<p class="w-expl">${s.n} ${noms} rangées dans l'ordre. C'est un nombre impair, donc la médiane est la valeur en position ${i1 + 1}, soit <strong class="c-mediane">${fmt(s.mediane)}</strong>.</p>`
            : `<p class="w-expl">${s.n} ${noms} rangées dans l'ordre. C'est un nombre pair, donc on fait la moyenne des deux valeurs centrales (positions ${i1 + 1} et ${i2 + 1}). (${fmt(s.tri[i1])} + ${fmt(s.tri[i2])}) ÷ 2 = <strong class="c-mediane">${fmt(s.mediane)}</strong>.</p>`);
      } else {
        const freq = [...s.freq].sort((a, b) => a[0] - b[0]);
        let expl;
        if (s.n === 1) expl = `Une seule ${nom}, qui est donc aussi le mode.`;
        else if (!s.modes.length) expl = `Toutes les ${noms} sont différentes et n'apparaissent qu'une fois chacune. Il n'y a donc pas de mode.`;
        else if (s.modes.length === 1) expl = `La valeur <strong class="c-mode">${fmt(s.modes[0])}</strong> apparaît ${s.fmax} fois, plus souvent que toutes les autres. C'est le mode, et la série est unimodale.`;
        else expl = `Les valeurs <strong class="c-mode">${listeFr(s.modes.map(fmt))}</strong> apparaissent chacune ${s.fmax} fois. La série a ${s.modes.length} modes, elle est ${s.modes.length === 2 ? 'bimodale' : 'multimodale'}.`;
        h = `<ul class="freqs" aria-label="Nombre d'apparitions de chaque valeur">${freq.map(([v, f]) => `<li class="${s.modes.includes(v) ? 'max' : ''}"><b>${fmt(v)}</b> × ${f}</li>`).join('')}</ul>
             <p class="w-expl">${expl}</p>`;
      }
      corpsCalc.innerHTML = h;
    }

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, cleDefis);

    // ---------- Interactions ----------
    function ajouter(v) {
      if (pts.length >= MAXN) return;
      pts.push(nouveau(v));
      dessiner();
    }

    function serieAuHasard() {
      const centre = min + (max - min) * 0.55;
      const et = (max - min) / 7;
      return Array.from({ length: 30 }, () => {
        const u = 1 - Math.random();
        const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
        return arrondi(centre + z * et);
      });
    }

    gPts.addEventListener('pointerdown', e => {
      const g = e.target.closest('.pt');
      if (!g || e.button > 0) return;
      e.preventDefault();
      drag = { id: +g.dataset.id, retirer: false, y: 0, x0: e.clientX, y0: e.clientY, bouge: false };
      svg.setPointerCapture(e.pointerId);
      g.focus({ preventScroll: true });
      dessiner();
    });
    svg.addEventListener('pointermove', e => {
      if (!drag) return;
      const p = pts.find(q => q.id === drag.id);
      if (!p) return;
      const r = svg.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 3) drag.bouge = true;
      drag.y = y;
      drag.retirer = y > G.yAxe + 26;
      if (!drag.retirer) p.v = valeurA(x);
      dessiner();
    });
    function lacher(annule) {
      if (!drag) return;
      if (drag.retirer && !annule) pts = pts.filter(q => q.id !== drag.id);
      if (drag.bouge) finGlisse = performance.now();
      drag = null;
      dessiner();
    }
    svg.addEventListener('pointerup', () => lacher(false));
    svg.addEventListener('pointercancel', () => lacher(true));
    svg.addEventListener('touchstart', e => {
      if (e.target.closest && e.target.closest('.pt')) e.preventDefault();
    }, { passive: false });
    svg.addEventListener('click', e => {
      if (performance.now() - finGlisse < 100 || e.target !== zone) return;
      const r = svg.getBoundingClientRect();
      ajouter(valeurA(e.clientX - r.left));
    });

    gPts.addEventListener('keydown', e => {
      const g = e.target.closest('.pt');
      if (!g) return;
      const p = pts.find(q => q.id === +g.dataset.id);
      if (!p) return;
      let v = p.v;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v -= pas;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v += pas;
      else if (e.key === 'Home') v = min;
      else if (e.key === 'End') v = max;
      else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        pts = pts.filter(q => q !== p);
        dessiner();
        const suivant = gPts.querySelector('.pt');
        if (suivant) suivant.focus();
        return;
      } else return;
      e.preventDefault();
      p.v = arrondi(v);
      dessiner();
    });

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || !racine.contains(b)) return;
      if (b.classList.contains('indice')) {
        visible[b.dataset.k] = !visible[b.dataset.k];
      } else if (b.dataset.onglet) {
        onglet = b.dataset.onglet;
      } else if (b.dataset.retire) {
        pts = pts.filter(q => q.id !== +b.dataset.retire);
      } else if (b.hasAttribute('data-ajoute')) {
        const s = statistiques(pts.map(p => p.v));
        const base = s.n ? s.moyenne : (min + max) / 2;
        return ajouter(arrondi(base + (Math.random() * 6 - 3) * pas));
      } else if (b.dataset.exemple) {
        pts = exemples[+b.dataset.exemple].valeurs.map(nouveau);
        bloquer();
      } else if (b.hasAttribute('data-hasard')) {
        pts = serieAuHasard().map(nouveau);
        bloquer();
      } else if (b.hasAttribute('data-vider')) {
        pts = [];
      } else return;
      dessiner();
    });

    geometrie();
    bloquer();
    dessiner();
    if (window.ResizeObserver) {
      let largeur = G.w;
      new ResizeObserver(() => {
        const w = Math.round(svg.parentElement.clientWidth);
        if (w && Math.abs(w - largeur) > 1) { largeur = w; geometrie(); dessiner(); }
      }).observe(svg.parentElement);
    }
  };
})();
