/* Mini-recherche guidée : l'étudiant mène l'étude « sommeil et stress » du glossaire en cinq étapes
   (observer, formuler, recueillir, analyser, conclure). Les données sont simulées à chaque recueil :
   sommeil ≈ 7 h ± 1,1 h ; le stress baisse en moyenne de 0,8 point par heure de sommeil en plus,
   avec beaucoup de variations d'un étudiant à l'autre.

   Contenu : <div data-widget="mini-recherche"></div> (aucun réglage nécessaire). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const NOMS = ['Observer', 'Formuler', 'Recueillir', 'Analyser', 'Conclure'];
  const TAILLES = [10, 40, 150];
  const PROMO = [
    { nom: 'Léa', stress: 9, dit: 'J\'ai dormi quatre heures. Je relis tout en boucle et plus rien ne rentre.' },
    { nom: 'Hugo', stress: 2, dit: 'J\'ai fait une grosse nuit, je me sens plutôt prêt.' },
    { nom: 'Inès', stress: 7, dit: 'Je me suis réveillée trois fois cette nuit en pensant à l\'examen.' },
    { nom: 'Tom', stress: 3, dit: 'Couché tôt, levé tôt. On verra bien !' },
    { nom: 'Chloé', stress: 8, dit: 'Nuit blanche pour finir mes fiches…' },
    { nom: 'Yanis', stress: 4, dit: 'J\'ai bien dormi, mais j\'ai quand même un peu le trac.' },
    { nom: 'Manon', stress: 6, dit: 'J\'ai mis longtemps à m\'endormir, j\'avais la tête pleine.' },
    { nom: 'Malik', stress: 2, dit: 'Huit heures de sommeil, c\'est ma règle avant un examen.' },
    { nom: 'Sarah', stress: 7, dit: 'Pas beaucoup dormi, et en plus j\'ai raté mon bus.' },
    { nom: 'Camille', stress: 8, dit: 'J\'ai bien dormi, mais cet examen compte énormément pour moi.' },
    { nom: 'Jade', stress: 9, dit: 'Je n\'ai presque pas fermé l\'œil. J\'ai le ventre noué.' },
    { nom: 'Lucas', stress: 3, dit: 'J\'ai dormi comme un bébé. Le stress viendra peut-être dans la salle.' }
  ];
  const QUESTIONS = [
    { t: '« Pourquoi certains étudiants sont-ils stressés ? »', ok: false, expl: 'Trop large. Le stress peut avoir mille causes, et la question ne dit pas ce qu\'il faudrait mesurer.' },
    { t: '« Les étudiants qui dorment plus sont-ils moins stressés avant un examen ? »', ok: true, expl: 'C\'est la question du glossaire. Elle est précise, et on sait tout de suite quoi mesurer, le sommeil et le stress de plusieurs étudiants.' },
    { t: '« Léa est-elle stressée parce qu\'elle a mal dormi ? »', ok: false, expl: 'Elle ne porte que sur une personne. Une recherche cherche des tendances dans un groupe, pas l\'explication d\'un cas isolé.' }
  ];

  const r1 = x => Math.round(x * 10) / 10;
  const f1 = x => W.fmt(r1(x));
  const pluriel = (n, s, p) => (n > 1 ? p : s);
  const borne = (x, a, b) => Math.min(b, Math.max(a, x));
  const demi = x => Math.round(x * 2) / 2;
  function normale() {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function melange(t) {
    const a = [...t];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Recueil simulé ; on recommence si l'un des deux groupes a moins de deux étudiants.
  function tirer(n) {
    for (;;) {
      const d = [];
      for (let i = 0; i < n; i++) {
        const s = borne(demi(7 + 1.1 * normale()), 4, 10);
        const st = borne(demi(6 - 0.8 * (s - 7) + 1.6 * normale()), 0, 10);
        d.push({ s, st, jx: Math.random() * 2 - 1, jy: Math.random() * 2 - 1 });
      }
      const peu = d.filter(x => x.s < 7).length;
      if (peu >= 2 && n - peu >= 2) return d;
    }
  }
  function resumer(d) {
    const moy = t => t.reduce((a, b) => a + b, 0) / t.length;
    const peu = d.filter(x => x.s < 7);
    const bcp = d.filter(x => x.s >= 7);
    const res = {
      n: d.length,
      sommeil: moy(d.map(x => x.s)),
      stress: moy(d.map(x => x.st)),
      peu: { n: peu.length, m: moy(peu.map(x => x.st)), vals: peu },
      bcp: { n: bcp.length, m: moy(bcp.map(x => x.st)), vals: bcp }
    };
    res.ecart = r1(r1(res.peu.m) - r1(res.bcp.m));
    res.sens = res.ecart > 0.3 ? 'moins' : res.ecart < -0.3 ? 'plus' : 'pareil';
    return res;
  }

  function visage(stress) {
    const t = stress / 10;
    const y0 = 7 + 4 * t, yc = 13 - 9 * t;
    const niveau = stress <= 3 ? 0 : stress <= 6 ? 1 : 2;
    return `<svg class="mr-visage n${niveau}" viewBox="-24 -24 48 48" aria-hidden="true">
      <circle r="22" class="fond"/>
      <circle cx="-7.5" cy="-3" r="2.6" class="oeil"/><circle cx="7.5" cy="-3" r="2.6" class="oeil"/>
      ${stress >= 6 ? '<path class="trait" d="M-12 -9 L-4 -12M12 -9 L4 -12"/>' : ''}
      <path class="trait" d="M-8 ${y0} Q0 ${yc} 8 ${y0}"/></svg>`;
  }

  function conclusions(r, d) {
    const contre = d.filter(x => (r.sens === 'plus' ? x.s >= 7 : x.s < 7) && x.st <= 3).length;
    const groupe = r.sens === 'plus' ? 'dormi 7 h ou plus' : 'dormi moins de 7 h';
    const indiv = contre
      ? `Une moyenne décrit un groupe, pas chaque personne. Dans vos données, ${contre} ${pluriel(contre, 'étudiant a', 'étudiants ont')} ${groupe} et ${pluriel(contre, 'est', 'sont')} pourtant plutôt ${pluriel(contre, 'détendu', 'détendus')} (stress de 3 ou moins).`
      : 'Une moyenne décrit un groupe, pas chaque personne. Même si vos données n\'en montrent pas, rien ne garantit qu\'il n\'existe aucune exception.';
    const cause = 'C\'est aller trop loin. Vos données montrent un lien, pas une cause, puisque vous n\'avez pas décidé qui dormait combien. C\'est peut-être le stress qui empêche de dormir, ou autre chose, comme la quantité de révisions, qui joue sur les deux.';
    if (r.sens === 'moins') return [
      { t: '« Il est prouvé que dormir plus réduit le stress. »', ok: false, expl: cause },
      { t: '« Dans cet échantillon, les étudiants qui ont dormi plus étaient en moyenne moins stressés. Il faudrait d\'autres études pour comprendre pourquoi. »', ok: true, expl: 'C\'est une conclusion prudente. Elle répond à la question pour les étudiants interrogés, et reconnaît les limites de l\'étude.' },
      { t: '« Tous les étudiants qui dorment peu sont stressés. »', ok: false, expl: indiv }
    ];
    if (r.sens === 'plus') return [
      { t: '« Il est prouvé que dormir plus augmente le stress. »', ok: false, expl: cause },
      { t: '« Dans cet échantillon, ceux qui ont dormi plus étaient en moyenne un peu plus stressés. C\'est inattendu, et il faudrait d\'autres études avant d\'en tirer quoi que ce soit. »', ok: true, expl: 'C\'est une conclusion prudente. Elle décrit ce que montrent vos données, sans en faire une règle générale.' },
      { t: '« Tous les étudiants qui dorment beaucoup sont stressés. »', ok: false, expl: indiv }
    ];
    return [
      { t: '« Il est prouvé que le sommeil n\'a aucun lien avec le stress. »', ok: false, expl: `C'est aller trop loin. Ne pas voir de différence dans un échantillon ne prouve pas qu'il n'y en a aucune, et avec ${r.n} étudiants, une différence modeste peut passer inaperçue.` },
      { t: '« Dans cet échantillon, le stress est à peu près le même quel que soit le sommeil. Il faudrait d\'autres études pour trancher. »', ok: true, expl: 'C\'est une conclusion prudente. Elle décrit ce que montrent vos données, et reconnaît qu\'elles ne suffisent pas à trancher.' },
      { t: '« Les étudiants qui dorment plus sont nettement moins stressés. »', ok: false, expl: 'Ce n\'est pas ce que montrent vos données, puisque les deux moyennes sont presque identiques.' }
    ];
  }

  W['mini-recherche'] = function (racine) {
    const reduit = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const uid = 'mr-' + Math.random().toString(36).slice(2, 7);
    let etat;
    let minuterie = null;
    function initial() {
      etat = {
        etape: 0, atteinte: 0, faites: new Set(),
        ecoutes: new Set(), parle: null,
        ordreQ: melange([0, 1, 2]), essaisQ: new Set(), questionOk: false,
        n: 40, donnees: null, recueilFini: false,
        vue: 'groupes',
        ordreC: melange([0, 1, 2]), essaisC: new Set(), conclusionOk: false
      };
    }
    initial();

    racine.classList.add('w-mr');
    racine.innerHTML = `
      <ol class="mr-etapes" aria-label="Les étapes de votre mini-recherche"></ol>
      <div class="mr-scene"></div>
      <div class="mr-nav"></div>`;
    const barre = racine.querySelector('.mr-etapes');
    const scene = racine.querySelector('.mr-scene');
    const nav = racine.querySelector('.mr-nav');

    const accessible = j => j <= etat.atteinte || (j === etat.atteinte + 1 && etat.faites.has(etat.atteinte));

    function majBarre() {
      barre.innerHTML = NOMS.map((nom, j) => {
        const ok = accessible(j);
        return `<li><button type="button" data-aller="${j}" class="${ok ? 'atteinte' : ''} ${etat.faites.has(j) ? 'faite' : ''}"
          ${j === etat.etape ? 'aria-current="step"' : ''} ${ok ? '' : 'disabled'}><span class="mr-n">${j + 1}</span><span class="mr-l">${nom}</span></button></li>`;
      }).join('');
    }
    function majNav() {
      const j = etat.etape;
      nav.innerHTML = `${j > 0 ? `<button type="button" class="btn-lien" data-aller="${j - 1}">‹ ${NOMS[j - 1]}</button>` : '<span></span>'}
        ${j < NOMS.length - 1 ? `<button type="button" class="btn primaire" data-aller="${j + 1}" ${etat.faites.has(j) ? '' : 'disabled'}>Passer à « ${NOMS[j + 1]} » ›</button>` : ''}`;
    }
    function terminer(j) {
      etat.faites.add(j);
      majBarre();
      majNav();
    }
    function arreterRecueil() {
      if (!minuterie) return;
      clearInterval(minuterie);
      minuterie = null;
      etat.recueilFini = true;
      etat.faites.add(2);
    }
    function aller(j) {
      if (j === etat.etape || !accessible(j)) return;
      arreterRecueil();
      etat.etape = j;
      etat.atteinte = Math.max(etat.atteinte, j);
      rendre();
      const haut = racine.getBoundingClientRect().top;
      if (haut < 90) window.scrollBy({ top: haut - 150, behavior: reduit ? 'auto' : 'smooth' });
    }
    function rendre() {
      majBarre();
      [observer, formuler, recueillir, analyser, conclure][etat.etape]();
      majNav();
    }

    // 1. Observer
    function observer() {
      scene.innerHTML = `
        <h3>1. Observer</h3>
        <p class="mr-consigne">Juste avant un examen, voici une partie de votre promo. Touchez au moins trois étudiants pour les écouter.</p>
        <div class="mr-promo">${PROMO.map((p, i) => `<button type="button" class="mr-perso${etat.ecoutes.has(i) ? ' ecoute' : ''}" data-perso="${i}" aria-pressed="${etat.parle === i}">${visage(p.stress)}<span>${p.nom}</span></button>`).join('')}</div>
        <div class="mr-echelle" aria-hidden="true"><span><i></i>Détendu</span><span><i class="n1"></i>Un peu tendu</span><span><i class="n2"></i>Très stressé</span></div>
        <p class="mr-bulle" aria-live="polite"></p>
        <p class="mr-constat" hidden>Vous avez remarqué quelque chose. Certains étudiants semblent bien plus stressés que d'autres, et beaucoup parlent de leur nuit. C'est une <strong>observation</strong>, qui fait naître une question mais ne prouve encore rien.</p>`;
      majObserver();
    }
    function majObserver() {
      const bulle = scene.querySelector('.mr-bulle');
      const p = PROMO[etat.parle];
      bulle.className = 'mr-bulle' + (p ? '' : ' vide');
      bulle.innerHTML = p ? `<strong>${p.nom}</strong> : « ${p.dit} »` : 'Touchez un étudiant pour l\'écouter.';
      scene.querySelectorAll('[data-perso]').forEach(b => {
        const i = +b.dataset.perso;
        b.setAttribute('aria-pressed', String(i === etat.parle));
        b.classList.toggle('ecoute', etat.ecoutes.has(i));
      });
      scene.querySelector('.mr-constat').hidden = etat.ecoutes.size < 3;
    }

    // 2. Formuler
    function formuler() {
      scene.innerHTML = `
        <h3>2. Formuler une question</h3>
        <p class="mr-consigne">Votre observation doit devenir une question précise, à laquelle des données pourront répondre. Laquelle choisiriez-vous ?</p>
        <ul class="mr-options">${etat.ordreQ.map(i => `<li><button type="button" data-q="${i}">${QUESTIONS[i].t}</button></li>`).join('')}</ul>
        <div class="mr-retour" aria-live="polite"></div>`;
      formulerMaj();
    }
    // Options à choisir (questions ou conclusions) : les mauvaises réponses se grisent, la bonne termine l'étape.
    function majOptions(opts, essais, ok, attr, bonus) {
      scene.querySelectorAll(`[${attr}]`).forEach(b => {
        const i = +b.getAttribute(attr);
        b.classList.toggle('juste', ok && opts[i].ok);
        b.classList.toggle('faux', essais.has(i) && !opts[i].ok);
        b.disabled = ok || essais.has(i);
      });
      const dernier = [...essais].pop();
      const retour = scene.querySelector('.mr-retour');
      if (dernier === undefined) { retour.innerHTML = ''; return; }
      const o = opts[dernier];
      retour.innerHTML = `<p class="verdict ${o.ok ? 'ok' : 'ko'}">${o.ok ? 'Oui, c\'est celle-ci.' : 'Pas celle-ci. Essayez une autre réponse.'}</p>
        <p class="explication">${o.expl}</p>${o.ok && bonus ? bonus : ''}`;
    }

    // 3. Recueillir
    function recueillir() {
      scene.innerHTML = `
        <h3>3. Recueillir des données</h3>
        <p class="mr-consigne">Voici votre protocole. Le matin de l'examen, chaque étudiant indique combien d'heures il a dormi, puis note son stress de 0 (pas du tout) à 10 (extrêmement).</p>
        <div class="mr-protocole">
          <div class="mr-mesure"><b>Sommeil</b><span>en heures, la nuit avant l'examen</span></div>
          <div class="mr-mesure"><b>Stress</b><span>de 0 à 10, noté par l'étudiant lui-même</span></div>
        </div>
        <div class="reglage">
          <span class="reglage-lib" id="${uid}-n">Combien d'étudiants interroger ?</span>
          <div class="seg" role="radiogroup" aria-labelledby="${uid}-n">${TAILLES.map(t => `<button type="button" role="radio" data-n="${t}" aria-checked="${t === etat.n}">${t}</button>`).join('')}</div>
        </div>
        <div class="mr-recueil"><button type="button" class="btn primaire" data-recueillir></button><span class="w-aide mr-compte" aria-live="polite"></span></div>
        <div class="mr-tableau-boite" hidden>
          <table class="mr-tableau"><thead><tr><th scope="col">N°</th><th scope="col">Sommeil (h)</th><th scope="col">Stress (/10)</th></tr></thead><tbody></tbody></table>
        </div>
        <p class="mr-constat" hidden>Chaque ligne correspond à un étudiant et chaque colonne à une mesure. Ce tableau, ce sont les <strong>données</strong> de votre étude. Reste à les faire parler.</p>`;
      majRecueil();
      if (etat.donnees) {
        scene.querySelector('.mr-tableau-boite').hidden = false;
        scene.querySelector('tbody').innerHTML = etat.donnees.map(ligne).join('');
        finRecueil();
      }
    }
    const ligne = (x, i) => `<tr><td>${i + 1}</td><td>${W.fmt(x.s)}</td><td>${W.fmt(x.st)}</td></tr>`;
    function majRecueil() {
      const b = scene.querySelector('[data-recueillir]');
      b.textContent = etat.donnees ? 'Nouveau recueil' : 'Lancer le recueil';
      b.disabled = !!minuterie;
      scene.querySelectorAll('[data-n]').forEach(x => { x.setAttribute('aria-checked', String(+x.dataset.n === etat.n)); x.disabled = !!minuterie; });
    }
    function finRecueil() {
      scene.querySelector('.mr-compte').textContent = `${etat.donnees.length} réponses recueillies.`;
      scene.querySelector('.mr-constat').hidden = false;
    }
    function lancerRecueil() {
      arreterRecueil();
      etat.donnees = tirer(etat.n);
      etat.recueilFini = false;
      [2, 3, 4].forEach(j => etat.faites.delete(j));
      etat.atteinte = Math.min(etat.atteinte, 2);
      etat.essaisC = new Set();
      etat.conclusionOk = false;
      etat.ordreC = melange([0, 1, 2]);
      const boite = scene.querySelector('.mr-tableau-boite');
      const corps = scene.querySelector('tbody');
      const compte = scene.querySelector('.mr-compte');
      scene.querySelector('.mr-constat').hidden = true;
      boite.hidden = false;
      corps.innerHTML = '';
      const d = etat.donnees;
      const finir = () => {
        clearInterval(minuterie);
        minuterie = null;
        etat.recueilFini = true;
        finRecueil();
        majRecueil();
        terminer(2);
      };
      if (reduit) { corps.innerHTML = d.map(ligne).join(''); finir(); return; }
      const duree = Math.min(2400, 140 * d.length);
      const pas = Math.max(40, duree / d.length);
      const parTour = Math.ceil(d.length / (duree / pas));
      let k = 0;
      minuterie = setInterval(() => {
        const fin = Math.min(d.length, k + parTour);
        corps.insertAdjacentHTML('beforeend', d.slice(k, fin).map((x, j) => ligne(x, k + j).replace('<tr>', '<tr class="neuf">')).join(''));
        k = fin;
        boite.scrollTop = boite.scrollHeight;
        compte.textContent = `${k} sur ${d.length} réponses…`;
        if (k >= d.length) finir();
      }, pas);
      majRecueil();
      majBarre();
      majNav();
    }

    // 4. Analyser
    function analyser() {
      const r = resumer(etat.donnees);
      scene.innerHTML = `
        <h3>4. Analyser les données</h3>
        <p class="mr-consigne">C'est ici que les statistiques interviennent. On résume les données, puis on cherche des tendances ou des différences entre groupes.</p>
        <div class="mr-resume">
          <div class="stat"><span class="lib">Étudiants interrogés</span><span class="val">${r.n}</span></div>
          <div class="stat"><span class="lib">Sommeil moyen</span><span class="val">${f1(r.sommeil)}<span class="unite">h</span></span></div>
          <div class="stat"><span class="lib">Stress moyen</span><span class="val">${f1(r.stress)}<span class="unite">sur 10</span></span></div>
        </div>
        <div class="seg" role="tablist" aria-label="Type de graphique">
          <button type="button" role="tab" data-vue="groupes">Deux groupes</button>
          <button type="button" role="tab" data-vue="nuage">Nuage de points</button>
        </div>
        <div class="mr-graphe">
          <p class="w-graphe-titre"></p>
          <svg class="w-svg" role="img"></svg>
          <p class="mr-legende"><span><i class="l-pt"></i>un étudiant</span><span><i class="l-moy"></i>stress moyen du groupe</span></p>
        </div>
        <p class="mr-lecture">Les ${r.peu.n} étudiants qui ont dormi moins de 7 h ont un stress moyen de <strong>${f1(r.peu.m)}</strong> sur 10. Pour les ${r.bcp.n} qui ont dormi 7 h ou plus, il est de <strong>${f1(r.bcp.m)}</strong>.
          ${r.sens === 'pareil' ? 'Les deux moyennes sont presque identiques.'
            : `Ceux qui ont dormi plus sont donc en moyenne ${r.sens} stressés, avec ${W.fmt(Math.abs(r.ecart))} ${pluriel(Math.floor(Math.abs(r.ecart)), 'point', 'points')} d'écart.`}</p>`;
      dessiner(r);
      terminer(3);
    }
    function dessiner(r) {
      const svg = scene.querySelector('.mr-graphe svg');
      if (!svg) return;
      scene.querySelectorAll('[data-vue]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.vue === etat.vue)));
      const el = W.svg;
      const L = Math.round(Math.max(280, Math.min(720, scene.querySelector('.mr-graphe').clientWidth || 560)));
      const H = 270, m = { g: 40, d: 14, h: 30, b: 50 };
      const inner = L - m.g - m.d;
      const Y = v => m.h + (1 - v / 10) * (H - m.h - m.b);
      const rayon = r.n > 60 ? 3 : 4.5;
      svg.setAttribute('viewBox', `0 0 ${L} ${H}`);
      svg.textContent = '';
      for (let v = 0; v <= 10; v += 2) {
        el('line', { x1: m.g, x2: L - m.d, y1: Y(v), y2: Y(v), class: 'grille-ligne' }, svg);
        el('text', { x: m.g - 8, y: Y(v) + 4, class: 'axe-lib grille-lib' }, svg).textContent = v;
      }
      const moyenne = (x1, x2, v) => el('line', { x1, x2, y1: Y(v), y2: Y(v), class: 'moy-mr' }, svg);
      const valeur = (x, v) => { el('text', { x, y: Y(v) - 9, class: 'val-mr' }, svg).textContent = f1(v); };

      if (etat.vue === 'groupes') {
        scene.querySelector('.w-graphe-titre').textContent = 'Stress (sur 10) dans chaque groupe';
        svg.setAttribute('aria-label', `Le stress moyen est de ${f1(r.peu.m)} pour moins de 7 h de sommeil, et de ${f1(r.bcp.m)} pour 7 h ou plus.`);
        const bw = Math.min(130, inner * 0.32);
        [[r.peu, 'Moins de 7 h', 0.27], [r.bcp, '7 h ou plus', 0.73]].forEach(([g, lib, pos]) => {
          const cx = m.g + inner * pos;
          el('rect', { x: cx - bw / 2, y: Y(g.m), width: bw, height: Y(0) - Y(g.m), rx: 6, class: 'barre-mr' }, svg);
          g.vals.forEach(x => el('circle', { cx: cx + x.jx * bw * 0.36, cy: Y(x.st), r: rayon, class: 'pt-mr' }, svg));
          moyenne(cx - bw / 2 - 6, cx + bw / 2 + 6, g.m);
          valeur(cx, g.m);
          el('text', { x: cx, y: H - m.b + 20, class: 'axe-lib' }, svg).textContent = lib;
          el('text', { x: cx, y: H - m.b + 37, class: 'axe-lib' }, svg).textContent = `${g.n} ${pluriel(g.n, 'étudiant', 'étudiants')}`;
        });
      } else {
        scene.querySelector('.w-graphe-titre').textContent = 'Stress (sur 10) selon le nombre d\'heures de sommeil';
        svg.setAttribute('aria-label', `Nuage de points, avec un point par étudiant, le sommeil en abscisse et le stress en ordonnée.`);
        const X = h => m.g + 8 + ((h - 4) / 6) * (inner - 16);
        for (let h = 4; h <= 10; h++) el('text', { x: X(h), y: H - m.b + 18, class: 'axe-lib' }, svg).textContent = h + ' h';
        el('text', { x: m.g + inner / 2, y: H - m.b + 38, class: 'axe-lib' }, svg).textContent = 'Sommeil (heures)';
        const sep = X(6.75);
        el('line', { x1: sep, x2: sep, y1: m.h - 6, y2: Y(0), class: 'grille-ligne', 'stroke-dasharray': '4 4' }, svg);
        el('text', { x: sep - 6, y: m.h - 12, class: 'axe-lib', style: 'text-anchor: end' }, svg).textContent = '‹ moins de 7 h';
        el('text', { x: sep + 6, y: m.h - 12, class: 'axe-lib', style: 'text-anchor: start' }, svg).textContent = '7 h ou plus ›';
        etat.donnees.forEach(x => el('circle', { cx: X(borne(x.s + x.jx * 0.12, 4, 10)), cy: Y(borne(x.st + x.jy * 0.12, 0, 10)), r: rayon, class: 'pt-mr' }, svg));
        moyenne(X(4) - 4, sep - 4, r.peu.m);
        moyenne(sep + 4, X(10) + 4, r.bcp.m);
      }
      el('line', { x1: m.g, x2: L - m.d, y1: Y(0), y2: Y(0), class: 'axe-ligne' }, svg);
    }

    // 5. Conclure
    function conclure() {
      const r = resumer(etat.donnees);
      const opts = conclusions(r, etat.donnees);
      const note = r.n <= 10
        ? 'Avec seulement 10 étudiants, chaque moyenne repose sur une poignée de personnes. Interrogez-en d\'autres, et le résultat peut beaucoup changer. C\'est pour cela qu\'on recueille des données sur un grand nombre de personnes.'
        : r.n >= 150
          ? 'Avec 150 étudiants, si vous en interrogez d\'autres, le résultat bouge beaucoup moins qu\'avec 10.'
          : 'Interrogez d\'autres étudiants pour voir si vous retrouvez le même résultat. Essayez aussi avec 10, puis avec 150 étudiants.';
      scene.innerHTML = `
        <h3>5. Conclure et interpréter</h3>
        <p class="mr-consigne">Votre question était « Les étudiants qui dorment plus sont-ils moins stressés avant un examen ? ». Dans vos données, le stress moyen est de ${f1(r.peu.m)} pour ceux qui ont dormi moins de 7 h, et de ${f1(r.bcp.m)} pour les autres. Quelle conclusion est la plus juste ?</p>
        <ul class="mr-options">${etat.ordreC.map(i => `<li><button type="button" data-c="${i}">${opts[i].t}</button></li>`).join('')}</ul>
        <div class="mr-retour" aria-live="polite"></div>
        <div class="mr-suite" hidden>
          <p><strong>Et la boucle recommence.</strong> Une conclusion amène souvent de nouvelles questions. Est-ce le stress qui empêche de dormir ? Les révisions jouent-elles sur les deux ? Chacune pourrait lancer une nouvelle recherche.</p>
          <p class="mr-note">${note}</p>
          <div class="mr-boutons">
            <button type="button" class="btn primaire" data-encore>Interroger d'autres étudiants</button>
            <button type="button" class="btn secondaire" data-zero>Tout recommencer</button>
          </div>
        </div>`;
      majOptions(opts, etat.essaisC, etat.conclusionOk, 'data-c');
      scene.querySelector('.mr-suite').hidden = !etat.conclusionOk;
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const d = b.dataset;
      if (d.aller !== undefined) aller(+d.aller);
      else if (d.perso !== undefined) {
        etat.parle = +d.perso;
        etat.ecoutes.add(etat.parle);
        majObserver();
        if (etat.ecoutes.size >= 3 && !etat.faites.has(0)) terminer(0);
      } else if (d.q !== undefined) {
        const i = +d.q;
        etat.essaisQ.add(i);
        if (QUESTIONS[i].ok) etat.questionOk = true;
        formulerMaj();
      } else if (d.n !== undefined) {
        etat.n = +d.n;
        majRecueil();
      } else if (b.hasAttribute('data-recueillir')) lancerRecueil();
      else if (d.vue) {
        etat.vue = d.vue;
        dessiner(resumer(etat.donnees));
      } else if (d.c !== undefined) {
        const i = +d.c;
        const opts = conclusions(resumer(etat.donnees), etat.donnees);
        etat.essaisC.add(i);
        if (opts[i].ok) etat.conclusionOk = true;
        majOptions(opts, etat.essaisC, etat.conclusionOk, 'data-c');
        if (etat.conclusionOk) {
          scene.querySelector('.mr-suite').hidden = false;
          terminer(4);
        }
      } else if (b.hasAttribute('data-encore')) {
        etat.etape = 2;
        rendre();
        lancerRecueil();
        const haut = racine.getBoundingClientRect().top;
        if (haut < 90) window.scrollBy({ top: haut - 150, behavior: reduit ? 'auto' : 'smooth' });
      } else if (b.hasAttribute('data-zero')) {
        arreterRecueil();
        initial();
        rendre();
        const haut = racine.getBoundingClientRect().top;
        if (haut < 90) window.scrollBy({ top: haut - 150, behavior: reduit ? 'auto' : 'smooth' });
      }
    });
    function formulerMaj() {
      majOptions(QUESTIONS, etat.essaisQ, etat.questionOk, 'data-q',
        '<p class="mr-constat">On peut aussi l\'écrire sous forme d\'<strong>hypothèse</strong>, c\'est-à-dire une réponse provisoire que l\'étude va mettre à l\'épreuve. Ici, ce serait « Les étudiants qui dorment plus sont moins stressés avant un examen ».</p>');
      if (etat.questionOk && !etat.faites.has(1)) terminer(1);
    }

    let attente = null;
    window.addEventListener('resize', () => {
      clearTimeout(attente);
      attente = setTimeout(() => { if (racine.isConnected && etat.etape === 3 && etat.donnees) dessiner(resumer(etat.donnees)); }, 150);
    });

    rendre();
  };
})();
