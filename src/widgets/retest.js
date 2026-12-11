/* Mesurer deux fois : vingt participants passent la même mesure d'anxiété deux lundis de suite.
   Chaque ligne relie le score d'une personne à la première et à la seconde passation. Avec une mesure
   fidèle, les lignes restent à plat ; avec une mesure peu fidèle, elles partent dans tous les sens.
   On suppose que l'anxiété réelle des participants n'a pas changé entre les deux passations.

   Contenu (dans le fichier de la notion) :
     <div data-widget="retest" data-config='{"id": "retest"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const f1 = x => x.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const N = 20;
  // Les scores du questionnaire sont au dixième. On compare donc l'écart en dixièmes entiers, sinon
  // 4,1 − 3,1 donne 0,9999… en virgule flottante et ce changement d'un point ne serait pas compté.
  const unPointOuPlus = ecart => Math.round(Math.abs(ecart) * 10) >= 10;
  const OUTILS = [
    { court: 'Questionnaire de 20 questions', bruit: 0.35, arrondi: v => Math.round(v * 10) / 10, min: 0 },
    { court: 'Une seule question', bruit: 1.3, arrondi: v => Math.round(v), min: 1 }
  ];

  W.retest = function (racine, cfg) {
    const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rv = W.alea(cfg.graine || 45);
    const vrai = Array.from({ length: N }, () => Math.min(9.3, Math.max(1.2, 5.4 + 1.7 * W.gauss(rv))));
    const r = W.alea((cfg.graine || 45) + 1000);
    let outil = 0;
    let scores = null; // [[s1, s2] …]
    let affiche = null; // positions affichées (pour l'animation)
    let sel = -1;
    const id = cfg.id || 'retest';

    racine.classList.add('w-retest');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${id}-outil">Outil de mesure de l'anxiété</span>
          <div class="seg" role="radiogroup" aria-labelledby="${id}-outil">${OUTILS.map((o, k) =>
            `<button type="button" role="radio" data-outil="${k}" aria-checked="${k === outil}">${o.court}</button>`).join('')}</div>
        </div>
        <button type="button" class="btn primaire" data-refaire>Refaire les deux passations</button>
      </div>
      <div class="rt-scene"><svg class="rt-svg" role="img"></svg></div>
      <p class="ec-legende"><span><i class="rt-trait"></i>Change de moins d'un point</span><span><i class="rt-trait bouge"></i>Change d'un point ou plus</span></p>
      <p class="rt-detail w-aide">Touchez une ligne pour suivre un participant.</p>
      <div class="rt-chiffres">
        <div class="stat"><span class="lib">Écart moyen entre les deux passations</span><span class="val" data-ecart>—</span></div>
        <div class="stat"><span class="lib">Scores qui changent d'un point ou plus</span><span class="val" data-change>—</span></div>
      </div>
      <p class="qt-verdict" aria-live="polite"></p>
      <p class="w-aide">On suppose ici que l'anxiété des participants n'a pas changé d'un lundi à l'autre. Tout ce qui bouge vient donc de l'outil de mesure.</p>`;

    const svg = racine.querySelector('.rt-svg');
    const detail = racine.querySelector('.rt-detail');
    const verdict = racine.querySelector('.qt-verdict');
    const ecart = racine.querySelector('[data-ecart]');
    const change = racine.querySelector('[data-change]');
    const L = { w: 0, h: 300 };

    function mesure(v) {
      const o = OUTILS[outil];
      return Math.min(10, Math.max(o.min, o.arrondi(v + o.bruit * W.gauss(r))));
    }
    function passer() {
      scores = vrai.map(v => [mesure(v), mesure(v)]);
      sel = -1;
      chiffres();
    }

    // ---------- Dessin ----------
    const X = () => [Math.min(130, L.w * 0.24), L.w - Math.min(130, L.w * 0.24)];
    const Y = v => 40 + (10 - v) / 10 * (L.h - 56);
    function construire() {
      const w = racine.querySelector('.rt-scene').clientWidth;
      if (!w) return false;
      L.w = w;
      svg.setAttribute('viewBox', `0 0 ${w} ${L.h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', L.h);
      svg.textContent = '';
      const [xa, xb] = X();
      const fond = W.svg('g', {}, svg);
      for (let v = 0; v <= 10; v += 2) {
        W.svg('line', { class: 'grille', x1: xa, x2: xb, y1: Y(v), y2: Y(v) }, fond);
        [[xa - 12, 'end'], [xb + 12, 'start']].forEach(([x, ancre]) => {
          const t = W.svg('text', { class: 'lib', x, y: Y(v) + 4, 'text-anchor': ancre }, fond);
          t.textContent = v;
        });
      }
      [[xa, '1re passation'], [xb, '2e passation']].forEach(([x, lib], k) => {
        W.svg('line', { class: 'axe', x1: x, x2: x, y1: Y(10) - 4, y2: Y(0) + 4 }, fond);
        const t = W.svg('text', { class: 'titre-col', x, y: 16, 'text-anchor': 'middle' }, fond);
        t.textContent = lib;
        const s = W.svg('text', { class: 'sous-col', x, y: 30, 'text-anchor': 'middle' }, fond);
        s.textContent = k ? 'le lundi suivant' : 'un lundi';
      });
      W.svg('g', { class: 'lignes' }, svg);
      return true;
    }

    function dessiner(pos) {
      const g = svg.querySelector('.lignes');
      if (!g) return;
      const [xa, xb] = X();
      g.textContent = '';
      const ordre = [...pos.keys()].sort((a, b) => (a === sel) - (b === sel));
      ordre.forEach(i => {
        const [a, b] = pos[i];
        const bouge = unPointOuPlus(scores[i][1] - scores[i][0]);
        const gg = W.svg('g', { class: `p${bouge ? ' bouge' : ''}${i === sel ? ' sel' : ''}`, 'data-i': i }, g);
        W.svg('line', { x1: xa, y1: Y(a), x2: xb, y2: Y(b) }, gg);
        W.svg('circle', { cx: xa, cy: Y(a), r: 4.5 }, gg);
        W.svg('circle', { cx: xb, cy: Y(b), r: 4.5 }, gg);
      });
    }

    let raf = 0;
    function animer() {
      const depart = affiche ? affiche.map(p => p.slice()) : scores.map(p => p.slice());
      const fin = scores.map(p => p.slice());
      if (raf) cancelAnimationFrame(raf);
      if (reduit() || !affiche) { affiche = fin; dessiner(affiche); return; }
      const t0 = performance.now();
      const pas = now => {
        const p = Math.min(1, (now - t0) / 450);
        const q = 1 - Math.pow(1 - p, 3);
        affiche = depart.map((d, i) => [d[0] + (fin[i][0] - d[0]) * q, d[1] + (fin[i][1] - d[1]) * q]);
        dessiner(affiche);
        raf = p < 1 ? requestAnimationFrame(pas) : 0;
      };
      raf = requestAnimationFrame(pas);
    }

    // ---------- Chiffres et texte ----------
    function chiffres() {
      const d = scores.map(([a, b]) => Math.abs(b - a));
      const m = d.reduce((x, y) => x + y, 0) / N;
      const k = d.filter(unPointOuPlus).length;
      ecart.textContent = `${f1(m)} point${m >= 2 ? 's' : ''}`;
      change.textContent = `${k} sur ${N}`;
      change.classList.toggle('alerte', k > N / 4);
      verdict.innerHTML = outil === 0
        ? '<strong>Les lignes restent presque à plat.</strong> Chaque personne obtient à peu près le même score d\'une passation à l\'autre, et le classement des participants change peu. Le questionnaire est fidèle.'
        : '<strong>Les lignes partent dans tous les sens.</strong> Une même personne peut gagner ou perdre plusieurs points alors que son anxiété n\'a pas changé. Une seule question est peu fidèle, et ce bruit brouillera toutes les analyses qui suivront.';
      svg.setAttribute('aria-label', `Scores d'anxiété de ${N} participants à deux passations. Écart moyen ${f1(m)} point. ${k} scores sur ${N} changent d'un point ou plus.`);
      majDetail();
    }
    function majDetail() {
      if (sel < 0) { detail.textContent = 'Touchez une ligne pour suivre un participant.'; return; }
      const [a, b] = scores[sel];
      const fmt = v => (outil === 0 ? f1(v) : String(v));
      detail.innerHTML = `<strong>Participant ${sel + 1}</strong> · ${fmt(a)} sur 10 la première fois, puis ${fmt(b)} sur 10 la seconde.`;
    }

    // ---------- Interactions ----------
    function choisirPres(ev) {
      if (!affiche) return;
      const rect = svg.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const [xa, xb] = X();
      if (x < xa - 20 || x > xb + 20) return;
      const t = Math.min(1, Math.max(0, (x - xa) / (xb - xa)));
      let best = -1;
      let bd = Infinity;
      affiche.forEach(([a, b], i) => {
        const yy = Y(a) + (Y(b) - Y(a)) * t;
        const d = Math.abs(yy - y);
        if (d < bd) { bd = d; best = i; }
      });
      if (bd > 16) return;
      sel = best === sel ? -1 : best;
      dessiner(affiche);
      majDetail();
    }
    svg.addEventListener('click', choisirPres);

    racine.addEventListener('click', ev => {
      const b = ev.target.closest('[data-outil]');
      if (b) {
        const k = +b.dataset.outil;
        if (k === outil) return;
        outil = k;
        racine.querySelectorAll('[data-outil]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
        passer();
        animer();
        return;
      }
      if (ev.target.closest('[data-refaire]')) { passer(); animer(); }
    });

    function redimensionner() {
      const w = racine.querySelector('.rt-scene').clientWidth;
      if (!w || w === L.w) return;
      if (construire() && affiche) dessiner(affiche);
    }
    if (window.ResizeObserver) new ResizeObserver(redimensionner).observe(racine.querySelector('.rt-scene'));
    else window.addEventListener('resize', redimensionner);

    passer();
    construire();
    animer();
  };
})();
