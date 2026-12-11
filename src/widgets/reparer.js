/* « reparer » : le graphique mal fait d'un camarade, qui veut montrer quel groupe de l'étude sur la
   musique a été le plus rapide (valeurs du tableau du glossaire). Il a quatre défauts, chacun dans une
   zone que l'on touche (ou que l'on atteint au clavier) :
     - le titre : les barres montrent les écarts-types, qui ne répondent pas à la question (pertinent) ;
     - l'axe vertical : des nombres sans nom ni unité (clair) ;
     - les barres : trois couleurs, mais rien ne dit quel groupe est lequel (clair) ;
     - le tableau collé sous le graphique : il répète les valeurs du rapport et des barres (sans redondance).
   Après avoir touché une zone, l'étudiant choisit le critère en défaut (clair, pertinent, sans
   redondance), lit le retour, et le défaut est corrigé sous ses yeux. La fidélité et l'axe qui ne part
   pas de 0 sont laissés à « Dans la vie de tous les jours » : ici, l'axe part toujours de 0.

   Contenu (dans le fichier de la notion) : le message de chaque zone, et celui de la fin.
     <div data-widget="reparer" data-config='{"id": "reparer"}'>
       <p data-cas="titre">…</p> <p data-cas="axe">…</p> <p data-cas="couleurs">…</p>
       <p data-cas="tableau">…</p> <p data-cas="fin">…</p>
     </div>
   Réglages facultatifs (sinon les valeurs ci-dessous, dans DEFAUT) : "question", "groupes", "moyennes",
   "ecarts", "effectifs", "titreFaux", "titreJuste", "axeFaux", "axeJuste". */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const DEFAUT = {
    question: 'Quel groupe a été le plus rapide ?',
    groupes: ['Aucune musique', 'Musique classique', 'Musique rock'],
    moyennes: [520, 490, 560],
    ecarts: [80, 75, 85],
    effectifs: [30, 30, 30],
    titreFaux: 'Écart-type des temps de réaction',
    titreJuste: 'Temps de réaction moyen selon la musique',
    axeFaux: 'Écart-type (ms)',
    axeJuste: 'Temps de réaction moyen (ms)'
  };
  const ZONES = [
    { id: 'titre', nom: 'Le titre', critere: 'pertinent' },
    { id: 'axe', nom: 'L’axe vertical', critere: 'clair' },
    { id: 'couleurs', nom: 'Les barres', critere: 'clair' },
    { id: 'tableau', nom: 'Le tableau sous le graphique', critere: 'redondance' }
  ];
  const CRITERES = [
    { id: 'clair', lib: 'Clair', manque: 'il manquait de clarté' },
    { id: 'pertinent', lib: 'Pertinent', manque: 'il n’était pas pertinent' },
    { id: 'redondance', lib: 'Sans redondance', manque: 'il était redondant' }
  ];
  const MESSAGES = {
    titre: 'Pour savoir qui a été le plus rapide, il faut comparer les moyennes.',
    axe: 'Sans nom ni unité, on ne sait pas ce que mesurent ces nombres.',
    couleurs: 'Rien ne disait quelle couleur correspondait à quel groupe.',
    tableau: 'Ce tableau répétait les valeurs déjà données.',
    fin: 'Le graphique est réparé.'
  };

  W.reparer = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const D = Object.assign({}, DEFAUT, cfg);
    const textes = Object.assign({}, MESSAGES, W.reTextes(racine));
    const uid = 'rp-' + Math.random().toString(36).slice(2, 7);
    const corriges = new Set();
    const reponses = {};
    let choisie = null;

    racine.classList.add('w-reparer');
    racine.innerHTML = `
      <p class="re-rp-question-posee"><span class="re-etiquette">Sa question</span>${D.question}</p>
      <div class="re-rp-corps">
        <div class="re-rp-figure"><svg class="re-svg re-rp-svg" role="group" aria-label="Le graphique à réparer"></svg></div>
        <div class="re-rp-cote">
          <div class="re-rp-panneau">
            <p class="re-rp-aide">Touchez une partie du graphique qui pose problème.</p>
            <div class="re-rp-critere" hidden>
              <p class="re-rp-consigne" id="${uid}-c"><strong class="re-rp-zone-nom"></strong>. Quel critère n’est pas respecté ?</p>
              <div class="re-rp-choix" role="group" aria-labelledby="${uid}-c">
                ${CRITERES.map(c => `<button type="button" class="btn secondaire" data-critere="${c.id}">${c.lib}</button>`).join('')}
              </div>
            </div>
            <div class="re-rp-retour" aria-live="polite"></div>
          </div>
          <div class="re-rp-bas">
            <ol class="re-rp-points" aria-hidden="true">${ZONES.map(() => '<li></li>').join('')}</ol>
            <span class="re-rp-compte"></span>
            <button type="button" class="btn-lien" data-recommencer hidden>Recommencer</button>
          </div>
        </div>
      </div>`;

    const boite = racine.querySelector('.re-rp-figure');
    const svg = boite.querySelector('svg');
    const aide = racine.querySelector('.re-rp-aide');
    const blocCritere = racine.querySelector('.re-rp-critere');
    const nomZone = racine.querySelector('.re-rp-zone-nom');
    const retour = racine.querySelector('.re-rp-retour');
    const compte = racine.querySelector('.re-rp-compte');
    const points = [...racine.querySelectorAll('.re-rp-points li')];
    const recommencer = racine.querySelector('[data-recommencer]');
    const G = {};
    const E = {};   // éléments du graphique, mis à jour sans tout redessiner (pour garder les transitions)

    const pertinent = () => corriges.has('titre');
    const valeurs = () => (pertinent() ? D.moyennes : D.ecarts);
    const hautAxe = () => { const m = Math.max(...valeurs()); const p = W.rePas(m, 6); return { p, haut: Math.ceil(m / p - 1e-9) * p }; };

    // Un nom trop long pour sa place passe sur deux lignes
    function ecrire(t, texte, largeur) {
      t.textContent = texte;
      if (t.getComputedTextLength() <= largeur || !texte.includes(' ')) return 1;
      const mots = texte.split(' ');
      let mieux = 1;
      let ecart = Infinity;
      for (let i = 1; i < mots.length; i++) {
        const d = Math.abs(mots.slice(0, i).join(' ').length - mots.slice(i).join(' ').length);
        if (d < ecart) { ecart = d; mieux = i; }
      }
      t.textContent = '';
      const x = t.getAttribute('x');
      // (l'espace en fin de première ligne garde les deux mots séparés pour les lecteurs d'écran)
      [mots.slice(0, mieux).join(' ') + ' ', mots.slice(mieux).join(' ')].forEach((l, j) => {
        el('tspan', { x, dy: j ? '1.2em' : '0' }, t).textContent = l;
      });
      return 2;
    }

    function construire() {
      svg.textContent = '';
      const w = Math.max(260, Math.round(boite.clientWidth || 600));
      const etroit = w < 460;
      G.w = w;
      G.px = etroit ? 12 : 22;
      G.xL = G.px + (etroit ? 34 : 44);
      G.xR = w - G.px;
      // Le titre passe sur deux lignes s'il est trop long (petit écran) : le graphique descend d'autant
      E.titre = el('text', { class: 're-rp-titre', x: w / 2, y: 30 }, svg);
      const lignes = Math.max(...[D.titreFaux, D.titreJuste].map(t => ecrire(E.titre, t, w - 2 * G.px - 8)));
      G.decal = (lignes - 1) * 18;
      G.yP = 84 + G.decal;
      G.hP = etroit ? 150 : 180;
      G.yB = G.yP + G.hP;
      G.slot = (G.xR - G.xL) / 3;
      G.lb = Math.min(G.slot * 0.52, 96);
      G.yT = G.yB + 58;
      G.ligneT = 23;
      G.hAvec = G.yT + 4 * G.ligneT + 14;
      G.hSans = G.yB + 46;
      const xc = i => G.xL + G.slot * (i + 0.5);

      E.fond = el('rect', { class: 're-rp-fond', x: 0, y: 0, width: w, height: G.hAvec }, svg);
      svg.insertBefore(E.fond, svg.firstChild);
      E.axeNom = el('text', { class: 're-rp-axe-nom', x: G.px, y: G.yP - 26 }, svg);
      E.grille = el('g', { class: 're-rp-grille' }, svg);
      el('line', { class: 're-axe-ligne', x1: G.xL, x2: G.xR, y1: G.yB, y2: G.yB }, svg);
      E.barres = D.groupes.map((g, i) => el('rect', { class: 're-rp-barre re-rp-c' + (i + 1), x: xc(i) - G.lb / 2, y: G.yP, width: G.lb, height: G.hP, rx: 5 }, svg));
      E.vals = D.groupes.map((g, i) => el('text', { class: 're-rp-val', x: 0, y: 0 }, svg));
      E.noms = D.groupes.map((g, i) => {
        const t = el('text', { class: 're-rp-nom', x: xc(i), y: G.yB + 20 }, svg);
        ecrire(t, g, G.slot - 6);
        return t;
      });
      // Le tableau collé sous le graphique (copie de celui du rapport)
      E.tableau = el('g', { class: 're-rp-tableau' }, svg);
      // Le tableau garde une largeur raisonnable sur les grands écrans, centré sous le graphique
      const tw = Math.min(w - 2 * G.px, 520);
      const x0 = (w - tw) / 2;
      G.tx = x0;
      G.tw = tw;
      const cols = etroit ? [x0 + 6, x0 + tw - 100, x0 + tw - 56, x0 + tw - 18] : [x0 + 12, x0 + tw - 180, x0 + tw - 104, x0 + tw - 34];
      const ent = ['Condition', 'M (ms)', 'ET', 'N'];
      el('rect', { class: 're-rp-t-cadre', x: x0, y: G.yT - 6, width: tw, height: 4 * G.ligneT + 10, rx: 8 }, E.tableau);
      ent.forEach((t, j) => { el('text', { class: 're-rp-t-ent' + (j ? ' re-num' : ''), x: cols[j], y: G.yT + 12 }, E.tableau).textContent = t; });
      el('line', { class: 're-rp-t-trait', x1: x0 + 6, x2: x0 + tw - 6, y1: G.yT + G.ligneT - 4, y2: G.yT + G.ligneT - 4 }, E.tableau);
      D.groupes.forEach((g, i) => {
        const y = G.yT + 12 + (i + 1) * G.ligneT;
        [g, f(D.moyennes[i]), f(D.ecarts[i]), f(D.effectifs[i])].forEach((t, j) => {
          el('text', { class: 're-rp-t-cel' + (j ? ' re-num' : ''), x: cols[j], y }, E.tableau).textContent = t;
        });
      });

      // Les zones à toucher, par-dessus tout le reste
      // (rectangles qui ne se chevauchent pas : le nom de l'axe, une fois écrit, reste hors des zones)
      const cadres = {
        titre: [G.px - 4, 4, w - 2 * G.px + 8, 40 + G.decal],
        axe: [Math.max(2, G.px - 10), G.yP - 14, G.xL + 2 - Math.max(2, G.px - 10), G.hP + 28],
        couleurs: [G.xL + 6, G.yP - 14, G.xR - G.xL - 2, G.hP + 14 + 46],
        tableau: [G.tx - 4, G.yT - 10, G.tw + 8, 4 * G.ligneT + 18]
      };
      E.zones = {};
      ZONES.forEach(z => {
        const [x, y, lw, lh] = cadres[z.id];
        const g = el('g', { class: 're-zone', 'data-zone': z.id, role: 'button', tabindex: 0, 'aria-label': z.nom }, svg);
        el('rect', { class: 're-zone-cadre', x, y, width: lw, height: lh, rx: 10 }, g);
        E.zones[z.id] = g;
      });
    }

    function maj() {
      const { p, haut } = hautAxe();
      const v = valeurs();
      const quoi = pertinent() ? 'moy' : 'et';
      const titre = pertinent() ? D.titreJuste : D.titreFaux;
      ecrire(E.titre, titre, G.w - 2 * G.px - 8);
      E.axeNom.textContent = pertinent() ? D.axeJuste : D.axeFaux;
      E.axeNom.classList.toggle('re-visible', corriges.has('axe'));
      E.grille.textContent = '';
      for (let t = 0; t <= haut + 1e-9; t += p) {
        const y = G.yB - t / haut * G.hP;
        if (t > 0) el('line', { class: 're-rp-ligne', x1: G.xL, x2: G.xR, y1: y, y2: y }, E.grille);
        el('text', { class: 're-rp-grad', x: G.xL - 8, y: y + 4 }, E.grille).textContent = f(t);
      }
      E.barres.forEach((b, i) => {
        b.style.transform = `scaleY(${(v[i] / haut).toFixed(4)})`;
        b.classList.toggle('re-rp-une', corriges.has('couleurs'));
        b.classList.toggle('re-rp-moy', quoi === 'moy');
      });
      E.vals.forEach((t, i) => {
        t.textContent = f(v[i]);
        t.style.transform = `translate(${(G.xL + G.slot * (i + 0.5)).toFixed(1)}px, ${(G.yB - v[i] / haut * G.hP - 8).toFixed(1)}px)`;
      });
      E.noms.forEach(t => t.classList.toggle('re-visible', corriges.has('couleurs')));
      const avecTableau = !corriges.has('tableau');
      E.tableau.classList.toggle('re-retire', !avecTableau);
      svg.setAttribute('width', G.w);
      // Le tableau s'efface en fondu (0,35 s, dans style.css) : le graphique ne raccourcit qu'ensuite, sans le couper
      const hauteur = () => {
        const h = corriges.has('tableau') ? G.hSans : G.hAvec;
        svg.setAttribute('viewBox', `0 0 ${G.w} ${h}`);
        svg.setAttribute('height', h);
        E.fond.setAttribute('height', h);
      };
      if (avecTableau || svg.classList.contains('re-sans-transition') || W.reReduit()) hauteur(); else setTimeout(hauteur, 350);
      ZONES.forEach(z => {
        const g = E.zones[z.id];
        const fait = corriges.has(z.id);
        g.classList.toggle('re-corrige', fait);
        g.classList.toggle('re-choisie', choisie === z.id);
        g.style.display = z.id === 'tableau' && fait ? 'none' : '';
        g.setAttribute('aria-label', z.nom + (fait ? ', corrigé' : ''));
        if (fait) { g.setAttribute('aria-disabled', 'true'); g.setAttribute('tabindex', '-1'); } else { g.removeAttribute('aria-disabled'); g.setAttribute('tabindex', '0'); }
      });
      const n = corriges.size;
      compte.textContent = `Défauts corrigés : ${n} sur ${ZONES.length}`;
      points.forEach((li, i) => { li.className = i < n ? 'fait' : ''; });
      recommencer.hidden = n < ZONES.length;
      aide.hidden = !!choisie || n === ZONES.length;
      blocCritere.hidden = !choisie;
      racine.dataset.etat = JSON.stringify({ corriges: [...corriges], choisie, reponses, valeurs: v, haut, pas: p, titre, axe: corriges.has('axe') ? E.axeNom.textContent : '', tableau: avecTableau });
    }

    function choisir(id) {
      if (corriges.has(id)) return;
      choisie = id;
      nomZone.textContent = ZONES.find(z => z.id === id).nom;
      retour.innerHTML = '';
      retour.className = 're-rp-retour';
      maj();
      blocCritere.querySelector('button').focus({ preventScroll: true });
    }

    function repondre(critere) {
      if (!choisie) return;
      const z = ZONES.find(x => x.id === choisie);
      const c = CRITERES.find(x => x.id === z.critere);
      const juste = critere === z.critere;
      reponses[z.id] = critere;
      corriges.add(z.id);
      choisie = null;
      const fin = corriges.size === ZONES.length;
      const bons = ZONES.filter(x => reponses[x.id] === x.critere).length;
      retour.className = 're-rp-retour ' + (juste ? 're-ok' : 're-ko');
      retour.innerHTML = `<p><strong>${juste ? 'Bien vu, ' + c.manque + '.' : 'Pas tout à fait. Ici, ' + c.manque + '.'}</strong> ${textes[z.id] || ''}</p>`
        + (fin ? `<p class="re-rp-fin">${textes.fin || ''} <strong>Bon critère trouvé ${bons}\u00a0fois sur\u00a0${ZONES.length}.</strong></p>` : '');
      maj();
      // Un bref éclair vert sur la zone réparée (une seule fois, retiré à la fin)
      const zr = E.zones[z.id];
      zr.classList.add('re-flash');
      zr.addEventListener('animationend', () => zr.classList.remove('re-flash'), { once: true });
      // Le clavier repart vers le défaut suivant, ou vers « Recommencer »
      const suivant = ZONES.find(x => !corriges.has(x.id));
      if (suivant) E.zones[suivant.id].focus({ preventScroll: true });
      else recommencer.focus({ preventScroll: true });
    }

    svg.addEventListener('click', e => {
      const g = e.target.closest('.re-zone');
      if (g) choisir(g.dataset.zone);
    });
    svg.addEventListener('keydown', e => {
      const g = e.target.closest('.re-zone');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choisir(g.dataset.zone); }
    });
    blocCritere.addEventListener('click', e => {
      const b = e.target.closest('[data-critere]');
      if (b) repondre(b.dataset.critere);
    });
    recommencer.addEventListener('click', () => {
      corriges.clear();
      Object.keys(reponses).forEach(k => delete reponses[k]);
      choisie = null;
      retour.innerHTML = '';
      retour.className = 're-rp-retour';
      maj();
      E.zones.titre.focus({ preventScroll: true });
    });

    function redessiner() {
      svg.classList.add('re-sans-transition');
      construire();
      maj();
      void svg.getBoundingClientRect();
      requestAnimationFrame(() => svg.classList.remove('re-sans-transition'));
    }
    redessiner();
    W.veSuivreLargeur(boite, redessiner);
  };
})();
