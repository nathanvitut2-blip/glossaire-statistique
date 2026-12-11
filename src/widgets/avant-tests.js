/* « avant-tests » : les trois groupes de l'étude sur la musique, un point par participant, empilés le long
   d'un même axe des temps (des points qui se touchent s'empilent, et chaque groupe dessine sa forme).
   Sous chaque groupe, un trait va de M − ET à M + ET, avec la moyenne au milieu, et l'écart-type est
   écrit au bout de la rangée. Un sélecteur change la dispersion d'un groupe (le rock par défaut) :
   chaque temps s'écarte de la moyenne k fois plus (ou moins), x → M + k × (x − M). La moyenne et la
   forme ne changent pas, l'écart-type est multiplié par k. Deux questions : les valeurs ont-elles à peu
   près une forme en cloche dans chaque groupe (oui, quel que soit le réglage) ? Les trois groupes sont-ils
   à peu près aussi dispersés (oui seulement quand le groupe est tel qu'il a été mesuré ; avec k = 0,4 ou
   2,5, son écart-type devient 2,5 fois plus petit ou plus grand, bien loin des deux autres) ? La réponse
   à la seconde question s'efface quand on change le réglage, pour qu'on puisse répondre de nouveau.
   Pas de vocabulaire d'inférence ici : on décrit ce que l'on voit.

   Les 90 temps sont ceux de W.ccMusique (08-comparer.js). L'axe va de 200 à 1 100 ms, pour garder le
   groupe étalé en entier.

   Contenu (dans le fichier de la notion) :
     <div data-widget="avant-tests" data-config='{"id": "…", "groupe": 2, "libelle": "…",
          "reglages": [{"nom": "Resserrée", "facteur": 0.4}, {"nom": "D’origine", "facteur": 1}, {"nom": "Étalée", "facteur": 2.5}]}'>
       <p data-cas="tel-quel">…</p> <p data-cas="change">… {groupe} … {k} … {sens} …</p>
       <p data-cas="fin">…</p>
       <div class="cc-question" data-q="forme"><p>La question</p> <p data-cas="juste">…</p> <p data-cas="faux">…</p></div>
       <div class="cc-question" data-q="dispersion"><p>La question</p> <p data-cas="oui">…</p>
         <p data-cas="non">… {et} … {autres} …</p> <p data-cas="faux">…</p></div>
     </div>
   Dans « change », {k} est le facteur (ou son inverse), {sens} vaut « plus » ou « moins ». Dans « non »,
   {et} est le nouvel écart-type du groupe, {autres} ceux des deux autres. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const REGLAGES = [{ nom: 'Resserrée', facteur: 0.4 }, { nom: 'D’origine', facteur: 1 }, { nom: 'Étalée', facteur: 2.5 }];

  W['avant-tests'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const NB = ' ';
    const questions = [...racine.querySelectorAll(':scope > .cc-question')].map(q => {
      const t = {};
      q.querySelectorAll(':scope > [data-cas]').forEach(p => { t[p.dataset.cas] = W.ccInsecable(p.innerHTML.trim()); });
      const enonce = q.querySelector(':scope > p:not([data-cas])');
      const r = { id: q.dataset.q, enonce: enonce ? enonce.innerHTML.trim() : '', t, reponse: null };
      q.remove();
      return r;
    });
    const textes = W.ccTextes(racine);
    const M0 = W.ccMusique;
    const noms = cfg.groupes || M0.noms;
    const series = (cfg.series || M0.series).map(s => s.map(Number));
    const cible = cfg.groupe ?? 2;
    const reglages = cfg.reglages || REGLAGES;
    const [MIN, MAX] = cfg.axe || [200, 1100];
    const I0 = series.map(s => W.ccIndices(s));
    const uid = 'cct-' + Math.random().toString(36).slice(2, 7);
    let k = reglages.findIndex(r => r.facteur === 1);
    if (k < 0) k = 0;
    const reussis = new Set();     // les réglages où la question de la dispersion a été bien répondue
    const G = {};

    const facteur = () => reglages[k].facteur;
    const valeurs = (g, kk) => (g === cible ? series[g].map(x => I0[g].moyenne + reglages[kk].facteur * (x - I0[g].moyenne)) : series[g]);
    const bonne = q => (q.id === 'forme' ? 'oui' : facteur() === 1 ? 'oui' : 'non');

    racine.classList.add('w-avant-tests');
    racine.innerHTML = `
      <div class="gq-reglage cc-at-reglage">
        <p class="gq-lib" id="${uid}-lib">${cfg.libelle || 'Dispersion du groupe rock'}</p>
        <div class="seg eq-seg cc-at-seg" role="radiogroup" aria-labelledby="${uid}-lib">
          ${reglages.map((r, j) => `<button type="button" role="radio" data-valeur="${j}" aria-checked="${j === k}">${r.nom}</button>`).join('')}
        </div>
      </div>
      <div class="gq-corps cc-corps">
        <div class="gq-cadre cc-cadre">
          <p class="gq-cadre-titre">${cfg.titre || 'Temps de réaction de chaque participant, selon la musique écoutée'}</p>
          <p class="cc-legende cc-at-legende"><span class="cc-icone-et" aria-hidden="true"></span><span>${W.ccInsecable(cfg.legende || 'Trait sous chaque groupe : de M − ET à M + ET')}</span></p>
          <svg class="re-svg gx-svg cc-svg cc-at-svg" role="img"></svg>
        </div>
        <div class="gq-cote">
          <p class="gq-msg cc-at-msg" aria-live="polite"></p>
          ${questions.map((q, j) => `
          <div class="gq-question cc-at-q" data-q="${j}">
            <p class="gq-question-txt" id="${uid}-q${j}">${q.enonce}</p>
            <div class="gq-choix" role="group" aria-labelledby="${uid}-q${j}">
              <button type="button" class="btn" data-rep="oui">Oui</button>
              <button type="button" class="btn" data-rep="non">Non</button>
            </div>
            <p class="gq-msg cc-at-retour" aria-live="polite"></p>
          </div>`).join('')}
        </div>
      </div>`;

    const cadre = racine.querySelector('.cc-cadre');
    const svg = racine.querySelector('svg');
    const msg = racine.querySelector('.cc-at-msg');
    const blocs = [...racine.querySelectorAll('.cc-at-q')];

    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    const X = v => G.px + ((v - MIN) / (MAX - MIN)) * G.pw;

    // Les piles de chaque groupe, pour chaque réglage
    function piles(g, kk) {
      const xs = valeurs(g, kk).map(X);
      return W.gxEmpiler(xs, 2 * G.r + 0.5);
    }

    function geometrie() {
      G.w = Math.max(250, Math.round(largeurUtile(cadre) || 600));
      G.etroit = G.w < 480;
      G.px = G.etroit ? 16 : 24;
      G.pw = G.w - 2 * G.px;
      G.r = G.etroit ? 3.3 : 4.2;
      G.pasY = 2 * G.r + 1;
      // La même hauteur de rangée pour tous les réglages. Une fois resserré, un groupe fait des piles bien
      // plus hautes : on ne lui laisse qu'un quart de plus que la plus haute pile des autres réglages, et ses
      // points se tassent un peu, plutôt que de laisser de grands vides dans les autres réglages.
      let hautRef = 1;
      let hautMax = 1;
      series.forEach((s, g) => reglages.forEach((r, kk) => {
        const h = piles(g, kk).hauteur;
        hautMax = Math.max(hautMax, h);
        if (r.facteur >= 1) hautRef = Math.max(hautRef, h);
      }));
      G.haut = Math.min(hautMax, Math.ceil(hautRef * 1.25));
      G.hPile = G.haut * G.pasY;
      G.hRang = 22 + G.hPile + 22;
      G.top = g => g * G.hRang;
      G.yAxe = series.length * G.hRang + 4;
      G.h = G.yAxe + 50;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
    }

    const E = { pts: [], et: [], txtEt: [] };
    function dessiner() {
      svg.textContent = '';
      E.pts = [];
      E.et = [];
      E.txtEt = [];
      series.forEach((s, g) => {
        const t0 = G.top(g);
        const gg = el('g', { class: 'cc-at-rangee ' + W.ccCouleur(noms[g], g) }, svg);
        const nom = el('text', { class: 'gx-tc-nom cc-at-nom', x: G.px, y: t0 + 14 }, gg);
        nom.textContent = noms[g];
        E.txtEt.push(el('text', { class: 'cc-at-et', x: G.px + G.pw, y: t0 + 14 }, gg));
        el('line', { class: 'gx-repere', x1: G.px, x2: G.px + G.pw, y1: t0 + 22 + G.hPile, y2: t0 + 22 + G.hPile }, gg);
        // Le trait de M − ET à M + ET : un rectangle étiré, qui suit le réglage en douceur
        const ge = el('g', { class: 'cc-at-trait' }, gg);
        const trait = el('rect', { class: 'cc-at-trait-ligne', x: 0, y: -1.25, width: 1, height: 2.5 }, ge);
        const capG = el('rect', { class: 'cc-at-trait-bout', x: -1.25, y: -6, width: 2.5, height: 12, rx: 1 }, ge);
        const capD = el('rect', { class: 'cc-at-trait-bout', x: -1.25, y: -6, width: 2.5, height: 12, rx: 1 }, ge);
        const moy = el('rect', { class: 'cc-at-trait-moy', x: -1.5, y: -7, width: 3, height: 14, rx: 1.5 }, ge);
        E.et.push({ trait, capG, capD, moy, y: t0 + 22 + G.hPile + 11 });
        const gp = el('g', { class: 'cc-at-pts' }, gg);
        E.pts.push(s.map(() => el('circle', { class: 'cc-at-pt', cx: 0, cy: 0, r: G.r }, gp)));
      });
      const gX = el('g', { class: 'gx-axe-x' }, svg);
      W.gxAxeX(gX, { X, min: MIN, max: MAX, y: G.yAxe, pas: G.etroit ? 200 : 100, pasTick: 100, w: G.w, nom: cfg.axeNom || 'Temps de réaction (ms)' });
      placer();
    }

    function placer() {
      series.forEach((s, g) => {
        const v = valeurs(g, k);
        const p = piles(g, k);
        const base = G.top(g) + 22 + G.hPile - G.r - 1;
        const pasY = p.hauteur > G.haut ? (G.hPile - 2 * G.r - 1) / (p.hauteur - 1) : G.pasY;
        E.pts[g].forEach((c, j) => {
          c.style.transform = `translate(${X(v[j]).toFixed(1)}px, ${(base - p.rangs[j] * pasY).toFixed(1)}px)`;
        });
        const I = W.ccIndices(v);
        const e = E.et[g];
        const xa = X(I.bas);
        const xb = X(I.haut);
        e.trait.style.transform = `translate(${xa.toFixed(1)}px, ${e.y}px) scaleX(${Math.max(1, xb - xa).toFixed(2)})`;
        e.capG.style.transform = `translate(${xa.toFixed(1)}px, ${e.y}px)`;
        e.capD.style.transform = `translate(${xb.toFixed(1)}px, ${e.y}px)`;
        e.moy.style.transform = `translate(${X(I.moyenne).toFixed(1)}px, ${e.y}px)`;
        E.txtEt[g].textContent = `ET = ${f(I.et, 1)}${NB}ms`;
      });
      const Is = series.map((s, g) => W.ccIndices(valeurs(g, k)));
      svg.setAttribute('aria-label', `Trois groupes de ${series[0].length} participants, un point par temps de réaction, sur un axe de ${f(MIN)} à ${f(MAX)} ms. ` +
        Is.map((I, g) => `${noms[g]} : de ${f(I.min, 1)} à ${f(I.max, 1)} ms, moyenne ${f(I.moyenne, 1)} ms, écart-type ${f(I.et, 1)} ms`).join(' ; ') + '.');
    }

    function etatMsg() {
      if (reussis.size === reglages.length && questions.every(q => q.id !== 'forme' || q.reponse === 'oui')) {
        msg.innerHTML = textes.fin || '';
        msg.classList.add('gq-ok');
        return;
      }
      msg.classList.remove('gq-ok');
      const fa = facteur();
      if (fa === 1) { msg.innerHTML = textes['tel-quel'] || ''; return; }
      msg.innerHTML = W.reRemplir(textes.change || '', { groupe: noms[cible], k: f(fa > 1 ? fa : 1 / fa, 2), sens: fa > 1 ? 'plus' : 'moins' });
    }

    function questionsMaj() {
      questions.forEach((q, j) => {
        const b = blocs[j];
        const retour = b.querySelector('.cc-at-retour');
        b.querySelectorAll('[data-rep]').forEach(x => {
          x.classList.toggle('juste', q.reponse !== null && x.dataset.rep === q.reponse && q.reponse === bonne(q));
          x.classList.toggle('faux', q.reponse !== null && x.dataset.rep === q.reponse && q.reponse !== bonne(q));
          x.setAttribute('aria-pressed', String(q.reponse === x.dataset.rep));
        });
        if (q.reponse === null) { retour.innerHTML = ''; retour.className = 'gq-msg cc-at-retour'; return; }
        const ok = q.reponse === bonne(q);
        let t;
        if (!ok) t = q.t.faux || '';
        else if (q.id === 'forme') t = q.t.juste || '';
        else if (facteur() === 1) t = q.t.oui || '';
        else {
          const Is = series.map((s, g) => W.ccIndices(valeurs(g, k)));
          t = W.reRemplir(q.t.non || '', { et: f(Is[cible].et, 1), autres: W.listeFr(Is.filter((I, g) => g !== cible).map(I => f(I.et, 1))), groupe: noms[cible] });
        }
        retour.innerHTML = t;
        retour.className = 'gq-msg cc-at-retour ' + (ok ? 'gq-ok' : 'gq-ko');
      });
    }

    function exposer() {
      racine.dataset.etat = JSON.stringify({
        reglage: k, facteur: facteur(), reussis: [...reussis],
        groupes: series.map((s, g) => { const v = valeurs(g, k); const I = W.ccIndices(v); return { nom: noms[g], moyenne: I.moyenne, et: I.et, min: I.min, max: I.max, valeurs: v }; }),
        questions: questions.map(q => ({ id: q.id, reponse: q.reponse, bonne: bonne(q) })),
        px: G.px, pw: G.pw, axe: [MIN, MAX], r: G.r, hRang: G.hRang
      });
    }

    function maj() {
      placer();
      etatMsg();
      questionsMaj();
      exposer();
    }

    W.eqSeg(racine.querySelector('.cc-at-seg'), v => {
      k = +v;
      // La réponse sur la dispersion dépend du réglage : on la repose
      questions.forEach(q => { if (q.id !== 'forme') q.reponse = null; });
      maj();
    });

    blocs.forEach((b, j) => b.addEventListener('click', e => {
      const x = e.target.closest('[data-rep]');
      if (!x) return;
      const q = questions[j];
      q.reponse = x.dataset.rep;
      if (q.id !== 'forme' && q.reponse === bonne(q)) reussis.add(k);
      maj();
    }));

    geometrie();
    dessiner();
    maj();
    W.veSuivreLargeur(cadre, () => {
      racine.classList.add('cc-sans-transition');
      geometrie();
      dessiner();
      maj();
      requestAnimationFrame(() => requestAnimationFrame(() => racine.classList.remove('cc-sans-transition')));
    });
  };
})();
