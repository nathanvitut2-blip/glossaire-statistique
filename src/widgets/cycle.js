/* Schéma « cycle » : les étapes d'une démarche disposées en boucle. L'étudiant touche une étape
   pour voir ce qu'on y fait, l'exemple suivi, et le rôle des statistiques.

   Contenu (dans le fichier de la notion) :
     <div data-widget="cycle">
       <div class="etape" data-titre="Titre complet" data-court="Libellé court" [data-cle]>
         <p class="quoi">…</p> <p class="exemple">…</p> <p class="stats">…</p>
       </div> …
     </div>
   data-cle marque l'étape où les statistiques interviennent le plus. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W.cycle = function (racine, cfg) {
    const el = W.svg;
    const html = (e, sel) => { const x = e.querySelector(sel); return x ? x.innerHTML : ''; };
    const etapes = [...racine.querySelectorAll(':scope > .etape')].map(e => ({
      titre: e.dataset.titre || '',
      court: e.dataset.court || e.dataset.titre || '',
      cle: e.hasAttribute('data-cle'),
      quoi: html(e, '.quoi'),
      exemple: html(e, '.exemple'),
      stats: html(e, '.stats')
    }));
    const n = etapes.length;
    if (!n) return;
    let k = 0;
    const vues = new Set([0]);

    racine.classList.add('w-cycle');
    racine.innerHTML = `
      <div class="cy-haut">
        <div class="cy-schema">
          <svg class="cy-svg" viewBox="0 0 430 262" role="group" aria-label="Les ${n} étapes de la démarche"></svg>
          ${etapes.some(e => e.cle) ? '<p class="cy-legende"><span class="cy-halo"></span>L\'étape où les statistiques interviennent le plus</p>' : ''}
        </div>
        <div class="cy-texte" aria-live="polite"></div>
      </div>
      <div class="cy-blocs"></div>
      <div class="cy-nav">
        <button type="button" class="btn-lien" data-pas="-1">‹ Étape précédente</button>
        <button type="button" class="btn-lien" data-pas="1"></button>
      </div>`;
    const svg = racine.querySelector('svg');
    const texte = racine.querySelector('.cy-texte');
    const blocs = racine.querySelector('.cy-blocs');
    const suivante = racine.querySelector('[data-pas="1"]');

    const cx = 215, cy = 150, R = 90, rNoeud = 24;
    const rad = d => (d * Math.PI) / 180;
    const angle = j => -90 + (j * 360) / n;
    const pos = (j, r = R) => [cx + r * Math.cos(rad(angle(j))), cy + r * Math.sin(rad(angle(j)))];

    // Pointe de flèche
    const defs = el('defs', {}, svg);
    const id = 'cy-fleche-' + Math.random().toString(36).slice(2, 7);
    const marq = el('marker', { id, viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M1 1L9 5L1 9z', class: 'cy-pointe' }, marq);

    // Arcs entre étapes (le dernier, qui referme la boucle, est en pointillés)
    const ecart = ((rNoeud + 7) / R) * (180 / Math.PI);
    for (let j = 0; j < n; j++) {
      const a1 = angle(j) + ecart;
      const a2 = angle(j + 1) - ecart;
      const p1 = [cx + R * Math.cos(rad(a1)), cy + R * Math.sin(rad(a1))];
      const p2 = [cx + R * Math.cos(rad(a2)), cy + R * Math.sin(rad(a2))];
      el('path', {
        d: `M${p1[0]} ${p1[1]} A${R} ${R} 0 0 1 ${p2[0]} ${p2[1]}`,
        class: 'cy-arc' + (j === n - 1 ? ' boucle' : ''),
        'marker-end': `url(#${id})`
      }, svg);
    }
    const [bx, by] = pos(n - 0.5, R + 36);
    el('text', { x: bx, y: by - 6, class: 'cy-boucle' }, svg).textContent = 'nouvelles';
    el('text', { x: bx, y: by + 9, class: 'cy-boucle' }, svg).textContent = 'questions';

    // Centre : numéro de l'étape choisie
    const centreNum = el('text', { x: cx, y: cy + 6, class: 'cy-centre-num' }, svg);
    el('text', { x: cx, y: cy + 26, class: 'cy-centre-sur' }, svg).textContent = `sur ${n}`;

    // Étapes
    const noeuds = etapes.map((e, j) => {
      const [x, y] = pos(j);
      const g = el('g', { class: 'cy-noeud' + (e.cle ? ' cle' : ''), tabindex: 0, role: 'button', 'data-j': j, 'aria-label': `Étape ${j + 1} : ${e.titre}` }, svg);
      if (e.cle) el('circle', { cx: x, cy: y, r: rNoeud + 7, class: 'cy-halo-svg' }, g);
      el('circle', { cx: x, cy: y, r: rNoeud, class: 'cy-rond' }, g);
      el('text', { x, y: y + 6, class: 'cy-num' }, g).textContent = j + 1;
      const c = Math.cos(rad(angle(j)));
      const s = Math.sin(rad(angle(j)));
      const d = rNoeud + (e.cle ? 13 : 9);
      let lx = x, ly = y, ancre = 'middle';
      if (c > 0.3) { lx = x + d; ly = y + 5; ancre = 'start'; }
      else if (c < -0.3) { lx = x - d; ly = y + 5; ancre = 'end'; }
      else { ly = s < 0 ? y - rNoeud - 10 : y + rNoeud + 20; }
      el('text', { x: lx, y: ly, class: 'cy-lib', 'text-anchor': ancre }, g).textContent = e.court;
      return g;
    });

    function afficher() {
      const e = etapes[k];
      vues.add(k);
      noeuds.forEach((g, j) => {
        g.classList.toggle('actif', j === k);
        g.classList.toggle('vu', vues.has(j) && j !== k);
        if (j === k) g.setAttribute('aria-pressed', 'true'); else g.setAttribute('aria-pressed', 'false');
      });
      centreNum.textContent = k + 1;
      texte.innerHTML = `
        ${e.cle ? '<span class="cy-badge">Les statistiques entrent en jeu</span>' : ''}
        <h3>${e.titre}</h3>
        <p>${e.quoi}</p>`;
      blocs.innerHTML = `
        ${e.exemple ? `<div class="cy-bloc"><span class="cy-bloc-lib">Dans notre exemple</span><p>${e.exemple}</p></div>` : ''}
        ${e.stats ? `<div class="cy-bloc stats"><span class="cy-bloc-lib">Et les statistiques ?</span><p>${e.stats}</p></div>` : ''}`;
      suivante.textContent = k === n - 1 ? 'Revenir au début ›' : 'Étape suivante ›';
    }

    function choisir(j) { k = (j + n) % n; afficher(); }
    svg.addEventListener('click', e => { const g = e.target.closest('.cy-noeud'); if (g) choisir(+g.dataset.j); });
    svg.addEventListener('keydown', e => {
      const g = e.target.closest('.cy-noeud');
      if (!g) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(+g.dataset.j); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); choisir(+g.dataset.j + 1); noeuds[k].focus(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); choisir(+g.dataset.j - 1); noeuds[k].focus(); }
    });
    racine.querySelector('.cy-nav').addEventListener('click', e => { const b = e.target.closest('[data-pas]'); if (b) choisir(k + +b.dataset.pas); });
    // Les textes gardent une taille lisible quand le schéma rétrécit (--u : unités du dessin par pixel).
    const echelle = () => svg.style.setProperty('--u', (430 / (svg.clientWidth || 430)).toFixed(3));
    echelle();
    if (window.ResizeObserver) new ResizeObserver(echelle).observe(svg);
    afficher();
  };
})();
