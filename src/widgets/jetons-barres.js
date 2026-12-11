/* « jetons-barres » : des réponses individuelles à une question nominale (une par jeton) arrivent en
   vrac. Un bouton les range : les jetons s'empilent par catégorie, chaque jeton comptant pour une
   personne, et la hauteur de chaque pile est l'effectif de la catégorie. Un second bouton change les
   piles en barres, séparées les unes des autres. Ensuite :
     - « Effectifs / Pourcentages » change les graduations et les valeurs, pas la forme des barres
       (une proportion est l'effectif divisé par le total, les barres gardent donc la même hauteur) ;
     - « Trier » range les barres de la plus haute à la plus basse, ce qui est permis pour une
       variable nominale, puis les remet dans l'ordre du questionnaire ;
     - le tiroir « Modifier les données » (avec les barres) ajoute ou retire des étudiants dans une
       catégorie : un pourcentage dépend du total.
   L'axe vertical part de 0. Les pourcentages ont une décimale au plus ; si, arrondis, ils ne font pas
   exactement 100 %, une note le dit.

   Contenu (dans le fichier de la notion) :
     <div data-widget="jetons-barres" data-config='{"id": "…", "question": "…", "unite": "étudiants",
          "categories": ["À pied", "Tram", …], "courts": ["Pied", "Tram", …], "effectifs": [7, 9, …]}'>
       <p data-cas="depart">…</p> <p data-cas="ranges">…</p> <p data-cas="barres">…</p>
       <p data-cas="pourcentages">…</p> <p data-cas="effectifs">…</p> <p data-cas="tri">…</p>
       <p data-cas="questionnaire">…</p>
       <p data-cas="total">…</p>
     </div>
   Les catégories sont dans l'ordre du questionnaire. "courts" (facultatif) donne le nom écrit sur un
   jeton quand le nom entier n'y tient pas. Dans le message « pourcentages », {n}, {total}, {pct} et
   {categorie} sont remplacés par l'effectif, le total, le pourcentage et le nom de la plus grande
   catégorie. Les couleurs des catégories sont dans 06-qualitatives.js. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W['jetons-barres'] = function (racine, cfg) {
    const f = W.reFmt;
    const textes = W.reTextes(racine);
    const noms = cfg.categories || [];
    const courts = cfg.courts || noms;
    const eff = (cfg.effectifs || []).map(Number);
    const K = noms.length;
    if (!K || eff.length !== K) return;
    const base = eff.slice();   // les données de départ
    const unite = cfg.unite || 'personnes';
    let N, pcts, somme, iMax, ordreTri;
    function calcul() {
      N = eff.reduce((a, b) => a + b, 0);
      pcts = eff.map(n => W.gqPct(n, N));
      somme = W.gqSommeAffichee(eff, N);
      iMax = eff.indexOf(Math.max(...eff));
      // Ordre du questionnaire, ou de la plus haute barre à la plus basse (à égalité, l'ordre du questionnaire)
      ordreTri = [...noms.keys()].sort((a, b) => eff[b] - eff[a] || a - b);
    }
    calcul();
    const uid = 'jb-' + Math.random().toString(36).slice(2, 7);
    let graine = 7;
    let jetons = [];            // { c (catégorie), rang (dans sa pile), el }
    let etat = 'vrac';
    let mode = 'effectifs';
    let tri = false;
    const G = {};

    racine.classList.add('w-jetons-barres');
    racine.innerHTML = `
      <div class="gq-corps">
        <div class="gq-cadre">
          <p class="gq-cadre-titre">« ${cfg.question || ''} » · <span data-total>${N}</span>&nbsp;réponses</p>
          <div class="gq-jb-scene" data-etat="vrac" role="img">
            <p class="gq-jb-axe-nom" aria-hidden="true"></p>
            <div class="gq-jb-grads" data-mode="effectifs" aria-hidden="true"></div>
            <div class="gq-jb-grads" data-mode="pourcentages" aria-hidden="true"></div>
            <div class="gq-jb-barres" aria-hidden="true"></div>
            <div class="gq-jb-jetons" aria-hidden="true"></div>
            <div class="gq-jb-noms" aria-hidden="true"></div>
          </div>
          <p class="gq-note" hidden></p>
        </div>
        <div class="gq-cote">
          <div class="gq-actions"><button type="button" class="btn primaire" data-etape>Ranger les réponses</button></div>
          <div class="gq-reglages" hidden>
            <div class="gq-reglage">
              <span class="gq-lib" id="${uid}-mode">Hauteur des barres</span>
              <div class="seg eq-seg gq-seg" role="radiogroup" aria-labelledby="${uid}-mode">
                <button type="button" role="radio" data-valeur="effectifs" aria-checked="true">Effectifs</button>
                <button type="button" role="radio" data-valeur="pourcentages" aria-checked="false">Pourcentages</button>
              </div>
            </div>
            <button type="button" class="gq-bascule" data-tri aria-pressed="false"><span class="gq-interrupteur" aria-hidden="true"></span>Trier de la plus haute à la plus basse</button>
          </div>
          <p class="gq-msg" aria-live="polite"></p>
          <button type="button" class="btn-lien gq-recommencer" data-melanger hidden>Mélanger les réponses</button>
        </div>
      </div>`;

    const scene = racine.querySelector('.gq-jb-scene');
    const axeNom = racine.querySelector('.gq-jb-axe-nom');
    const grads = { effectifs: racine.querySelector('[data-mode="effectifs"]'), pourcentages: racine.querySelector('[data-mode="pourcentages"]') };
    const boiteBarres = racine.querySelector('.gq-jb-barres');
    const boiteJetons = racine.querySelector('.gq-jb-jetons');
    const boiteNoms = racine.querySelector('.gq-jb-noms');
    const note = racine.querySelector('.gq-note');
    const bouton = racine.querySelector('[data-etape]');
    const reglages = racine.querySelector('.gq-reglages');
    const basculeTri = racine.querySelector('[data-tri]');
    const msg = racine.querySelector('.gq-msg');
    const melanger = racine.querySelector('[data-melanger]');

    // Les barres, leurs valeurs et les noms des catégories : un élément par catégorie
    const barres = noms.map((nom, c) => {
      const b = document.createElement('div');
      b.className = 'gq-jb-barre ' + W.gqCouleur(nom, c);
      boiteBarres.appendChild(b);
      const v = document.createElement('span');
      v.className = 'gq-jb-val';
      boiteBarres.appendChild(v);
      const n = document.createElement('span');
      n.className = 'gq-jb-nom';
      n.textContent = nom;
      boiteNoms.appendChild(n);
      return { b, v, n };
    });

    // Les réponses, mélangées (toujours le même mélange pour une graine donnée)
    function creerJetons() {
      boiteJetons.textContent = '';
      const liste = [];
      eff.forEach((n, c) => { for (let k = 0; k < n; k++) liste.push(c); });
      const vus = new Array(K).fill(0);
      jetons = W.gqMelanger(liste, W.alea(graine)).map(c => {
        const el = document.createElement('span');
        el.className = 'gq-jeton ' + W.gqCouleur(noms[c], c);
        boiteJetons.appendChild(el);
        return { c, rang: vus[c]++, el, rot: 0, dx: 0, dy: 0 };
      });
      const r = W.alea(graine * 31 + 5);
      jetons.forEach(j => { j.rot = (r() - 0.5) * 18; j.dx = r() - 0.5; j.dy = r() - 0.5; });
    }

    function geometrie() {
      const w = Math.max(240, Math.round(scene.clientWidth || 600));
      const etroit = w < 480;
      G.w = w;
      G.h = etroit ? 290 : 320;
      G.axL = etroit ? 40 : 46;
      G.haut = 42;
      G.bas = 34;
      G.pw = w - G.axL - 4;
      G.ph = G.h - G.haut - G.bas;
      G.pas = W.rePas(Math.max(...eff), 5);
      G.M = Math.ceil((Math.max(...eff) + 0.5) / G.pas) * G.pas;
      G.u = G.ph / G.M;
      G.slot = G.pw / K;
      G.bw = Math.min(G.slot * (etroit ? 0.8 : 0.64), 92);
      G.jh = Math.max(10, G.u - 2);
      G.y0 = G.haut + G.ph;   // la ligne de base (0)
      scene.style.height = G.h + 'px';
    }

    const xSlot = s => G.axL + s * G.slot + (G.slot - G.bw) / 2;
    const ordre = () => (tri ? ordreTri : [...noms.keys()]);

    function graduations() {
      grads.effectifs.textContent = '';
      grads.pourcentages.textContent = '';
      const ligne = (boite, unites, texte, zero) => {
        const d = document.createElement('div');
        d.className = 'gq-grad' + (zero ? ' gq-zero' : '');
        d.style.top = (G.y0 - unites * G.u).toFixed(2) + 'px';
        d.style.left = G.axL + 'px';
        d.style.width = G.pw + 'px';
        d.innerHTML = `<b>${texte}</b>`;
        boite.appendChild(d);
      };
      for (let v = 0; v <= G.M + 1e-9; v += G.pas) ligne(grads.effectifs, v, f(v), v === 0);
      // Graduations en pourcentage, placées à l'effectif correspondant (10 % de N personnes, etc.)
      const pasP = W.rePas((G.M / N) * 100, 5);
      for (let p = 0; (p * N) / 100 <= G.M + 1e-9; p += pasP) ligne(grads.pourcentages, (p * N) / 100, f(p) + '\u00a0%', p === 0);
      G.pasP = pasP;
    }

    function placerJetons(avecDelai) {
      const ord = ordre();
      const slotDe = c => ord.indexOf(c);
      // En vrac : une grille lâche, chaque jeton un peu décalé et penché
      const cols = Math.max(4, Math.min(10, Math.floor(G.pw / (G.bw + 16))));
      const rangs = Math.ceil(jetons.length / cols);
      const cw = G.pw / cols;
      const ch = Math.min(G.ph / rangs, G.jh * 2.2);
      const yVrac = G.haut + (G.ph - ch * rangs) / 2;
      jetons.forEach((j, i) => {
        let x;
        let y;
        let rot = 0;
        let delai = 0;
        if (etat === 'vrac') {
          const col = i % cols;
          const ligne = Math.floor(i / cols);
          x = G.axL + col * cw + (cw - G.bw) / 2 + j.dx * Math.max(0, cw - G.bw) * 0.6;
          y = yVrac + ligne * ch + (ch - G.jh) / 2 + j.dy * Math.max(0, ch - G.jh) * 0.6;
          rot = j.rot;
          delai = avecDelai ? (rangs - ligne) * 25 : 0;
        } else {
          x = xSlot(slotDe(j.c));
          y = G.y0 - (j.rang + 1) * G.u + 1;
          delai = avecDelai ? j.rang * 45 + slotDe(j.c) * 30 : 0;
        }
        j.x = x;
        j.y = y;
        j.el.style.width = G.bw.toFixed(2) + 'px';
        j.el.style.height = G.jh.toFixed(2) + 'px';
        j.el.style.transitionDelay = delai + 'ms';
        j.el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${rot.toFixed(1)}deg)`;
        // Le nom entier si la place suffit, sinon le nom court
        const nom = W.gqLargeur(noms[j.c], '600 10.5px system-ui, sans-serif') <= G.bw - 8 ? noms[j.c] : courts[j.c];
        if (j.el.textContent !== nom) j.el.textContent = nom;
      });
    }

    function placerBarres() {
      const ord = ordre();
      barres.forEach((o, c) => {
        const s = ord.indexOf(c);
        const h = eff[c] * G.u;
        o.b.style.width = G.bw.toFixed(2) + 'px';
        o.b.style.height = h.toFixed(2) + 'px';
        o.b.style.transform = `translate(${xSlot(s).toFixed(2)}px, ${(G.y0 - h).toFixed(2)}px)`;
        // La valeur au-dessus de la barre, gardée elle aussi dans le cadre
        o.v.textContent = mode === 'effectifs' ? f(eff[c]) : pcts[c].texte;
        o.v.style.width = 'max-content';
        const lv = Math.max(G.slot, o.v.offsetWidth + 4);
        const xv = Math.max(0, Math.min(G.w - lv, G.axL + s * G.slot + (G.slot - lv) / 2));
        o.v.style.width = lv.toFixed(2) + 'px';
        o.v.style.transform = `translate(${xv.toFixed(2)}px, ${(G.y0 - h - 24).toFixed(2)}px)`;
        // Le nom, centré sous sa barre ; s'il est plus large que sa colonne, il déborde sur les côtés sans sortir du cadre
        o.n.style.width = 'max-content';
        const lg = Math.max(G.slot, o.n.offsetWidth);
        const xn = Math.max(0, Math.min(G.w - lg, G.axL + s * G.slot + (G.slot - lg) / 2));
        o.n.style.width = lg.toFixed(2) + 'px';
        o.n.style.transform = `translate(${xn.toFixed(2)}px, ${(G.y0 + 8).toFixed(2)}px)`;
      });
    }

    function etiquetteAxe() {
      axeNom.textContent = mode === 'effectifs' ? `Effectif (nombre d’${unite})` : `Pourcentage des ${N}\u00a0${unite}`;
    }

    function afficher(cas, avecDelai) {
      racine.querySelector('[data-total]').textContent = N;
      tiroir.voir(etat === 'barres');
      scene.dataset.etat = etat;
      scene.dataset.mode = mode;
      placerJetons(avecDelai);
      placerBarres();
      etiquetteAxe();
      bouton.parentNode.hidden = etat === 'barres';
      bouton.textContent = etat === 'vrac' ? 'Ranger les réponses' : 'Changer les piles en barres';
      reglages.hidden = etat !== 'barres';
      melanger.hidden = etat === 'vrac';
      note.hidden = !(etat === 'barres' && mode === 'pourcentages' && !somme.juste);
      note.textContent = `Arrondis au dixième, ces pourcentages font ${somme.texte}, et non 100\u00a0%.`;
      if (cas) {
        msg.innerHTML = W.reRemplir(textes[cas] || '', { n: f(eff[iMax]), total: f(N), pct: pcts[iMax].texte, categorie: noms[iMax].toLowerCase() });
      }
      const ord = ordre();
      const valeurs = ord.map(c => `${noms[c]} ${mode === 'effectifs' ? f(eff[c]) : pcts[c].texte}`);
      scene.setAttribute('aria-label', etat === 'vrac'
        ? `${N} réponses en vrac à la question « ${cfg.question || ''} ».`
        : `${etat === 'ranges' ? 'Les réponses empilées par catégorie' : 'Diagramme en barres'}, ${mode === 'effectifs' ? 'en effectifs' : 'en pourcentages'} : ${valeurs.join(', ')}.`);
      racine.dataset.etat = JSON.stringify({
        etat, mode, tri, ordre: ord.map(c => noms[c]), effectifs: ord.map(c => eff[c]), total: N,
        valeurs: ord.map(c => (mode === 'effectifs' ? f(eff[c]) : pcts[c].texte)),
        hauteurs: ord.map(c => +(eff[c] * G.u).toFixed(2)), unite: +G.u.toFixed(4), max: G.M, pas: G.pas, pasP: G.pasP,
        sommeAffichee: somme.texte, sommeJuste: somme.juste
      });
    }

    function tout(cas, avecDelai) {
      geometrie();
      graduations();
      afficher(cas, avecDelai);
    }

    bouton.addEventListener('click', () => {
      if (etat === 'vrac') { etat = 'ranges'; afficher('ranges', true); }
      else if (etat === 'ranges') { etat = 'barres'; afficher('barres', false); basculeTri.focus({ preventScroll: true }); }
    });
    W.eqSeg(racine.querySelector('.gq-seg'), v => { mode = v; afficher(v, false); });
    basculeTri.addEventListener('click', () => {
      tri = !tri;
      basculeTri.setAttribute('aria-pressed', String(tri));
      afficher(tri ? 'tri' : 'questionnaire', false);
    });
    melanger.addEventListener('click', () => {
      graine += 1;
      etat = 'vrac';
      tri = false;
      basculeTri.setAttribute('aria-pressed', 'false');
      creerJetons();
      scene.classList.add('gq-sans-transition');
      afficher('depart', false);
      void scene.offsetWidth;
      scene.classList.remove('gq-sans-transition');
      bouton.focus({ preventScroll: true });
    });

    // Le tiroir : ajouter ou retirer des étudiants dans une catégorie (de 1 à 40)
    function refaire(cas) {
      calcul();
      creerJetons();
      scene.classList.add('gq-sans-transition');
      tout(cas, false);
      void scene.offsetWidth;
      scene.classList.remove('gq-sans-transition');
    }
    const tiroir = W.tiroir(racine, { remettre() { base.forEach((n, i) => { eff[i] = n; }); comptes.poser(eff); refaire('barres'); } });
    const comptes = W.tiroirComptes(tiroir.corps, {
      noms, valeurs: eff, min: 1, max: 40, unite: 'étudiant',
      change(v) { v.forEach((n, i) => { eff[i] = n; }); refaire('total'); }
    });

    creerJetons();
    scene.classList.add('gq-sans-transition');
    tout('depart', false);
    void scene.offsetWidth;
    scene.classList.remove('gq-sans-transition');

    // Les jetons arrivent un à un la première fois que le graphique devient visible
    if (!W.reReduit() && window.IntersectionObserver) {
      jetons.forEach(j => j.el.classList.add('gq-neuf'));
      const io = new IntersectionObserver(entrees => {
        if (!entrees.some(e => e.isIntersecting)) return;
        io.disconnect();
        jetons.forEach((j, i) => setTimeout(() => j.el.classList.remove('gq-neuf'), i * 22));
      }, { threshold: 0.35 });
      io.observe(scene);
    }

    W.veSuivreLargeur(scene, () => {
      scene.classList.add('gq-sans-transition');
      tout(null, false);
      void scene.offsetWidth;
      scene.classList.remove('gq-sans-transition');
    });
  };
})();
