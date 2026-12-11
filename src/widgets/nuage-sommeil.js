/* « nuage-sommeil » : un nuage de points, 60 étudiants (inventés), avec pour chacun le temps passé sur
   son téléphone le soir et ses heures de sommeil. Toucher un point (ou les flèches du clavier) donne
   ses deux valeurs. Deux curseurs placent le point de l'étudiant qui regarde, qui apparaît au premier
   réglage ; il n'est enregistré nulle part et disparaît avec la page.

   Les 60 couples sont dans POINTS ci-dessous : tirés une fois pour toutes (une tendance qui descend,
   corrélation d'environ −0,70, vérifiée en python), téléphone arrondi à 5 minutes et sommeil au quart
   d'heure, aucun couple en double. Le nuage montre une tendance, pas une cause : le texte de la page le
   dit. L'axe du sommeil va de 4 à 11 h ; dans un nuage de points, les axes n'ont pas à partir de 0.

   Contenu (dans le fichier de la notion) :
     <div data-widget="nuage-sommeil" data-config='{"id": "sommeil"}'>
       <p data-cas="depart">…</p> <p data-cas="point">… {x} … {y} …</p> <p data-cas="vous">… {x} … {y} …</p>
       <p data-cas="aide">…</p>
     </div>
   {x} est remplacé par un temps de téléphone (« 45 min ») et {y} par une durée de sommeil (« 7 h 15 »). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  // [minutes de téléphone le soir, heures de sommeil]
  const POINTS = [[10, 7.0], [10, 8.0], [10, 8.25], [15, 8.0], [15, 9.0], [20, 7.25], [20, 8.5], [20, 9.75], [25, 7.5], [25, 7.75], [25, 8.25], [25, 8.5], [25, 8.75], [25, 9.0], [35, 6.5], [35, 7.25], [35, 7.75], [35, 8.25], [35, 8.75], [40, 8.25], [40, 8.5], [40, 8.75], [40, 9.25], [45, 7.5], [45, 8.0], [50, 7.25], [50, 7.75], [50, 8.0], [55, 8.0], [55, 9.0], [60, 8.5], [65, 7.0], [65, 9.25], [70, 6.75], [70, 7.0], [70, 8.25], [70, 9.75], [75, 6.5], [75, 7.5], [80, 7.0], [80, 7.5], [85, 7.5], [90, 6.25], [90, 6.75], [90, 7.5], [90, 7.75], [100, 6.75], [100, 7.0], [105, 6.75], [115, 8.0], [120, 6.75], [125, 6.75], [130, 5.5], [130, 6.5], [140, 6.75], [155, 5.25], [160, 6.75], [180, 5.25], [180, 5.75], [180, 6.25]];
  const AX = [0, 180];
  const AY = [4, 11];

  W['nuage-sommeil'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const NB = ' ';
    const textes = W.reTextes(racine);
    const points = (cfg.points || POINTS).map(p => [+p[0], +p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const N = points.length;
    const uid = 'gxn-' + Math.random().toString(36).slice(2, 7);
    let choix = -1;
    let vous = null;               // [x, y] une fois placé
    const G = {};
    const minutes = x => `${f(x)}${NB}min`;

    racine.classList.add('w-nuage-sommeil');
    racine.innerHTML = `
      <div class="gq-corps gx-ns-corps">
        <div class="gq-cadre gx-cadre">
          <p class="gq-cadre-titre">${f(N)}${NB}étudiants · un point par étudiant</p>
          <svg class="re-svg gx-svg gx-ns-svg" tabindex="0" role="img"></svg>
          <p class="gx-lecture" aria-live="polite"></p>
        </div>
        <div class="gq-cote">
          <p class="gq-lib">Et vous ?</p>
          <div class="gx-curseur">
            <div class="gx-curseur-tete"><label for="${uid}-x">Téléphone le soir</label><output for="${uid}-x"></output></div>
            <input type="range" id="${uid}-x" min="${AX[0]}" max="${AX[1]}" step="5" value="60">
          </div>
          <div class="gx-curseur">
            <div class="gx-curseur-tete"><label for="${uid}-y">Sommeil par nuit</label><output for="${uid}-y"></output></div>
            <input type="range" id="${uid}-y" min="${AY[0]}" max="${AY[1]}" step="0.25" value="7.5">
          </div>
          <p class="w-aide">${textes.aide || ''}</p>
          <p class="gq-msg gx-ns-msg" aria-live="polite"></p>
        </div>
      </div>`;

    const cadre = racine.querySelector('.gx-cadre');
    const svg = racine.querySelector('svg');
    const lecture = racine.querySelector('.gx-lecture');
    const msg = racine.querySelector('.gx-ns-msg');
    const [cx, cy] = racine.querySelectorAll('input[type="range"]');
    const [ox, oy] = racine.querySelectorAll('output');

    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    function geometrie() {
      G.w = Math.max(250, Math.round(largeurUtile(cadre) || 600));
      G.etroit = G.w < 480;
      G.axL = G.etroit ? 34 : 40;
      G.axR = 14;
      G.top = 30;
      G.ph = G.etroit ? 250 : 300;
      G.y0 = G.top + G.ph;
      G.h = G.y0 + 52;
      G.pw = G.w - G.axL - G.axR;
      G.r = G.etroit ? 4.6 : 5.4;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
    }
    const X = v => G.axL + 8 + ((v - AX[0]) / (AX[1] - AX[0])) * (G.pw - 16);
    const Y = v => G.y0 - 6 - ((v - AY[0]) / (AY[1] - AY[0])) * (G.ph - 12);

    function dessiner() {
      svg.textContent = '';
      const gG = el('g', { class: 'gx-ns-grille' }, svg);
      for (let h = AY[0]; h <= AY[1]; h++) {
        el('line', { class: 'gx-repere', x1: G.axL, x2: G.axL + G.pw, y1: Y(h), y2: Y(h) }, gG);
        const t = el('text', { class: 'gx-grad', x: G.axL - 7, y: Y(h) + 4 }, gG);
        t.textContent = `${h}${NB}h`;
      }
      for (let m = AX[0] + 30; m <= AX[1]; m += 30) el('line', { class: 'gx-repere', x1: X(m), x2: X(m), y1: G.top, y2: G.y0 }, gG);
      el('line', { class: 're-axe-ligne', x1: G.axL, x2: G.axL, y1: G.top - 4, y2: G.y0 }, gG);
      const ty = el('text', { class: 'gx-axe-y', x: 2, y: 13 }, gG);
      ty.textContent = 'Sommeil (heures par nuit)';
      const gX = el('g', { class: 'gx-axe-x' }, svg);
      W.gxAxeX(gX, { X, min: AX[0], max: AX[1], y: G.y0, pas: G.etroit ? 60 : 30, pasTick: 30, w: G.w, nom: G.etroit ? 'Téléphone le soir (min)' : 'Temps passé sur le téléphone le soir (min)' });
      const gP = el('g', { class: 'gx-ns-pts' }, svg);
      G.cercles = points.map(([x, y]) => el('circle', { class: 'gx-ns-pt', cx: X(x).toFixed(1), cy: Y(y).toFixed(1), r: G.r }, gP));
      G.gChoix = el('g', { class: 'gx-ns-choix', 'aria-hidden': 'true' }, svg);
      G.gVous = el('g', { class: 'gx-ns-vous', 'aria-hidden': 'true' }, svg);
      marquer();
      placerVous();
      svg.setAttribute('aria-label', `Nuage de points : ${N} étudiants, le temps passé sur le téléphone le soir (de ${f(points[0][0])} à ${f(points[N - 1][0])} min) et les heures de sommeil (de ${W.gxHeure(Math.min(...points.map(p => p[1])))} à ${W.gxHeure(Math.max(...points.map(p => p[1])))}). Plus le temps de téléphone est long, plus le sommeil tend à être court. Flèches pour lire chaque étudiant, du temps de téléphone le plus court au plus long.`);
    }

    function marquer() {
      G.gChoix.textContent = '';
      G.cercles.forEach((c, i) => c.classList.toggle('gx-ns-pale', choix >= 0 && i !== choix));
      if (choix < 0) return;
      const [x, y] = points[choix];
      el('circle', { class: 'gx-ns-anneau', cx: X(x).toFixed(1), cy: Y(y).toFixed(1), r: G.r + 4 }, G.gChoix);
    }

    function placerVous() {
      G.gVous.textContent = '';
      if (!vous) return;
      const x = X(vous[0]);
      const y = Y(vous[1]);
      el('circle', { class: 'gx-ns-vous-halo', cx: x.toFixed(1), cy: y.toFixed(1), r: G.r + 6 }, G.gVous);
      el('circle', { class: 'gx-ns-vous-pt', cx: x.toFixed(1), cy: y.toFixed(1), r: G.r + 1.5 }, G.gVous);
      // L'étiquette « Vous », au-dessus du point, ou dessous près du haut
      const haut = y - G.r - 34 < G.top - 10;
      W.noPastille(G.gVous, x, haut ? y + G.r + 9 : y - G.r - 30, 'Vous', 'gx-p-vous', G.w);
    }

    function decrire() {
      if (choix < 0) { lecture.innerHTML = textes.invite || ''; return; }
      const [x, y] = points[choix];
      lecture.innerHTML = W.reRemplir(textes.point, { x: minutes(x), y: W.gxHeure(y) });
    }

    function sorties() {
      ox.textContent = minutes(+cx.value);
      oy.textContent = W.gxHeure(+cy.value);
      cx.setAttribute('aria-valuetext', `${cx.value} minutes`);
      cy.setAttribute('aria-valuetext', W.gxHeure(+cy.value).replace(/ /g, ' '));
    }

    function exposer() {
      racine.dataset.etat = JSON.stringify({ n: N, points, choix: choix < 0 ? null : points[choix], vous, x: { x0: X(AX[0]), x1: X(AX[1]) }, y: { y0: Y(AY[0]), y1: Y(AY[1]) }, axes: { x: AX, y: AY } });
    }

    function regler() {
      vous = [+cx.value, +cy.value];
      sorties();
      placerVous();
      msg.innerHTML = W.reRemplir(textes.vous, { x: minutes(vous[0]), y: W.gxHeure(vous[1]) });
      exposer();
    }
    cx.addEventListener('input', regler);
    cy.addEventListener('input', regler);

    // Toucher : le point le plus proche du doigt
    svg.addEventListener('click', ev => {
      const R = svg.getBoundingClientRect();
      const k = G.w / R.width;
      const x = (ev.clientX - R.left) * k;
      const y = (ev.clientY - R.top) * k;
      let meilleur = -1;
      let dMin = Infinity;
      points.forEach(([px, py], i) => {
        const d = (X(px) - x) ** 2 + (Y(py) - y) ** 2;
        if (d < dMin) { dMin = d; meilleur = i; }
      });
      choix = dMin <= 24 * 24 ? meilleur : -1;
      marquer();
      decrire();
      exposer();
    });
    svg.addEventListener('keydown', ev => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
      if (!d && ev.key !== 'Home' && ev.key !== 'End' && ev.key !== 'Escape') return;
      ev.preventDefault();
      if (ev.key === 'Escape') choix = -1;
      else if (ev.key === 'Home') choix = 0;
      else if (ev.key === 'End') choix = N - 1;
      else choix = choix < 0 ? (d > 0 ? 0 : N - 1) : Math.max(0, Math.min(N - 1, choix + d));
      marquer();
      decrire();
      exposer();
    });

    geometrie();
    dessiner();
    sorties();
    decrire();
    msg.innerHTML = textes.depart || '';
    exposer();
    W.veSuivreLargeur(cadre, () => { geometrie(); dessiner(); exposer(); });
  };
})();
