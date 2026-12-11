/* « cloche-ou-pas » : six histogrammes de données simulées, toujours les mêmes (tirage à graine fixe).
   Pour chacun, l'étudiant dit si une loi normale lui va bien ; on superpose alors la cloche de même
   moyenne et de même écart-type que les données, avec la ligne de la moyenne, et un message d'une ou
   deux phrases explique. Trois séries sont à peu près en cloche (tailles, QI, sommeil), trois ne le sont
   pas (temps de réaction étirés vers la droite, examen trop facile avec effet plafond, deux groupes
   mélangés qui font deux bosses). Pour l'examen, la zone au-delà de 20 est hachurée : la cloche y
   déborde sur des notes impossibles.

   Contenu (dans le fichier de la notion) : le message de chaque série, montré après la réponse.
     <div data-widget="cloche-ou-pas" data-config='{"id": "cloche-ou-pas"}'>
       <p data-cas="tailles">…</p> <p data-cas="tr">…</p> <p data-cas="qi">…</p>
       <p data-cas="examen">…</p> <p data-cas="trajet">…</p> <p data-cas="sommeil">…</p>
     </div>
   Les séries (intitulé, réponse attendue, tirage, axe, largeur des barres, écart minimal entre deux nombres
   de l’axe) se modifient ici, dans SERIES.
   Les graines des trois séries en cloche ont été choisies pour des histogrammes sans creux trompeur au
   milieu, mais qui ne collent pas parfaitement à la cloche. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const expo = r => -Math.log(1 - r());
  const SERIES = [
    { id: 'tailles', lib: 'La taille de 200 étudiantes, en cm', cloche: true, graine: 97, min: 140, max: 192, classe: 2, dec: 0,
      tirer: r => Math.round(165 + 7 * W.gauss(r)) },
    { id: 'tr', lib: 'Les temps de réaction de 200 participants, en ms', cloche: false, graine: 42, min: 200, max: 1200, classe: 25, dec: 0, pasMin: 100,
      tirer: r => Math.round(330 + 35 * W.gauss(r) + 150 * expo(r)) },
    { id: 'qi', lib: 'Le QI de 200 adultes', cloche: true, graine: 325, min: 40, max: 160, classe: 5, dec: 0,
      tirer: r => Math.round(100 + 15 * W.gauss(r)) },
    { id: 'examen', lib: 'Les notes sur 20 de 200 étudiants, à un examen trop facile', cloche: false, graine: 44, min: 8.5, max: 25.5, classe: 1, dec: 1, limite: 20,
      tirer: r => Math.max(0, Math.min(20, Math.round(17.5 + 3 * W.gauss(r)))) },
    { id: 'trajet', lib: 'Le temps de trajet de 200 étudiants jusqu’à la fac, en minutes', cloche: false, graine: 45, min: 0, max: 75, classe: 3, dec: 0,
      tirer: r => Math.max(1, Math.round(r() < 0.5 ? 12 + 4 * W.gauss(r) : 45 + 7 * W.gauss(r))) },
    { id: 'sommeil', lib: 'Une nuit de sommeil de 200 étudiants, en heures', cloche: true, graine: 203, min: 3, max: 11, classe: 0.5, dec: 1,
      tirer: r => Math.round((7 + 1 * W.gauss(r)) * 10) / 10 }
  ];
  const N = 200;
  const DEFAUT = {
    tailles: 'Les barres suivent la cloche d’assez près, sans coller parfaitement.',
    tr: 'Les temps s’étirent vers la droite.',
    qi: 'Une cloche convient bien.',
    examen: 'Les notes s’entassent contre 20, c’est un effet plafond.',
    trajet: 'Il y a deux bosses.',
    sommeil: 'Une cloche convient.'
  };

  W['cloche-ou-pas'] = function (racine, cfg) {
    const el = W.svg;
    const uid = 'cp-' + Math.random().toString(36).slice(2, 7);
    const textes = Object.assign({}, DEFAUT);
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => { textes[p.dataset.cas] = p.innerHTML; });
    const series = SERIES.map(s => {
      const r = W.alea(s.graine);
      const valeurs = Array.from({ length: N }, () => s.tirer(r));
      return Object.assign({ valeurs, d: W.ecartType(valeurs) }, s);
    });
    let k = 0;
    const reponses = [];   // true (juste) ou false, une par série répondue

    racine.classList.add('w-cloche-ou-pas');
    racine.innerHTML = `
      <div class="eq-cq-tete">
        <p class="eq-cq-lib"><span class="eq-cq-num"></span><span class="eq-cq-sit"></span></p>
        <ol class="no-cp-points" aria-hidden="true">${series.map(() => '<li></li>').join('')}</ol>
      </div>
      <div class="no-graphe"><svg class="no-svg" role="img"></svg>
        <p class="no-cp-legende" aria-hidden="true"><span><i class="no-trait-courbe"></i>Cloche de même moyenne et de même écart-type</span><span><i class="no-trait-moy"></i>Moyenne</span></p>
      </div>
      <div class="no-cp-question" role="group" aria-labelledby="${uid}">
        <p class="no-cp-consigne" id="${uid}">Une loi normale lui va-t-elle bien ?</p>
        <div class="no-cp-choix">
          <button type="button" class="btn secondaire" data-rep="oui"><svg class="no-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M1 15C6 15 7 2 12 2s6 13 11 13"/></svg>En cloche</button>
          <button type="button" class="btn secondaire" data-rep="non"><svg class="no-ico" viewBox="0 0 24 16" aria-hidden="true"><path d="M1 15C3 15 4 2 7 2s7 13 16 13"/></svg>Pas en cloche</button>
        </div>
      </div>
      <div class="no-cp-retour" aria-live="polite"></div>
      <div class="eq-actions no-cp-actions" hidden><button type="button" class="btn primaire" data-suite></button></div>`;

    const boite = racine.querySelector('.no-graphe');
    const svg = boite.querySelector('svg');
    const legende = racine.querySelector('.no-cp-legende');
    const retour = racine.querySelector('.no-cp-retour');
    const actions = racine.querySelector('.no-cp-actions');
    const suite = racine.querySelector('[data-suite]');
    const boutons = [...racine.querySelectorAll('[data-rep]')];
    const points = [...racine.querySelectorAll('.no-cp-points li')];
    const motifId = uid + '-hachures';

    const repondu = () => reponses.length > k;

    function dessiner() {
      const s = series[k];
      const { moyenne: m, et } = s.d;
      svg.textContent = '';
      const w = Math.max(260, Math.round(boite.clientWidth || 600));
      const etroit = w < 420;
      const px = etroit ? 14 : 26;
      const yTop = 32;
      const hp = etroit ? 150 : 190;
      const yAxe = yTop + hp;
      const h = yAxe + 30;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      const X = x => px + (x - s.min) / (s.max - s.min) * (w - 2 * px);
      // Effectifs par classe, et hauteur de la cloche (même échelle : effectif attendu par classe)
      const nb = Math.round((s.max - s.min) / s.classe);
      const comptes = new Array(nb).fill(0);
      s.valeurs.forEach(v => { comptes[Math.max(0, Math.min(nb - 1, Math.floor((v - s.min) / s.classe + 1e-9)))]++; });
      const attendu = x => N * s.classe * W.noDensite(x, m, et);
      const haut = Math.max(Math.max(...comptes), attendu(m)) * 1.04;
      const Y = c => yAxe - c / haut * hp;

      if (s.limite !== undefined && repondu()) {
        const defs = el('defs', {}, svg);
        const motif = el('pattern', { id: motifId, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
        el('line', { class: 'no-hachure', x1: 0, x2: 0, y1: 0, y2: 7 }, motif);
        const x0 = X(s.limite + 0.5);
        el('rect', { class: 'no-impossible', x: x0, y: yTop - 4, width: X(s.max) - x0, height: yAxe - yTop + 4, fill: `url(#${motifId})` }, svg);
        el('text', { class: 'no-impossible-lib', x: (x0 + X(s.max)) / 2, y: yTop + 10 }, svg).textContent = 'Impossible';
      }
      const gB = el('g', { class: 'no-barres' }, svg);
      const lb = (w - 2 * px) / nb;
      comptes.forEach((c, i) => {
        if (!c) return;
        el('rect', { x: (X(s.min + i * s.classe) + 0.75).toFixed(1), y: Y(c).toFixed(1), width: Math.max(1, lb - 1.5).toFixed(1), height: (yAxe - Y(c)).toFixed(1), rx: Math.min(3, lb / 4) }, gB);
      });
      const gAxe = el('g', { class: 'no-axe' }, svg);
      W.noAxe(gAxe, { X, min: s.min, max: s.max, y: yAxe, w, pasMin: s.pasMin, origine: s.limite !== undefined ? 0 : undefined });
      if (repondu()) {
        el('line', { class: 'no-l-moy', x1: X(m), x2: X(m), y1: 24, y2: yAxe }, svg);
        el('path', { class: 'no-courbe', d: W.noChemin(attendu, s.min, s.max, X, Y, 200) }, svg);
        W.noPastille(el('g', { class: 'no-libs' }, svg), X(m), 4, `Moyenne ${W.noFmt(m, s.dec)}`, 'no-p-moy', w);
      }
      svg.setAttribute('aria-label', `${s.lib} : histogramme de ${N} valeurs, de ${W.noFmt(Math.min(...s.valeurs), 1)} à ${W.noFmt(Math.max(...s.valeurs), 1)}. Effectifs par barre, de gauche à droite : ${comptes.join(', ')}.${repondu() ? ` Cloche superposée, de moyenne ${W.noFmt(m, 1)} et d’écart-type ${W.noFmt(et, 1)}.` : ''}`);
      svg.dataset.etat = JSON.stringify({ id: s.id, comptes, moyenne: m, et, haut, valeurs: s.valeurs });
      legende.hidden = !repondu();
    }

    function afficher(focus) {
      const s = series[k];
      racine.querySelector('.eq-cq-num').textContent = `Histogramme ${k + 1} sur ${series.length}`;
      racine.querySelector('.eq-cq-sit').textContent = s.lib;
      points.forEach((p, i) => { p.className = i < reponses.length ? (reponses[i] ? 'juste' : 'faux') : i === k ? 'actuel' : ''; });
      const fait = repondu();
      boutons.forEach(b => {
        b.disabled = fait;
        b.classList.remove('juste', 'faux');
      });
      actions.hidden = !fait;
      if (!fait) { retour.innerHTML = ''; retour.className = 'no-cp-retour'; }
      dessiner();
      if (focus) focus.focus({ preventScroll: true });
    }

    function repondre(oui) {
      const s = series[k];
      const juste = oui === s.cloche;
      reponses.push(juste);
      afficher();
      const b = boutons.find(x => x.dataset.rep === (oui ? 'oui' : 'non'));
      b.classList.add(juste ? 'juste' : 'faux');
      const fin = k === series.length - 1;
      const bilan = fin ? `<p class="no-cp-bilan">${reponses.filter(Boolean).length} bonne${reponses.filter(Boolean).length > 1 ? 's' : ''} réponse${reponses.filter(Boolean).length > 1 ? 's' : ''} sur ${series.length}.</p>` : '';
      retour.className = 'no-cp-retour ' + (juste ? 'no-ok' : 'no-ko');
      retour.innerHTML = `<p><strong>${juste ? 'Bien vu.' : 'Pas tout à fait.'}</strong> ${s.cloche ? 'En cloche.' : 'Pas en cloche.'} ${textes[s.id] || ''}</p>${bilan}`;
      suite.textContent = fin ? 'Recommencer' : 'Histogramme suivant';
      suite.focus({ preventScroll: true });
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.rep && !repondu()) repondre(b.dataset.rep === 'oui');
      else if (b.hasAttribute('data-suite')) {
        if (k === series.length - 1) { reponses.length = 0; k = 0; } else k++;
        afficher(boutons[0]);
      }
    });

    afficher();
    W.veSuivreLargeur(boite, dessiner);
  };
})();
