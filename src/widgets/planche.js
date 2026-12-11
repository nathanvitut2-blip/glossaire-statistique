/* « planche » : une planche de Galton. Des billes tombent à travers des rangées de clous ; à chaque clou,
   une bille dévie au hasard à gauche ou à droite (une chance sur deux). En bas, chaque case reçoit les
   billes qui ont dévié le même nombre de fois à droite : elles s'empilent en cloche. On peut lâcher une
   bille (son trajet reste dessiné en pointillés), ou cent d'un coup, et superposer la courbe en cloche
   attendue pour toutes les billes lâchées (moyenne : la case du milieu ; écart-type : √rangées ÷ 2 cases).
   Quand les piles ne tiennent plus en billes, elles deviennent des colonnes à l'échelle.
   La chute n'est animée (canvas, requestAnimationFrame) que pendant que des billes tombent. Avec les
   animations réduites, les billes arrivent directement dans leur case.

   Contenu (dans le fichier de la notion) : les messages, selon ce qui vient de se passer.
     <div data-widget="planche" data-config='{"id": "planche", "rangees": 12}'>
       <p data-cas="depart">Message de départ (et après « Vider »)</p>
       <p data-cas="une">Une bille vient d'arriver, près du centre</p>
       <p data-cas="une-loin">Une bille vient d'arriver, loin du centre</p>
       <p data-cas="cent">Le dernier lot de cent billes est arrivé</p>
       <p data-cas="courbe">On vient d'afficher la courbe en cloche</p>
     </div>
   Dans ces textes, {droite} et {gauche} (déviations de la dernière bille), {rangees} (nombre de rangées
   de clous) et {rarete} (pour finir tout au bord, « une fois sur … », arrondi) sont remplacés.
   Réglage facultatif : "rangees" (12 par défaut, de 6 à 16). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const DEFAUT = {
    depart: 'Chaque bille rebondit sur {rangees} rangées de clous, et dévie au hasard à gauche ou à droite à chaque clou.',
    une: 'Cette bille a dévié {droite} fois à droite et {gauche} fois à gauche. Ses déviations se sont compensées, au moins en partie.',
    'une-loin': 'Cette bille a dévié {droite} fois à droite et {gauche} fois à gauche. C’est rare, et elle finit loin du centre.',
    cent: 'Les billes s’empilent en cloche, car leurs déviations se compensent le plus souvent. Pour finir tout au bord, il faut dévier {rangees} fois du même côté, environ une fois sur {rarete}.',
    courbe: 'La courbe en cloche suit les piles de billes. Plus vous lâchez de billes, plus elles s’en approchent.'
  };
  const DECALAGE = 22;  // ms entre deux départs quand on lâche cent billes
  const T0 = 150;       // ms de l'entonnoir au premier clou
  const TC = 72;        // ms d'un clou au suivant
  const TF = 240;       // ms de l'entrée de la case au sommet de la pile

  W.planche = function (racine, cfg) {
    const R = Math.max(6, Math.min(16, cfg.rangees || 12));
    const NB = R + 1;
    const fmt = W.fmt;
    const textes = Object.assign({}, DEFAUT);
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => { textes[p.dataset.cas] = p.innerHTML; });
    const p2 = Math.pow(2, R - 1);
    const ordre = Math.pow(10, Math.floor(Math.log10(p2)));
    const V = { rangees: R, rarete: fmt(Math.round(p2 / ordre) * ordre), droite: 0, gauche: 0 };
    const remplir = m => m.replace(/\{(\w+)\}/g, (x, cle) => (cle in V ? V[cle] : x));
    const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    racine.classList.add('w-planche');
    racine.innerHTML = `
      <div class="no-pl-scene">
        <div class="no-pl-toile"><canvas class="no-pl-canvas" role="img"></canvas></div>
        <div class="no-pl-cote">
          <p class="no-pl-compte"><strong>0</strong> <span>bille</span></p>
          <div class="no-pl-boutons">
            <button type="button" class="btn primaire" data-lacher="100">Lâcher 100 billes</button>
            <button type="button" class="btn secondaire" data-lacher="1">Lâcher 1 bille</button>
          </div>
          <button type="button" class="no-bascule" aria-pressed="false"><span class="no-inter" aria-hidden="true"></span>Superposer la courbe en cloche</button>
          <p class="no-pl-msg" aria-live="polite"></p>
          <button type="button" class="btn-lien no-pl-vider" data-vider>Vider la planche</button>
        </div>
      </div>`;

    const toile = racine.querySelector('.no-pl-toile');
    const canvas = racine.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const fond = document.createElement('canvas');
    const fctx = fond.getContext('2d');
    const compte = racine.querySelector('.no-pl-compte');
    const msg = racine.querySelector('.no-pl-msg');
    const bascule = racine.querySelector('.no-bascule');

    // ---------- État ----------
    const comptes = new Array(NB).fill(0);    // billes arrivées dans chaque case
    const attendues = new Array(NB).fill(0);  // billes lâchées, pas encore arrivées
    const dansCase = new Array(NB).fill(0);   // billes entrées dans la case, pas encore posées
    let total = 0;
    let lancees = 0;
    let billes = [];        // en vol ou en attente de départ : { t0, chemin, k, pts, place, lot, seule }
    let dernierDepart = 0;
    let trace = null;       // la dernière bille lâchée seule
    let courbe = false;
    let raf = 0;
    let fondSale = true;
    let modeBilles = true;  // piles en billes (true) ou en colonnes à l'échelle (false)
    let cheminCourbe = null;
    let lotEnCours = 0;

    // ---------- Couleurs (lues dans le thème, relues quand il change) ----------
    const C = {};
    function couleurs() {
      const cs = getComputedStyle(racine);
      const v = n => cs.getPropertyValue(n).trim();
      Object.assign(C, { dot: v('--dot'), faint: v('--faint'), trait: v('--hairline'), courbe: v('--no-courbe') || v('--accent'), vol: v('--accent'), muted: v('--muted'), police: cs.fontFamily });
    }

    // ---------- Disposition ----------
    const L = { w: 0, h: 0, dpr: 1 };
    function disposer() {
      const w = Math.round(toile.clientWidth);
      if (!w) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const dx = Math.min(38, (w - 12) / NB);
      const dy = Math.max(11, dx * 0.58);
      const y0 = w < 420 ? 30 : 38;
      const yB0 = y0 + (R - 1) * dy + dy * 0.95;
      const H = Math.round(Math.max(128, Math.min(178, w * 0.3)));
      const r = Math.max(2.5, Math.min(4.4, dx * 0.12));
      const d = 2 * r + 0.6;
      Object.assign(L, {
        w, dpr, dx, dy, y0, yB0, H, r, d, yB1: yB0 + H, h: Math.round(yB0 + H + 30), cx: w / 2,
        etroit: w < 420, rClou: Math.max(1.6, dx * 0.07), parLigne: Math.max(1, Math.floor((dx - 3) / d)), lignes: Math.floor((H - 4) / d)
      });
      canvas.style.height = L.h + 'px';
      for (const c of [canvas, fond]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(L.h * dpr);
      }
      fondSale = true;
      cheminCourbe = null;
      return true;
    }
    const xClou = (i, j) => L.cx + (j - i / 2) * L.dx;   // j-ième clou de la rangée i
    const yClou = i => L.y0 + i * L.dy;
    const xCase = k => L.cx + (k - R / 2) * L.dx;

    // Échelle des piles : en billes tant qu'elles tiennent (en comptant celles qui tombent encore),
    // puis en colonnes dont la hauteur est proportionnelle au nombre de billes
    function echelle() {
      const max = Math.max(...comptes.map((c, k) => c + attendues[k]));
      if (Math.ceil(max / L.parLigne) <= L.lignes) return { billes: true, u: L.d / L.parLigne };
      return { billes: false, u: (L.H - 6) / (Math.ceil(max * 1.1 / 50) * 50) };
    }
    let E = { billes: true, u: 1 };
    function majEchelle() {
      const e = echelle();
      if (e.billes !== E.billes || e.u !== E.u) { fondSale = true; cheminCourbe = null; }
      E = e;
    }
    // Centre de la n-ième place (à partir de 0) d'une pile
    function place(k, n) {
      if (!E.billes) return { x: xCase(k), y: L.yB1 - n * E.u - L.r };
      const ligne = Math.floor(n / L.parLigne);
      const col = n % L.parLigne;
      return { x: xCase(k) + (col - (L.parLigne - 1) / 2) * L.d, y: L.yB1 - L.r - 0.6 - ligne * L.d };
    }

    // ---------- Le fond : clous, cases et piles ----------
    function bille(g, x, y) {
      g.moveTo(x + L.r, y);
      g.arc(x, y, L.r, 0, 2 * Math.PI);
    }
    function dessinerFond() {
      const g = fctx;
      g.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      g.clearRect(0, 0, L.w, L.h);
      // Entonnoir
      g.strokeStyle = C.faint;
      g.lineWidth = 1.5;
      g.lineCap = 'round';
      g.beginPath();
      const yE = L.y0 - L.dy * 0.8 - 4;
      g.moveTo(L.cx - L.dx * 0.9, yE - 14);
      g.lineTo(L.cx - L.r - 2, yE);
      g.moveTo(L.cx + L.dx * 0.9, yE - 14);
      g.lineTo(L.cx + L.r + 2, yE);
      g.stroke();
      // Clous
      g.fillStyle = C.faint;
      g.beginPath();
      for (let i = 0; i < R; i++) {
        for (let j = 0; j <= i; j++) {
          g.moveTo(xClou(i, j) + L.rClou, yClou(i));
          g.arc(xClou(i, j), yClou(i), L.rClou, 0, 2 * Math.PI);
        }
      }
      g.fill();
      // Cases et fond
      g.strokeStyle = C.trait;
      g.lineWidth = 1;
      g.beginPath();
      for (let k = 0; k <= NB; k++) {
        const x = Math.round(xCase(k) - L.dx / 2) + 0.5;
        g.moveTo(x, L.yB0);
        g.lineTo(x, L.yB1);
      }
      g.stroke();
      g.strokeStyle = C.faint;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(xCase(0) - L.dx / 2 - 4, L.yB1 + 0.75);
      g.lineTo(xCase(R) + L.dx / 2 + 4, L.yB1 + 0.75);
      g.stroke();
      // Sous les cases : ce que veut dire chaque bord
      g.fillStyle = C.muted;
      g.font = `600 ${L.etroit ? 10.5 : 11.5}px ${C.police}`;
      const yT = L.yB1 + 19;
      g.textAlign = 'left';
      g.fillText('Toujours à gauche', xCase(0) - L.dx / 2, yT);
      g.textAlign = 'right';
      g.fillText('Toujours à droite', xCase(R) + L.dx / 2, yT);
      if (L.w >= 340) {
        g.textAlign = 'center';
        g.fillText(R % 2 ? 'Autant de chaque côté' : `${R / 2} de chaque côté`, L.cx, yT);
      }
      // Piles
      g.fillStyle = C.dot;
      g.beginPath();
      if (E.billes) {
        comptes.forEach((c, k) => { for (let n = 0; n < c; n++) { const p = place(k, n); bille(g, p.x, p.y); } });
      } else {
        comptes.forEach((c, k) => {
          if (!c) return;
          const hh = Math.max(2, c * E.u);
          const lw = L.dx - 5;
          const x = xCase(k) - lw / 2;
          const rr = Math.min(4, lw / 2, hh / 2);
          g.moveTo(x, L.yB1);
          g.lineTo(x, L.yB1 - hh + rr);
          g.arcTo(x, L.yB1 - hh, x + rr, L.yB1 - hh, rr);
          g.lineTo(x + lw - rr, L.yB1 - hh);
          g.arcTo(x + lw, L.yB1 - hh, x + lw, L.yB1 - hh + rr, rr);
          g.lineTo(x + lw, L.yB1);
          g.closePath();
        });
      }
      g.fill();
      fondSale = false;
    }
    // Une bille qui arrive s'ajoute au fond sans tout redessiner
    function poserSurFond(b) {
      if (fondSale || !E.billes) { fondSale = true; return; }
      fctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      fctx.fillStyle = C.dot;
      fctx.beginPath();
      const p = place(b.k, comptes[b.k] - 1);
      bille(fctx, p.x, p.y);
      fctx.fill();
    }

    // La courbe en cloche attendue pour toutes les billes lâchées : moyenne R / 2, écart-type √R / 2
    function courbeChemin() {
      const s = Math.sqrt(R) / 2;
      const chemin = new Path2D();
      const n = 160;
      for (let i = 0; i <= n; i++) {
        const x = -0.5 + (R + 1) * i / n;
        const y = Math.max(4, L.yB1 - lancees * W.noDensite(x, R / 2, s) * E.u);
        if (i) chemin.lineTo(xCase(x), y); else chemin.moveTo(xCase(x), y);
      }
      return chemin;
    }

    // ---------- Une bille ----------
    function nouvelleBille(t0) {
      const chemin = [];
      let k = 0;
      for (let i = 0; i < R; i++) {
        const d = Math.random() < 0.5 ? 0 : 1;
        chemin.push(d);
        k += d;
      }
      attendues[k]++;
      lancees++;
      cheminCourbe = null;
      return { t0, chemin, k };
    }
    // Points de passage : l'entonnoir, le haut de chaque clou touché, l'entrée de la case
    function points(b) {
      const pts = [{ x: L.cx, y: L.y0 - L.dy * 0.8 - 12 }];
      let j = 0;
      for (let i = 0; i < R; i++) {
        pts.push({ x: xClou(i, j), y: yClou(i) - L.rClou - L.r });
        j += b.chemin[i];
      }
      pts.push({ x: xCase(b.k), y: L.yB0 - L.r });
      return pts;
    }

    // Position d'une bille à l'instant t (null si elle n'est pas encore partie)
    function position(b, t) {
      const u = t - b.t0;
      if (u < 0) return null;
      if (!b.pts) b.pts = points(b);
      const P = b.pts;
      if (u < T0) {
        const a = u / T0;
        return { x: P[0].x, y: P[0].y + (P[1].y - P[0].y) * a * a, seg: 0 };
      }
      const s = Math.floor((u - T0) / TC) + 1;   // du point s au point s + 1
      if (s <= R) {
        const a = (u - T0 - (s - 1) * TC) / TC;
        const A = P[s];
        const B = P[s + 1];
        const doux = a < 0.5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2;
        return { x: A.x + (B.x - A.x) * doux, y: A.y + (B.y - A.y) * a * a - L.dy * 0.32 * Math.sin(Math.PI * a), seg: s };
      }
      // Dans la case : sa place dans la pile est réservée à l'entrée
      if (b.place === undefined) {
        b.place = comptes[b.k] + dansCase[b.k];
        dansCase[b.k]++;
      }
      const a = Math.min(1, (u - T0 - R * TC) / TF);
      const A = P[R + 1];
      const c = place(b.k, b.place);
      return { x: A.x + (c.x - A.x) * a, y: A.y + (c.y - A.y) * a * a, seg: R + 1, fini: a >= 1 };
    }

    function arriver(b) {
      if (b.place !== undefined && b.dansCase !== false) dansCase[b.k]--;
      comptes[b.k]++;
      attendues[b.k]--;
      total++;
      poserSurFond(b);
      if (b.seule) {
        V.droite = b.k;
        V.gauche = R - b.k;
        annoncer(Math.abs(2 * b.k - R) <= 6 ? 'une' : 'une-loin');
      }
      if (b.lot && --lotEnCours === 0) annoncer('cent');
    }

    // ---------- Animation (seulement pendant la chute) ----------
    function image(t) {
      raf = 0;
      const avant = total;
      billes = billes.filter(b => {
        const p = position(b, t);
        if (p && p.fini) { arriver(b); return false; }
        return true;
      });
      dessiner(t);
      if (total !== avant) majCompte();
      if (billes.length) raf = requestAnimationFrame(image);
    }

    function dessiner(t) {
      if (fondSale) dessinerFond();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(fond, 0, 0);
      ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      if (courbe && lancees) {
        if (!cheminCourbe) cheminCourbe = courbeChemin();
        ctx.strokeStyle = C.courbe;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.stroke(cheminCourbe);
      }
      // Le trajet de la dernière bille lâchée seule, jusqu'à là où elle est arrivée
      if (trace) {
        const b = trace;
        const P = b.pts || (b.pts = points(b));
        let n = P.length - 1;
        let bout = b.place !== undefined ? place(b.k, b.place) : null;
        if (t !== undefined && billes.includes(b)) {
          const p = position(b, t);
          if (!p) n = -1;
          else { n = Math.min(P.length - 1, p.seg); bout = p; }
        }
        if (n >= 0) {
          ctx.strokeStyle = C.vol;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(P[0].x, P[0].y);
          for (let i = 1; i <= n; i++) ctx.lineTo(P[i].x, P[i].y);
          if (bout) ctx.lineTo(bout.x, bout.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;
        }
      }
      // Les billes en vol
      if (billes.length && t !== undefined) {
        ctx.fillStyle = C.vol;
        ctx.beginPath();
        for (const b of billes) {
          const p = position(b, t);
          if (!p) continue;
          ctx.moveTo(p.x + L.r + 0.4, p.y);
          ctx.arc(p.x, p.y, L.r + 0.4, 0, 2 * Math.PI);
        }
        ctx.fill();
      }
    }

    // ---------- Textes ----------
    function annoncer(cas) {
      msg.innerHTML = remplir(textes[cas] || '');
      msg.dataset.cas = cas;
    }
    function majCompte() {
      compte.querySelector('strong').textContent = fmt(total);
      compte.querySelector('span').textContent = total > 1 ? 'billes' : 'bille';
      racine.dataset.total = total;
      racine.dataset.comptes = comptes.join(',');
      canvas.setAttribute('aria-label', `Planche de Galton à ${R} rangées de clous, ${total} bille${total > 1 ? 's' : ''} arrivée${total > 1 ? 's' : ''}. Billes par case, de « toujours à gauche » à « toujours à droite » : ${comptes.join(', ')}.${courbe ? ' Courbe en cloche superposée.' : ''}`);
    }

    // ---------- Actions ----------
    function lacher(n) {
      const t = performance.now();
      const depart = Math.max(t, dernierDepart + DECALAGE);
      const lot = [];
      for (let i = 0; i < n; i++) lot.push(nouvelleBille(depart + i * DECALAGE));
      dernierDepart = depart + (n - 1) * DECALAGE;
      if (n === 1) { lot[0].seule = true; trace = lot[0]; } else { trace = null; lotEnCours += n; lot.forEach(b => { b.lot = true; }); }
      majEchelle();
      if (reduit()) {
        // Animations réduites : les billes arrivent directement
        lot.forEach(b => { b.place = comptes[b.k]; b.dansCase = false; arriver(b); });
        dessiner();
        majCompte();
        return;
      }
      billes.push(...lot);
      if (!raf) raf = requestAnimationFrame(image);
    }

    function vider() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      billes = [];
      [comptes, attendues, dansCase].forEach(a => a.fill(0));
      total = 0;
      lancees = 0;
      lotEnCours = 0;
      dernierDepart = 0;
      trace = null;
      majEchelle();
      fondSale = true;
      cheminCourbe = null;
      dessiner();
      majCompte();
      annoncer('depart');
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.lacher) lacher(+b.dataset.lacher);
      else if (b.hasAttribute('data-vider')) vider();
      else if (b === bascule) {
        courbe = !courbe;
        bascule.setAttribute('aria-pressed', String(courbe));
        if (!raf) dessiner();
        majCompte();
        if (courbe && lancees) annoncer('courbe');
      }
    });

    // ---------- Taille et thème ----------
    function redimensionner() {
      if (!disposer()) return;
      majEchelle();
      billes.forEach(b => { b.pts = null; });
      if (trace) trace.pts = null;
      if (!raf) dessiner();
    }
    if (window.ResizeObserver) {
      let largeur = 0;
      new ResizeObserver(() => {
        const w = Math.round(toile.clientWidth);
        if (w && w !== largeur) { largeur = w; redimensionner(); }
      }).observe(toile);
    } else window.addEventListener('resize', redimensionner);
    const recolorer = () => { couleurs(); fondSale = true; if (!raf) dessiner(); };
    new MutationObserver(recolorer).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const sombre = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
    if (sombre && sombre.addEventListener) sombre.addEventListener('change', recolorer);

    couleurs();
    disposer();
    majEchelle();
    dessiner();
    majCompte();
    annoncer('depart');
  };
})();
