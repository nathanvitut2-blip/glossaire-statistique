/* Goûter la soupe : une casserole où l'on vient de verser du sel, qui est tombé au fond. On touche la
   soupe pour y plonger la cuillère et l'on compare le sel de la cuillère à celui de toute la casserole.
   Après avoir bien remué, une seule cuillère suffit à juger toute la casserole, comme un échantillon tiré
   au hasard suffit à se faire une idée de la population. Si l'on remue trop vite, le sel reste surtout
   en bas à gauche, et le goût dépend de l'endroit où l'on plonge la cuillère.

   Contenu (dans le fichier de la notion) :
     <div data-widget="soupe" data-config='{"id": "soupe"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const NB = 360;                                   // grains de sel
  const Z = { x0: 70, x1: 350, y0: 76, y1: 228 };   // intérieur de la casserole (coordonnées du dessin)
  const R = 32;                                      // rayon de la cuillère
  const FOND = 28;                                   // épaisseur de la couche de sel au fond
  const ATTENDU = (NB * Math.PI * R * R) / ((Z.x1 - Z.x0) * (Z.y1 - Z.y0));
  const SEUILS = [0.6, 1.6];                         // en dessous : fade ; au-dessus : trop salé

  W.soupe = function (racine, cfg) {
    const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const svgNS = 'http://www.w3.org/2000/svg';
    const id = (cfg.id || 'soupe') + '-int';
    let remue = 0; // 0 : pas remuée, 1 : remuée trop vite, 2 : bien remuée
    let analogie = false;
    let cuillere = null;

    racine.classList.add('w-soupe');
    racine.innerHTML = `
      <div class="sp-scene">
        <svg class="sp-svg" viewBox="0 0 420 262" tabindex="0" role="img" aria-label="Une casserole de soupe. Le sel est au fond.">
          <defs><clipPath id="${id}"><path d="M64 66 H356 V206 Q356 236 326 236 H94 Q64 236 64 206 Z"/></clipPath></defs>
          <g class="sp-vapeur">
            <path d="M150 50 q-8 -10 0 -20 q8 -10 0 -20"/><path d="M210 46 q-8 -10 0 -20 q8 -10 0 -20"/><path d="M270 50 q-8 -10 0 -20 q8 -10 0 -20"/>
          </g>
          <g clip-path="url(#${id})">
            <rect class="sp-liquide" x="60" y="66" width="300" height="174"/>
            <rect class="sp-surface" x="60" y="66" width="300" height="16"/>
            <g class="sp-sel"></g>
          </g>
          <path class="sp-anse" d="M60 92 H36 Q26 92 26 102 V108 Q26 118 36 118 H60"/>
          <path class="sp-anse" d="M360 92 H384 Q394 92 394 102 V108 Q394 118 384 118 H360"/>
          <path class="sp-paroi" d="M60 62 V206 Q60 240 94 240 H326 Q360 240 360 206 V62"/>
          <line class="sp-bord" x1="50" y1="62" x2="370" y2="62"/>
          <g class="sp-cuillere" style="display:none">
            <line class="sp-manche" x1="11.5" y1="-29.9" x2="50" y2="-130"/>
            <circle class="sp-bol" r="${R}"/>
          </g>
        </svg>
        <div class="sp-boutons">
          <button type="button" class="btn secondaire" data-remuer="1">Remuer un peu</button>
          <button type="button" class="btn primaire" data-remuer="2">Bien remuer</button>
          <button type="button" class="btn secondaire" data-recommencer>Recommencer</button>
        </div>
      </div>
      <div class="sp-resultat">
        <div class="sp-chiffres">
          <div><span class="ec-k">Sel dans la cuillère</span><span class="sp-v" data-pris>—</span></div>
          <div><span class="ec-k">Si le sel était bien réparti</span><span class="sp-v">≈ ${Math.round(ATTENDU)} grains</span></div>
        </div>
        <div class="sp-jauge" aria-hidden="true">
          <div class="sp-zones"><span>Fade</span><span>Juste bien</span><span>Trop salé</span></div>
          <div class="sp-rail"><span class="sp-aiguille" hidden></span></div>
        </div>
        <p class="sp-verdict" aria-live="polite">Le sel vient d'être versé, et il est tombé au fond. Touchez la soupe pour y plonger la cuillère.</p>
      </div>`;

    const svg = racine.querySelector('.sp-svg');
    const gSel = racine.querySelector('.sp-sel');
    const gCuil = racine.querySelector('.sp-cuillere');
    const pris = racine.querySelector('[data-pris]');
    const aiguille = racine.querySelector('.sp-aiguille');
    const verdict = racine.querySelector('.sp-verdict');

    // ---------- Les grains ----------
    const X = new Float32Array(NB);
    const Y = new Float32Array(NB);
    const grains = [];
    const VITESSE = Float32Array.from({ length: NB }, () => 0.8 + Math.random() * 0.4); // chaque grain tourne à sa vitesse
    for (let i = 0; i < NB; i++) {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('r', '2.6');
      gSel.appendChild(c);
      grains.push(c);
    }
    const auFond = () => Array.from({ length: NB }, () => [Z.x0 + Math.random() * (Z.x1 - Z.x0), Z.y1 - Math.random() * FOND]);
    // Remuée trop vite : le sel monte un peu, mais reste surtout en bas et du côté où il est tombé
    const unPeu = () => Array.from({ length: NB }, () => [Z.x0 + Math.pow(Math.random(), 1.8) * (Z.x1 - Z.x0), Z.y1 - Math.pow(Math.random(), 2.4) * (Z.y1 - Z.y0)]);
    const partout = () => Array.from({ length: NB }, () => [Z.x0 + Math.random() * (Z.x1 - Z.x0), Z.y0 + Math.random() * (Z.y1 - Z.y0)]);
    function poser() {
      for (let i = 0; i < NB; i++) {
        grains[i].setAttribute('cx', X[i].toFixed(1));
        grains[i].setAttribute('cy', Y[i].toFixed(1));
      }
    }

    // ---------- Animation : remuer en tournant, ou laisser retomber ----------
    let raf = 0;
    const cx = (Z.x0 + Z.x1) / 2;
    const cy = (Z.y0 + Z.y1) / 2;
    const a = (Z.x1 - Z.x0) / 2;
    const b = (Z.y1 - Z.y0) / 2;
    // Fait avancer un point (u, v) du carré [-1, 1]² le long du carré concentrique qui le porte, d'un angle th.
    // Le sel suit ainsi les parois de la casserole sans en sortir.
    function tournerCarre(u, v, th) {
      const r = Math.max(Math.abs(u), Math.abs(v));
      if (r < 1e-6) return [0, 0];
      let t = Math.abs(u) >= Math.abs(v)
        ? (u > 0 ? (v / r + 1) / 2 : 2 + (1 - v / r) / 2)
        : (v > 0 ? 1 + (1 - u / r) / 2 : 3 + (u / r + 1) / 2);
      t = (((t + th * 2 / Math.PI) % 4) + 4) % 4;
      const k = Math.floor(t);
      const f = t - k;
      return [[r, r * (2 * f - 1)], [r * (1 - 2 * f), r], [-r, r * (1 - 2 * f)], [r * (2 * f - 1), -r]][k];
    }
    function deplacer(cibles, tours, fin) {
      const X0 = Float32Array.from(X);
      const Y0 = Float32Array.from(Y);
      if (raf) cancelAnimationFrame(raf);
      if (reduit()) {
        cibles.forEach(([x, y], i) => { X[i] = x; Y[i] = y; });
        poser();
        fin();
        return;
      }
      const duree = tours > 1 ? 1900 : tours ? 1100 : 800;
      const t0 = performance.now();
      const image = now => {
        const p = Math.min(1, (now - t0) / duree);
        // Le sel tourne dans le sens de la cuillère, plus vite près du centre et un peu différemment pour
        // chaque grain, ce qui l'étire en spirale. Il rejoint ensuite sa place finale.
        const tourne = 1 - (1 - p) * (1 - p);
        const w = Math.min(1, Math.max(0, (p - 0.35) / 0.65));
        const s = tours ? w * w * (3 - 2 * w) : p * p * (3 - 2 * p);
        for (let i = 0; i < NB; i++) {
          const u0 = (X0[i] - cx) / a;
          const v0 = (Y0[i] - cy) / b;
          const r = Math.max(Math.abs(u0), Math.abs(v0));
          const [u1, v1] = tournerCarre(u0, v0, 2 * Math.PI * tours * tourne * VITESSE[i] * (1.4 - 0.7 * r));
          X[i] = cx + a * ((1 - s) * u1 + s * (cibles[i][0] - cx) / a);
          Y[i] = cy + b * ((1 - s) * v1 + s * (cibles[i][1] - cy) / b);
        }
        poser();
        if (tours) {
          const ang = 2 * Math.PI * tours * tourne - Math.PI / 2;
          const ray = tours > 1 ? 1 : 0.6;
          placerCuillere(cx + a * 0.55 * ray * Math.cos(ang), cy + b * 0.45 * ray * Math.sin(ang), true);
        }
        if (p < 1) raf = requestAnimationFrame(image);
        else { raf = 0; fin(); }
      };
      raf = requestAnimationFrame(image);
    }

    // ---------- La cuillère ----------
    function placerCuillere(x, y, enRemuant) {
      gCuil.style.display = '';
      gCuil.classList.toggle('remue', !!enRemuant);
      gCuil.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }

    function gouter(x, y) {
      if (raf) return;
      x = Math.min(Z.x1 - R, Math.max(Z.x0 + R, x));
      y = Math.min(Z.y1 - R, Math.max(Z.y0 + R, y));
      cuillere = [x, y];
      placerCuillere(x, y);
      let k = 0;
      for (let i = 0; i < NB; i++) {
        const dx = X[i] - x;
        const dy = Y[i] - y;
        if (dx * dx + dy * dy <= R * R) k++;
      }
      const ratio = k / ATTENDU;
      pris.textContent = `${k} grain${k > 1 ? 's' : ''}`;
      // Position de l'aiguille : échelle logarithmique, « juste bien » au milieu
      const p = Math.min(1, Math.max(0, 0.5 + Math.log2(Math.max(ratio, 0.06)) / 4));
      aiguille.hidden = false;
      aiguille.style.left = (p * 100).toFixed(1) + '%';
      const gout = ratio < SEUILS[0] ? 'fade' : ratio > SEUILS[1] ? 'sale' : 'bien';
      racine.dataset.gout = gout;
      const basse = y > Z.y1 - R - 12;
      let t;
      if (!remue) {
        if (gout === 'sale') t = '<strong>Trop salé !</strong> Vous avez goûté le fond de la casserole, là où tout le sel s\'est déposé.';
        else if (gout === 'fade') t = `<strong>Fade.</strong> Le sel est resté au fond, la cuillère n'en a ${k ? 'presque ' : ''}pas attrapé. Pourtant, la casserole contient ${NB} grains de sel.`;
        else t = '<strong>Juste bien, mais par chance.</strong> Le sel n\'est pas réparti. Un peu plus haut ou un peu plus bas, la cuillère donnerait un tout autre goût.';
        if (!basse && gout === 'fade') t += ' Goûtez tout au fond, puis remuez.';
        else t += ' Goûtez ailleurs, puis remuez.';
      } else if (remue === 1) {
        if (gout === 'sale') t = '<strong>Trop salé.</strong> Vous n\'avez pas assez remué, et le sel est encore surtout en bas à gauche. Goûtez en haut à droite pour comparer.';
        else if (gout === 'fade') t = `<strong>Fade.</strong> Vous n'avez pas assez remué. La cuillère n'a attrapé que ${k} grain${k > 1 ? 's' : ''}, parce que le sel est encore surtout en bas à gauche. Goûtez de ce côté pour comparer.`;
        else t = '<strong>Juste bien, mais par chance.</strong> Vous n\'avez pas assez remué, et le sel n\'est pas encore bien réparti. Goûtez ailleurs, le goût peut beaucoup changer.';
        if (!analogie) {
          analogie = true;
          t += ' Une cuillère prise dans une soupe mal remuée ressemble à un échantillon pris dans un seul coin de la population.';
        } else t += ' Pour que chaque cuillère dise la vérité, remuez bien.';
      } else if (gout === 'bien') {
        t = '<strong>Juste bien.</strong> La soupe est bien remuée, alors chaque cuillère a à peu près le goût de toute la casserole. Goûtez ailleurs pour vérifier.';
      } else {
        t = `<strong>Un peu ${gout === 'fade' ? 'fade' : 'trop salé'}.</strong> Même dans une soupe bien remuée, une cuillère n'a jamais exactement le goût de toute la casserole. Goûtez encore une fois.`;
      }
      verdict.innerHTML = t;
      svg.setAttribute('aria-label', `La cuillère contient ${k} grains de sel, pour environ ${Math.round(ATTENDU)} si le sel était bien réparti.`);
    }

    function recommencer(premier) {
      remue = 0;
      analogie = false;
      gCuil.style.display = 'none';
      cuillere = null;
      pris.textContent = '—';
      aiguille.hidden = true;
      delete racine.dataset.gout;
      verdict.innerHTML = 'Le sel vient d\'être versé, et il est tombé au fond. Touchez la soupe pour y plonger la cuillère.';
      svg.setAttribute('aria-label', 'Une casserole de soupe. Le sel est au fond.');
      const cibles = auFond();
      if (premier) {
        cibles.forEach(([x, y], i) => { X[i] = x; Y[i] = y; });
        poser();
      } else deplacer(cibles, 0, () => {});
    }

    // ---------- Commandes ----------
    function versDessin(ev) {
      const m = svg.getScreenCTM();
      if (!m) return null;
      const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
      return [pt.x, pt.y];
    }
    svg.addEventListener('pointerdown', ev => {
      const p = versDessin(ev);
      if (!p || p[0] < 56 || p[0] > 364 || p[1] < 60 || p[1] > 242) return;
      gouter(p[0], p[1]);
    });
    svg.addEventListener('keydown', ev => {
      const pas = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[ev.key];
      if (pas) {
        ev.preventDefault();
        const [x, y] = cuillere || [cx, cy];
        gouter(x + pas[0], y + pas[1]);
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        gouter(...(cuillere || [cx, cy]));
      }
    });
    racine.querySelectorAll('[data-remuer]').forEach(bouton => bouton.addEventListener('click', () => {
      if (raf) return;
      const fort = bouton.dataset.remuer === '2' || remue === 2; // une soupe bien remuée le reste
      verdict.innerHTML = 'On remue…';
      analogie = false;
      deplacer(fort ? partout() : unPeu(), fort ? 1.5 : 0.5, () => {
        remue = fort ? 2 : 1;
        gCuil.classList.remove('remue');
        gouter(cuillere ? cuillere[0] : cx, cuillere ? cuillere[1] : cy);
      });
    }));
    racine.querySelector('[data-recommencer]').addEventListener('click', () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      recommencer(false);
    });

    recommencer(true);
  };
})();
