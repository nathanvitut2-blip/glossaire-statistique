/* « erreur-ou-atypique » : la petite base de données d'une étude sur l'attention, 30 participants, et
   un graphique en points par variable (âge, temps de réaction, réponse sur une échelle de 1 à 5). Chaque
   point est un participant ; dans une même rangée, les points sont un peu dispersés en hauteur pour ne
   pas se cacher. L'étudiant touche un point (ou le choisit au clavier) : la ligne du participant s'affiche
   dans un petit tableau. Si la valeur est suspecte, il décide « erreur de saisie, à corriger » ou « valeur
   possible, à garder et signaler » ; il peut se reprendre après une erreur. Une erreur bien repérée est
   corrigée sous ses yeux (le point glisse jusqu'à la bonne valeur, retrouvée sur la fiche, le logiciel
   ou le questionnaire) ; une valeur atypique bien repérée reste en place, entourée, et marquée « signalée ».

   Les données sont inventées, dans PARTICIPANTS ci-dessous (âge, temps en ms, réponse). Cinq valeurs sont
   suspectes, dans SUSPECTS : trois erreurs de saisie (un âge de 222 ans au lieu de 22, un temps de −430 ms
   au lieu de 430, une réponse 7 sur une échelle de 1 à 5 au lieu de 4) et deux valeurs atypiques réelles,
   rares mais possibles (un participant de 58 ans, un temps de 1 450 ms). Les autres valeurs n'ont rien
   d'étonnant : âges de 18 à 23 ans, temps de 436 à 628 ms, réponses de 1 à 5. Avec la règle des
   moustaches (07-quantitatives.js), les deux réponses 1 dépassent pourtant la limite basse, 1,5. Le message de
   fin parle donc des « autres valeurs suspectes », sans dire qu'il n'y a que deux valeurs atypiques.

   Au clavier : le graphique se choisit avec Tab ; les flèches gauche et droite passent à la valeur
   voisine dans la même rangée (Début et Fin, aux extrêmes), haut et bas changent de rangée en gardant le
   même participant.

   Contenu (dans le fichier de la notion) :
     <div data-widget="erreur-ou-atypique" data-config='{"id": "…", "choix": ["Erreur de saisie, à corriger", "Valeur possible, à garder et signaler"]}'>
       <p data-cas="depart">…</p> <p data-cas="ordinaire">…</p> <p data-cas="question">…</p>
       <p data-cas="faux-erreur">…</p> <p data-cas="faux-possible">…</p> <p data-cas="bravo">…</p> (en tête d'une bonne décision)
       <p data-cas="P07-age">…</p> … un paragraphe par valeur suspecte (participant-variable)
       <p data-cas="compte">… {k} … {n} …</p> <p data-cas="fin">…</p>
     </div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  // P01 à P30 : âge (ans), temps de réaction (ms), réponse à « Je suis resté concentré » (de 1 à 5)
  const PARTICIPANTS = [
    [19, 512, 3], [18, 467, 4], [19, 538, 7], [20, 491, 3], [18, 580, 2], [19, 445, 4], [222, 524, 3], [21, 608, 5], [19, 476, 4], [20, 529, 3],
    [18, 494, 2], [19, -430, 4], [20, 550, 3], [22, 516, 3], [19, 464, 4], [20, 595, 1], [21, 500, 3], [19, 542, 4], [58, 448, 2], [20, 628, 3],
    [18, 513, 5], [23, 534, 4], [19, 493, 3], [20, 475, 2], [21, 1450, 4], [19, 542, 3], [20, 610, 4], [22, 518, 5], [19, 436, 2], [21, 526, 1]
  ];
  // Les valeurs suspectes : participant (à partir de 1), variable, et pour une erreur la bonne valeur
  const SUSPECTS = [
    { p: 7, v: 'age', vraie: 22 },
    { p: 19, v: 'age' },
    { p: 12, v: 'tr', vraie: 430 },
    { p: 25, v: 'tr' },
    { p: 3, v: 'rep', vraie: 4 }
  ];
  const VARIABLES = [
    { k: 'age', titre: 'Âge (ans)', col: 'Âge', unite: 'ans', min: 0, max: 250, pas: 50, graine: 11 },
    { k: 'tr', titre: 'Temps de réaction (ms)', col: 'Temps (ms)', unite: 'ms', min: -500, max: 1500, pas: 500, graine: 23 },
    { k: 'rep', titre: 'Réponse, sur une échelle de 1 à 5', col: 'Réponse', unite: '', min: 0.5, max: 7.5, pas: 1, graine: 37, discret: true }
  ];

  W['erreur-ou-atypique'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const NB = ' ';
    const textes = W.ccTextes(racine);
    const choixLib = cfg.choix || ['Erreur de saisie, à corriger', 'Valeur possible, à garder et signaler'];
    const nomP = p => 'P' + String(p).padStart(2, '0');
    const cle = s => `${nomP(s.p)}-${s.v}`;
    const iVar = Object.fromEntries(VARIABLES.map((v, i) => [v.k, i]));
    // Les valeurs telles qu'elles sont maintenant (une erreur corrigée change sa case)
    let donnees = PARTICIPANTS.map(l => [...l]);
    const suspects = SUSPECTS.map(s => Object.assign({ erreur: s.vraie !== undefined, fait: false, rates: [] }, s));
    const suspectDe = (p, k) => suspects.find(s => s.p === p && s.v === k) || null;
    let sel = null;                // { p (1 à 30), r (rangée) }
    let retour = null;             // { ok, texte }
    const uid = 'ea-' + Math.random().toString(36).slice(2, 7);
    const G = {};

    // Un léger décalage, toujours le même, pour chaque point
    const decal = VARIABLES.map(v => { const r = W.alea(v.graine); return PARTICIPANTS.map(() => [r(), r()]); });

    racine.classList.add('w-erreur-ou-atypique');
    racine.innerHTML = `
      <div class="gq-corps cc-corps cc-ea-corps">
        <div class="gq-cadre cc-cadre">
          <p class="gq-cadre-titre">${cfg.titre || 'Les 30\u00a0participants, un point chacun, pour chaque variable'}</p>
          <svg class="re-svg gx-svg cc-svg cc-ea-svg" tabindex="0" role="img"></svg>
          <ul class="cc-legendes cc-ea-legendes" hidden>
            <li class="cc-legende"><span class="cc-pastille cc-ea-corrige" aria-hidden="true"></span><span>${cfg.corrige || 'Erreur corrigée'}</span></li>
            <li class="cc-legende"><span class="cc-pastille cc-ea-signale" aria-hidden="true"></span><span>${cfg.signale || 'Valeur atypique signalée'}</span></li>
          </ul>
        </div>
        <div class="gq-cote">
          <div class="re-tableau-boite cc-fiche">
            <table class="re-tableau cc-tableau" aria-describedby="${uid}-fiche">
              <thead><tr><th scope="col">Participant</th>${VARIABLES.map(v => `<th scope="col">${v.col}</th>`).join('')}</tr></thead>
              <tbody><tr class="cc-vide"><th scope="row">…</th>${VARIABLES.map(() => '<td>…</td>').join('')}</tr></tbody>
            </table>
            <p class="sr-only" id="${uid}-fiche">La ligne du participant choisi dans la base de données.</p>
          </div>
          <div class="cc-ea-zone" aria-live="polite">
            <p class="gq-msg cc-ea-msg"></p>
            <div class="gq-choix cc-ea-choix" role="group" aria-label="Votre décision" hidden>
              <button type="button" class="btn" data-decision="erreur">${choixLib[0]}</button>
              <button type="button" class="btn" data-decision="possible">${choixLib[1]}</button>
            </div>
          </div>
          <div class="cc-ea-bas">
            <ul class="gx-as-points" aria-hidden="true">${suspects.map(() => '<li></li>').join('')}</ul>
            <span class="gx-as-compte"></span>
            <button type="button" class="btn-lien" data-recommencer hidden>Recommencer</button>
          </div>
          <p class="gq-msg gq-ok cc-ea-fin" aria-live="polite" hidden></p>
        </div>
      </div>`;

    const cadre = racine.querySelector('.cc-cadre');
    const svg = racine.querySelector('svg');
    const ligne = racine.querySelector('tbody tr');
    const msg = racine.querySelector('.cc-ea-msg');
    const choixBloc = racine.querySelector('.cc-ea-choix');
    const pastilles = [...racine.querySelectorAll('.gx-as-points li')];
    const compte = racine.querySelector('.gx-as-compte');
    const recommencer = racine.querySelector('[data-recommencer]');
    const finMsg = racine.querySelector('.cc-ea-fin');
    const legendes = racine.querySelector('.cc-ea-legendes');

    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }

    function geometrie() {
      G.w = Math.max(250, Math.round(largeurUtile(cadre) || 600));
      G.etroit = G.w < 480;
      G.px = G.etroit ? 16 : 22;
      G.pw = G.w - 2 * G.px;
      G.r = G.etroit ? 4.4 : 5.2;
      G.bande = G.etroit ? 40 : 46;
      G.hRang = 22 + G.bande + 34;
      G.ecart = 14;
      G.top = i => i * (G.hRang + G.ecart);
      G.h = VARIABLES.length * G.hRang + (VARIABLES.length - 1) * G.ecart;
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
      svg.setAttribute('width', G.w);
      svg.setAttribute('height', G.h);
    }
    const X = (r, v) => { const V = VARIABLES[r]; return G.px + ((v - V.min) / (V.max - V.min)) * G.pw; };
    function position(p, r) {
      const V = VARIABLES[r];
      const [a, b] = decal[r][p - 1];
      const v = donnees[p - 1][r];
      const x = X(r, v + (V.discret ? (a - 0.5) * 0.36 : 0));
      const y = G.top(r) + 22 + G.r + 2 + b * (G.bande - 2 * G.r - 4);
      return [x, y];
    }

    let points = [];
    let anneau = null;
    function dessiner() {
      svg.textContent = '';
      points = VARIABLES.map(() => []);
      VARIABLES.forEach((V, r) => {
        const g = el('g', { class: 'cc-ea-rangee' }, svg);
        const t0 = G.top(r);
        el('text', { class: 'gx-axe-y cc-ea-titre', x: G.px - 6, y: t0 + 14 }, g).textContent = V.titre;
        el('rect', { class: 'cc-ea-fond', x: G.px - 8, y: t0 + 20, width: G.pw + 16, height: G.bande + 4, rx: 10 }, g);
        const yA = t0 + 22 + G.bande + 6;
        const gA = el('g', {}, g);
        el('line', { class: 're-axe-ligne', x1: G.px - 6, x2: G.px + G.pw + 6, y1: yA, y2: yA }, gA);
        for (let v = Math.ceil(V.min / V.pas) * V.pas; v <= V.max + 1e-9; v += V.pas) {
          el('line', { class: 're-tick', x1: X(r, v), x2: X(r, v), y1: yA, y2: yA + 6 }, gA);
          const lib = el('text', { class: 're-axe-lib', x: X(r, v), y: yA + 20 }, gA);
          lib.textContent = f(v);
          W.gqCentrer(lib, X(r, v), G.w);
        }
        const gP = el('g', { class: 'cc-ea-pts' }, g);
        PARTICIPANTS.forEach((l, j) => {
          const c = el('circle', { class: 'cc-ea-pt', cx: 0, cy: 0, r: G.r, 'data-p': j + 1 }, gP);
          points[r].push(c);
        });
      });
      anneau = el('circle', { class: 'cc-ea-anneau', cx: 0, cy: 0, r: G.r + 5 }, svg);
      placer();
    }

    function placer() {
      VARIABLES.forEach((V, r) => {
        points[r].forEach((c, j) => {
          const p = j + 1;
          const [x, y] = position(p, r);
          c.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
          const s = suspectDe(p, V.k);
          let cl = 'cc-ea-pt';
          if (s && s.fait) cl += s.erreur ? ' cc-ea-corrige' : ' cc-ea-signale';
          if (sel && sel.p === p) cl += sel.r === r ? ' cc-ea-choisi' : ' cc-ea-meme';
          c.setAttribute('class', cl);
        });
      });
      if (sel) {
        const [x, y] = position(sel.p, sel.r);
        anneau.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        anneau.classList.add('cc-visible');
        // Le point choisi passe au premier plan
        const c = points[sel.r][sel.p - 1];
        c.parentNode.appendChild(c);
      } else anneau.classList.remove('cc-visible');
    }

    const affiche = (r, v) => (VARIABLES[r].unite ? `${f(v)}${NB}${VARIABLES[r].unite}` : f(v));
    function fiche() {
      const c = ligne.children;
      ligne.classList.toggle('cc-vide', !sel);
      if (!sel) {
        c[0].textContent = '…';
        VARIABLES.forEach((V, r) => { c[r + 1].textContent = '…'; c[r + 1].className = ''; });
        return;
      }
      c[0].textContent = nomP(sel.p);
      VARIABLES.forEach((V, r) => {
        const s = suspectDe(sel.p, V.k);
        const td = c[r + 1];
        const v = donnees[sel.p - 1][r];
        td.className = (r === sel.r ? 'cc-cellule-choisie' : '') + (s && s.fait ? (s.erreur ? ' cc-cellule-corrigee' : ' cc-cellule-signalee') : '');
        td.innerHTML = `${f(v)}${s && s.fait ? `<small>${s.erreur ? 'corrigé' : 'signalé'}</small>` : ''}`;
      });
    }

    function message() {
      choixBloc.hidden = true;
      msg.classList.remove('gq-ok', 'gq-ko');
      if (!sel) { msg.innerHTML = textes.depart || ''; return; }
      const s = suspectDe(sel.p, VARIABLES[sel.r].k);
      choixBloc.querySelectorAll('[data-decision]').forEach(b => b.classList.toggle('faux', !!(s && !s.fait && s.rates.includes(b.dataset.decision))));
      if (retour) {
        msg.innerHTML = retour.texte;
        msg.classList.add(retour.ok ? 'gq-ok' : 'gq-ko');
        if (!retour.ok) choixBloc.hidden = false;
        return;
      }
      if (s && s.fait) {
        msg.innerHTML = `${textes[cle(s)] || ''}`;
        msg.classList.add('gq-ok');
        return;
      }
      if (s) {
        msg.innerHTML = W.reRemplir(textes.question || '', { valeur: affiche(sel.r, donnees[sel.p - 1][sel.r]) });
        choixBloc.hidden = false;
        return;
      }
      msg.innerHTML = W.reRemplir(textes.ordinaire || '', { valeur: affiche(sel.r, donnees[sel.p - 1][sel.r]) });
    }

    function bilan() {
      const k = suspects.filter(s => s.fait).length;
      pastilles.forEach((li, i) => li.classList.toggle('gx-ok', suspects[i].fait));
      compte.textContent = W.reRemplir(textes.compte || '{k} sur {n} valeurs suspectes traitées', { k: f(k), n: f(suspects.length) });
      legendes.hidden = k === 0;
      const fini = k === suspects.length;
      recommencer.hidden = !fini;
      finMsg.hidden = !fini;
      finMsg.innerHTML = fini ? W.reRemplir(textes.fin || '', { erreurs: f(suspects.filter(s => s.erreur).length), atypiques: f(suspects.filter(s => !s.erreur).length) }) : '';
    }

    function decrireSvg() {
      const parts = VARIABLES.map((V, r) => {
        const vs = donnees.map(l => l[r]);
        return `${V.titre}, de ${f(Math.min(...vs))} à ${f(Math.max(...vs))}`;
      });
      svg.setAttribute('aria-label', `Trois graphiques en points, un par variable, ${PARTICIPANTS.length} participants. ${parts.join(' ; ')}. Flèches gauche et droite pour passer d'une valeur à sa voisine, haut et bas pour changer de variable.`);
    }

    function exposer() {
      racine.dataset.etat = JSON.stringify({
        sel, retour: retour ? retour.ok : null,
        donnees,
        suspects: suspects.map(s => ({ cle: cle(s), erreur: s.erreur, fait: s.fait, rates: s.rates })),
        positions: VARIABLES.map((V, r) => PARTICIPANTS.map((l, j) => position(j + 1, r).map(x => +x.toFixed(2)))),
        px: G.px, pw: G.pw, axes: VARIABLES.map(V => [V.min, V.max]), top: VARIABLES.map((V, r) => G.top(r)), bande: G.bande, r: G.r
      });
    }

    function maj() {
      placer();
      fiche();
      message();
      bilan();
      decrireSvg();
      exposer();
    }

    function choisir(p, r) {
      sel = { p, r };
      retour = null;
      maj();
    }

    // Toucher : la rangée sous le doigt, puis le point le plus proche dans cette rangée
    svg.addEventListener('click', ev => {
      const R = svg.getBoundingClientRect();
      const k = G.w / (R.width || G.w);
      const x = (ev.clientX - R.left) * k;
      const y = (ev.clientY - R.top) * k;
      const r = Math.max(0, Math.min(VARIABLES.length - 1, Math.floor(y / (G.hRang + G.ecart))));
      let best = null;
      let dmin = Infinity;
      PARTICIPANTS.forEach((l, j) => {
        const [px, py] = position(j + 1, r);
        const d = Math.hypot(px - x, (py - y) * 0.6);
        if (d < dmin) { dmin = d; best = j + 1; }
      });
      if (best) choisir(best, r);
    });
    // Clavier : gauche et droite, la valeur voisine ; haut et bas, la même personne dans une autre rangée
    svg.addEventListener('keydown', ev => {
      const touches = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
      if (!touches.includes(ev.key)) return;
      ev.preventDefault();
      const r = sel ? sel.r : 0;
      const ordre = PARTICIPANTS.map((l, j) => j + 1).sort((a, b) => donnees[a - 1][r] - donnees[b - 1][r] || a - b);
      if (!sel) { choisir(ev.key === 'End' ? ordre[ordre.length - 1] : ordre[0], 0); return; }
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        const r2 = Math.max(0, Math.min(VARIABLES.length - 1, r + (ev.key === 'ArrowDown' ? 1 : -1)));
        choisir(sel.p, r2);
        return;
      }
      const k = ordre.indexOf(sel.p);
      const k2 = ev.key === 'Home' ? 0 : ev.key === 'End' ? ordre.length - 1 : Math.max(0, Math.min(ordre.length - 1, k + (ev.key === 'ArrowRight' ? 1 : -1)));
      choisir(ordre[k2], r);
    });

    choixBloc.addEventListener('click', e => {
      const b = e.target.closest('[data-decision]');
      if (!b || !sel) return;
      const s = suspectDe(sel.p, VARIABLES[sel.r].k);
      if (!s || s.fait) return;
      const dit = b.dataset.decision;
      const juste = (dit === 'erreur') === s.erreur;
      if (!juste) {
        if (!s.rates.includes(dit)) s.rates.push(dit);
        retour = { ok: false, texte: textes[dit === 'erreur' ? 'faux-erreur' : 'faux-possible'] || '' };
        maj();
        return;
      }
      s.fait = true;
      if (s.erreur) donnees[s.p - 1][iVar[s.v]] = s.vraie;
      retour = { ok: true, texte: `<strong>${textes.bravo || 'Bien vu.'}</strong> ${textes[cle(s)] || ''}` };
      maj();
      svg.focus({ preventScroll: true });
    });

    recommencer.addEventListener('click', () => {
      donnees = PARTICIPANTS.map(l => [...l]);
      suspects.forEach(s => { s.fait = false; s.rates = []; });
      sel = null;
      retour = null;
      maj();
      svg.focus({ preventScroll: true });
    });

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
