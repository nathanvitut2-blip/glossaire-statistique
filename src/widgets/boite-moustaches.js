/* « boite-moustaches » : la boîte à moustaches construite pas à pas, en six étapes, sur les temps de
   réaction de 20 participants (inventés). L'histogramme de la même série reste affiché au-dessus, sur le
   même axe, pour relier les deux formes. Les couleurs et les repères reprennent ceux de la notion
   « Étendue, quartiles et écart interquartile » : la médiane en sarcelle (tirets), Q1 et Q3 en bleu
   (pointillés), la boîte de l'écart interquartile en bleu.
     1. les temps, un point par participant, rangés d'eux-mêmes sur l'axe ;
     2. la médiane, qui coupe la série en deux moitiés ;
     3. les quartiles, médianes de chaque moitié (méthode de W.dispersion, la même dans toute l'appli) ;
     4. la boîte, de Q1 à Q3, avec la médiane ;
     5. les moustaches, selon la règle la plus courante (Tukey) : deux limites à 1,5 fois l'écart
        interquartile de la boîte ; chaque moustache va jusqu'au temps le plus éloigné qui reste entre ces
        limites ;
     6. la valeur atypique, au-delà d'une limite, dessinée seule (c'est aussi la barre isolée de
        l'histogramme).
     7. l'étape libre : chaque temps se fait glisser sur l'axe (le tiroir « Modifier les données » le dit),
        avec trois défis ; la boîte, les moustaches et les valeurs atypiques se recalculent.
   Tous les nombres sont recalculés à partir de la série (W.gxBoite, dans 07-quantitatives.js).

   Contenu (dans le fichier de la notion) : une légende par étape, comme pour « decoupe ».
     <div data-widget="boite-moustaches" data-config='{"id": "boite", "valeurs": [402, 418, …]}'>
       <p data-etape="1" data-titre="Les temps" data-bouton="Couper en deux">…</p>
       …
       <p data-etape="7" data-titre="À vous de jouer" data-bouton="Recommencer">Texte de l'étape libre</p>
       <p data-etape="6" data-cas="sans">Variante de l'étape 6 quand la série n'a aucune valeur atypique</p>
     </div>
   Dans les textes, {n}, {moitie}, {quart}, {mediane}, {q1}, {q3}, {iqr}, {marge} (1,5 × l'écart
   interquartile), {limiteBasse}, {limiteHaute}, {moustacheBasse}, {moustacheHaute} et {atypique} sont
   remplacés par les valeurs de la série. Réglages : "valeurs" (en ms), "axe" ([min, max]), "classe"
   (largeur des classes de l'histogramme, 50 ms). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const VALEURS = [402, 418, 431, 440, 448, 452, 461, 467, 474, 481, 489, 496, 505, 514, 526, 534, 552, 571, 603, 742];
  const ETATS = [
    {},
    { med: true, moities: true },
    { med: true, quartiles: true, quarts: true },
    { med: true, quartiles: true, boite: true },
    { med: true, quartiles: true, boite: true, limites: true, moustaches: true },
    { med: true, quartiles: true, boite: true, limites: true, moustaches: true, atypique: true },
    { med: true, quartiles: true, boite: true, limites: true, moustaches: true, atypique: true }
  ];
  const TITRES = ['Les temps', 'La médiane', 'Les quartiles', 'La boîte', 'Les moustaches', 'La valeur atypique', 'À vous de jouer'];
  const BOUTONS = ['Couper en deux', 'Couper chaque moitié', 'Dessiner la boîte', 'Tracer les moustaches', 'Voir la valeur atypique', 'À vous de jouer', 'Recommencer'];
  const DEFIS = [
    { id: 'sans-atypique', texte: 'Faites disparaître la valeur atypique, sans retirer personne.', test: s => !s.B.atypiques.length },
    { id: 'extreme', texte: 'Poussez le temps le plus long jusqu’à 790 ms ou plus, sans changer la boîte (Q1, médiane et Q3).', test: s => s.B.max >= 790 && s.B.q1 === s.ref.q1 && s.B.q3 === s.ref.q3 && s.B.mediane === s.ref.mediane },
    { id: 'gauche', texte: 'Créez une valeur atypique à gauche, du côté des temps courts.', test: s => s.B.atypiques.some(v => v < s.B.q1) }
  ];
  const FLECHE = '<svg class="eq-fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';

  W['boite-moustaches'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const NB = ' ';
    const base = (cfg.valeurs || VALEURS).map(Number);   // les données de départ
    let valeurs = base.slice();
    const [MIN, MAX] = cfg.axe || [300, 800];
    const LC = cfg.classe || 50;
    const N = base.length;
    let B, tri, H, ordre, nombres;
    function calcul() {
      B = W.gxBoite(valeurs);
      tri = B.tri;
      H = W.gxClasses(tri, LC);
      ordre = valeurs.map((v, i) => i).sort((a, b) => valeurs[a] - valeurs[b] || a - b);   // numéro de chaque point, du plus court au plus long
      nombres = {
        n: f(N), moitie: f(B.h), quart: f(B.h / 2), mediane: f(B.mediane), q1: f(B.q1), q3: f(B.q3), iqr: f(B.iqr),
        marge: f(B.marge), limiteBasse: f(B.limiteBasse), limiteHaute: f(B.limiteHaute),
        moustacheBasse: f(B.moustacheBasse), moustacheHaute: f(B.moustacheHaute),
        atypique: W.listeFr(B.atypiques.map(v => f(v)))
      };
    }
    calcul();
    const ref = { max: B.max, q1: B.q1, q3: B.q3, mediane: B.mediane };   // la série de départ, pour les défis
    const textes = [1, 2, 3, 4, 5, 6, 7].map(k => {
      const p = racine.querySelector(`:scope > [data-etape="${k}"]:not([data-cas])`);
      const v = racine.querySelector(`:scope > [data-etape="${k}"][data-cas="sans"]`);
      return {
        titre: (p && p.dataset.titre) || TITRES[k - 1],
        bouton: (p && p.dataset.bouton) || BOUTONS[k - 1],
        texte: p ? p.innerHTML.trim() : '',
        sans: v ? v.innerHTML.trim() : (p ? p.innerHTML.trim() : '')
      };
    });
    let k = 0;
    let vu = 0;
    const G = {};

    racine.classList.add('w-boite-moustaches');
    racine.innerHTML = `
      <div class="gx-bm-haut">
        <ol class="eq-etapes" aria-label="Étapes">
          ${textes.map((t, j) => `<li><button type="button" data-aller="${j}" aria-label="Étape ${j + 1}, ${t.titre}">${j + 1}</button></li>`).join('')}
        </ol>
      </div>
      <div class="gx-bm-corps">
        <div class="gq-cadre gx-cadre">
          <p class="gq-cadre-titre">Temps de ${N}${NB}participants · en haut l'histogramme, en bas un point par participant</p>
          <svg class="re-svg gx-svg gx-bm-svg" role="img"></svg>
        </div>
        <div class="gx-bm-cote">
          <div class="eq-legende gx-legende" aria-live="polite">
            <p class="eq-legende-titre"></p>
            <p class="eq-legende-texte"></p>
          </div>
          <div class="eq-nav">
            <button type="button" class="btn-lien eq-retour" data-pas="-1">‹ Étape précédente</button>
            <button type="button" class="btn primaire eq-suite" data-pas="1"></button>
          </div>
          <div class="w-carte w-defis" hidden><h3>Défis</h3><ul></ul><p class="total"></p></div>
        </div>
      </div>`;

    const cadre = racine.querySelector('.gx-cadre');
    const svg = racine.querySelector('svg');
    const titre = racine.querySelector('.eq-legende-titre');
    const texte = racine.querySelector('.eq-legende-texte');
    const retour = racine.querySelector('.eq-retour');
    const suite = racine.querySelector('.eq-suite');
    const carteDefis = racine.querySelector('.w-defis');
    const majDefis = W.creerDefis(carteDefis, DEFIS, 'defis:' + (cfg.id || 'boite'));

    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }

    function geometrie() {
      G.w = Math.max(250, Math.round(largeurUtile(cadre) || 600));
      G.etroit = G.w < 480;
      G.axL = G.etroit ? 28 : 36;
      G.axR = 14;
      G.pw = G.w - G.axL - G.axR;
      G.kx = G.pw / (MAX - MIN);
      G.r = Math.max(3.4, Math.min(6, G.kx * 5));
      const e = W.gxEchelle(H.max, 4);
      G.M = e.M;
      G.pasH = e.pas;
      G.hT = 26;
      G.hH = G.etroit ? 80 : 96;
      G.yHb = G.hT + G.hH;
      G.uH = G.hH / G.M;
      G.yP = [G.yHb + 14, G.yHb + 40, G.yHb + 66];
      const xs = tri.map(X);
      const pile = W.gxEmpiler(xs, 2 * G.r + 0.5);
      G.rangs = pile.rangs;
      G.pasY = 2 * G.r + 1.5;
      G.yD = G.yP[2] + 21 + 10 + pile.hauteur * G.pasY;
      G.bh = G.etroit ? 22 : 26;
      G.yB = G.yD + 14 + G.bh / 2 + 6;
      G.yX = G.yB + G.bh / 2 + 16;
      G.h = G.yX + 50;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
    }
    const X = v => G.axL + (v - MIN) * G.kx;
    const YH = n => G.yHb - n * G.uH;

    // Une accolade sous un groupe de points, avec son effectif
    function accolade(g, x1, x2, n, y) {
      const p = el('g', { class: 'gx-acc' }, g);
      el('path', { d: `M${x1.toFixed(1)} ${y}v5h${(x2 - x1).toFixed(1)}v-5`, class: 'gx-acc-trait' }, p);
      return { g: p, cx: (x1 + x2) / 2, n, y };
    }
    function libellesAccolades(l, y) {
      // « 10 temps » si tous les libellés tiennent côte à côte, sinon le nombre seul
      const essai = mot => l.map(a => ({ a, t: mot(a.n) }));
      const largeurs = ls => ls.map(o => W.gqLargeur(o.t, '600 11.5px system-ui, sans-serif') + 6);
      let ls = essai(n => `${f(n)}${NB}temps`);
      let lw = largeurs(ls);
      const chevauche = lw.some((w, i) => i && (ls[i].a.cx - w / 2) < (ls[i - 1].a.cx + lw[i - 1] / 2));
      if (chevauche) { ls = essai(n => f(n)); lw = largeurs(ls); }
      ls.forEach((o, i) => {
        const t = el('text', { class: 'gx-acc-lib', x: o.a.cx, y: y + 20 }, o.a.g);
        t.textContent = o.t;
        W.gqCentrer(t, o.a.cx, G.w);
      });
    }

    function dessiner() {
      const E = ETATS[k];
      svg.textContent = '';
      const neuf = j => (j > vu ? ' gx-apparait' : '');

      // Histogramme (le même à toutes les étapes)
      const gH = el('g', { class: 'gx-bm-histo' }, svg);
      W.gxAxeY(gH, { Y: YH, M: G.M, pas: G.pasH, x0: G.axL, x1: G.axL + G.pw, nom: 'Effectif', yNom: 12 });
      H.classes.forEach(c => {
        if (!c.n) return;
        const atyp = E.atypique && c.valeurs.some(v => B.atypiques.includes(v));
        el('rect', { class: 'gx-barre' + (atyp ? ' gx-barre-atyp' : ''), x: X(c.a).toFixed(2), y: YH(c.n).toFixed(2), width: (X(c.b) - X(c.a)).toFixed(2), height: (c.n * G.uH).toFixed(2) }, gH);
      });

      // Repères verticaux et étiquettes
      const gM = el('g', { class: 'gx-bm-reperes' }, svg);
      const bas = G.yB + G.bh / 2;
      const ligne = (v, cl, rangee, etape) => el('line', { class: cl + neuf(etape), x1: X(v), x2: X(v), y1: G.yP[rangee] + 21, y2: bas }, gM);
      const pastilles = [];
      if (E.limites) {
        ligne(B.limiteBasse, 'gx-l-limite', 2, 4);
        ligne(B.limiteHaute, 'gx-l-limite', 2, 4);
      }
      if (E.med) ligne(B.mediane, 'gx-l-med', 0, 1);
      if (E.quartiles) { ligne(B.q1, 'gx-l-q', 1, 2); ligne(B.q3, 'gx-l-q', 1, 2); }
      const gP = el('g', { class: 'gx-bm-pastilles' }, svg);
      const pastille = (v, txt, cl, rangee, etape) => {
        const p = W.noPastille(gP, X(v), G.yP[rangee], txt, cl + neuf(etape), G.w);
        pastilles.push(p);
        return p;
      };
      if (E.med) pastille(B.mediane, `Médiane ${f(B.mediane)}`, 'gx-p-med', 0, 1);
      if (E.quartiles) {
        const a = pastille(B.q1, `Q1 ${f(B.q1)}`, 'gx-p-q', 1, 2);
        const b = pastille(B.q3, `Q3 ${f(B.q3)}`, 'gx-p-q', 1, 2);
        W.noEcarter(a, b, (X(B.q1) + X(B.q3)) / 2, G.w);
      }
      if (E.limites) {
        const a = pastille(B.limiteBasse, `Limite ${f(B.limiteBasse)}`, 'gx-p-limite', 2, 4);
        const b = pastille(B.limiteHaute, `Limite ${f(B.limiteHaute)}`, 'gx-p-limite', 2, 4);
        W.noEcarter(a, b, (X(B.limiteBasse) + X(B.limiteHaute)) / 2, G.w);
      }

      // Accolades des moitiés et des quarts, dans la rangée de la boîte
      const gA = el('g', { class: 'gx-bm-acc' + neuf(k) }, svg);
      const ya = G.yD + 8;
      const groupes = E.moities ? [[0, B.h - 1], [N - B.h, N - 1]]
        : E.quarts ? (() => {
          const q = Math.floor(B.h / 2);
          return [[0, q - 1], [B.h - q, B.h - 1], [N - B.h, N - B.h + q - 1], [N - q, N - 1]];
        })() : [];
      if (groupes.length) {
        const acc = groupes.map(([i, j]) => accolade(gA, X(tri[i]) - G.r, X(tri[j]) + G.r, j - i + 1, ya));
        libellesAccolades(acc, ya);
      }

      // La boîte, ses moustaches et les valeurs atypiques
      if (E.boite) {
        const b = Object.assign({}, B, E.moustaches ? {} : { moustacheBasse: B.q1, moustacheHaute: B.q3 }, E.atypique ? {} : { atypiques: [] });
        const E2 = W.gxDessinerBoite(svg, b, { X, y: G.yB, h: G.bh, r: G.r });
        E2.boite.setAttribute('class', 'gx-boite-rect' + neuf(3));
        E2.mediane.setAttribute('class', 'gx-boite-med' + neuf(3));
        [E2.mBas, E2.mHaut, E2.cBas, E2.cHaut].forEach(x => x.setAttribute('class', 'gx-moustache' + neuf(4)));
        if (!E.moustaches) [E2.cBas, E2.cHaut].forEach(x => x.remove());
        E2.atypiques.forEach(x => x.setAttribute('class', 'gx-atypique' + neuf(5)));
      }

      // Les points
      const gD = el('g', { class: 'gx-bm-pts' }, svg);
      tri.forEach((v, i) => {
        let cl = 'gx-pt';
        if (E.boite && v >= B.q1 && v <= B.q3) cl += ' gx-pt-centre';
        if (E.moustaches && (v === B.moustacheBasse || v === B.moustacheHaute)) cl += ' gx-pt-bout';
        if (E.atypique && B.atypiques.includes(v)) cl += ' gx-pt-atyp';
        el('circle', { class: cl, cx: X(v).toFixed(2), cy: (G.yD - G.r - 1 - G.rangs[i] * G.pasY).toFixed(2), r: G.r }, gD);
      });

      // Étape libre : une poignée plus large que chaque point, pour le glisser (doigt ou clavier)
      tri.forEach((v, i) => el('circle', {
        class: 'gx-bm-prise', cx: X(v).toFixed(2), cy: (G.yD - G.r - 1 - G.rangs[i] * G.pasY).toFixed(2), r: Math.max(12, G.r + 4), 'data-j': ordre[i],
        tabindex: 0, role: 'slider', 'aria-label': `Temps ${i + 1} sur ${N}`, 'aria-valuemin': MIN, 'aria-valuemax': MAX, 'aria-valuenow': v, 'aria-valuetext': `${f(v)} ms`
      }, svg));

      // L'axe
      const gX = el('g', { class: 'gx-axe-x' }, svg);
      W.gxAxeX(gX, { X, min: MIN, max: MAX, y: G.yX, pas: 100, pasTick: 50, w: G.w, nom: 'Temps de réaction (ms)' });

      // Pour les lecteurs d'écran : ce que montre l'étape
      const morceaux = [`${N} temps de réaction, de ${f(B.min)} à ${f(B.max)} ms : ${tri.map(v => f(v)).join(', ')}. Histogramme par classes de ${f(LC)} ms : ${H.classes.map(c => `${W.gxClasseTexte(c.a, c.b)} ${c.n}`).join(', ')}.`];
      if (E.med) morceaux.push(`Médiane ${f(B.mediane)} ms.`);
      if (E.quartiles) morceaux.push(`Q1 ${f(B.q1)} ms, Q3 ${f(B.q3)} ms.`);
      if (E.boite) morceaux.push(`Boîte de ${f(B.q1)} à ${f(B.q3)} ms.`);
      if (E.limites) morceaux.push(`Limites à ${f(B.limiteBasse)} et ${f(B.limiteHaute)} ms, moustaches jusqu'à ${f(B.moustacheBasse)} et ${f(B.moustacheHaute)} ms.`);
      if (E.atypique) morceaux.push(B.atypiques.length ? `Valeur atypique, dessinée seule : ${nombres.atypique} ms.` : 'Aucune valeur atypique.');
      svg.setAttribute('aria-label', morceaux.join(' '));
    }

    function maj(focus) {
      const t = textes[k];
      titre.innerHTML = `<span class="eq-num">${k + 1}</span>${t.titre}`;
      texte.innerHTML = W.reRemplir(k === 5 && !B.atypiques.length ? t.sans : t.texte, nombres);
      retour.hidden = k === 0;
      suite.innerHTML = `${t.bouton}${k < 6 ? FLECHE : ''}`;
      racine.classList.toggle('gx-bm-libre', k === 6);
      carteDefis.hidden = k !== 6;
      tiroir.voir(k === 6, true);
      majDefis({ B, valeurs, ref });
      racine.querySelectorAll('[data-aller]').forEach((b, j) => {
        b.classList.toggle('faite', j < k);
        if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      dessiner();
      vu = Math.max(vu, k);
      racine.dataset.etat = JSON.stringify({
        etape: k + 1, valeurs: tri, mediane: B.mediane, q1: B.q1, q3: B.q3, iqr: B.iqr,
        limites: [B.limiteBasse, B.limiteHaute], moustaches: [B.moustacheBasse, B.moustacheHaute], atypiques: B.atypiques,
        classes: H.classes.map(c => ({ a: c.a, b: c.b, n: c.n })), X: { min: MIN, max: MAX, x0: G.axL, kx: G.kx }, yHb: G.yHb, uH: G.uH, yB: G.yB, bh: G.bh
      });
      if (focus) focus.focus({ preventScroll: true });
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.pas) {
        const avant = k;
        if (+b.dataset.pas > 0) {
          if (k === 6) { k = 0; vu = 0; } else k++;
        } else k = Math.max(0, k - 1);
        maj(avant > 0 && k === 0 && b === retour ? suite : null);
      } else if (b.dataset.aller) {
        k = +b.dataset.aller;
        maj();
      }
    });

    // Le tiroir : à l'étape libre, chaque temps se glisse sur l'axe (ou se choisit, puis flèches)
    function deplacer(j, v) {
      v = Math.max(MIN, Math.min(MAX, Math.round(v)));
      if (v === valeurs[j]) return;
      valeurs[j] = v;
      calcul();
      geometrie();
      maj();
    }
    const tiroir = W.tiroir(racine, { remettre() { valeurs = base.slice(); calcul(); geometrie(); maj(); } });
    tiroir.corps.innerHTML = '<p class="re-tiroir-aide">Faites glisser un temps le long de l’axe, ou choisissez-le au clavier et utilisez les flèches (Maj pour aller plus vite). La boîte se recalcule.</p>';
    let prise = -1;
    svg.addEventListener('pointerdown', e => {
      const c = e.target.closest('.gx-bm-prise');
      if (!c || k !== 6) return;
      prise = +c.dataset.j;
      e.preventDefault();
    });
    window.addEventListener('pointermove', e => {
      if (prise < 0) return;
      const R = svg.getBoundingClientRect();
      deplacer(prise, MIN + ((e.clientX - R.left) * (G.w / R.width) - G.axL) / G.kx);
    });
    window.addEventListener('pointerup', () => { prise = -1; });
    svg.addEventListener('keydown', e => {
      const c = e.target.closest('.gx-bm-prise');
      const dv = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!c || !dv || k !== 6) return;
      e.preventDefault();
      const j = +c.dataset.j;
      deplacer(j, valeurs[j] + dv * (e.shiftKey ? 10 : 1));
      svg.querySelector(`.gx-bm-prise[data-j="${j}"]`).focus();
    });

    geometrie();
    maj();
    W.veSuivreLargeur(cadre, () => { geometrie(); vu = 9; dessiner(); vu = k; });
  };
})();
