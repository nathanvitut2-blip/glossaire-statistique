/* « erreur-saisie » : représenter, c'est déjà analyser. Les mêmes 90 temps que « barres-erreur », saisis
   une seconde fois, avec une faute de frappe : un temps de 523 ms est devenu 5 230 ms (un zéro de trop).
   À côté du graphique, le tableau des moyennes et des écarts-types, calculés sur ces données.
     - Au départ, les barres et les barres d'erreur (± 1 écart-type) : la barre du groupe touché grandit,
       et sa barre d'erreur descend sous 0 ms (elle s'arrête sur l'axe, avec une flèche vers le bas).
     - Une bascule affiche les participants : l'axe s'agrandit pour montrer tous les temps, et le point
       fautif apparaît seul, tout en haut.
     - Toucher ce point (ou choisir sa colonne au clavier, les participants affichés) le désigne, avec ce
       que dit la feuille de passation. Un bouton corrige la saisie : le point retombe parmi les autres,
       l'axe se resserre, et la moyenne et l'écart-type reviennent à ceux du glossaire, dans le tableau
       comme sous les barres. Un dernier bouton remet l'erreur, pour recommencer.
   L'axe vertical part toujours de 0. Son sommet suit ce qui est affiché, sans descendre sous 800 ms, et tombe
   toujours sur une graduation.

   Contenu (dans le fichier de la notion) :
     <div data-widget="erreur-saisie" data-config='{"id": "…", "erreur": {"groupe": 0, "vraie": 523, "tapee": 5230},
          "titre": "…", "axe": "…", "legende": "…", "bascule": "…", "corriger": "… {vraie} …", "remettre": "…", "note": "…"}'>
       <p data-cas="depart">…</p> <p data-cas="points">…</p>
       <p data-cas="suspect">… {tapee} … {vraie} … {maxAutres} …</p>
       <p data-cas="corrige">… {mAvant} … {m} … {etAvant} … {et} …</p>
       <p data-cas="invite">…</p> <p data-cas="lecture">… {groupe} … {m} … {et} … {max} …</p>
     </div>
   "erreur" : le groupe (0 aucune musique, 1 classique, 2 rock), le temps juste, qui doit exister dans la
   série de ce groupe (voir W.ccMusique, 08-comparer.js), et le temps tapé par erreur. {maxAutres} est le
   plus long des autres temps du même groupe. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W['erreur-saisie'] = function (racine, cfg) {
    const f = W.reFmt;
    const textes = W.ccTextes(racine);
    const M0 = W.ccMusique;
    const noms = cfg.groupes || M0.noms;
    const courts = cfg.courts || M0.courts;
    const series = (cfg.series || M0.series).map(s => s.map(Number));
    const E = Object.assign({ groupe: 0, vraie: 523, tapee: 5230 }, cfg.erreur || {});
    const idx = series[E.groupe].indexOf(E.vraie);
    if (idx < 0) { console.warn('erreur-saisie : le temps', E.vraie, 'n’est pas dans la série du groupe', E.groupe); return; }
    const juste = series.map(s => [...s]);
    const fautif = juste[E.groupe].map((v, j) => (j === idx ? E.tapee : v));
    const Ifautif = W.ccIndices(fautif);
    const Ijuste = W.ccIndices(juste[E.groupe]);
    const maxAutres = Math.max(...juste[E.groupe].filter((v, j) => j !== idx));
    const PLANCHER = cfg.plancher || 800;
    let points = false;
    let decouvert = false;
    let corrige = false;
    let choix = null;
    let vErreur = E.tapee;     // la valeur de la case fautive, telle qu'elle est dessinée (animée pendant la correction)
    let Maxe = 0;              // le haut de l'axe, tel qu'il est dessiné
    let arret = () => {};
    let apparait = null;

    const valeurs = () => juste.map((s, i) => (i === E.groupe ? s.map((v, j) => (j === idx ? vErreur : v)) : s));
    const groupesDe = vals => vals.map((v, i) => ({ i, nom: noms[i], court: courts[i], classe: W.ccCouleur(noms[i], i), valeurs: v }));
    function hautVoulu(vals) {
      const I = vals.map(v => W.ccIndices(v));
      const max = points ? Math.max(...I.map(x => Math.max(x.max, x.haut))) : Math.max(...I.map(x => x.haut));
      // Le haut de l'axe tombe sur une graduation : 8 intervalles au plus, 4 sur petit écran (comme pasAxe)
      return Math.max(PLANCHER, W.ccEchelle(max, graphe.G.etroit ? 4 : 8).M);
    }

    racine.classList.add('w-erreur-saisie');
    racine.innerHTML = `
      <div class="gq-corps cc-corps">
        <div class="gq-cadre cc-cadre">
          <p class="gq-cadre-titre">${cfg.titre || 'Temps de réaction moyen selon la musique écoutée, seconde saisie'}</p>
          <p class="cc-legende"><span class="cc-icone-erreur" aria-hidden="true"></span><span>${W.ccInsecable(cfg.legende || 'Barres d’erreur : ± 1 écart-type')}</span></p>
          <svg class="re-svg gx-svg cc-svg" tabindex="0" role="img"></svg>
          <p class="gx-lecture cc-lecture" aria-live="polite"></p>
        </div>
        <div class="gq-cote">
          <div class="cc-table">
            <div class="re-tableau-boite">
              <table class="re-tableau cc-tableau">
                <thead><tr><th scope="col">Condition</th><th scope="col" class="re-col-moyenne">M (ms)</th><th scope="col" class="re-col-ecart">ET</th><th scope="col">n</th></tr></thead>
                <tbody>${courts.map((c, i) => `<tr data-ligne="${i}"><th scope="row">${c}</th><td class="re-col-moyenne"></td><td class="re-col-ecart"></td><td></td></tr>`).join('')}</tbody>
              </table>
            </div>
            <p class="re-note">${cfg.note || '<em>Note.</em> M = moyenne ; ET = écart-type ; n = nombre de participants du groupe.'}</p>
          </div>
          <button type="button" class="gq-bascule" data-bascule aria-pressed="false"><span class="gq-interrupteur" aria-hidden="true"></span>${cfg.bascule || 'Afficher les participants'}</button>
          <p class="gq-msg" aria-live="polite"></p>
          <div class="gq-actions cc-actions"></div>
        </div>
      </div>`;

    const cadre = racine.querySelector('.cc-cadre');
    const svg = racine.querySelector('svg');
    const lecture = racine.querySelector('.cc-lecture');
    const msg = racine.querySelector('.gq-msg');
    const actions = racine.querySelector('.cc-actions');
    const bascule = racine.querySelector('[data-bascule]');
    const lignes = [...racine.querySelectorAll('tbody tr')];
    const graphe = W.ccColonnes(svg, { nomAxe: cfg.axe || 'Temps de réaction (ms)', unite: 'ms', dec: 1 });

    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    const pasAxe = M => (graphe.G.etroit ? W.rePas(M, 4) : W.rePas(M, 8));

    function dessiner() {
      const vals = valeurs();
      const gs = graphe.dessiner({
        groupes: groupesDe(vals), M: Maxe, pas: pasAxe(Maxe), barres: true, erreur: true, points, choix, apparait,
        classePoint: (i, v, j) => (i === E.groupe && j === idx ? (corrige ? 'cc-pt-corrige' : decouvert ? 'cc-pt-suspect' : '') : '')
      });
      apparait = null;
      svg.setAttribute('aria-label', `Diagramme en barres des moyennes, axe de 0 à ${f(Maxe)} ms. ${cfg.legende || 'Barres d’erreur : ± 1 écart-type'}. ` +
        gs.map(g => `${g.nom} : moyenne ${f(g.I.moyenne, 1)} ms, barre d'erreur de ${f(g.I.bas, 1)} à ${f(g.I.haut, 1)} ms` + (points ? `, temps de ${f(g.I.min)} à ${f(g.I.max)} ms` : '')).join(' ; ') + '. Flèches pour lire chaque barre.');
      return gs;
    }

    function tableau() {
      juste.forEach((s, i) => {
        const v = i === E.groupe && !corrige ? fautif : s;
        const I = W.ccIndices(v);
        const c = lignes[i].children;
        c[1].textContent = f(I.moyenne, 1);
        c[2].textContent = f(I.et, 1);
        c[3].textContent = f(v.length);
      });
    }

    function decrire() {
      if (choix === null) { lecture.innerHTML = textes.invite || ''; return; }
      const v = choix === E.groupe && !corrige ? fautif : juste[choix];
      const I = W.ccIndices(v);
      lecture.innerHTML = W.reRemplir(textes.lecture, { groupe: noms[choix], m: f(I.moyenne, 1), et: f(I.et, 1), max: f(I.max), min: f(I.min) });
    }

    const nombres = () => ({
      tapee: f(E.tapee), vraie: f(E.vraie), maxAutres: f(maxAutres), groupe: noms[E.groupe],
      mAvant: f(Ifautif.moyenne, 1), m: f(Ijuste.moyenne, 1), etAvant: f(Ifautif.et, 1), et: f(Ijuste.et, 1)
    });

    function message() {
      const cas = corrige ? 'corrige' : decouvert ? 'suspect' : points ? 'points' : 'depart';
      msg.innerHTML = W.reRemplir(textes[cas] || '', nombres());
      msg.classList.toggle('gq-ok', corrige);
      actions.innerHTML = corrige
        ? `<button type="button" class="btn-lien" data-remettre>${cfg.remettre || 'Remettre l’erreur'}</button>`
        : decouvert ? `<button type="button" class="btn primaire" data-corriger>${W.reRemplir(cfg.corriger || 'Corriger en {vraie} ms', nombres())}</button>` : '';
    }

    function exposer() {
      const vals = valeurs();
      racine.dataset.etat = JSON.stringify({
        points, decouvert, corrige, choix, M: Maxe, pas: pasAxe(Maxe), etroit: graphe.G.etroit, vErreur,
        groupes: vals.map(v => { const I = W.ccIndices(v); return { n: v.length, moyenne: I.moyenne, et: I.et, bas: I.bas, haut: I.haut, max: I.max }; }),
        tableau: lignes.map(l => [...l.children].map(c => c.textContent)),
        y0: graphe.G.y0, ph: graphe.G.ph, axL: graphe.G.axL, colW: graphe.G.colW,
        nPoints: svg.querySelectorAll('.cc-pt').length,
        suspect: (() => { const p = svg.querySelector('.cc-pt-suspect, .cc-pt-corrige'); return p ? { cx: +p.getAttribute('cx'), cy: +p.getAttribute('cy'), classe: p.getAttribute('class') } : null; })(),
        fleche: !!svg.querySelector('.cc-erreur-fleche')
      });
    }

    // Va vers un nouvel axe (et une nouvelle valeur de la case fautive), en douceur
    function aller(vCible, fin) {
      arret();
      const v0 = vErreur;
      const M0a = Maxe;
      vErreur = vCible;
      const M1 = hautVoulu(valeurs());
      vErreur = v0;
      if (M0a === M1 && v0 === vCible) { dessiner(); decrire(); exposer(); if (fin) fin(); return; }
      racine.classList.add('cc-anime');
      arret = W.gqAnimer(650, u => {
        const k = W.gqDouce(u);
        Maxe = M0a + (M1 - M0a) * k;
        vErreur = v0 + (vCible - v0) * k;
        dessiner();
      }, () => {
        Maxe = M1;
        vErreur = vCible;
        racine.classList.remove('cc-anime');
        dessiner();
        decrire();
        exposer();
        if (fin) fin();
      });
    }

    function decouvrir() {
      if (decouvert || corrige || !points) return;
      decouvert = true;
      message();
    }

    function choisir(i) {
      choix = i;
      if (points && i === E.groupe) decouvrir();
      dessiner();
      decrire();
      exposer();
    }

    bascule.addEventListener('click', () => {
      points = !points;
      bascule.setAttribute('aria-pressed', String(points));
      if (points) apparait = 'points';
      message();
      aller(vErreur);
    });

    actions.addEventListener('click', e => {
      if (e.target.closest('[data-corriger]')) {
        corrige = true;
        choix = E.groupe;
        message();
        tableau();
        lignes[E.groupe].classList.remove('cc-recalcul');
        void lignes[E.groupe].offsetWidth;
        lignes[E.groupe].classList.add('cc-recalcul');
        aller(E.vraie);
        const b = actions.querySelector('[data-remettre]');
        if (b) b.focus({ preventScroll: true });
      } else if (e.target.closest('[data-remettre]')) {
        corrige = false;
        decouvert = false;
        choix = null;
        lignes[E.groupe].classList.remove('cc-recalcul');
        message();
        tableau();
        aller(E.tapee);
        bascule.focus({ preventScroll: true });
      }
    });

    svg.addEventListener('click', ev => {
      const p = points && !corrige ? graphe.plusProche(ev, 26) : null;
      if (p && p.i === E.groupe && p.j === idx) return choisir(E.groupe);
      const i = graphe.colonne(ev);
      if (i >= 0) choisir(i);
    });
    svg.addEventListener('keydown', ev => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (!d && ev.key !== 'Home' && ev.key !== 'End') return;
      ev.preventDefault();
      const n = juste.length;
      let i;
      if (ev.key === 'Home') i = 0;
      else if (ev.key === 'End') i = n - 1;
      else i = choix === null ? (d > 0 ? 0 : n - 1) : Math.max(0, Math.min(n - 1, choix + d));
      choisir(i);
    });

    graphe.geometrie(largeurUtile(cadre));
    Maxe = hautVoulu(valeurs());
    tableau();
    message();
    dessiner();
    decrire();
    exposer();
    W.veSuivreLargeur(cadre, () => {
      graphe.geometrie(largeurUtile(cadre));
      if (!racine.classList.contains('cc-anime')) Maxe = hautVoulu(valeurs());
      dessiner();
      exposer();
    });
  };
})();
