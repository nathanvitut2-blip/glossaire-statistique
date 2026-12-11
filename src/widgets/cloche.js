/* « cloche » : une loi normale réglable, sur une variable concrète (QI, taille, sommeil). Deux poignées sur la
   courbe règlent la moyenne (le sommet) (la cloche se déplace) et l'écart-type (l'épaule, à un écart-type : la cloche s'étale et s'aplatit, ou se
   resserre et monte : son aire reste la même, l'échelle verticale ne change pas). Trois boutons montrent
   la bande « moyenne ± 1, 2 ou 3 écarts-types », avec ses bornes dans l'unité de la variable et la part
   des valeurs qu'elle contient : environ 68 %, 95 % et 99,7 %, quels que soient les réglages.
   Couleurs : la courbe en bleu, la moyenne en orange, les bandes en violet (comme l'écart-type dans
   « Variance et écart-type »).

   Contenu (dans le fichier de la notion) : la consigne, sous les réglages.
     <div data-widget="cloche" data-config='{"id": "cloche"}'>
       <p data-cas="aide">Consigne</p>
     </div>
   Réglages facultatifs : "variable" (« qi », « taille » ou « sommeil », la variable de départ), "bande"
   (1, 2 ou 3, la bande de départ).
   Les variables (nom, unité, moyenne et écart-type de départ, bornes des poignées, phrase) se modifient
   ici, dans VARIABLES. L'axe va de la plus petite moyenne moins trois fois le plus grand écart-type à la
   plus grande moyenne plus trois fois le plus grand écart-type. Dans « phrase », {pct}, {bas} et {haut}
   sont remplacés. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const VARIABLES = {
    qi: { lib: 'QI', titre: 'Le QI d’adultes', unite: '', moy: 100, et: 15, moyMin: 85, moyMax: 115, etMin: 10, etMax: 20, pas: 1, dec: 0, phrase: 'Environ {pct} des QI sont entre {bas} et {haut}.' },
    taille: { lib: 'Taille', titre: 'La taille de femmes adultes, en cm', unite: 'cm', moy: 165, et: 7, moyMin: 155, moyMax: 175, etMin: 4, etMax: 9, pas: 1, dec: 0, phrase: 'Environ {pct} des tailles sont entre {bas} et {haut} cm.' },
    sommeil: { lib: 'Sommeil', titre: 'Une nuit de sommeil d’étudiants, en heures', unite: 'h', moy: 7, et: 1, moyMin: 6, moyMax: 8, etMin: 0.5, etMax: 1.5, pas: 0.1, dec: 1, phrase: 'Environ {pct} des nuits durent entre {bas} et {haut} h.' }
  };
  const BANDES = [1, 2, 3];
  const DEFAUT_AIDE = 'Attrapez le sommet de la cloche pour la déplacer, ou son épaule pour l’étaler. La cloche se déplace, s’étale ou se resserre, mais son aire reste la même, et les pourcentages aussi.';

  W.cloche = function (racine, cfg) {
    const el = W.svg;
    const uid = 'cl-' + Math.random().toString(36).slice(2, 7);
    let cle = VARIABLES[cfg.variable] ? cfg.variable : 'qi';
    let k = BANDES.includes(cfg.bande) ? cfg.bande : 1;
    let v = VARIABLES[cle];
    let moy = v.moy;
    let et = v.et;
    const aideP = racine.querySelector(':scope > [data-cas="aide"]');
    const aide = aideP ? aideP.innerHTML : DEFAUT_AIDE;

    racine.classList.add('w-cloche', 'w-dr');
    racine.innerHTML = `
      <div class="no-cl-haut">
        <div class="seg eq-seg no-cl-variables" role="radiogroup" aria-label="Variable">
          ${Object.keys(VARIABLES).map(c => `<button type="button" role="radio" data-valeur="${c}" aria-checked="${c === cle}">${VARIABLES[c].lib}</button>`).join('')}
        </div>
        <p class="no-cl-titre"></p>
      </div>
      <div class="no-graphe"><svg class="no-svg" role="img"></svg></div>
      <p class="no-cl-phrase"></p>
      <div class="no-cl-bas">
        <div class="no-cl-reglage no-r-moy">
          <div class="reglage-tete"><span>Moyenne</span><output></output></div>
        </div>
        <div class="no-cl-reglage no-r-et">
          <div class="reglage-tete"><span>Écart-type</span><output></output></div>
        </div>
        <div class="no-cl-bandes">
          <span class="no-cl-bandes-lib" id="${uid}-b">Bande autour de la moyenne</span>
          <div class="seg eq-seg no-seg-bandes" role="radiogroup" aria-labelledby="${uid}-b">
            ${BANDES.map(b => `<button type="button" role="radio" data-valeur="${b}" aria-checked="${b === k}"><strong>± ${b}</strong><small class="no-insecable">écart${b > 1 ? 's' : ''}-type${b > 1 ? 's' : ''}</small></button>`).join('')}
          </div>
        </div>
      </div>
      <p class="w-aide">${aide}</p>
      <p class="sr-only" aria-live="polite"></p>`;

    const boite = racine.querySelector('.no-graphe');
    const svg = boite.querySelector('svg');
    const titre = racine.querySelector('.no-cl-titre');
    const phrase = racine.querySelector('.no-cl-phrase');
    const annonce = racine.querySelector('[aria-live]');
    const [sortieMoy, sortieEt] = racine.querySelectorAll('output');

    const f = x => W.noFmt(x, v.dec);
    const u = x => (v.unite ? `${f(x)} ${v.unite}` : f(x));
    const axe = () => [v.moyMin - 3 * v.etMax, v.moyMax + 3 * v.etMax];

    function regler() {
      titre.textContent = v.titre;
    }
    let versX = x => x;   // px → valeur de l'axe, mis à jour à chaque dessin

    let attente = 0;
    function dessiner(annoncer) {
      const foc = svg.contains(document.activeElement) ? document.activeElement.dataset.h : null;
      svg.textContent = '';
      const w = Math.max(260, Math.round(boite.clientWidth || 600));
      const etroit = w < 420;
      const px = etroit ? 14 : 26;
      const [min, max] = axe();
      const yTop = 64;
      const hp = etroit ? 150 : 200;
      const yAxe = yTop + hp;
      const h = yAxe + 32;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      const X = x => px + (x - min) / (max - min) * (w - 2 * px);
      versX = p => min + (p - px) / (w - 2 * px) * (max - min);
      G.w = w; G.h = h;
      // Échelle verticale fixe : la cloche la plus étroite touche presque le haut
      const dMax = W.noDensite(0, 0, v.etMin);
      const Y = d => yAxe - d / dMax * hp * 0.97;
      const dens = x => W.noDensite(x, moy, et);
      const lo = moy - k * et;
      const hi = moy + k * et;
      const pct = W.noPct(W.noPart(lo, hi, moy, et));

      // Toute l'aire sous la courbe (100 %), puis les bandes, de la plus large à la plus étroite
      const gZones = el('g', { class: 'no-zones' }, svg);
      const zone = (a, b, classe) => {
        const aa = Math.max(min, a);
        const bb = Math.min(max, b);
        const d = `M${X(aa).toFixed(1)} ${yAxe}` + W.noChemin(dens, aa, bb, X, Y, 90).replace(/^M/, 'L') + `L${X(bb).toFixed(1)} ${yAxe}Z`;
        return el('path', { class: classe, d }, gZones);
      };
      zone(min, max, 'no-aire');
      for (let j = k; j >= 1; j--) zone(moy - j * et, moy + j * et, 'no-bande no-b' + j).dataset.j = j;

      // Bornes de la bande choisie, et flèche de cote au-dessus avec le pourcentage
      const gL = el('g', { class: 'no-lignes' }, svg);
      const yFl = 42;
      [lo, hi].forEach(x => { if (x >= min && x <= max) el('line', { class: 'no-l-borne', x1: X(x), x2: X(x), y1: yFl, y2: yAxe }, gL); });
      const xa = X(Math.max(min, lo));
      const xb = X(Math.min(max, hi));
      el('path', { class: 'no-cote', d: `M${xa + 1} ${yFl}H${xb - 1}M${xa + 7} ${yFl - 4.5}L${xa + 1} ${yFl}L${xa + 7} ${yFl + 4.5}M${xb - 7} ${yFl - 4.5}L${xb - 1} ${yFl}L${xb - 7} ${yFl + 4.5}` }, gL);
      el('line', { class: 'no-l-moy', x1: X(moy), x2: X(moy), y1: 24, y2: yAxe }, gL);

      // La courbe
      el('path', { class: 'no-courbe', d: W.noChemin(dens, min, max, X, Y, 240) }, svg);
      // Poignées à attraper : le sommet déplace la moyenne, l'épaule (moyenne + 1 écart-type) règle l'écart-type
      W.drPoignee(svg, X(moy), Y(dens(moy)), 'moy', 'Moyenne', moy, v.moyMin, v.moyMax, true);
      W.drPoignee(svg, X(moy + et), Y(dens(moy + et)), 'et', 'Écart-type', et, v.etMin, v.etMax, true).classList.add('no-poignee-et');
      if (foc) svg.querySelector(`[data-h="${foc}"]`).focus();

      // Axe : graduations fixes, discrètes ; les bornes de la bande en violet sur la même rangée
      const gAxe = el('g', { class: 'no-axe' }, svg);
      const libs = W.noAxe(gAxe, { X, min, max, y: yAxe, w });
      const gLib = el('g', { class: 'no-libs' }, svg);
      const pa = W.noPastille(gLib, X(lo), yAxe + 5, f(lo), 'no-p-borne', w);
      const pb = W.noPastille(gLib, X(hi), yAxe + 5, f(hi), 'no-p-borne', w);
      W.noEcarter(pa, pb, X(moy), w);
      libs.forEach(l => {
        const demi = (l.t.getComputedTextLength() || 20) / 2;
        if ([pa, pb].some(p => l.x + demi + 3 > p.x0 && l.x - demi - 3 < p.x1)) l.t.remove();
      });
      W.noPastille(gLib, X(moy), 4, `Moyenne ${u(moy)}`, 'no-p-moy', w);
      W.noPastille(gLib, (xa + xb) / 2, yFl - 10.5, pct, 'no-p-pct', w);

      // Textes
      const rem = { pct, bas: f(lo), haut: f(hi) };
      const html = { pct: `<strong class="no-c-pct">${pct}</strong>`, bas: `<strong class="no-c-borne">${f(lo)}</strong>`, haut: `<strong class="no-c-borne">${f(hi)}</strong>` };
      const texte = v.phrase.replace(/\{(\w+)\}/g, (m, c) => (c in rem ? rem[c] : m));
      phrase.innerHTML = v.phrase.replace(/\{(\w+)\}/g, (m, c) => (c in html ? html[c] : m));
      svg.setAttribute('aria-label', `${v.titre}. Courbe en cloche de moyenne ${u(moy)} et d’écart-type ${u(et)}. ${texte}`);
      racine.dataset.etat = JSON.stringify({ variable: cle, moy, et, k, lo: +lo.toFixed(6), hi: +hi.toFixed(6), pct, xMoy: X(moy), pic: Y(dens(moy)) });
      sortieMoy.textContent = u(moy);
      sortieEt.textContent = u(et);
      // Annonce aux lecteurs d'écran, seulement après un réglage (pas au chargement)
      if (annoncer !== true) return;
      clearTimeout(attente);
      attente = setTimeout(() => { annonce.textContent = texte; }, 450);
    }

    W.eqSeg(racine.querySelector('.no-cl-variables'), c => {
      cle = c;
      v = VARIABLES[c];
      moy = v.moy;
      et = v.et;
      regler();
      dessiner(true);
    });
    W.eqSeg(racine.querySelector('.no-seg-bandes'), b => { k = +b; dessiner(true); });
    const G = { w: 600, h: 300 };
    const borne = (x, a, b) => Math.min(b, Math.max(a, Math.round(x / v.pas) * v.pas));
    W.drEcouter(svg, G, p => versX(p), c => (c === 'moy' ? moy : moy + et), (c, x) => {
      if (c === 'moy') moy = borne(x, v.moyMin, v.moyMax);
      else et = borne(x - moy, v.etMin, v.etMax);
      dessiner(true);
    }, () => v.pas, true);

    regler();
    dessiner();
    W.veSuivreLargeur(boite, () => dessiner());
  };
})();
