/* « petit-dejeuner » : un titre de presse inventé, « Les étudiants qui prennent un petit-déjeuner ont de
   meilleures notes », et ce qu'il y a derrière, en trois étapes : les deux moyennes en barres (l'axe part
   de 0), puis les barres d'erreur (± 1 écart-type), puis tous les étudiants, un point chacun, avec en
   tirets la moyenne de ceux qui prennent un petit-déjeuner. Les étudiants sans petit-déjeuner qui ont
   une note plus haute que cette moyenne sont mis en avant, et leur nombre et leur part sont comptés sur
   les données. Toucher une colonne (ou les flèches) donne M, ET, et combien d'étudiants ont une note
   entre M − ET et M + ET.

   Les notes sont inventées, dans NOTES ci-dessous : deux groupes de 50 étudiants, des notes au
   demi-point, tirées une fois pour toutes puis ajustées et vérifiées en python. Moyennes exactes : 12,4
   avec petit-déjeuner, 11,6 sans. Écarts-types (on divise par n) : 2,99 et 3,02. 20 étudiants sans
   petit-déjeuner sur 50 (40 %) ont plus de 12,4 ; aucune note ne vaut exactement 12,4.

   Contenu (dans le fichier de la notion) :
     <div data-widget="petit-dejeuner" data-config='{"id": "…", "titre": "…", "groupes": […], "courts": […],
          "axe": "…", "legende": "…", "ligne": "… {m} …"}'>
       <p data-etape="1" data-bouton="…">… {mA} … {mB} … {diff} …</p>
       <p data-etape="2" data-bouton="…">… {etA} … {etB} … {diff} …</p>
       <p data-etape="3" data-bouton="…">… {n} … {N} … {pct} … {mA} …</p>
       <p data-cas="regle">… {taille} … (étape 3 quand l'écart a été réglé)</p> <p data-cas="invite">…</p> <p data-cas="lecture">… {groupe} … {m} … {et} … {bas} … {haut} … {dedans} … {n} …</p>
     </div>
   Le groupe A (le premier) est celui des étudiants qui prennent un petit-déjeuner.
   À la dernière étape, le tiroir « Modifier les données » règle l'écart entre les deux moyennes (de 0 à
   4 points) en décalant tout le groupe B. Le message « regle » remplace alors celui de l'étape 3, et
   {taille} est l'écart compté en écarts-types. En revenant aux étapes 1 et 2, les données de départ
   reviennent. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const NOTES = [
    [6, 7, 7, 7.5, 8, 9, 9.5, 9.5, 9.5, 9.5, 10, 10, 10.5, 10.5, 11, 11, 11, 11.5, 11.5, 11.5, 11.5, 11.5, 12, 12, 12, 12, 12, 12.5, 12.5, 12.5, 13, 13, 13.5, 13.5, 14, 14.5, 14.5, 15, 15.5, 15.5, 15.5, 15.5, 15.5, 16, 16.5, 17, 17, 17.5, 17.5, 18.5],
    [4, 6, 6.5, 7.5, 8, 8, 8.5, 8.5, 9, 9, 9, 9, 9, 9.5, 10, 10, 10.5, 10.5, 10.5, 11, 11, 11.5, 11.5, 11.5, 11.5, 11.5, 12, 12, 12, 12, 12.5, 12.5, 12.5, 12.5, 13, 13, 13.5, 13.5, 14, 14, 14, 14, 14, 15, 16, 16, 16, 17, 17.5, 19]
  ];
  const NOMS = ['Avec petit-déjeuner', 'Sans petit-déjeuner'];
  const COURTS = ['Avec', 'Sans'];
  const FLECHE = '<svg class="eq-fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';

  W['petit-dejeuner'] = function (racine, cfg) {
    const f = W.reFmt;
    const etapes = [1, 2, 3].map(k => {
      const p = racine.querySelector(`:scope > [data-etape="${k}"]`);
      const r = { texte: p ? W.ccInsecable(p.innerHTML.trim()) : '', bouton: p ? p.dataset.bouton || '' : '' };
      if (p) p.remove();
      return r;
    });
    const textes = W.ccTextes(racine);
    const noms = cfg.groupes || NOMS;
    const courts = cfg.courts || COURTS;
    const notes = (cfg.notes || NOTES).map(s => s.map(Number));
    const groupes = notes.map((v, i) => ({ i, nom: noms[i], court: courts[i], classe: W.ccCouleur(noms[i], i), valeurs: v, I: W.ccIndices(v) }));
    const [A, B] = groupes;
    const baseB = B.valeurs.slice();
    const ecart0 = Math.round((A.I.moyenne - B.I.moyenne) * 10) / 10;   // l'écart de départ entre les moyennes
    let ecart = ecart0;
    let auDessus, pct, nombres;
    function calcul() {
      B.valeurs = baseB.map(v => Math.round((v + ecart0 - ecart) * 100) / 100);
      B.I = W.ccIndices(B.valeurs);
      auDessus = B.valeurs.filter(v => v > A.I.moyenne).length;
      pct = W.gqPct(auDessus, B.valeurs.length);
      nombres = {
        mA: f(A.I.moyenne, 2), mB: f(B.I.moyenne, 2), diff: f(A.I.moyenne - B.I.moyenne, 2), etA: f(A.I.et, 2), etB: f(B.I.et, 2),
        n: f(auDessus), N: f(B.valeurs.length), pct: pct.texte,
        // l'écart entre les moyennes, compté en écarts-types (la moyenne des deux écarts-types)
        taille: f((A.I.moyenne - B.I.moyenne) / ((A.I.et + B.I.et) / 2), 2)
      };
    }
    calcul();
    const ech = { M: cfg.max || 20 };
    let k = 1;
    let choix = null;
    let apparait = null;

    racine.classList.add('w-petit-dejeuner');
    racine.innerHTML = `
      <div class="gq-corps cc-corps">
        <div class="gq-cadre cc-cadre">
          <p class="cc-une">${(cfg.titre || 'Les étudiants qui prennent un petit-déjeuner ont de meilleures notes').replace(/petit-déjeuner/g, '<span class="cc-insecable">$&</span>')}</p>
          <ul class="cc-legendes">
            <li class="cc-legende" data-legende="erreur" hidden><span class="cc-icone-erreur" aria-hidden="true"></span><span>${W.ccInsecable(cfg.legende || 'Barres d’erreur : ± 1 écart-type')}</span></li>
            <li class="cc-legende" data-legende="ligne" hidden><span class="cc-icone-ligne" aria-hidden="true"></span><span>${W.ccInsecable(W.reRemplir(cfg.ligne || 'Tirets : la moyenne avec petit-déjeuner, {m}', { m: f(A.I.moyenne, 2) }))}</span></li>
          </ul>
          <svg class="re-svg gx-svg cc-svg" tabindex="0" role="img"></svg>
          <p class="gx-lecture cc-lecture" aria-live="polite"></p>
        </div>
        <div class="gq-cote">
          <ol class="eq-etapes cc-pd-etapes" aria-label="Étapes">
            ${etapes.map((e, j) => `<li><button type="button" data-aller="${j + 1}" aria-label="Étape ${j + 1}">${j + 1}</button></li>`).join('')}
          </ol>
          <p class="gq-msg cc-pd-msg" aria-live="polite"></p>
          <div class="gq-actions"><button type="button" class="btn primaire" data-suite></button></div>
        </div>
      </div>`;

    const cadre = racine.querySelector('.cc-cadre');
    const svg = racine.querySelector('svg');
    const lecture = racine.querySelector('.cc-lecture');
    const msg = racine.querySelector('.cc-pd-msg');
    const suite = racine.querySelector('[data-suite]');
    const legErreur = racine.querySelector('[data-legende="erreur"]');
    const legLigne = racine.querySelector('[data-legende="ligne"]');
    const graphe = W.ccColonnes(svg, { nomAxe: cfg.axe || 'Note au partiel (sur 20)', unite: '', dec: 2, r: G => (G.etroit ? 3 : 3.8) });

    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }

    function dessiner() {
      const g = choix === null ? null : groupes[choix];
      graphe.dessiner({
        groupes, M: ech.M, pas: W.rePas(ech.M, graphe.G.etroit ? 4 : 8), barres: true, erreur: k >= 2, points: k >= 3, choix,
        bande: choix !== null, ligne: k >= 3 ? A.I.moyenne : null, apparait,
        classePoint: (i, v) => {
          if (g && i === g.i && (v < g.I.bas - 1e-9 || v > g.I.haut + 1e-9)) return 'cc-pt-dehors';
          if (k < 3 || g) return '';
          return i === B.i && v > A.I.moyenne ? 'cc-pt-fort' : 'cc-pt-pale';
        }
      });
      apparait = null;
      svg.setAttribute('aria-label', `Diagramme en barres des moyennes, axe de 0 à ${f(ech.M)}. ` +
        groupes.map(x => `${x.nom} : moyenne ${f(x.I.moyenne, 2)}` + (k >= 2 ? `, barre d'erreur de ${f(x.I.bas, 2)} à ${f(x.I.haut, 2)}` : '') + (k >= 3 ? `, ${x.valeurs.length} notes de ${f(x.I.min)} à ${f(x.I.max)}` : '')).join(' ; ') +
        (k >= 3 ? `. ${auDessus} étudiants sans petit-déjeuner sur ${B.valeurs.length} ont plus de ${f(A.I.moyenne, 2)}` : '') + '. Flèches pour lire chaque barre.');
    }

    function decrire() {
      if (choix === null) { lecture.innerHTML = textes.invite || ''; return; }
      const g = groupes[choix];
      lecture.innerHTML = W.reRemplir(textes.lecture || '', { groupe: g.nom, m: f(g.I.moyenne, 2), et: f(g.I.et, 2), bas: f(g.I.bas, 2), haut: f(g.I.haut, 2), dedans: f(g.I.dedans), n: f(g.valeurs.length) });
    }

    function exposer() {
      racine.dataset.etat = JSON.stringify({
        etape: k, choix, auDessus, pct: pct.texte,
        groupes: groupes.map(g => ({ nom: g.nom, n: g.valeurs.length, moyenne: g.I.moyenne, et: g.I.et, bas: g.I.bas, haut: g.I.haut, dedans: g.I.dedans })),
        legendes: [!legErreur.hidden, !legLigne.hidden], M: ech.M,
        y0: graphe.G.y0, ph: graphe.G.ph, axL: graphe.G.axL, colW: graphe.G.colW,
        nPoints: svg.querySelectorAll('.cc-pt').length, nForts: svg.querySelectorAll('.cc-pt-fort').length, ligne: !!svg.querySelector('.cc-ligne')
      });
    }

    function afficher() {
      const e = etapes[k - 1];
      const modifie = ecart !== ecart0 && k === 3 && textes.regle;
      msg.innerHTML = W.reRemplir(modifie ? textes.regle : e.texte, nombres);
      tiroir.voir(k === 3);
      suite.innerHTML = (e.bouton || (k < 3 ? 'Étape suivante' : 'Recommencer')) + (k < 3 ? FLECHE : '');
      legErreur.hidden = k < 2;
      legLigne.hidden = k < 3;
      racine.querySelectorAll('[data-aller]').forEach(b => {
        const j = +b.dataset.aller;
        b.classList.toggle('faite', j < k);
        if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      dessiner();
      decrire();
      exposer();
    }

    function aller(j) {
      // Hors de la dernière étape, les textes décrivent les données de départ : on les remet
      if (j < 3 && ecart !== ecart0) { ecart = ecart0; calcul(); reglage.poser(ecart); }
      if (j > k) apparait = j === 2 ? 'erreur' : j === 3 ? 'points' : null;
      k = j;
      afficher();
    }

    suite.addEventListener('click', () => {
      if (k < 3) aller(k + 1);
      else { choix = null; aller(1); }
    });
    racine.querySelector('.cc-pd-etapes').addEventListener('click', e => {
      const b = e.target.closest('[data-aller]');
      if (b) aller(+b.dataset.aller);
    });
    svg.addEventListener('click', ev => {
      const i = graphe.colonne(ev);
      if (i < 0) return;
      choix = i;
      dessiner(); decrire(); exposer();
    });
    svg.addEventListener('keydown', ev => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (!d && ev.key !== 'Home' && ev.key !== 'End') return;
      ev.preventDefault();
      const n = groupes.length;
      if (ev.key === 'Home') choix = 0;
      else if (ev.key === 'End') choix = n - 1;
      else choix = choix === null ? (d > 0 ? 0 : n - 1) : Math.max(0, Math.min(n - 1, choix + d));
      dessiner(); decrire(); exposer();
    });

    // Le tiroir : l'écart entre les deux moyennes, de 0 à 4 points (le premier groupe ne bouge pas)
    function regler(e) { ecart = e; calcul(); afficher(); }
    const tiroir = W.tiroir(racine, { remettre() { reglage.poser(ecart0); regler(ecart0); } });
    const reglage = W.tiroirCurseur(tiroir.corps, {
      libelle: 'Écart entre les deux moyennes', min: 0, max: 4, pas: 0.2, valeur: ecart0, format: v => `${f(v, 1)}\u00a0point${v >= 2 ? 's' : ''}`, change: regler
    });
    graphe.geometrie(largeurUtile(cadre));
    afficher();
    W.veSuivreLargeur(cadre, () => { graphe.geometrie(largeurUtile(cadre)); dessiner(); exposer(); });
  };
})();
