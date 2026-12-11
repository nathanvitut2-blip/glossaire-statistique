/* Les familles de données : des tuiles que l'on touche pour ouvrir, juste en dessous et sur toute la
   largeur, un exemple de ce à quoi ressemble ce type de données (ici, pour mesurer l'anxiété).
   Le texte des exemples se trouve dans le fichier de la notion et peut être modifié librement.

   Contenu (dans le fichier de la notion) :
     <div data-widget="familles" data-config='{"id": "familles"}'>
       <div class="famille">
         <svg class="fam-icone">…</svg><strong>Questionnaires</strong><small>Échelles…</small>
         <div class="fam-detail">… l'exemple …</div>
       </div>
       …
     </div>

   Petits dessins reconnus dans les exemples :
     ol.exq-items > li[data-reponse="0 à 3"]   réponses cochées d'un questionnaire, total dans [data-total]
     ul.exo-grille > li[data-cases="0110…"]    grille d'observation (1 = case cochée), total dans [data-total]
     div.ex-physio[data-bpm="72,73,…"][data-phases="Repos:5,…"]   rythme cardiaque minute par minute */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const CHEVRON = '<svg class="fam-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>';
  const FERMER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  W.familles = function (racine, cfg) {
    const id = cfg.id || 'familles';
    const familles = [...racine.querySelectorAll(':scope > .famille')].map(f => ({
      icone: f.querySelector('.fam-icone') ? f.querySelector('.fam-icone').outerHTML : '',
      titre: f.querySelector('strong') ? f.querySelector('strong').innerHTML : '',
      resume: f.querySelector('small') ? f.querySelector('small').innerHTML : '',
      detail: f.querySelector('.fam-detail') ? f.querySelector('.fam-detail').innerHTML : ''
    }));
    let sel = -1;

    racine.classList.add('w-familles');
    racine.innerHTML = `
      <div class="familles">
        ${familles.map((f, k) => `
          <button type="button" class="fam-tuile" data-k="${k}" aria-expanded="false" aria-controls="${id}-panneau" style="order:${2 * k}">
            ${f.icone}<strong>${f.titre}</strong><small>${f.resume}</small>
            <span class="fam-voir">Voir un exemple${CHEVRON}</span>
          </button>`).join('')}
        <div class="fam-panneau" id="${id}-panneau" role="region" hidden>
          <button type="button" class="fam-fermer" aria-label="Fermer l'exemple">${FERMER}</button>
          <div class="fam-contenu"></div>
        </div>
      </div>
      <p class="w-aide fam-aide">Touchez une famille pour voir à quoi ressemblent ces données, avec l'exemple de l'anxiété.</p>`;

    const grille = racine.querySelector('.familles');
    const tuiles = [...racine.querySelectorAll('.fam-tuile')];
    const panneau = racine.querySelector('.fam-panneau');
    const contenu = racine.querySelector('.fam-contenu');
    const aide = racine.querySelector('.fam-aide');

    // Le panneau se place juste après la rangée de la tuile choisie (une seule rangée sur ordinateur,
    // une tuile par rangée sur téléphone), et sa petite flèche pointe vers la tuile.
    function placer() {
      if (sel < 0) return;
      const colonnes = getComputedStyle(grille).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
      const finRangee = Math.min(familles.length - 1, Math.floor(sel / colonnes) * colonnes + colonnes - 1);
      panneau.style.order = 2 * finRangee + 1;
      const t = tuiles[sel].getBoundingClientRect();
      const p = panneau.getBoundingClientRect();
      if (p.width) panneau.style.setProperty('--fleche', `${Math.round(t.left + t.width / 2 - p.left)}px`);
      contenu.querySelectorAll('.ex-physio[data-bpm]').forEach(div => {
        if (Math.abs(div.clientWidth - (+div.dataset.largeur || 0)) > 30) physio(div);
      });
    }

    function ouvrir(k) {
      sel = k === sel ? -1 : k;
      tuiles.forEach((t, i) => t.setAttribute('aria-expanded', String(i === sel)));
      if (sel < 0) { panneau.hidden = true; aide.hidden = false; contenu.textContent = ''; return; }
      aide.hidden = true;
      contenu.innerHTML = familles[sel].detail;
      panneau.hidden = false;
      dessiner(contenu);
      panneau.classList.remove('arrive');
      void panneau.offsetWidth;
      panneau.classList.add('arrive');
      placer();
    }

    grille.addEventListener('click', ev => {
      const t = ev.target.closest('.fam-tuile');
      if (t) { ouvrir(+t.dataset.k); return; }
      if (ev.target.closest('.fam-fermer')) {
        const k = sel;
        ouvrir(sel);
        if (k >= 0) tuiles[k].focus({ preventScroll: true });
      }
    });
    if (window.ResizeObserver) new ResizeObserver(placer).observe(grille);
    else window.addEventListener('resize', placer);
  };

  // ---------- Petits dessins des exemples ----------
  function dessiner(el) {
    // Questionnaire : quatre cases par question, celle de la réponse est cochée
    el.querySelectorAll('.exq-items').forEach(ol => {
      let total = 0;
      ol.querySelectorAll('li[data-reponse]').forEach(li => {
        const r = +li.dataset.reponse;
        total += r;
        const texte = li.innerHTML;
        li.innerHTML = `<span class="exq-texte">${texte}</span><span class="exq-cases" aria-label="Réponse ${r}">${[0, 1, 2, 3].map(v =>
          `<i class="${v === r ? 'coche' : ''}">${v}</i>`).join('')}</span>`;
      });
      const t = ol.parentNode.querySelector('[data-total]');
      if (t) t.textContent = total;
    });

    // Grille d'observation : une case par intervalle de temps
    el.querySelectorAll('.exo-grille').forEach(ul => {
      let total = 0;
      let n = 0;
      ul.querySelectorAll('li[data-cases]').forEach(li => {
        const cases = li.dataset.cases.split('');
        const k = cases.filter(c => c === '1').length;
        total += k;
        n += cases.length;
        const texte = li.innerHTML;
        li.innerHTML = `<span class="exo-lib">${texte}</span><span class="exo-cases">${cases.map(c =>
          `<i class="${c === '1' ? 'coche' : ''}"></i>`).join('')}</span><span class="exo-n">${k}</span>`;
      });
      const t = ul.parentNode.querySelector('[data-total]');
      if (t) t.textContent = `${total} sur ${n}`;
    });

    el.querySelectorAll('.ex-physio[data-bpm]').forEach(physio);
  }

  // Rythme cardiaque, minute par minute, avec les phases de l'expérience (dessiné à la largeur disponible)
  function physio(div) {
    const bpm = div.dataset.bpm.split(',').map(Number);
    const phases = (div.dataset.phases || '').split(',').filter(Boolean).map(p => {
      const [noms, d] = p.split(':');
      const [nom, court] = noms.split('|').map(x => x.trim());
      return { nom, court: court || nom, duree: +d };
    });
    const w = Math.max(280, div.clientWidth || 640);
    const etroit = w < 480;
    const h = etroit ? 210 : 240;
    div.dataset.largeur = w;
    const m = { g: 44, d: 12, h: 34, b: 30 };
    const min = 60;
    const max = 110;
    const X = i => m.g + (i / (bpm.length - 1)) * (w - m.g - m.d);
    const Y = v => m.h + (1 - (v - min) / (max - min)) * (h - m.h - m.b);
    const svg = W.svg('svg', { class: 'exp-svg', viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img' });
    let debut = 0;
    phases.forEach((p, k) => {
      const x0 = X(debut);
      const x1 = X(Math.min(bpm.length - 1, debut + p.duree));
      W.svg('rect', { class: `exp-phase${/discours/i.test(p.nom) ? ' forte' : ''}`, x: x0, y: m.h - 26, width: x1 - x0, height: h - m.h - m.b + 26 }, svg);
      if (k) W.svg('line', { class: 'exp-sep', x1: x0, x2: x0, y1: m.h - 26, y2: h - m.b }, svg);
      const t = W.svg('text', { class: 'exp-lib-phase', x: (x0 + x1) / 2, y: m.h - 10, 'text-anchor': 'middle' }, svg);
      t.textContent = etroit ? p.court : p.nom;
      debut += p.duree;
    });
    [60, 70, 80, 90, 100, 110].forEach(v => {
      W.svg('line', { class: 'exp-grille', x1: m.g, x2: w - m.d, y1: Y(v), y2: Y(v) }, svg);
      const t = W.svg('text', { class: 'exp-lib', x: m.g - 8, y: Y(v) + 4, 'text-anchor': 'end' }, svg);
      t.textContent = v;
    });
    const repos = bpm[0];
    W.svg('line', { class: 'exp-repos', x1: m.g, x2: w - m.d, y1: Y(repos), y2: Y(repos) }, svg);
    W.svg('path', { class: 'exp-courbe', d: bpm.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ') }, svg);
    const iMax = bpm.indexOf(Math.max(...bpm));
    W.svg('circle', { class: 'exp-pic', cx: X(iMax), cy: Y(bpm[iMax]), r: 5 }, svg);
    const tp = W.svg('text', { class: 'exp-val', x: X(iMax), y: Y(bpm[iMax]) - 12, 'text-anchor': 'middle' }, svg);
    tp.textContent = etroit ? `${bpm[iMax]} battements/min` : `${bpm[iMax]} battements par minute`;
    (etroit ? [0, 10, 20] : [0, 5, 10, 15, 20, 25]).filter(i => i < bpm.length).forEach(i => {
      const t = W.svg('text', { class: 'exp-lib', x: X(i), y: h - 10, 'text-anchor': 'middle' }, svg);
      t.textContent = `${i} min`;
    });
    svg.setAttribute('aria-label', `Rythme cardiaque minute par minute. ${repos} battements par minute au repos, ${bpm[iMax]} au plus fort.`);
    div.textContent = '';
    div.appendChild(svg);
    const t = div.parentNode.querySelector('[data-hausse]');
    if (t) t.textContent = `${bpm[iMax] - repos}`;
  }
})();
