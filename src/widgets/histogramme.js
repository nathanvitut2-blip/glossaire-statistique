/* « histogramme » : cent temps de réaction (inventés), d'abord en points sur un axe, un point par
   participant. Un bouton les fait tomber dans des classes de même largeur, où ils s'empilent : chaque
   participant devient une tuile, et la hauteur de chaque pile est l'effectif de la classe. Un second
   bouton change les piles en barres, qui se touchent car chaque classe commence là où la précédente
   s'arrête. Ensuite :
     - un curseur règle la largeur des classes (trop étroites, l'histogramme est hérissé ; trop larges,
       la forme se perd) ;
     - une bascule affiche le polygone de fréquences : un point au milieu du haut de chaque barre, relié
       à ses voisins, et fermé à 0 au milieu de la classe vide de chaque côté ;
     - toucher une barre (ou les flèches du clavier) donne sa classe et son effectif. Avant les barres,
       toucher un point ou une tuile donne le temps du participant ;
     - le tiroir « Modifier les données » (avec les barres) change de série : les 100 temps, 1 000 temps ou
       deux groupes de participants mélangés. La bonne largeur de classe dépend des données.
   Les classes sont [a ; b[ : une valeur égale à une borne tombe dans la classe qui commence à cette borne
   (500 ms est dans [500 ; 550[). L'axe vertical (effectif) part de 0.

   Les cent temps sont dans VALEURS ci-dessous. Ils ont été tirés une fois pour toutes (loi ex-gaussienne,
   la forme habituelle des temps de réaction, arrondis à la milliseconde), puis vérifiés en python : de
   424 à 782 ms, un seul sommet, une queue vers la droite, et un temps de 500 ms tout juste sur une borne.
   L'axe va de 200 à 1 000 ms pour que les classes vides qui ferment le polygone restent visibles, même
   avec des classes de 200 ms.

   Contenu (dans le fichier de la notion) :
     <div data-widget="histogramme" data-config='{"id": "histogramme", "largeurs": [10, 20, 25, 50, 100, 200], "depart": 50}'>
       <p data-cas="points">…</p> <p data-cas="piles">…</p> <p data-cas="barres">…</p>
       <p data-cas="etroites" data-largeurs="10 20">…</p> <p data-cas="bien" data-largeurs="25 50">…</p>
       <p data-cas="larges" data-largeurs="100 200">…</p> <p data-cas="polygone">…</p>
       <p data-cas="point">…</p> <p data-cas="tuile">…</p> <p data-cas="lecture">…</p>
     </div>
   data-largeurs dit pour quelles largeurs de classe le message s'affiche. Dans les textes, {w} est la
   largeur des classes, {k} le nombre de barres, {classe} et {n} la classe la plus haute et son effectif,
   {v} le temps touché, {a} et {b} les bornes de la classe touchée, {effectif} son effectif en toutes
   lettres (« 32 participants »). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const VALEURS = [424, 435, 437, 440, 443, 444, 447, 452, 453, 458, 459, 461, 464, 469, 471, 473, 475, 476, 480, 480, 481, 483, 485, 485, 486, 488, 489, 491, 491, 491, 491, 492, 499, 500, 501, 502, 503, 503, 505, 506, 507, 509, 512, 513, 513, 514, 514, 514, 514, 516, 518, 519, 523, 528, 528, 531, 534, 536, 537, 540, 541, 542, 545, 547, 549, 550, 550, 552, 554, 554, 556, 572, 575, 577, 577, 580, 582, 583, 584, 586, 588, 591, 602, 602, 611, 612, 627, 635, 639, 648, 658, 662, 671, 674, 676, 694, 697, 704, 718, 782];
  const AXE = [200, 1000];
  const FLECHE = '<svg class="eq-fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';

  W.histogramme = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const NB = ' ';
    // Les messages, et les largeurs pour lesquelles chacun s'affiche
    const parLargeur = {};
    racine.querySelectorAll(':scope > [data-cas][data-largeurs]').forEach(p => {
      p.dataset.largeurs.split(/\s+/).filter(Boolean).forEach(x => { parLargeur[+x] = p.dataset.cas; });
    });
    const textes = W.reTextes(racine);
    const base = (cfg.valeurs || VALEURS).map(Number);
    let tri = [...base].sort((a, b) => a - b);
    let N = tri.length;
    let serie = 'cent';          // la série affichée : « cent », « mille » ou « melange » (tiroir)
    const [MIN, MAX] = cfg.axe || AXE;
    const largeurs = cfg.largeurs || [10, 20, 25, 50, 100, 200];
    const depart = largeurs.includes(cfg.depart) ? cfg.depart : largeurs[Math.floor(largeurs.length / 2)];
    const uid = 'gxh-' + Math.random().toString(36).slice(2, 7);
    let etat = 'points';
    let largeur = depart;
    let polygone = false;
    let choix = -1;               // rang du temps touché (points, piles) ou numéro de la classe touchée (barres)
    let arret = () => {};
    let C = W.gxClasses(tri, largeur);
    const G = {};

    racine.classList.add('w-histogramme');
    racine.innerHTML = `
      <div class="gx-corps">
        <div class="gq-cadre gx-cadre">
          <p class="gq-cadre-titre gx-titre"></p>
          <svg class="re-svg gx-svg gx-hi-svg" tabindex="0" role="img"></svg>
          <p class="gx-lecture" aria-live="polite"></p>
        </div>
        <div class="gq-cote">
          <div class="gq-actions"><button type="button" class="btn primaire" data-etape></button></div>
          <div class="gx-reglages" hidden>
            <div class="gx-curseur">
              <div class="gx-curseur-tete"><label for="${uid}-l">Largeur des classes</label><output for="${uid}-l"></output></div>
              <input type="range" id="${uid}-l" min="0" max="${largeurs.length - 1}" step="1" value="${largeurs.indexOf(largeur)}">
              <div class="gx-curseur-bornes" aria-hidden="true"><span>Étroites</span><span>Larges</span></div>
            </div>
            <button type="button" class="gq-bascule" data-polygone aria-pressed="false"><span class="gq-interrupteur" aria-hidden="true"></span>Afficher le polygone de fréquences</button>
          </div>
          <p class="gq-msg gx-msg" aria-live="polite"></p>
          <button type="button" class="btn-lien gq-recommencer" data-recommencer hidden>Recommencer</button>
        </div>
      </div>`;

    const cadre = racine.querySelector('.gx-cadre');
    const titre = racine.querySelector('.gx-titre');
    const svg = racine.querySelector('svg');
    const lecture = racine.querySelector('.gx-lecture');
    const bouton = racine.querySelector('[data-etape]');
    const reglages = racine.querySelector('.gx-reglages');
    const curseur = racine.querySelector('input[type="range"]');
    const sortie = racine.querySelector('output');
    const basculePoly = racine.querySelector('[data-polygone]');
    const msg = racine.querySelector('.gx-msg');
    const recommencer = racine.querySelector('[data-recommencer]');

    const gAxeY = el('g', { class: 'gx-axe-eff' }, svg);
    const gAxeX = el('g', { class: 'gx-axe-x' }, svg);
    const gBarres = el('g', { class: 'gx-barres' }, svg);
    const gTuiles = el('g', { class: 'gx-tuiles' }, svg);
    const gPoly = el('g', { class: 'gx-poly', 'aria-hidden': 'true' }, svg);
    const gChoix = el('g', { class: 'gx-choix-g', 'aria-hidden': 'true' }, svg);
    // Une tuile par participant, dans l'ordre des temps
    let tuiles = [];
    function creerTuiles() {
      gTuiles.textContent = '';
      tuiles = tri.map(() => el('rect', { class: 'gx-tuile' }, gTuiles));
    }
    creerTuiles();

    // ---------- Géométrie ----------
    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    function geometrie() {
      G.w = Math.max(250, Math.round(largeurUtile(cadre) || 600));
      G.etroit = G.w < 480;
      G.axL = G.etroit ? 34 : 42;
      G.axR = 12;
      G.top = 30;
      G.ph = G.etroit ? 200 : 236;
      G.y0 = G.top + G.ph;
      G.h = G.y0 + 52;
      G.pw = G.w - G.axL - G.axR;
      G.kx = G.pw / (MAX - MIN);
      G.r = Math.max(2.6, Math.min(5.2, G.kx * 6));
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
    }
    const X = v => G.axL + (v - MIN) * G.kx;
    const valeurA = x => MIN + (x - G.axL) / G.kx;
    function echelle() {
      const e = W.gxEchelle(C.max, 5);
      G.pas = e.pas;
      G.M = e.M;
      G.u = G.ph / G.M;
    }
    const Y = n => G.y0 - n * G.u;

    // Les deux dispositions des tuiles : des points sur l'axe, ou des piles dans les classes
    function dispoPoints() {
      const xs = tri.map(X);
      const { rangs } = W.gxEmpiler(xs, 2 * G.r + 0.6);
      const pasY = 2 * G.r + 1.2;
      return tri.map((v, i) => ({ x: xs[i] - G.r, y: G.y0 - 2 - 2 * G.r - rangs[i] * pasY, w: 2 * G.r, h: 2 * G.r, rx: G.r }));
    }
    function dispoPiles() {
      const d = [];
      C.classes.forEach(c => {
        const x0 = X(c.a);
        const lc = X(c.b) - x0;
        const marge = Math.min(1.5, lc * 0.1);
        const ht = Math.max(0.6, G.u - (G.u > 3 ? 1 : 0.4));
        c.valeurs.forEach((v, j) => d.push({ x: x0 + marge, y: Y(j + 1) + (G.u - ht) / 2, w: lc - 2 * marge, h: ht, rx: Math.min(2, ht / 2) }));
      });
      return d;
    }
    function poser(d) {
      tuiles.forEach((t, i) => {
        const q = d[i];
        t.setAttribute('x', q.x.toFixed(2));
        t.setAttribute('y', q.y.toFixed(2));
        t.setAttribute('width', Math.max(0.1, q.w).toFixed(2));
        t.setAttribute('height', Math.max(0.1, q.h).toFixed(2));
        t.setAttribute('rx', q.rx.toFixed(2));
      });
      G.dispo = d;
    }
    function glisser(de, vers, retard, duree) {
      arret();
      const total = Math.max(...retard) + duree;
      arret = W.gqAnimer(total, u => {
        const t = u * total;
        tuiles.forEach((el2, i) => {
          const s = W.gqDouce(Math.max(0, Math.min(1, (t - retard[i]) / duree)));
          const a = de[i];
          const b = vers[i];
          el2.setAttribute('x', (a.x + (b.x - a.x) * s).toFixed(2));
          el2.setAttribute('y', (a.y + (b.y - a.y) * s).toFixed(2));
          el2.setAttribute('width', Math.max(0.1, a.w + (b.w - a.w) * s).toFixed(2));
          el2.setAttribute('height', Math.max(0.1, a.h + (b.h - a.h) * s).toFixed(2));
          el2.setAttribute('rx', (a.rx + (b.rx - a.rx) * s).toFixed(2));
        });
      }, () => { G.dispo = vers; poser(vers); });
    }

    // ---------- Dessin ----------
    function axes() {
      gAxeX.textContent = '';
      gAxeY.textContent = '';
      W.gxAxeX(gAxeX, { X, min: MIN, max: MAX, y: G.y0, pas: G.etroit ? 200 : 100, pasTick: G.etroit ? 100 : 50, w: G.w, nom: 'Temps de réaction (ms)' });
      W.gxAxeY(gAxeY, { Y, M: G.M, pas: G.pas, x0: G.axL, x1: G.axL + G.pw, nom: 'Effectif (nombre de participants)', yNom: 13 });
    }
    function barres() {
      gBarres.textContent = '';
      C.classes.forEach((c, i) => {
        if (!c.n) return;
        el('rect', { class: 'gx-barre', 'data-i': i, x: X(c.a).toFixed(2), y: Y(c.n).toFixed(2), width: (X(c.b) - X(c.a)).toFixed(2), height: (c.n * G.u).toFixed(2) }, gBarres);
      });
    }
    function dessinerPolygone() {
      gPoly.textContent = '';
      const s = W.gxPolygone(C);
      el('path', { class: 'gx-poly-ligne', d: s.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(2)} ${Y(p.n).toFixed(2)}`).join('') }, gPoly);
      s.forEach((p, i) => el('circle', { class: 'gx-poly-pt' + (i === 0 || i === s.length - 1 ? ' gx-poly-ferme' : ''), cx: X(p.x).toFixed(2), cy: Y(p.n).toFixed(2), r: G.etroit ? 3 : 3.6 }, gPoly));
      G.sommets = s;
    }
    function marquer() {
      gChoix.textContent = '';
      if (choix < 0) return;
      if (etat === 'barres') {
        const c = classeN(choix);
        el('rect', { class: 'gx-choisie', x: X(c.a).toFixed(2), y: Y(c.n).toFixed(2), width: (X(c.b) - X(c.a)).toFixed(2), height: Math.max(0, c.n * G.u).toFixed(2) }, gChoix);
        el('line', { class: 'gx-choisie-bord', x1: X(c.a), x2: X(c.a), y1: G.top - 4, y2: G.y0 }, gChoix);
        el('line', { class: 'gx-choisie-bord', x1: X(c.b), x2: X(c.b), y1: G.top - 4, y2: G.y0 }, gChoix);
      } else if (G.dispo) {
        const q = G.dispo[choix];
        el('rect', { class: 'gx-choisi', x: (q.x - 2.5).toFixed(2), y: (q.y - 2.5).toFixed(2), width: (q.w + 5).toFixed(2), height: (q.h + 5).toFixed(2), rx: (q.rx + 2.5).toFixed(2) }, gChoix);
      }
    }

    // Une classe désignée par son numéro k (classes vides comprises, dans les limites de l'axe)
    function classeN(k) {
      const c = C.classes.find(x => x.k === k);
      return c || { k, a: k * largeur, b: (k + 1) * largeur, n: 0, valeurs: [] };
    }
    const kMin = () => Math.ceil(MIN / largeur);
    const kMax = () => Math.floor(MAX / largeur) - 1;
    const effectif = n => (n ? `${f(n)}${NB}participant${n > 1 ? 's' : ''}` : `aucun${NB}participant`);
    const plusHaute = () => C.classes.reduce((m, c) => (c.n > m.n ? c : m), C.classes[0]);

    function decrire() {
      if (choix < 0) { lecture.innerHTML = textes.invite || ''; return; }
      if (etat === 'barres') {
        const c = classeN(choix);
        lecture.innerHTML = W.reRemplir(textes.lecture, { classe: W.gxClasseTexte(c.a, c.b), a: f(c.a), b: f(c.b), effectif: effectif(c.n), n: f(c.n) });
      } else {
        const v = tri[choix];
        const k = Math.floor(v / largeur);
        lecture.innerHTML = W.reRemplir(textes[etat === 'points' ? 'point' : 'tuile'], { v: f(v), classe: W.gxClasseTexte(k * largeur, (k + 1) * largeur) });
      }
    }

    function message(cas) {
      const h = plusHaute();
      const k = C.classes.length;
      msg.innerHTML = W.reRemplir(textes[cas] || '', { w: f(largeur), k: f(k), classe: W.gxClasseTexte(h.a, h.b), n: f(h.n) });
      G.cas = cas;
    }
    // Pour une autre série, le message de la largeur a sa variante (« bien-mille », « larges-melange »…)
    const casLargeur = () => {
      const c = parLargeur[largeur] || 'bien';
      return textes[`${c}-${serie}`] ? `${c}-${serie}` : c;
    };

    function titrer() {
      titre.textContent = etat === 'points'
        ? `Temps de réaction de ${N}${NB}participants · un point par participant`
        : etat === 'piles' ? `Classes de ${f(largeur)}${NB}ms · une tuile par participant` : `Histogramme · classes de ${f(largeur)}${NB}ms`;
    }

    function decrireSvg() {
      const aide = etat === 'barres' ? 'Flèches pour lire chaque classe.' : 'Flèches pour lire chaque temps.';
      if (etat === 'points') {
        svg.setAttribute('aria-label', `${N} temps de réaction, de ${f(tri[0])} à ${f(tri[N - 1])} ms, un point par participant sur un axe de ${f(MIN)} à ${f(MAX)} ms. ${aide}`);
      } else {
        const liste = C.classes.map(c => `${W.gxClasseTexte(c.a, c.b)} ${effectif(c.n)}`).join(', ');
        svg.setAttribute('aria-label', `${etat === 'piles' ? 'Les temps empilés' : 'Histogramme'}, classes de ${f(largeur)} ms : ${liste}. ${polygone && etat === 'barres' ? 'Le polygone de fréquences relie le milieu du haut des barres. ' : ''}${aide}`);
      }
    }

    function exposer() {
      racine.dataset.etat = JSON.stringify({
        etat, largeur, polygone, cas: G.cas, M: G.M, pas: G.pas,
        classes: C.classes.map(c => ({ a: c.a, b: c.b, n: c.n })),
        sommets: polygone ? G.sommets.map(p => [p.x, p.n]) : null,
        choix: choix < 0 ? null : (etat === 'barres' ? { a: classeN(choix).a, b: classeN(choix).b, n: classeN(choix).n } : { v: tri[choix] }),
        x: { min: MIN, max: MAX, x0: G.axL, kx: G.kx }, y0: G.y0, u: G.u
      });
    }

    function afficher() {
      svg.dataset.etat = etat;
      svg.classList.toggle('gx-avec-poly', polygone && etat === 'barres');
      titrer();
      bouton.parentNode.hidden = etat === 'barres';
      bouton.innerHTML = etat === 'points' ? `Ranger en classes${FLECHE}` : `Passer aux barres${FLECHE}`;
      reglages.hidden = etat !== 'barres';
      tiroir.voir(etat === 'barres');
      recommencer.hidden = etat === 'points';
      sortie.textContent = `${f(largeur)}${NB}ms`;
      curseur.setAttribute('aria-valuetext', `${f(largeur)} ms`);
      marquer();
      decrire();
      decrireSvg();
      exposer();
    }

    // Tout redessiner, sans animation (au départ, et quand la largeur du cadre change)
    function tout() {
      arret();
      C = W.gxClasses(tri, largeur);
      geometrie();
      echelle();
      axes();
      barres();
      dessinerPolygone();
      poser(etat === 'points' ? dispoPoints() : dispoPiles());
      afficher();
    }

    // ---------- Gestes ----------
    bouton.addEventListener('click', () => {
      if (etat === 'points') {
        etat = 'piles';
        choix = -1;
        const de = G.dispo;
        const vers = dispoPiles();
        // Les tuiles tombent pile par pile, de bas en haut
        const rangDansPile = [];
        C.classes.forEach((c, ic) => c.valeurs.forEach((v, j) => rangDansPile.push(ic * 45 + j * 16)));
        afficher();
        message('piles');
        glisser(de, vers, rangDansPile, 520);
      } else if (etat === 'piles') {
        etat = 'barres';
        choix = -1;
        afficher();
        message('barres');
        exposer();
        curseur.focus({ preventScroll: true });
      }
    });

    curseur.addEventListener('input', () => {
      const w = largeurs[+curseur.value];
      if (w === largeur) return;
      largeur = w;
      choix = -1;
      C = W.gxClasses(tri, largeur);
      echelle();
      axes();
      barres();
      dessinerPolygone();
      poser(dispoPiles());
      afficher();
      message(casLargeur());
      exposer();
    });

    basculePoly.addEventListener('click', () => {
      polygone = !polygone;
      basculePoly.setAttribute('aria-pressed', String(polygone));
      afficher();
      message(polygone ? 'polygone' : casLargeur());
      exposer();
    });

    // Le tiroir : d'autres séries, pour voir que la bonne largeur de classe dépend des données
    // (1 000 temps ; deux groupes de participants mélangés, l'un vers 480 ms, l'autre vers 640 ms)
    function genererSerie(nom) {
      if (nom === 'cent') return base;
      const r = W.alea(nom === 'mille' ? 11 : 23);
      const v = [];
      if (nom === 'mille') for (let i = 0; i < 1000; i++) v.push(Math.round(450 + 40 * W.gauss(r) - 70 * Math.log(1 - r())));
      else {
        for (let i = 0; i < 55; i++) v.push(Math.round(480 + 28 * W.gauss(r)));
        for (let i = 0; i < 45; i++) v.push(Math.round(640 + 32 * W.gauss(r)));
      }
      return v.map(x => Math.max(MIN + 20, Math.min(MAX - 20, x)));
    }
    function changerSerie(nom, avecMessage) {
      arret();
      serie = nom;
      tri = genererSerie(nom).sort((a, b) => a - b);
      N = tri.length;
      choix = -1;
      creerTuiles();
      svg.classList.add('gx-sans-transition');
      tout();
      if (avecMessage) message(casLargeur());
      exposer();
      void svg.getBoundingClientRect();
      svg.classList.remove('gx-sans-transition');
    }
    const tiroir = W.tiroir(racine, { remettre() { choisirSerie.choisir('cent'); } });
    tiroir.corps.insertAdjacentHTML('beforeend', `
      <div class="gq-reglage">
        <span class="gq-lib" id="${uid}-serie">Série de temps</span>
        <div class="seg eq-seg gq-seg" role="radiogroup" aria-labelledby="${uid}-serie">
          <button type="button" role="radio" data-valeur="cent" aria-checked="true">Les ${f(base.length)} temps</button>
          <button type="button" role="radio" data-valeur="mille" aria-checked="false">1${NB}000 temps</button>
          <button type="button" role="radio" data-valeur="melange" aria-checked="false">Deux groupes mélangés</button>
        </div>
      </div>`);
    const choisirSerie = W.eqSeg(tiroir.corps.querySelector('.gq-seg'), v => { if (v !== serie) changerSerie(v, true); });

    recommencer.addEventListener('click', () => {
      arret();
      if (serie !== 'cent') { serie = 'cent'; tri = [...base].sort((a, b) => a - b); N = tri.length; creerTuiles(); choisirSerie.choisir('cent'); }
      etat = 'points';
      largeur = depart;
      polygone = false;
      choix = -1;
      curseur.value = largeurs.indexOf(largeur);
      basculePoly.setAttribute('aria-pressed', 'false');
      svg.classList.add('gx-sans-transition');
      tout();
      message('points');
      exposer();
      void svg.getBoundingClientRect();
      svg.classList.remove('gx-sans-transition');
      bouton.focus({ preventScroll: true });
    });

    // Toucher le graphique : la classe sous le doigt (barres), ou le temps le plus proche (points, tuiles)
    svg.addEventListener('click', ev => {
      const R = svg.getBoundingClientRect();
      const k = G.w / R.width;
      const x = (ev.clientX - R.left) * k;
      const y = (ev.clientY - R.top) * k;
      if (etat === 'barres') {
        const v = valeurA(x);
        if (v < MIN || v >= MAX || y > G.y0 + 8) return;
        choix = Math.floor(v / largeur);
      } else {
        let meilleur = -1;
        let dMin = Infinity;
        G.dispo.forEach((q, i) => {
          const dx = Math.max(q.x - x, 0, x - (q.x + q.w));
          const dy = Math.max(q.y - y, 0, y - (q.y + q.h));
          const d = dx * dx + dy * dy;
          if (d < dMin) { dMin = d; meilleur = i; }
        });
        if (dMin > 26 * 26) return;
        choix = meilleur;
      }
      marquer();
      decrire();
      exposer();
    });
    svg.addEventListener('keydown', ev => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
      if (!d && ev.key !== 'Home' && ev.key !== 'End') return;
      ev.preventDefault();
      if (etat === 'barres') {
        const k0 = C.classes[0].k;
        const k1 = C.classes[C.classes.length - 1].k;
        if (ev.key === 'Home') choix = k0;
        else if (ev.key === 'End') choix = k1;
        else choix = choix < 0 ? (d > 0 ? k0 : k1) : Math.max(kMin(), Math.min(kMax(), choix + d));
      } else {
        if (ev.key === 'Home') choix = 0;
        else if (ev.key === 'End') choix = N - 1;
        else choix = choix < 0 ? (d > 0 ? 0 : N - 1) : Math.max(0, Math.min(N - 1, choix + d));
      }
      marquer();
      decrire();
      exposer();
    });

    svg.classList.add('gx-sans-transition');
    tout();
    message('points');
    exposer();
    void svg.getBoundingClientRect();
    svg.classList.remove('gx-sans-transition');

    W.veSuivreLargeur(cadre, () => {
      svg.classList.add('gx-sans-transition');
      tout();
      exposer();
      void svg.getBoundingClientRect();
      svg.classList.remove('gx-sans-transition');
    });
  };
})();
