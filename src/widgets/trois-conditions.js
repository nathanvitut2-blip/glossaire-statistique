/* « trois-conditions » : les temps de réaction des trois groupes de l'étude sur la musique et la
   concentration (30 participants par groupe), montrés de trois façons sur le même axe :
     - trois histogrammes superposés, qui se cachent l'un l'autre (une petite légende, seulement ici,
       car les barres se recouvrent) ;
     - trois polygones de fréquences, un par groupe, nommés directement sur le graphique ;
     - trois boîtes à moustaches côte à côte, nommées au-dessus de chaque boîte.
   Toucher le graphique (ou les flèches du clavier) donne les effectifs des trois groupes dans une classe,
   ou les nombres d'une boîte. Deux questions, sous le graphique, demandent quel groupe a été le plus
   rapide et lequel a les temps les plus dispersés ; on peut se reprendre après une erreur.

   Les 90 temps sont inventés, dans SERIES ci-dessous. Ils ont été tirés une fois pour toutes (un peu
   étirés vers la droite, comme des temps de réaction), puis ajustés et vérifiés en python : la moyenne
   et l'écart-type de chaque groupe (on divise par n) tombent exactement sur ceux du tableau du
   glossaire, 520 et 80 ms, 490 et 75 ms, 560 et 85 ms. Aucun temps n'est atypique (règle des
   moustaches de 07-quantitatives.js), et chaque histogramme n'a qu'un sommet. Classes de 50 ms,
   [350 ; 400[, [400 ; 450[… L'axe va de 300 à 850 ms pour que les polygones se ferment à 0.
   Si vous changez ces temps, vérifiez de nouveau ces nombres : le texte de la page les cite.

   Contenu (dans le fichier de la notion) :
     <div data-widget="trois-conditions" data-config='{"id": "trois", "groupes": […], "courts": […]}'>
       <p data-cas="histogrammes">…</p> <p data-cas="polygones">…</p> <p data-cas="boites">…</p>
       <p data-cas="classe">… {classe} … {n0} … {n1} … {n2} …</p>
       <p data-cas="groupe">… {groupe} … {mediane} … {q1} … {q3} … {moyenne} … {et} …</p>
       <div class="gx-question" data-bonne="1">
         <p>La question</p> <p data-cas="juste">…</p> <p data-cas="faux">…</p>
       </div>
     </div>
   data-bonne est le numéro du bon groupe (0 aucune musique, 1 classique, 2 rock). "groupes" donne les
   noms des groupes, "courts" leurs noms sur le graphique. Dans « groupe », {n} est l'effectif.
   Les messages passent par W.ccTextes (08-comparer.js), pour que « écart-type » ne s'y coupe pas en fin
   de ligne. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const SERIES = [
    [380, 394, 419, 426, 439, 441, 448, 457, 477, 480, 485, 487, 498, 504, 511, 513, 523, 525, 535, 542, 557, 561, 567, 580, 597, 607, 611, 646, 681, 709],
    [364, 386, 391, 398, 416, 419, 419, 435, 436, 450, 457, 460, 461, 469, 477, 478, 497, 498, 506, 524, 527, 530, 542, 543, 559, 560, 592, 596, 629, 681],
    [419, 429, 448, 460, 468, 479, 488, 496, 503, 505, 515, 525, 534, 542, 542, 549, 569, 578, 582, 595, 595, 608, 623, 626, 636, 653, 669, 680, 720, 764]
  ];
  const NOMS = ['Aucune musique', 'Musique classique', 'Musique rock'];
  const COURTS = ['Sans musique', 'Classique', 'Rock'];
  const VUES = ['histogrammes', 'polygones', 'boites'];

  W['trois-conditions'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const NB = ' ';
    // Les questions, puis les messages
    const questions = [...racine.querySelectorAll(':scope > .gx-question')].map(q => {
      const t = {};
      q.querySelectorAll(':scope > [data-cas]').forEach(p => { t[p.dataset.cas] = p.innerHTML.trim(); });
      const enonce = q.querySelector(':scope > p:not([data-cas])');
      const r = { bonne: +q.dataset.bonne, enonce: enonce ? enonce.innerHTML.trim() : '', juste: t.juste || '', faux: t.faux || '', faites: [], reussie: false };
      q.remove();
      return r;
    });
    const textes = W.ccTextes(racine);
    const noms = cfg.groupes || NOMS;
    const courts = cfg.courts || COURTS;
    const series = (cfg.series || SERIES).map(s => s.map(Number));
    const [MIN, MAX] = cfg.axe || [300, 850];
    const LC = cfg.classe || 50;
    const uid = 'gxt-' + Math.random().toString(36).slice(2, 7);
    const groupes = series.map((v, i) => {
      const C = W.gxClasses(v, LC);
      return { i, nom: noms[i], court: courts[i], couleur: W.gxGroupe(noms[i], i), valeurs: v, C, poly: W.gxPolygone(C), B: W.gxBoite(v), I: W.gxIndices(v) };
    });
    // Les classes communes aux trois groupes, de la première à la dernière non vide
    const kMin = Math.min(...groupes.map(g => g.C.classes[0].k));
    const kMax = Math.max(...groupes.map(g => g.C.classes[g.C.classes.length - 1].k));
    const effectifs = k => groupes.map(g => { const c = g.C.classes.find(x => x.k === k); return c ? c.n : 0; });
    const maxN = Math.max(...groupes.map(g => g.C.max));
    let vue = VUES.includes(cfg.vue) ? cfg.vue : 'histogrammes';
    let choix = null;              // numéro de classe (histogrammes, polygones) ou de groupe (boîtes)
    const G = {};

    racine.classList.add('w-trois-conditions');
    racine.innerHTML = `
      <div class="seg eq-seg gx-tc-seg" role="radiogroup" aria-label="Type de graphique">
        <button type="button" role="radio" data-valeur="histogrammes" aria-checked="${vue === 'histogrammes'}">Histogrammes</button>
        <button type="button" role="radio" data-valeur="polygones" aria-checked="${vue === 'polygones'}">Polygones</button>
        <button type="button" role="radio" data-valeur="boites" aria-checked="${vue === 'boites'}">Boîtes</button>
      </div>
      <div class="gq-corps gx-tc-corps">
        <div class="gq-cadre gx-cadre">
          <p class="gq-cadre-titre">Temps de réaction de ${f(series.reduce((a, s) => a + s.length, 0))}${NB}participants, selon la musique écoutée</p>
          <ul class="gx-tc-legende">${groupes.map(g => `<li class="${g.couleur}"><i aria-hidden="true"></i>${g.nom}</li>`).join('')}</ul>
          <svg class="re-svg gx-svg gx-tc-svg" tabindex="0" role="img"></svg>
          <p class="gx-lecture" aria-live="polite"></p>
        </div>
        <div class="gq-cote">
          <p class="gq-msg gx-tc-msg" aria-live="polite"></p>
          ${questions.map((q, j) => `
          <div class="gq-question gx-tc-q" data-q="${j}">
            <p class="gq-question-txt" id="${uid}-q${j}">${q.enonce}</p>
            <div class="gq-choix" role="group" aria-labelledby="${uid}-q${j}">
              ${groupes.map(g => `<button type="button" class="btn gx-tc-rep ${g.couleur}" data-rep="${g.i}"><i aria-hidden="true"></i>${g.court}</button>`).join('')}
            </div>
            <p class="gq-msg gx-tc-retour" aria-live="polite"></p>
          </div>`).join('')}
        </div>
      </div>`;

    const cadre = racine.querySelector('.gx-cadre');
    const svg = racine.querySelector('svg');
    const legende = racine.querySelector('.gx-tc-legende');
    const lecture = racine.querySelector('.gx-lecture');
    const msg = racine.querySelector('.gx-tc-msg');

    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    function geometrie() {
      G.w = Math.max(250, Math.round(largeurUtile(cadre) || 600));
      G.etroit = G.w < 480;
      G.axL = G.etroit ? 30 : 40;
      G.axR = 14;
      G.top = 30;
      G.ph = G.etroit ? 200 : 236;
      G.y0 = G.top + G.ph;
      G.h = G.y0 + 52;
      G.pw = G.w - G.axL - G.axR;
      G.kx = G.pw / (MAX - MIN);
      const e = W.gxEchelle(maxN, 5);
      G.M = e.M;
      G.pas = e.pas;
      G.u = G.ph / G.M;
      // Les boîtes : une rangée par groupe, le nom au-dessus de la boîte
      G.rang = (G.y0 - 14 - 8) / groupes.length;
      G.bh = Math.min(30, Math.round(G.rang * 0.4));
      G.yBoite = i => 8 + G.rang * i + G.rang * 0.5 + 9;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
    }
    const X = v => G.axL + (v - MIN) * G.kx;
    const Y = n => G.y0 - n * G.u;

    // Les noms posés sur les polygones : pour chaque groupe, le sommet le plus haut où le nom ne touche
    // ni une ligne, ni un autre nom, ni le bord. Sinon la légende reste affichée.
    function nommerPolygones(gNoms) {
      const lignes = groupes.map(g => g.poly.map(p => [X(p.x), Y(p.n)]));
      const coupe = (r, l) => {
        for (let s = 0; s < l.length - 1; s++) {
          const [x1, y1] = l[s];
          const [x2, y2] = l[s + 1];
          const pas = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2));
          for (let t = 0; t <= pas; t++) {
            const x = x1 + ((x2 - x1) * t) / pas;
            const y = y1 + ((y2 - y1) * t) / pas;
            if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) return true;
          }
        }
        return false;
      };
      const poses = [];
      const ordre = [...groupes].sort((a, b) => b.C.max - a.C.max);
      let tous = true;
      ordre.forEach(g => {
        const lw = W.gqLargeur(g.court, '700 12.5px system-ui, sans-serif') + 4;
        // Les sommets du groupe, en préférant ceux qu'aucun autre polygone ne partage, puis les plus hauts
        const autres = groupes.filter(h => h !== g).flatMap(h => h.poly.map(p => [X(p.x), Y(p.n)]));
        const sommets = g.poly.slice(1, -1).map(p => {
          const x = X(p.x);
          const y = Y(p.n);
          return { x, y, n: p.n, seul: autres.every(([ax, ay]) => Math.hypot(ax - x, ay - y) > 8) };
        }).sort((a, b) => (b.seul - a.seul) || (b.n - a.n));
        let place = null;
        for (const s of sommets) {
          // Au-dessus du sommet (deux hauteurs), puis dessous ; centré, à droite, puis à gauche
          for (const base of [s.y - 9, s.y - 22, s.y + 21]) {
            for (const ancre of ['middle', 'start', 'end']) {
              const x0 = ancre === 'middle' ? s.x - lw / 2 : ancre === 'start' ? s.x + 7 : s.x - 7 - lw;
              const r = { x0: x0 - 3, x1: x0 + lw + 3, y0: base - 14, y1: base + 4 };
              if (r.x0 < G.axL + 2 || r.x1 > G.w - 2 || r.y0 < 16 || r.y1 > G.y0 - 3) continue;
              if (lignes.some(l => coupe(r, l))) continue;
              if (poses.some(q => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0)) continue;
              place = { r, x: x0, y: base };
              break;
            }
            if (place) break;
          }
          if (place) break;
        }
        if (!place) { tous = false; return; }
        poses.push(place.r);
        const t = el('text', { class: 'gx-tc-nom ' + g.couleur, x: place.x.toFixed(1), y: place.y.toFixed(1) }, gNoms);
        t.textContent = g.court;
      });
      return tous;
    }

    function dessiner() {
      svg.textContent = '';
      // Bande de la classe ou de la rangée touchée, sous tout le reste
      G.gChoix = el('g', { class: 'gx-tc-choix', 'aria-hidden': 'true' }, svg);
      if (vue !== 'boites') {
        const gY = el('g', { class: 'gx-axe-eff' }, svg);
        W.gxAxeY(gY, { Y, M: G.M, pas: G.pas, x0: G.axL, x1: G.axL + G.pw, nom: 'Effectif (participants)', yNom: 13 });
      }
      if (vue === 'histogrammes') {
        const gH = el('g', { class: 'gx-tc-histos' }, svg);
        groupes.forEach(g => {
          const gg = el('g', { class: g.couleur }, gH);
          g.C.classes.forEach(c => {
            if (c.n) el('rect', { class: 'gx-tc-barre', x: X(c.a).toFixed(2), y: Y(c.n).toFixed(2), width: (X(c.b) - X(c.a)).toFixed(2), height: (c.n * G.u).toFixed(2) }, gg);
          });
        });
        legende.hidden = false;
      } else if (vue === 'polygones') {
        const gP = el('g', { class: 'gx-tc-polys' }, svg);
        groupes.forEach(g => {
          const gg = el('g', { class: g.couleur }, gP);
          el('path', { class: 'gx-tc-ligne', d: g.poly.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(2)} ${Y(p.n).toFixed(2)}`).join('') }, gg);
          g.poly.forEach((p, i) => el('circle', { class: 'gx-tc-pt' + (i === 0 || i === g.poly.length - 1 ? ' gx-tc-ferme' : ''), cx: X(p.x).toFixed(2), cy: Y(p.n).toFixed(2), r: G.etroit ? 3 : 3.6 }, gg));
        });
        const gN = el('g', { class: 'gx-tc-noms' }, svg);
        legende.hidden = nommerPolygones(gN);
        if (!legende.hidden) gN.textContent = '';
      } else {
        const gB = el('g', { class: 'gx-tc-boites' }, svg);
        groupes.forEach(g => {
          const y = G.yBoite(g.i);
          const t = el('text', { class: 'gx-tc-nom gx-tc-nom-boite ' + g.couleur, x: G.axL, y: (y - G.bh / 2 - 9).toFixed(1) }, gB);
          t.textContent = g.nom;
          W.gxDessinerBoite(gB, g.B, { X, y, h: G.bh, r: 4.5, classe: g.couleur });
        });
        legende.hidden = true;
      }
      const gX = el('g', { class: 'gx-axe-x' }, svg);
      W.gxAxeX(gX, { X, min: MIN, max: MAX, y: G.y0, pas: G.etroit ? 100 : 50, pasTick: 50, w: G.w, nom: 'Temps de réaction (ms)' });
      marquer();
      decrireSvg();
    }

    function marquer() {
      const g = G.gChoix;
      g.textContent = '';
      if (choix === null) return;
      if (vue === 'boites') {
        const y = G.yBoite(choix);
        el('rect', { class: 'gx-tc-bande', x: G.axL - 10, y: (y - G.bh / 2 - 28).toFixed(1), width: G.pw + 20, height: (G.bh + 38).toFixed(1), rx: 10 }, g);
      } else {
        el('rect', { class: 'gx-tc-bande', x: X(choix * LC).toFixed(2), y: G.top - 6, width: (LC * G.kx).toFixed(2), height: G.ph + 6, rx: 4 }, g);
      }
    }

    function decrire() {
      if (choix === null) { lecture.innerHTML = textes.invite || ''; return; }
      if (vue === 'boites') {
        const g = groupes[choix];
        lecture.innerHTML = W.reRemplir(textes.groupe, {
          groupe: g.nom, n: f(g.valeurs.length), mediane: f(g.B.mediane), q1: f(g.B.q1), q3: f(g.B.q3),
          moyenne: f(g.I.moyenne, 1), et: f(g.I.et, 1), min: f(g.B.moustacheBasse), max: f(g.B.moustacheHaute)
        });
      } else {
        const n = effectifs(choix);
        lecture.innerHTML = W.reRemplir(textes.classe, { classe: W.gxClasseTexte(choix * LC, (choix + 1) * LC), n0: f(n[0]), n1: f(n[1]), n2: f(n[2]) });
      }
    }

    function decrireSvg() {
      const aide = vue === 'boites' ? 'Flèches pour lire chaque boîte.' : 'Flèches pour lire chaque classe.';
      let txt;
      if (vue === 'boites') {
        txt = 'Trois boîtes à moustaches, une par groupe, sur un axe de temps de réaction. ' + groupes.map(g => `${g.nom} : moustache de ${f(g.B.moustacheBasse)} à ${f(g.B.q1)} ms, boîte de ${f(g.B.q1)} à ${f(g.B.q3)} ms, médiane ${f(g.B.mediane)} ms, moustache jusqu'à ${f(g.B.moustacheHaute)} ms.`).join(' ');
      } else {
        const ks = [];
        for (let k = kMin; k <= kMax; k++) ks.push(k);
        txt = `${vue === 'histogrammes' ? 'Trois histogrammes superposés' : 'Trois polygones de fréquences'}, classes de ${f(LC)} ms. ` + groupes.map(g => `${g.nom} : ${ks.map(k => { const c = g.C.classes.find(x => x.k === k); return c ? c.n : 0; }).join(', ')}`).join(' ; ') + `, de ${W.gxClasseTexte(kMin * LC, (kMin + 1) * LC)} à ${W.gxClasseTexte(kMax * LC, (kMax + 1) * LC)}.`;
      }
      svg.setAttribute('aria-label', `${txt} ${aide}`);
    }

    function exposer() {
      racine.dataset.etat = JSON.stringify({
        vue, choix, legende: !legende.hidden,
        groupes: groupes.map(g => ({
          nom: g.nom, n: g.valeurs.length, valeurs: g.valeurs, moyenne: g.I.moyenne, et: g.I.et,
          q1: g.B.q1, mediane: g.B.mediane, q3: g.B.q3, moustaches: [g.B.moustacheBasse, g.B.moustacheHaute], atypiques: g.B.atypiques,
          classes: g.C.classes.map(c => [c.a, c.n]), polygone: g.poly.map(p => [p.x, p.n])
        })),
        questions: questions.map(q => ({ faites: q.faites, reussie: q.reussie })),
        x: { min: MIN, max: MAX, x0: G.axL, kx: G.kx }, y0: G.y0, u: G.u
      });
    }

    function afficher() {
      svg.dataset.vue = vue;
      msg.innerHTML = textes[vue] || '';
      dessiner();
      decrire();
      exposer();
    }

    W.eqSeg(racine.querySelector('.gx-tc-seg'), v => {
      vue = v;
      choix = null;
      afficher();
    });

    // Toucher : la classe sous le doigt, ou la rangée de la boîte
    svg.addEventListener('click', ev => {
      const R = svg.getBoundingClientRect();
      const k = G.w / R.width;
      const x = (ev.clientX - R.left) * k;
      const y = (ev.clientY - R.top) * k;
      if (vue === 'boites') {
        const i = Math.floor((y - 8) / G.rang);
        if (i < 0 || i >= groupes.length) return;
        choix = i;
      } else {
        const v = MIN + (x - G.axL) / G.kx;
        const kk = Math.floor(v / LC);
        if (kk < kMin || kk > kMax || y > G.y0 + 8) return;
        choix = kk;
      }
      marquer();
      decrire();
      exposer();
    });
    svg.addEventListener('keydown', ev => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (!d && ev.key !== 'Home' && ev.key !== 'End') return;
      ev.preventDefault();
      const [a, b] = vue === 'boites' ? [0, groupes.length - 1] : [kMin, kMax];
      // Dans les boîtes, la flèche vers le bas descend d'une rangée
      if (ev.key === 'Home') choix = a;
      else if (ev.key === 'End') choix = b;
      else choix = choix === null ? (d > 0 ? a : b) : Math.max(a, Math.min(b, choix + d));
      marquer();
      decrire();
      exposer();
    });

    // Les questions : un essai raté se signale, et l'on peut se reprendre
    racine.querySelectorAll('.gx-tc-q').forEach(bloc => {
      const q = questions[+bloc.dataset.q];
      const retour = bloc.querySelector('.gx-tc-retour');
      bloc.addEventListener('click', e => {
        const b = e.target.closest('[data-rep]');
        if (!b || b.disabled || q.reussie) return;
        const r = +b.dataset.rep;
        if (!q.faites.includes(r)) q.faites.push(r);
        const juste = r === q.bonne;
        b.classList.add(juste ? 'juste' : 'faux');
        retour.innerHTML = W.reRemplir(juste ? q.juste : q.faux, { groupe: groupes[r].nom });
        retour.classList.toggle('gq-ok', juste);
        retour.classList.toggle('gq-ko', !juste);
        if (juste) {
          q.reussie = true;
          bloc.querySelectorAll('[data-rep]').forEach(x => {
            if (x !== b) { x.disabled = true; x.classList.remove('faux'); }
          });
        }
        exposer();
      });
    });

    geometrie();
    afficher();
    W.veSuivreLargeur(cadre, () => { geometrie(); dessiner(); exposer(); });
  };
})();
