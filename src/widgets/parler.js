/* Faire parler 600 élèves : les mêmes 600 points se réorganisent selon la question posée.
   Brut (un mur de 600 scores), décompter (les élèves rangés par école), résumer (empilés selon
   leur score, avec la moyenne), décrire la dispersion (la bande d'un écart-type autour de la
   moyenne). Tester et modéliser sont annoncés pour plus tard.
   Les données sont simulées avec une graine fixe : toute la promo voit les mêmes chiffres.

   Contenu (dans le fichier de la notion) :
     <div data-widget="parler" data-config='{"id": "parler-600"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const f1 = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });

  const VERROU = '<svg class="pa-cadenas" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const GRILLE = '<svg class="pa-grille" viewBox="0 0 12 12" aria-hidden="true">'
    + [2.5, 6, 9.5].map(y => [2.5, 6, 9.5].map(x => `<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')).join('') + '</svg>';

  const ETAPES = [
    {
      cle: 'brut', court: 'Brut', titre: '600 scores, et pas une phrase',
      texte: 'Chaque nombre est le score d\'un élève, c\'est-à-dire le nombre de mots trouvés en une minute. Et ce score n\'est qu\'une des dix mesures recueillies. Lire ces nombres un par un ne mène nulle part, il faut les faire parler.',
      aria: 'Les 600 scores de fluence verbale, affichés en vrac.'
    },
    {
      cle: 'decompter', court: 'Décompter', titre: 'Combien d\'élèves dans chaque école ?',
      texte: 'On range les élèves selon leur école, puis on les compte. Chaque point est un élève.',
      aria: 'Les élèves rangés et comptés par école.'
    },
    {
      cle: 'resumer', court: 'Résumer', titre: 'Combien de mots trouvent les élèves, en moyenne ?',
      texte: 'Chaque élève se place maintenant selon son score, et les élèves qui ont le même score s\'empilent. La moyenne résume toute cette pile en un seul nombre.',
      aria: 'Les élèves empilés selon leur score, avec la moyenne.'
    },
    {
      cle: 'dispersion', court: 'Dispersion', titre: 'Les élèves sont\u2011ils tous proches de la moyenne ?',
      texte: 'La bande colorée s\'étend d\'un écart-type de part et d\'autre de la moyenne. L\'écart-type indique de combien les scores s\'écartent de la moyenne, en général. Plus il est grand, plus les élèves sont différents les uns des autres.',
      aria: 'Les élèves empilés selon leur score, avec une bande d\'un écart-type autour de la moyenne.'
    },
    {
      cle: 'tester', court: 'Tester', verrou: true, titre: 'L\'école A fait\u2011elle mieux que l\'école B ?',
      texte: 'Chez ces 600 élèves, l\'école A a la meilleure moyenne. Un test statistique aide à juger si un écart pareil s\'explique facilement par le seul hasard, et donc s\'il a des chances de se retrouver au-delà de ces élèves. Cet usage est présenté dans la partie « L\'inférence statistique ».'
    },
    {
      cle: 'modeliser', court: 'Modéliser', verrou: true, titre: 'Le score dépend\u2011il de l\'école et de l\'âge ?',
      texte: 'Pour analyser comment le score évolue en fonction à la fois de l\'école et de l\'âge des élèves, on modélise les données. Cet usage est lui aussi présenté dans la partie « L\'inférence statistique ».'
    }
  ];

  // Les dix mesures de la fiche d'un élève
  const FICHE = [
    ['École', e => (e.classe ? 'B' : 'A')],
    ['Âge', e => e.age + ' ans'],
    ['Fluence verbale', e => e.fluence + ' mots'],
    ['Vocabulaire', e => e.vocabulaire + ' sur 40'],
    ['Mémoire des chiffres', e => e.empan + ' chiffres'],
    ['Vitesse de lecture', e => e.lecture + ' mots/min'],
    ['Attention', e => e.attention + ' sur 20'],
    ['Sommeil', e => f1(e.sommeil) + ' h'],
    ['Écrans', e => f1(e.ecrans) + ' h par jour'],
    ['Motivation', e => e.motivation + ' sur 10']
  ];


  function creerEleves(n, graine) {
    const r = W.alea(graine);
    const borne = (v, a, b) => Math.min(b, Math.max(a, v));
    return Array.from({ length: n }, (_, i) => {
      const classe = r() < 0.5 ? 0 : 1;
      const age = 8 + Math.floor(r() * 3);
      const aisance = W.gauss(r); // rend les mesures d'un même élève un peu liées entre elles
      return {
        num: i + 1,
        classe,
        age,
        fluence: Math.round(borne(16.5 + 2 * (age - 8) + (classe ? 0 : 2.6) + 3 * aisance + 3 * W.gauss(r), 4, 40)),
        vocabulaire: Math.round(borne(22 + 2 * (age - 8) + 4 * aisance + 3 * W.gauss(r), 5, 40)),
        empan: Math.round(borne(5 + 0.4 * (age - 8) + 0.6 * aisance + 0.8 * W.gauss(r), 3, 9)),
        lecture: Math.round(borne(85 + 15 * (age - 8) + 12 * aisance + 12 * W.gauss(r), 40, 180)),
        attention: Math.round(borne(13 + 2 * aisance + 2.5 * W.gauss(r), 2, 20)),
        sommeil: Math.round(borne(10 - 0.3 * (age - 8) + 0.6 * W.gauss(r), 7.5, 12) * 2) / 2,
        ecrans: Math.round(borne(1.6 + 0.3 * (age - 8) + 0.8 * W.gauss(r), 0, 5) * 2) / 2,
        motivation: Math.round(borne(7 + 1.2 * aisance + 1.5 * W.gauss(r), 1, 10))
      };
    });
  }

  // Effectif, moyenne, écart-type (en divisant par n, comme dans tout le glossaire) et élèves à moins d'un écart-type de la moyenne
  function resume(ids, E) {
    const v = ids.map(i => E[i].fluence);
    const n = v.length;
    const m = v.reduce((a, b) => a + b, 0) / n;
    const s = Math.sqrt(v.reduce((a, x) => a + (x - m) * (x - m), 0) / n);
    return { n, m, s, bas: Math.ceil(m - s), haut: Math.floor(m + s), dedans: v.filter(x => x >= m - s && x <= m + s).length };
  }

  W.parler = function (racine, cfg) {
    const N = 600;
    const E = creerEleves(N, cfg.graine || 2024);
    const classes = [[], []];
    E.forEach((e, i) => classes[e.classe].push(i));
    const tous = E.map((e, i) => i);
    const ST = { tous: resume(tous, E), A: resume(classes[0], E), B: resume(classes[1], E) };
    const vals = E.map(e => e.fluence);
    const sMin = Math.min(...vals);
    const sMax = Math.max(...vals);
    const melange = W.alea(99);
    const rnd = Float32Array.from({ length: N }, () => melange());
    const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    let etape = 0;
    let disposition = 'brut'; // dernière vue dessinée (les étapes « plus tard » la gardent)
    let parClasse = false;
    let sel = -1;
    const vues = new Set();
    const vuParClasse = { resumer: false, dispersion: false };

    racine.classList.add('w-parler');
    racine.innerHTML = `
      <ol class="pa-etapes">${ETAPES.map((et, k) => `
        <li><button type="button" data-e="${k}" class="${et.verrou ? 'verrou' : ''}">
          <span class="pa-n">${k === 0 ? GRILLE : k}</span><span class="pa-l">${et.court}${et.verrou ? VERROU : ''}</span>
        </button></li>`).join('')}
      </ol>
      <div class="pa-scene">
        <canvas class="pa-canvas" role="img"></canvas>
        <div class="pa-verrou" hidden>${VERROU}<span>Plus tard dans le cours</span></div>
      </div>
      <div class="pa-sous">
        <p class="w-aide">Touchez un point pour ouvrir la fiche de l'élève, puis suivez-le d'une étape à l'autre.</p>
        <button type="button" class="btn-lien" data-hasard>Un élève au hasard</button>
      </div>
      <div class="pa-fiche" hidden aria-live="polite"></div>
      <div class="pa-bas">
        <div class="pa-texte" aria-live="polite"></div>
        <div class="pa-phrases">
          <p class="pa-phrases-titre">Ce que disent les données</p>
          <ol></ol>
          <p class="pa-compte"></p>
        </div>
      </div>
      <div class="pa-nav">
        <button type="button" class="btn-lien" data-pas="-1">‹ Étape précédente</button>
        <button type="button" class="btn-lien" data-pas="1"></button>
      </div>`;

    const scene = racine.querySelector('.pa-scene');
    const canvas = racine.querySelector('.pa-canvas');
    const ctx = canvas.getContext('2d');
    const fiche = racine.querySelector('.pa-fiche');
    const verrou = racine.querySelector('.pa-verrou');
    const texte = racine.querySelector('.pa-texte');
    const listePhrases = racine.querySelector('.pa-phrases ol');
    const compte = racine.querySelector('.pa-compte');
    const precedente = racine.querySelector('[data-pas="-1"]');
    const suivante = racine.querySelector('[data-pas="1"]');
    const boutons = [...racine.querySelectorAll('.pa-etapes button')];

    // ---------- Couleurs (lues dans le thème, relues quand il change) ----------
    const C = {};
    function couleurs() {
      const cs = getComputedStyle(racine);
      const v = n => cs.getPropertyValue(n).trim();
      Object.assign(C, {
        fg: v('--fg'), muted: v('--muted'), faint: v('--faint'), trait: v('--hairline'),
        a: v('--c-a') || v('--accent'), b: v('--c-b') || v('--c-mode'), moy: v('--c-moyenne'),
        surMarq: v('--on-marq'), police: cs.fontFamily, titre: v('--font-display') || cs.fontFamily
      });
    }

    // ---------- Points : position actuelle, de départ et d'arrivée ----------
    const CHAMPS = ['x', 'y', 'r', 't', 'a']; // t : 1 = affiché comme nombre, 0 = comme point ; a : opacité
    const tableau = () => Object.fromEntries(CHAMPS.map(c => [c, new Float32Array(N)]));
    const P = tableau();
    const F = tableau();
    const T = tableau();
    const delais = new Float32Array(N);
    const arrive = new Uint8Array(N);
    const L = { w: 0, h: 0, dpr: 1, prog: 1, etalement: 0, cell: { w: 10, h: 10 }, fs: 10 };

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

    // Calcule où chaque point doit aller pour la vue « disposition »
    function cible() {
      if (!L.w) return;
      const m = 6;
      const cols = Math.max(10, Math.round(Math.sqrt(N * (L.w - 2 * m) / (L.h - 2 * m))));
      const rows = Math.ceil(N / cols);
      const cw = (L.w - 2 * m) / cols;
      const ch = (L.h - 2 * m) / rows;
      L.cell = { w: cw, h: ch };
      L.fs = Math.max(6, Math.min(ch * 0.6, cw * 0.46, 15));
      L.fond = L.dessus = null;
      L.etiquettesDirectes = false;

      if (disposition === 'brut') {
        for (let i = 0; i < N; i++) {
          T.x[i] = m + (i % cols + 0.5) * cw;
          T.y[i] = m + (Math.floor(i / cols) + 0.5) * ch;
          T.r[i] = Math.min(cw, ch) * 0.28;
          T.t[i] = 1;
          T.a[i] = 1;
          delais[i] = rnd[i] * 350;
        }
        L.etalement = 350;
      } else if (disposition === 'decompter') {
        const haut = 72;
        const mx = 10;
        const gap = Math.max(18, L.w * 0.06);
        const bw = (L.w - 2 * mx - gap) / 2;
        const bh = L.h - haut - 12;
        L.blocs = classes.map((ids, c) => {
          const n = ids.length;
          let s = 0;
          let k = 10;
          for (const kk of [5, 10, 15, 20, 25, 30]) {
            const t = Math.min(bw / kk, bh / Math.ceil(n / kk), 16);
            if (t > s + 0.01) { s = t; k = kk; }
          }
          const x0 = mx + c * (bw + gap) + (bw - k * s) / 2;
          ids.forEach((i, j) => {
            T.x[i] = x0 + (j % k + 0.5) * s;
            T.y[i] = haut + (Math.floor(j / k) + 0.5) * s;
            T.r[i] = s * 0.38;
            T.t[i] = 0;
            T.a[i] = 1;
            delais[i] = (j / n) * 700;
          });
          return { cx: mx + c * (bw + gap) + bw / 2, largeur: bw + gap * 0.6 };
        });
        L.etalement = 700;
        L.etiquettesDirectes = true;
        L.dessus = dessusDecompte;
      } else {
        histogramme(disposition === 'dispersion');
      }
    }

    function histogramme(disp) {
      const haut = 56;
      const bas = 46;
      const ecart = 56;
      const mx = 14;
      const nb = sMax - sMin + 1;
      const bw = (L.w - 2 * mx) / nb;
      const xv = v => mx + (v - sMin + 0.5) * bw;
      const groupes = parClasse ? classes : [tous];
      const ph = (L.h - haut - bas - (groupes.length - 1) * ecart) / groupes.length;
      let mmax = 0;
      const piles = groupes.map(ids => {
        const p = new Map();
        ids.forEach(i => {
          const v = E[i].fluence;
          if (!p.has(v)) p.set(v, []);
          p.get(v).push(i);
        });
        p.forEach(l => { mmax = Math.max(mmax, l.length); });
        return p;
      });
      let d = 0;
      let k = 1;
      for (let kk = 1; kk <= 4; kk++) {
        const t = Math.min((bw * 0.94) / kk, ph / Math.ceil(mmax / kk));
        if (t > d) { d = t; k = kk; }
      }
      d = Math.min(d, 15);
      L.panneaux = groupes.map((ids, g) => {
        const top = haut + g * (ph + ecart);
        const base = top + ph;
        piles[g].forEach((liste, v) => {
          if (!parClasse) liste.sort((a, b) => E[a].classe - E[b].classe || a - b);
          liste.forEach((i, j) => {
            T.x[i] = xv(v) + ((j % k) - (k - 1) / 2) * d;
            T.y[i] = base - (Math.floor(j / k) + 0.5) * d;
            T.r[i] = d * 0.42;
            T.t[i] = 0;
          });
        });
        const st = parClasse ? (g ? ST.B : ST.A) : ST.tous;
        ids.forEach(i => {
          const v = E[i].fluence;
          T.a[i] = disp && (v < st.m - st.s || v > st.m + st.s) ? 0.22 : 1;
          delais[i] = ((v - sMin) / (sMax - sMin)) * 380 + rnd[i] * 160;
        });
        return { top, base, st, classe: parClasse ? g : -1 };
      });
      Object.assign(L, { xv, mx, bas, disp, etalement: 540, fond: disp ? fondDispersion : null, dessus: dessusHisto });
    }

    // ---------- Animation ----------
    let raf = 0;
    let t0 = 0;
    const DUREE = 700;
    function animer(instant) {
      if (instant || reduit() || !L.w) {
        CHAMPS.forEach(c => P[c].set(T[c]));
        arrive.fill(1);
        L.prog = 1;
        dessiner();
        return;
      }
      CHAMPS.forEach(c => F[c].set(P[c]));
      arrive.fill(0);
      L.prog = 0;
      t0 = performance.now();
      if (!raf) raf = requestAnimationFrame(image);
    }
    function image(now) {
      const e = now - t0;
      let fini = true;
      for (let i = 0; i < N; i++) {
        let p = (e - delais[i]) / DUREE;
        if (p >= 1) { p = 1; arrive[i] = 1; } else { fini = false; if (p < 0) p = 0; }
        const q = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        for (const c of CHAMPS) P[c][i] = F[c][i] + (T[c][i] - F[c][i]) * q;
      }
      L.prog = Math.min(1, e / (DUREE + L.etalement));
      dessiner();
      raf = fini ? 0 : requestAnimationFrame(image);
    }

    // ---------- Dessin ----------
    function arrondi(x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    }
    function ligne(x1, y1, x2, y2) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    function pilule(txt, cx, y, couleur) {
      ctx.font = `700 12px ${C.police}`;
      const pw = ctx.measureText(txt).width + 20;
      const x = Math.min(L.w - 4 - pw, Math.max(4, cx - pw / 2));
      ctx.fillStyle = couleur;
      arrondi(x, y, pw, 21, 10.5);
      ctx.fill();
      ctx.fillStyle = C.surMarq;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, x + pw / 2, y + 11);
    }

    function dessusDecompte() {
      L.blocs.forEach((b, c) => {
        let n = 0;
        classes[c].forEach(i => { n += arrive[i]; });
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = C.muted;
        ctx.font = `650 13px ${C.police}`;
        ctx.fillText(`École ${c ? 'B' : 'A'}`, b.cx, 20);
        // Le nombre rétrécit si la colonne est étroite (téléphone)
        const txt = `${n} élève${n > 1 ? 's' : ''}`;
        ctx.font = `750 28px ${C.titre}`;
        const fs = Math.min(28, (28 * (b.largeur - 6)) / ctx.measureText('000 élèves').width);
        ctx.font = `750 ${fs.toFixed(1)}px ${C.titre}`;
        ctx.fillStyle = c ? C.b : C.a;
        ctx.fillText(txt, b.cx, 54);
      });
    }

    function fondDispersion() {
      const base = ctx.globalAlpha;
      L.panneaux.forEach(p => {
        const x1 = L.xv(p.st.m - p.st.s);
        const x2 = L.xv(p.st.m + p.st.s);
        ctx.globalAlpha = base * 0.13;
        ctx.fillStyle = C.moy;
        ctx.fillRect(x1, p.top - 18, x2 - x1, p.base - p.top + 18);
        ctx.globalAlpha = base * 0.7;
        ctx.strokeStyle = C.moy;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ligne(x1, p.top - 18, x1, p.base);
        ligne(x2, p.top - 18, x2, p.base);
        ctx.setLineDash([]);
      });
      ctx.globalAlpha = base;
    }

    function fleche(x1, x2, y, s) {
      ctx.strokeStyle = C.moy;
      ctx.fillStyle = C.moy;
      ctx.lineWidth = 1.6;
      ligne(x1 + 2, y, x2 - 2, y);
      [[x1, 1], [x2, -1]].forEach(([x, sens]) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 7 * sens, y - 4);
        ctx.lineTo(x + 7 * sens, y + 4);
        ctx.closePath();
        ctx.fill();
      });
      ctx.font = `700 11px ${C.police}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.fillText(`−${f1(s)}`, x1 - 5, y);
      ctx.textAlign = 'left';
      const long = `+${f1(s)}, soit 1 écart-type`;
      ctx.fillText(x2 + 5 + ctx.measureText(long).width < L.w - 4 ? long : `+${f1(s)}`, x2 + 5, y);
    }

    function dessusHisto() {
      const yA = L.h - L.bas + 4;
      ctx.strokeStyle = C.faint;
      ctx.lineWidth = 1.5;
      ligne(L.mx, yA, L.w - L.mx, yA);
      ctx.fillStyle = C.muted;
      ctx.font = `500 12px ${C.police}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let v = Math.ceil(sMin / 5) * 5; v <= sMax; v += 5) {
        const x = L.xv(v);
        ligne(x, yA, x, yA + 5);
        ctx.fillText(String(v), x, yA + 8);
      }
      ctx.font = `600 11.5px ${C.police}`;
      ctx.textBaseline = 'bottom';
      ctx.fillText('Nombre de mots trouvés en une minute', L.w / 2, L.h - 3);

      L.panneaux.forEach((p, g) => {
        const x = L.xv(p.st.m);
        if (p.classe >= 0) {
          ctx.fillStyle = p.classe ? C.b : C.a;
          ctx.font = `700 12.5px ${C.police}`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(`Classe ${p.classe ? 'B' : 'A'}`, L.mx, p.top - 40);
          if (g < L.panneaux.length - 1) {
            ctx.strokeStyle = C.trait;
            ctx.lineWidth = 1.5;
            ligne(L.mx, p.base + 3, L.w - L.mx, p.base + 3);
          }
        }
        ctx.strokeStyle = C.moy;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ligne(x, p.base, x, p.top - 30);
        ctx.lineCap = 'butt';
        if (L.disp) fleche(L.xv(p.st.m - p.st.s), L.xv(p.st.m + p.st.s), p.top - 18, p.st.s);
        pilule(`Moyenne ${f1(p.st.m)}`, x, p.top - 51, C.moy);
      });

      if (!parClasse) {
        const p = L.panneaux[0];
        ctx.font = `600 12px ${C.police}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ['A', 'B'].forEach((nom, c) => {
          const y = p.top + 8 + c * 18;
          ctx.fillStyle = c ? C.b : C.a;
          ctx.beginPath();
          ctx.arc(L.mx + 5, y, 5, 0, 2 * Math.PI);
          ctx.fill();
          ctx.fillStyle = C.muted;
          ctx.fillText(`École ${nom}`, L.mx + 15, y);
        });
      }
    }

    function dessiner() {
      if (!L.w) return;
      ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      ctx.clearRect(0, 0, L.w, L.h);
      const la = L.etiquettesDirectes || L.continu ? 1 : Math.min(1, Math.max(0, (L.prog - 0.5) / 0.5));
      const lf = Math.min(1, Math.max(0, (L.prog - 0.3) / 0.7));
      if (L.fond) { ctx.globalAlpha = lf; L.fond(); }

      // Les nombres du mur
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${L.fs}px ${C.police}`;
      ctx.fillStyle = C.muted;
      for (let i = 0; i < N; i++) {
        if (P.t[i] < 0.02) continue;
        ctx.globalAlpha = P.t[i] * P.a[i];
        ctx.fillText(String(E[i].fluence), P.x[i], P.y[i]);
      }
      // Les points
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = c ? C.b : C.a;
        for (const i of classes[c]) {
          const rr = P.r[i] * (1 - P.t[i]);
          if (rr < 0.2) continue;
          ctx.globalAlpha = P.a[i];
          ctx.beginPath();
          ctx.arc(P.x[i], P.y[i], rr, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
      // L'élève choisi
      if (sel >= 0) {
        const x = P.x[sel];
        const y = P.y[sel];
        ctx.globalAlpha = 1;
        if (P.t[sel] > 0.5) {
          const { w, h } = L.cell;
          ctx.fillStyle = E[sel].classe ? C.b : C.a;
          arrondi(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, 4);
          ctx.fill();
          ctx.fillStyle = C.surMarq;
          ctx.font = `750 ${L.fs}px ${C.police}`;
          ctx.fillText(String(E[sel].fluence), x, y);
        } else {
          const rr = Math.max(P.r[sel] * 1.5, 5);
          ctx.fillStyle = E[sel].classe ? C.b : C.a;
          ctx.beginPath();
          ctx.arc(x, y, rr, 0, 2 * Math.PI);
          ctx.fill();
          ctx.strokeStyle = C.fg;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(x, y, rr + 2.5, 0, 2 * Math.PI);
          ctx.stroke();
        }
      }
      if (L.dessus) { ctx.globalAlpha = la; L.dessus(); }
      ctx.globalAlpha = 1;
    }

    // ---------- Fiche d'un élève ----------
    function choisir(i) {
      sel = i;
      const e = E[i];
      fiche.innerHTML = `
        <div class="pa-fiche-tete">
          <span class="pa-pastille ${e.classe ? 'b' : 'a'}" aria-hidden="true"></span>
          <strong>Élève n° ${e.num}</strong>
          <span class="pa-fiche-note">Une ligne du tableau de données, sur 600</span>
          <button type="button" class="pa-fermer" aria-label="Fermer la fiche">×</button>
        </div>
        <dl>${FICHE.map(([lib, f], k) => `<div${k === 2 ? ' class="cle"' : ''}><dt>${lib}</dt><dd>${f(e)}</dd></div>`).join('')}</dl>`;
      fiche.hidden = false;
      dessiner();
    }
    function fermerFiche() {
      fiche.hidden = true;
    }

    canvas.addEventListener('click', ev => {
      if (ETAPES[etape].verrou) return;
      const r = canvas.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      let best = -1;
      let bd = Infinity;
      for (let i = 0; i < N; i++) {
        const dx = P.x[i] - x;
        const dy = P.y[i] - y;
        const d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = i; }
      }
      const seuil = P.t[best] > 0.5 ? Math.max(L.cell.w, L.cell.h) * 0.6 : Math.max(P.r[best] * 2, 11);
      if (best >= 0 && Math.sqrt(bd) <= seuil) choisir(best);
      else { sel = -1; fermerFiche(); dessiner(); }
    });
    fiche.addEventListener('click', ev => {
      if (ev.target.closest('.pa-fermer')) { sel = -1; fermerFiche(); dessiner(); }
    });
    racine.addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && !fiche.hidden) { sel = -1; fermerFiche(); dessiner(); }
    });
    racine.querySelector('[data-hasard]').addEventListener('click', () => {
      if (ETAPES[etape].verrou) aller(3);
      choisir(Math.floor(Math.random() * N));
    });

    // ---------- Texte, phrases et navigation ----------
    function phrase(cle) {
      const { tous: Tt, A, B } = ST;
      if (cle === 'decompter') return `Il y a ${A.n} élèves à l\'école A et ${B.n} à l\'école B.`;
      if (cle === 'resumer') {
        return `En une minute, les élèves trouvent en moyenne ${f1(Tt.m)} mots.`
          + (vuParClasse.resumer ? ` La moyenne est de ${f1(A.m)} à l\'école A et de ${f1(B.m)} à l\'école B.` : '');
      }
      return `La plupart des élèves, ${Tt.dedans} sur ${Tt.n}, trouvent entre ${Tt.bas} et ${Tt.haut} mots. L'écart-type est de ${f1(Tt.s)} mots.`
        + (vuParClasse.dispersion ? ` Il vaut ${f1(A.s)} à l\'école A et ${f1(B.s)} à l\'école B.` : '');
    }

    function majPhrases(nouvelle) {
      const cles = ['decompter', 'resumer', 'dispersion'];
      listePhrases.innerHTML = cles.map(c => {
        const et = ETAPES.find(x => x.cle === c);
        const ok = vues.has(c);
        return `<li class="${ok ? '' : 'a-venir'}${c === nouvelle ? ' neuve' : ''}"><span class="pa-verbe">${et.court}</span>${ok ? phrase(c) : 'À découvrir'}</li>`;
      }).join('');
      const k = cles.filter(c => vues.has(c)).length;
      compte.textContent = k ? `De 600 scores à ${k} phrase${k > 1 ? 's' : ''}.` : 'Pour l\'instant, 600 scores et aucune phrase.';
    }

    function majTexte() {
      const et = ETAPES[etape];
      const avecBascule = et.cle === 'resumer' || et.cle === 'dispersion';
      texte.innerHTML = `
        <span class="pa-badge${et.verrou ? ' plus-tard' : ''}">${etape === 0 ? 'Au départ' : `Usage ${etape} sur 5 · ${et.court}`}${et.verrou ? ' · plus tard' : ''}</span>
        <h3>${et.titre}</h3>
        <p>${et.texte}</p>
        ${avecBascule ? `<div class="seg" role="radiogroup" aria-label="Affichage des élèves">
          <button type="button" role="radio" data-par="0" aria-checked="${!parClasse}">Tous ensemble</button>
          <button type="button" role="radio" data-par="1" aria-checked="${parClasse}">Par école</button>
        </div>` : ''}`;
    }

    function aller(k, instant) {
      const et = ETAPES[k];
      const avant = disposition;
      etape = k;
      let nouvelle = null;
      if (k > 0 && !vues.has(et.cle)) { vues.add(et.cle); nouvelle = et.cle; }
      if (parClasse && vuParClasse[et.cle] === false) { vuParClasse[et.cle] = true; nouvelle = nouvelle || et.cle; }
      boutons.forEach((b, j) => {
        b.classList.toggle('vue', j === 0 || vues.has(ETAPES[j].cle));
        if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      scene.classList.toggle('verrouillee', !!et.verrou);
      verrou.hidden = !et.verrou;
      if (et.verrou) {
        fermerFiche();
      } else {
        disposition = et.cle;
        canvas.setAttribute('aria-label', et.aria);
        L.continu = (avant === 'resumer' || avant === 'dispersion') && (disposition === 'resumer' || disposition === 'dispersion');
        if (avant !== disposition || instant) { cible(); animer(instant); }
      }
      majTexte();
      majPhrases(nouvelle);
      precedente.disabled = k === 0;
      precedente.style.visibility = k === 0 ? 'hidden' : '';
      suivante.textContent = k === ETAPES.length - 1 ? 'Revenir au début ›' : 'Étape suivante ›';
    }

    function basculer(par) {
      if (par === parClasse) return;
      parClasse = par;
      const cle = ETAPES[etape].cle;
      let nouvelle = null;
      if (par && vuParClasse[cle] === false) { vuParClasse[cle] = true; nouvelle = cle; }
      texte.querySelectorAll('[data-par]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.par === +par)));
      L.continu = false;
      cible();
      animer();
      majPhrases(nouvelle);
    }

    racine.querySelector('.pa-etapes').addEventListener('click', ev => {
      const b = ev.target.closest('[data-e]');
      if (b) aller(+b.dataset.e);
    });
    racine.querySelector('.pa-nav').addEventListener('click', ev => {
      const b = ev.target.closest('[data-pas]');
      if (b) aller((etape + +b.dataset.pas + ETAPES.length) % ETAPES.length);
    });
    texte.addEventListener('click', ev => {
      const b = ev.target.closest('[data-par]');
      if (b) basculer(b.dataset.par === '1');
    });

    // ---------- Taille et thème ----------
    function redimensionner() {
      if (!mesurer()) return;
      cible();
      if (!raf) { CHAMPS.forEach(c => P[c].set(T[c])); arrive.fill(1); L.prog = 1; }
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
    aller(0, true);
  };
})();
