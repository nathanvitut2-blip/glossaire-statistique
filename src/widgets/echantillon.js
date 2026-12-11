/* Tirer un échantillon : 1 000 utilisateurs d'une appli mobile (la population), répartis en trois
   tranches d'âge qui n'utilisent pas l'appli autant. On choisit une façon de recruter et une taille,
   puis on tire. Les personnes choisies quittent la population pour former l'échantillon, et l'on
   compare sa composition et son temps moyen sur l'appli à ceux de la population.
   La population est simulée avec une graine fixe ; les tirages, eux, changent à chaque fois.

   Contenu (dans le fichier de la notion) :
     <div data-widget="echantillon" data-config='{"id": "echantillon-appli"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const f0 = x => Math.round(x).toLocaleString('fr-FR');

  const AGES = ['18 à 29 ans', '30 à 49 ans', '50 ans et plus'];
  const EFFECTIFS = [250, 350, 400];
  const MINUTES = [[70, 18], [45, 15], [25, 12]]; // temps moyen par jour sur l'appli et écart-type, par tranche
  const MODES = [
    { cle: 'hasard', court: 'Au hasard', poids: null },
    { cle: 'amphi', court: 'Dans un amphi', poids: [1, 0, 0] },
    { cle: 'fixe', court: 'Au téléphone fixe', poids: [0.05, 0.15, 0.8] }
  ];
  const TAILLES = [10, 50, 200];
  const AXE = [10, 90]; // bornes de la bande des tirages, en minutes
  const EFFACER = '<svg class="ec-icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>';

  function creerPopulation(graine) {
    const r = W.alea(graine);
    const P = [];
    EFFECTIFS.forEach((n, g) => {
      for (let k = 0; k < n; k++) P.push({ g, min: Math.max(2, Math.round(MINUTES[g][0] + MINUTES[g][1] * W.gauss(r))) });
    });
    for (let i = P.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [P[i], P[j]] = [P[j], P[i]];
    }
    return P;
  }

  W.echantillon = function (racine, cfg) {
    const P = creerPopulation(cfg.graine || 7);
    const N = P.length;
    const groupes = [[], [], []];
    P.forEach((p, i) => groupes[p.g].push(i));
    const vraie = P.reduce((a, p) => a + p.min, 0) / N;
    const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    let mode = 0;
    let taille = 1;
    let ech = []; // indices des personnes tirées, rangées par tranche d'âge
    const choisi = new Uint8Array(N);
    const historique = [];

    const seg = (nom, liste, actif, lib) => `
      <div class="ec-groupe">
        <span class="ec-k" id="${cfg.id}-${nom}">${lib}</span>
        <div class="seg ec-seg-${nom}" role="radiogroup" aria-labelledby="${cfg.id}-${nom}">${liste.map((t, k) =>
          `<button type="button" role="radio" data-${nom}="${k}" aria-checked="${k === actif}">${t}</button>`).join('')}
        </div>
      </div>`;

    racine.classList.add('w-ech');
    racine.innerHTML = `
      <div class="ec-reglages">
        ${seg('mode', MODES.map(m => m.court), mode, 'Recrutement')}
        ${seg('taille', TAILLES.map(String), taille, 'Nombre de personnes')}
        <button type="button" class="btn primaire ec-tirer">Tirer un échantillon</button>
      </div>
      <div class="ec-scene"><canvas class="ec-canvas" role="img"></canvas></div>
      <p class="ec-legende">${AGES.map((a, g) => `<span><i class="ec-pt g${g}"></i>${a}</span>`).join('')}</p>
      <div class="ec-cartes">
        <div class="ec-carte">
          <p class="ec-carte-titre">Qui est dans l'échantillon ?</p>
          <div class="ec-ligne"><span class="ec-k">Population</span><div class="ec-barre" data-barre="pop"></div></div>
          <div class="ec-ligne"><span class="ec-k">Échantillon</span><div class="ec-barre vide" data-barre="ech"></div></div>
          <p class="ec-compte w-aide">Tirez un échantillon pour comparer sa composition à celle de la population.</p>
        </div>
        <div class="ec-carte">
          <p class="ec-carte-titre">Temps passé sur l'appli, en moyenne par jour</p>
          <div class="ec-moyennes">
            <div><span class="ec-k">Échantillon</span><span class="ec-v" data-m="ech">—</span></div>
            <div><span class="ec-k">Population, la vraie valeur</span><span class="ec-v vraie">${f0(vraie)} min</span></div>
          </div>
          <div class="ec-histo">
            <div class="ec-histo-tete">
              <span class="ec-k">Vos tirages</span>
              <button type="button" class="btn-lien ec-effacer" data-effacer disabled>${EFFACER}Remettre à zéro</button>
            </div>
            <div class="ec-bande"><span class="ec-ligne-vraie" style="left:${pos(vraie)}%"></span></div>
            <div class="ec-axe">${[20, 40, 60, 80].map(v => `<span style="left:${pos(v)}%">${v} min</span>`).join('')}</div>
            <p class="ec-histo-leg"><span><i class="ec-pt hasard"></i>Au hasard</span><span><i class="ec-pt biais"></i>Recrutement biaisé</span><span><i class="ec-trait"></i>Vraie valeur</span></p>
          </div>
        </div>
      </div>
      <p class="ec-verdict" aria-live="polite">Choisissez une façon de recruter et une taille, puis tirez un échantillon.</p>
      <p class="w-aide">Dans la réalité, on ne connaît pas la vraie valeur de la population. C'est justement pour s'en faire une idée que l'on interroge un échantillon. On peut comparer l'échantillon à la population sur ce que l'on connaît déjà, comme l'âge, mais pas sur ce que l'on mesure. Il faut donc soigner le recrutement dès le départ.</p>`;

    function pos(v) {
      return (Math.min(1, Math.max(0, (v - AXE[0]) / (AXE[1] - AXE[0]))) * 100).toFixed(2);
    }

    const canvas = racine.querySelector('.ec-canvas');
    const ctx = canvas.getContext('2d');
    const barreEch = racine.querySelector('[data-barre="ech"]');
    const moyEch = racine.querySelector('[data-m="ech"]');
    const bande = racine.querySelector('.ec-bande');
    const verdict = racine.querySelector('.ec-verdict');
    const compteur = racine.querySelector('.ec-compte');
    const effacer = racine.querySelector('[data-effacer]');

    // ---------- Couleurs (lues dans le thème, relues quand il change) ----------
    const C = {};
    function couleurs() {
      const cs = getComputedStyle(racine);
      const v = n => cs.getPropertyValue(n).trim();
      Object.assign(C, {
        fg: v('--fg'), muted: v('--muted'), faint: v('--faint'), trait: v('--hairline'),
        g: [v('--c-a'), v('--c-b'), v('--c-c')], police: cs.fontFamily, titre: v('--font-display') || cs.fontFamily
      });
    }

    // ---------- Disposition ----------
    const PX = new Float32Array(N);
    const PY = new Float32Array(N);
    const L = { w: 0, h: 0, dpr: 1, r: 4, sr: 8, sx: [], sy: [] };

    function mesurer() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (r.width === L.w && r.height === L.h && dpr === L.dpr) return false;
      L.w = r.width;
      L.h = r.height;
      L.dpr = dpr;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      return true;
    }

    // Grille de n cases la plus grande possible dans la zone z (cases de « max » pixels au plus)
    function grille(n, z, max) {
      let s = 0;
      let cols = 1;
      for (let c = 1; c <= n; c++) {
        const t = Math.min(z.w / c, z.h / Math.ceil(n / c));
        if (t > s) { s = t; cols = c; }
      }
      s = Math.min(s, max);
      const rows = Math.ceil(n / cols);
      const x0 = z.x + (z.w - cols * s) / 2;
      const y0 = z.y + (z.h - rows * s) / 2;
      return { s, at: k => [x0 + (k % cols + 0.5) * s, y0 + (Math.floor(k / cols) + 0.5) * s] };
    }

    function disposer() {
      if (!L.w) return;
      L.large = L.w > L.h * 1.3;
      if (L.large) {
        const m = 10;
        L.zPop = { x: m, y: 42, w: L.w * 0.56 - m, h: L.h - 52 };
        L.zEch = { x: L.w * 0.62, y: 42, w: L.w * 0.38 - m, h: L.h - 52 };
      } else {
        const m = 6;
        const hp = (L.h - 30 - 44 - 8) * 0.56;
        L.zPop = { x: m, y: 30, w: L.w - 2 * m, h: hp };
        L.zEch = { x: m, y: 30 + hp + 44, w: L.w - 2 * m, h: L.h - (30 + hp + 44) - 8 };
      }
      const gp = grille(N, L.zPop, 40);
      L.r = gp.s * 0.36;
      for (let i = 0; i < N; i++) [PX[i], PY[i]] = gp.at(i);
      placerEchantillon();
    }

    function placerEchantillon() {
      if (!ech.length || !L.zEch) return;
      const z = L.zEch;
      const gs = grille(ech.length, { x: z.x + 10, y: z.y + 10, w: z.w - 20, h: z.h - 20 }, 34);
      L.sr = gs.s * 0.38;
      L.sx = ech.map((_, k) => gs.at(k)[0]);
      L.sy = ech.map((_, k) => gs.at(k)[1]);
    }

    // ---------- Tirage ----------
    function tirer() {
      const n = TAILLES[taille];
      const poids = MODES[mode].poids;
      let res;
      if (!poids) {
        const idx = Array.from({ length: N }, (_, i) => i);
        for (let k = 0; k < n; k++) {
          const j = k + Math.floor(Math.random() * (N - k));
          [idx[k], idx[j]] = [idx[j], idx[k]];
        }
        res = idx.slice(0, n);
      } else {
        const restants = groupes.map(l => l.slice());
        res = [];
        for (let k = 0; k < n; k++) {
          const ouverts = [0, 1, 2].filter(g => restants[g].length && poids[g] > 0);
          const tot = ouverts.reduce((a, g) => a + poids[g], 0);
          let u = Math.random() * tot;
          let g = ouverts[ouverts.length - 1];
          for (const h of ouverts) {
            u -= poids[h];
            if (u <= 0) { g = h; break; }
          }
          const l = restants[g];
          const j = Math.floor(Math.random() * l.length);
          res.push(l[j]);
          l[j] = l[l.length - 1];
          l.pop();
        }
      }
      ech = res.sort((a, b) => P[a].g - P[b].g || a - b);
      choisi.fill(0);
      ech.forEach(i => { choisi[i] = 1; });
      placerEchantillon();
      const m = ech.reduce((a, i) => a + P[i].min, 0) / n;
      historique.push({ biais: !!poids, m });
      if (historique.length > 30) historique.shift();
      majCartes(m);
      majVerdict(n, m);
      canvas.setAttribute('aria-label', `Population de 1 000 utilisateurs. ${n} personnes ont été tirées ${MODES[mode].court.toLowerCase()} pour former l'échantillon.`);
      animer();
    }

    // ---------- Animation (seulement pendant un tirage) ----------
    let raf = 0;
    let t0 = 0;
    let delais = new Float32Array(0);
    const VOL = 700;
    const ETALEMENT = 600;
    const A = { pale: 1, cercle: 0, vol: 1 }; // opacité des non-choisis, des cercles, avancée des copies (0 → 1)

    function animer() {
      delais = Float32Array.from(ech, () => Math.random() * ETALEMENT);
      if (reduit() || !L.w) {
        Object.assign(A, { pale: 0.22, cercle: 1, vol: 1, fini: true });
        dessiner();
        return;
      }
      A.fini = false;
      t0 = performance.now();
      if (!raf) raf = requestAnimationFrame(image);
    }
    function image(now) {
      const e = now - t0;
      const q = Math.min(1, e / 400);
      A.pale = 1 - 0.78 * q;
      A.cercle = q;
      A.e = e;
      A.fini = e >= VOL + ETALEMENT;
      dessiner();
      raf = A.fini ? 0 : requestAnimationFrame(image);
    }

    // ---------- Dessin ----------
    function arrondi(x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    }
    function titreZone(z, gras, suite, y) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `700 14px ${C.titre}`;
      ctx.fillStyle = C.fg;
      ctx.fillText(gras, z.x, y);
      const w = ctx.measureText(gras).width;
      ctx.font = `500 13px ${C.police}`;
      ctx.fillStyle = C.muted;
      ctx.fillText(suite, z.x + w, y);
    }

    function dessiner() {
      if (!L.w) return;
      ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      ctx.clearRect(0, 0, L.w, L.h);
      const tire = ech.length > 0;
      const zp = L.zPop;
      const ze = L.zEch;

      // Titres des deux zones
      const yt = L.large ? 24 : 18;
      titreZone(zp, 'Population', ' · 1 000 utilisateurs', yt);
      titreZone(ze, 'Échantillon', tire ? ` · ${ech.length} personnes` : '', L.large ? yt : ze.y - 14);

      // Zone de l'échantillon
      ctx.globalAlpha = 1;
      arrondi(ze.x, ze.y, ze.w, ze.h, 14);
      ctx.fillStyle = C.trait;
      ctx.fill();
      if (!tire) {
        ctx.strokeStyle = C.faint;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = C.muted;
        ctx.font = `600 13px ${C.police}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Pas encore d\'échantillon', ze.x + ze.w / 2, ze.y + ze.h / 2);
      }

      // Flèche entre les deux zones
      ctx.strokeStyle = C.faint;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (L.large) {
        const x = (zp.x + zp.w + ze.x) / 2;
        const y = ze.y + ze.h / 2;
        ctx.moveTo(x - 9, y); ctx.lineTo(x + 7, y);
        ctx.moveTo(x + 1, y - 6); ctx.lineTo(x + 7, y); ctx.lineTo(x + 1, y + 6);
      } else {
        const x = L.w - 22;
        const y = zp.y + zp.h + 12;
        ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 9);
        ctx.moveTo(x - 6, y + 3); ctx.lineTo(x, y + 9); ctx.lineTo(x + 6, y + 3);
      }
      ctx.stroke();
      ctx.lineCap = 'butt';

      // La population : les non-choisis pâlissent, les choisis restent vifs et cerclés
      for (let g = 0; g < 3; g++) {
        ctx.fillStyle = C.g[g];
        for (const vif of [0, 1]) {
          ctx.globalAlpha = tire && !vif ? A.pale : 1;
          ctx.beginPath();
          for (const i of groupes[g]) {
            if (tire && choisi[i] !== vif) continue;
            if (!tire && vif) continue;
            ctx.moveTo(PX[i] + L.r, PY[i]);
            ctx.arc(PX[i], PY[i], L.r, 0, 2 * Math.PI);
          }
          ctx.fill();
        }
      }
      if (tire && A.cercle > 0) {
        ctx.globalAlpha = A.cercle;
        ctx.strokeStyle = C.fg;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        const rr = L.r + 2;
        ech.forEach(i => { ctx.moveTo(PX[i] + rr, PY[i]); ctx.arc(PX[i], PY[i], rr, 0, 2 * Math.PI); });
        ctx.stroke();
      }

      // Les copies qui rejoignent l'échantillon
      ctx.globalAlpha = 1;
      ech.forEach((i, k) => {
        let p = A.fini ? 1 : (A.e - delais[k]) / VOL;
        if (p <= 0) return;
        if (p > 1) p = 1;
        const q = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const x = PX[i] + (L.sx[k] - PX[i]) * q;
        const y = PY[i] + (L.sy[k] - PY[i]) * q - Math.sin(Math.PI * q) * 30;
        const r = L.r + (L.sr - L.r) * q;
        ctx.fillStyle = C.g[P[i].g];
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fill();
      });
    }

    // ---------- Cartes sous le graphique ----------
    function segments(parts) {
      return parts.map((p, g) => `<span class="g${g}" style="width:${(p * 100).toFixed(1)}%">${p >= 0.12 ? Math.round(p * 100) + ' %' : ''}</span>`).join('');
    }
    racine.querySelector('[data-barre="pop"]').innerHTML = segments(EFFECTIFS.map(n => n / N));
    barreEch.innerHTML = segments([0, 0, 0]);

    let tours = 0;
    function majCartes(m) {
      const n = ech.length;
      const parts = [0, 1, 2].map(g => ech.filter(i => P[i].g === g).length / n);
      barreEch.classList.remove('vide');
      const largeur = barreEch.clientWidth || 300; // le pourcentage n'est écrit que s'il tient dans son morceau
      const spans = barreEch.querySelectorAll('span');
      const textes = parts.map(p => (p * largeur >= 40 ? Math.round(p * 100) + ' %' : ''));
      spans.forEach((s, g) => {
        s.textContent = s.offsetWidth >= 40 ? textes[g] : ''; // pendant que le morceau s'élargit, rien qui dépasse
        s.style.width = (parts[g] * 100).toFixed(1) + '%';
      });
      const tour = ++tours;
      setTimeout(() => { if (tour === tours) spans.forEach((s, g) => { s.textContent = textes[g]; }); }, reduit() ? 0 : 500);
      const nb = [0, 1, 2].map(g => Math.round(parts[g] * n));
      compteur.textContent = `Soit ${nb[0]} personne${nb[0] > 1 ? 's' : ''} de 18 à 29 ans, ${nb[1]} de 30 à 49 ans et ${nb[2]} de 50 ans et plus.`;
      barreEch.setAttribute('aria-label', 'Échantillon ' + AGES.map((a, g) => `${a} ${Math.round(parts[g] * 100)} %`).join(', '));
      const ecart = Math.round(m) - Math.round(vraie);
      moyEch.innerHTML = `${f0(m)} min <small class="${Math.abs(ecart) >= 10 ? 'loin' : ''}">${ecart > 0 ? '+' : ecart < 0 ? '−' : '±'}${Math.abs(ecart)} min</small>`;

      dessinerTirages();
    }

    // Les tirages s'empilent sur la bande quand ils tombent au même endroit
    function dessinerTirages() {
      effacer.disabled = !historique.length;
      const rangs = [];
      bande.querySelectorAll('.ec-tirage').forEach(e => e.remove());
      historique.forEach((t, k) => {
        const x = +pos(t.m);
        let rang = 0;
        while (rangs.some(o => o.rang === rang && Math.abs(o.x - x) < 2.2)) rang++;
        rangs.push({ x, rang });
        const pt = document.createElement('i');
        pt.className = `ec-tirage ${t.biais ? 'biais' : 'hasard'}${k === historique.length - 1 ? ' dernier' : ''}`;
        pt.style.left = x + '%';
        pt.style.setProperty('--rang', Math.min(rang, 4));
        bande.appendChild(pt);
      });
    }

    function majVerdict(n, m) {
      const cle = MODES[mode].cle;
      let t;
      if (cle === 'amphi') {
        t = '<strong>Que des jeunes adultes !</strong> L\'échantillon est biaisé. Les 18 à 29 ans passent bien plus de temps sur l\'appli que les autres, alors l\'échantillon surestime le temps moyen de la population.';
        if (n === 200) t += ' Prendre 200 personnes ne change rien, elles sortent toutes du même amphi.';
      } else if (cle === 'fixe') {
        t = '<strong>Surtout des 50 ans et plus.</strong> Au téléphone fixe, on joint surtout des personnes âgées. L\'échantillon est biaisé et sous-estime le temps moyen passé sur l\'appli.';
        if (n === 200) t += ' Avec 200 personnes, l\'erreur est toujours là.';
      } else if (n === 10) {
        t = '<strong>Tiré au hasard.</strong> Avec seulement 10 personnes, le hasard peut donner un échantillon un peu déséquilibré. Tirez plusieurs fois, la moyenne tombe tantôt au-dessus, tantôt en dessous de la vraie valeur.';
      } else {
        t = '<strong>Tiré au hasard.</strong> Chaque utilisateur avait la même chance d\'être choisi. Les trois tranches d\'âge sont à peu près dans les mêmes proportions que dans la population, et la moyenne reste proche de la vraie valeur.';
        if (n === 200) t += ' Avec 200 personnes, les tirages se ressemblent beaucoup d\'une fois sur l\'autre.';
      }
      verdict.innerHTML = t;
    }

    // ---------- Commandes ----------
    racine.querySelector('.ec-reglages').addEventListener('click', ev => {
      const b = ev.target.closest('[data-mode], [data-taille]');
      if (b) {
        const cle = 'mode' in b.dataset ? 'mode' : 'taille';
        if (cle === 'mode') mode = +b.dataset.mode; else taille = +b.dataset.taille;
        racine.querySelectorAll(`[data-${cle}]`).forEach(x => x.setAttribute('aria-checked', String(x === b)));
        return;
      }
      if (ev.target.closest('.ec-tirer')) tirer();
    });
    effacer.addEventListener('click', () => {
      historique.length = 0;
      dessinerTirages();
    });

    // ---------- Taille et thème ----------
    function redimensionner() {
      if (!mesurer()) return;
      disposer();
      dessiner();
    }
    if (window.ResizeObserver) new ResizeObserver(redimensionner).observe(canvas);
    else window.addEventListener('resize', redimensionner);
    const recolorer = () => { couleurs(); dessiner(); };
    new MutationObserver(recolorer).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const sombre = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
    if (sombre && sombre.addEventListener) sombre.addEventListener('change', recolorer);

    couleurs();
    mesurer();
    disposer();
    canvas.setAttribute('aria-label', 'Population de 1 000 utilisateurs d\'une appli, colorés selon leur tranche d\'âge. Aucun échantillon n\'a encore été tiré.');
    dessiner();
  };
})();
