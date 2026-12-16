/* Coquille du site : accueil, page d'une notion, espace « Testez vos connaissances », pages d'information,
   menu des chapitres, recherche et navigation. Le contenu vient de contenu/sommaire.json (window.SOMMAIRE),
   des fichiers contenu/<notion>.html (window.CONTENUS), des questions contenu/quiz/<notion>.html
   (window.QUIZ) et des pages contenu/pages/<page>.html (window.PAGES). */
(function () {
  'use strict';
  const S = window.SOMMAIRE;
  const C = window.CONTENUS;
  const Q = window.QUIZ || {};
  const P = window.PAGES || {};
  const W = window.Widgets || {};
  const memo = W.memo;
  const app = document.getElementById('app');
  const mouvementReduit = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Espace d'entraînement : son nom et sa présentation se modifient dans sommaire.json (« entrainement »).
  const E = Object.assign({
    titre: 'Testez vos connaissances',
    court: "S'entraîner",
    description: 'Des questions sur les notions de votre choix, une note sur 20, et un petit rappel à chaque erreur.'
  }, S.entrainement || {});

  const notions = [];
  S.chapitres.forEach((ch, i) => ch.notions.forEach(n => notions.push(Object.assign({}, n, {
    chapitre: ch,
    numChap: i + 1,
    teinte: ch.couleur || 'bleu',
    dispo: Object.prototype.hasOwnProperty.call(C, n.id)
  }))));

  // Pages d'information (à propos, mentions légales, contact), listées dans sommaire.json (« pages »).
  const pages = (S.pages || []).filter(p => Object.prototype.hasOwnProperty.call(P, p.id));
  const aPage = id => pages.some(p => p.id === id);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normal = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const melanger = t => {
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  };
  const pluriel = (n, mot, mots) => `${n} ${n > 1 ? (mots || mot + 's') : mot}`;
  const virgule = x => String(x).replace('.', ',');
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const dateCourte = t => {
    const d = new Date(t);
    const annee = d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '';
    return `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}${annee}`;
  };

  // ---------- Banque de questions ----------
  // Chaque fichier contenu/quiz/<notion>.html contient des <div class="question"> : énoncé, choix (la bonne
  // réponse porte data-correct), explication, et un rappel avec un exemple, montré seulement en cas d'erreur.
  // Les choix sont mélangés à chaque test ; <ol class="choix" data-fixe> garde leur ordre (« Les deux », échelles, nombres rangés).
  // data-famille="..." (facultatif, plusieurs noms séparés par des espaces) regroupe des questions qui se donnent
  // la réponse : un même test n'en tire qu'une par famille, sauf si le nombre de questions demandé l'impose.
  let banque = null;
  function lireBanque() {
    if (banque) return banque;
    banque = {};
    notions.forEach(n => {
      if (!n.dispo || !Q[n.id]) return;
      const source = document.createElement('div');
      source.innerHTML = Q[n.id];
      const liste = [...source.querySelectorAll('.question')].map((q, j) => {
        const items = [...q.querySelectorAll('.choix > li')];
        const rappel = q.querySelector('.rappel');
        const exemple = rappel && rappel.querySelector('.exemple');
        if (exemple) exemple.remove();
        const expl = q.querySelector('.explication');
        return {
          cle: n.id + ':' + (j + 1),
          notion: n,
          enonce: q.querySelector('.enonce') ? q.querySelector('.enonce').innerHTML : '',
          choix: items.map(li => li.innerHTML),
          bonne: items.findIndex(li => li.hasAttribute('data-correct')),
          fixe: !!q.querySelector('.choix[data-fixe]'),
          explication: expl ? expl.innerHTML : '',
          rappel: rappel ? rappel.innerHTML.trim() : '',
          exemple: exemple ? exemple.innerHTML : '',
          familles: (q.dataset.famille || '').toLowerCase().split(/\s+/).filter(Boolean)
        };
      }).filter(q => q.choix.length > 1 && q.bonne >= 0);
      if (liste.length) banque[n.id] = liste;
    });
    return banque;
  }
  const nbQuestions = () => Object.values(lireBanque()).reduce((s, l) => s + l.length, 0);

  // Les parties qui reviennent dans chaque notion ont chacune leur icône et leur couleur.
  const TYPES_SECTION = {
    "l'essentiel": 'essentiel',
    'à vous de manipuler': 'manipuler',
    'dans la vie de tous les jours': 'vie',
    'à retenir': 'retenir',
    'vérifiez votre compréhension': 'verifier'
  };
  const ICONES_SECTION = {
    essentiel: '<path d="M2 5.5A1.5 1.5 0 0 1 3.5 4H9a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H3.5A1.5 1.5 0 0 1 2 16z"/><path d="M22 5.5A1.5 1.5 0 0 0 20.5 4H15a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5h6a1.5 1.5 0 0 0 1.5-1.5z"/>',
    manipuler: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    vie: '<path d="M4 9h12v4.5A5.5 5.5 0 0 1 10.5 19h-1A5.5 5.5 0 0 1 4 13.5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1 1 1.5 1 2.5M12 3.5c0 1 1 1.5 1 2.5"/>',
    retenir: '<path d="M6 3.5h12v17l-6-4-6 4z"/>',
    verifier: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>'
  };
  const typeSection = (sec, titre) => sec.dataset.type || TYPES_SECTION[titre.trim().toLowerCase().replace(/’/g, "'")] || '';
  // Pastille d'une partie : l'icône de son type, ou à défaut son numéro.
  const pastille = (type, k) => (ICONES_SECTION[type]
    ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES_SECTION[type]}</svg><span class="sr-only">${k + 1}</span>`
    : String(k + 1));

  const ICONES = {
    loupe: '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    chevron: '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    bas: '<svg class="icone petite" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    retour: '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    chapitres: '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    soleil: '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    lune: '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    coche: '<svg class="icone petite" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    tester: `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES_SECTION.verifier}</svg>`,
    notions: `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES_SECTION.essentiel}</svg>`,
    info: '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/></svg>',
    courrier: '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.8 7l8.2 6 8.2-6"/></svg>'
  };
  // Logo officiel ORCID (identifiant des chercheurs), qui renvoie au profil de l'auteur.
  const ORCID = '<svg class="orcid-logo" viewBox="0 0 256 256" aria-hidden="true"><path fill="#A6CE39" d="M256 128c0 70.7-57.3 128-128 128S0 198.7 0 128 57.3 0 128 0s128 57.3 128 128z"/><path fill="#fff" d="M86.3 186.2H70.9V79.1h15.4v107.1zM108.9 79.1h41.6c39.6 0 57 28.3 57 53.6 0 27.5-21.5 53.6-56.8 53.6h-41.8V79.1zm15.4 93.3h24.5c34.9 0 42.9-26.5 42.9-39.7C191.7 111.2 178 93 148 93h-23.7v79.4zM88.7 56.8c0 5.5-4.5 10.1-10.1 10.1s-10.1-4.6-10.1-10.1c0-5.6 4.5-10.1 10.1-10.1s10.1 4.6 10.1 10.1z"/></svg>';
  const A = S.auteur || {};
  const L = S.licence || {};
  const lienOrcid = () => (A.orcid ? `<a class="orcid" href="${esc(A.orcid)}" target="_blank" rel="noopener" title="Profil ORCID de ${esc(A.nom || '')}" aria-label="Profil ORCID de ${esc(A.nom || '')}">${ORCID}</a>` : '');
  const LOGO = `<svg class="logo" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    <rect class="fond" width="32" height="32" rx="10"/>
    <path class="trait" d="M5 23.5c4.5 0 5.5-13 11-13s6.5 13 11 13" stroke-width="2.4" stroke-linecap="round"/>
    <path class="trait" d="M16 9.5v15" stroke-width="1.6" stroke-dasharray="2 2.4"/>
  </svg>`;

  // ---------- Coquille ----------
  function menuChapitres() {
    const titre = ch => {
      const pa = (S.parties || []).find(x => x.id === ch.partie);
      return pa ? `<p class="mc-partie">${esc(pa.titre)}</p>` : '';
    };
    return S.chapitres.map((ch, i) => `${i === 0 || ch.partie !== S.chapitres[i - 1].partie ? titre(ch) : ''}
      <div class="mc-chap" data-teinte="${esc(ch.couleur || 'bleu')}">
        <p class="mc-titre"><span class="mc-num">${i + 1}</span>${esc(ch.titre)}</p>
        <ul>${notions.filter(n => n.chapitre === ch).map(n => n.dispo
          ? `<li><a class="mc-notion" href="#${n.id}">${esc(n.titre)}</a></li>`
          : `<li><span class="mc-notion inactive">${esc(n.titre)}<span class="etat">Bientôt</span></span></li>`).join('')}</ul>
      </div>`).join('') + (nbQuestions() ? `
      <div class="mc-chap mc-test" data-teinte="vert">
        <a class="mc-notion" data-nouveau-test href="#tester"><span class="mc-num">${ICONES.tester}</span><span class="mc-texte"><strong>${esc(E.court)}</strong>${esc(E.titre)}</span></a>
      </div>` : '') + (aPage('index') ? `
      <div class="mc-chap" data-teinte="bleu">
        <a class="mc-notion" href="#index">Index des termes</a>
      </div>` : '');
  }

  // Pied de page : crédit avec l'ORCID de l'auteur, licences, et liens vers les pages d'information.
  function piedDePage() {
    let credit = esc(S.credit || '');
    if (A.nom && A.orcid && credit.includes(esc(A.nom))) credit = credit.replace(esc(A.nom), `<span class="nom-auteur">${esc(A.nom)}${lienOrcid()}</span>`);
    const liens = [
      ['index', 'index', 'Index des termes'],
      ['a-propos', 'a-propos', 'À propos'],
      ['a-propos', 'a-propos/licence', 'Licence'],
      ['mentions-legales', 'mentions-legales', 'Mentions légales'],
      ['mentions-legales', 'mentions-legales/donnees', 'Confidentialité'],
      ['contact', 'contact', 'Contact']
    ].filter(([page]) => aPage(page));
    return `<p class="pied-credit">${credit}</p>
      ${L.contenu ? `<p class="pied-licence">Textes et questions sous licence <a href="${esc(L.contenuLien || '#a-propos/licence')}" target="_blank" rel="license noopener">${esc(L.contenu)}</a>${L.code ? `, code sous licence <a href="${aPage('a-propos') ? '#a-propos/licence' : esc(L.codeLien || '')}">${esc(L.code)}</a>` : ''}.</p>` : ''}
      ${liens.length ? `<nav class="pied-liens" aria-label="Informations">${liens.map(([, h, lib]) => `<a href="#${h}">${lib}</a>`).join('')}</nav>` : ''}
      <span class="version">Version ${esc(S.version)}</span>`;
  }

  app.innerHTML = `
    <button type="button" class="lien-evitement" data-evitement>Aller au contenu</button>
    <div class="voile" aria-hidden="true"></div>
    <header class="barre glass">
      <a class="marque" href="#">${LOGO}<span>${esc(S.titreCourt || S.titre)}<span class="lib-large2"> ${esc(S.titreSuite || '')}</span></span></a>
      <div class="barre-actions">
        <button type="button" class="btn-barre" id="btn-chapitres" aria-expanded="false" aria-controls="menu-chapitres">${ICONES.chapitres}<span class="lib-large">Chapitres</span>${ICONES.bas}</button>
        ${nbQuestions() ? `<a class="btn-barre btn-tester" id="btn-tester" data-nouveau-test href="#tester" aria-label="${esc(E.court)}">${ICONES.tester}<span class="lib-large">${esc(E.court)}</span></a>` : ''}
        <button type="button" class="btn-barre" data-ouvre-recherche aria-label="Rechercher une notion">${ICONES.loupe}<span class="lib-large">Rechercher</span><kbd>/</kbd></button>
        <button type="button" class="btn-barre btn-theme" id="btn-theme"></button>
      </div>
    </header>
    <nav class="menu-chapitres glass" id="menu-chapitres" aria-label="Chapitres" hidden>${menuChapitres()}</nav>
    <div id="vue"></div>
    <footer class="pied">${piedDePage()}</footer>
    <div class="recherche" id="recherche" hidden>
      <div class="recherche-panneau glass" role="dialog" aria-modal="true" aria-label="Rechercher une notion">
        <div class="recherche-champ">${ICONES.loupe}
          <input id="champ-recherche" type="search" placeholder="Moyenne, variable, histogramme…" autocomplete="off" spellcheck="false" aria-label="Rechercher une notion">
          <button type="button" class="fermer" data-ferme-recherche>Échap</button>
        </div>
        <ul class="resultats" id="resultats"></ul>
      </div>
    </div>`;
  const vue = document.getElementById('vue');
  const recherche = document.getElementById('recherche');
  const champ = document.getElementById('champ-recherche');
  const resultats = document.getElementById('resultats');
  const btnChapitres = document.getElementById('btn-chapitres');
  const menu = document.getElementById('menu-chapitres');
  let routeActuelle = '';   // adresse affichée, sans le « # » (par exemple « loi-normale/s-3 »)

  // Menu « Chapitres ». Ouvert au clavier, il reçoit le focus sur la notion affichée (ou la première).
  function basculerMenu(ouvrir, auClavier) {
    const ouvert = ouvrir ?? menu.hidden;
    menu.hidden = !ouvert;
    btnChapitres.setAttribute('aria-expanded', String(ouvert));
    if (!ouvert) return;
    const actuel = '#' + routeActuelle.split('/')[0];
    let lienActuel = null;
    menu.querySelectorAll('a.mc-notion').forEach(a => {
      const oui = a.getAttribute('href') === actuel;
      a.classList.toggle('actuelle', oui);
      if (oui) { a.setAttribute('aria-current', 'page'); lienActuel = a; } else a.removeAttribute('aria-current');
    });
    if (auClavier) (lienActuel || menu.querySelector('a.mc-notion')).focus();
  }
  btnChapitres.addEventListener('click', e => basculerMenu(undefined, e.detail === 0));
  // Le menu se referme quand le focus le quitte (sinon la tabulation continue sous le menu ouvert).
  menu.addEventListener('focusout', e => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== btnChapitres) basculerMenu(false);
  });

  // ---------- Thème clair / sombre ----------
  const racineDoc = document.documentElement;
  const btnTheme = document.getElementById('btn-theme');
  const sombreSysteme = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const themeActuel = () => racineDoc.dataset.theme || (sombreSysteme && sombreSysteme.matches ? 'dark' : 'light');
  function majBoutonTheme() {
    const sombre = themeActuel() === 'dark';
    btnTheme.innerHTML = sombre ? ICONES.soleil : ICONES.lune;
    btnTheme.setAttribute('aria-label', sombre ? 'Passer au thème clair' : 'Passer au thème sombre');
    btnTheme.title = sombre ? 'Thème clair' : 'Thème sombre';
  }
  const themeMemorise = memo.lire('theme', null);
  if (themeMemorise === 'dark' || themeMemorise === 'light') racineDoc.dataset.theme = themeMemorise;
  btnTheme.addEventListener('click', () => {
    const suivant = themeActuel() === 'dark' ? 'light' : 'dark';
    racineDoc.dataset.theme = suivant;
    memo.ecrire('theme', suivant);
    majBoutonTheme();
  });
  if (sombreSysteme && sombreSysteme.addEventListener) sombreSysteme.addEventListener('change', majBoutonTheme);
  majBoutonTheme();

  // ---------- Accueil ----------
  function ligneNotion(n, vues) {
    const texte = `<span class="ln-texte"><span class="ln-titre">${esc(n.titre)}</span><span class="ln-resume">${esc(n.resume)}</span></span>`;
    if (!n.dispo) return `<li><div class="ligne-notion inactive" aria-disabled="true">${texte}<span class="etat">Bientôt</span></div></li>`;
    return `<li><a class="ligne-notion" href="#${n.id}">${texte}${vues.includes(n.id) ? '<span class="etat vu">Vue</span>' : ''}${ICONES.chevron}</a></li>`;
  }

  // Carte qui mène à l'espace d'entraînement (accueil, et fin de chaque notion).
  function carteTest(lien, titre, description, meta, classe) {
    return `<a class="carte-test glass ${classe || ''}" data-teinte="vert" data-nouveau-test href="${lien}">
      <span class="ct-icone">${ICONES.tester}</span>
      <span class="ct-texte"><span class="ct-titre">${esc(titre)}</span><span class="ct-desc">${esc(description)}</span>${meta ? `<span class="ct-meta">${meta}</span>` : ''}</span>
      <span class="btn primaire">Commencer</span>
    </a>`;
  }

  // inconnue : l'adresse demandée ne correspond à aucune page (lien ancien ou mal recopié).
  function vueAccueil(inconnue) {
    const vues = memo.lire('vues', []);
    const b = lireBanque();
    const nq = nbQuestions();
    document.title = S.titreOnglet || S.titre;
    const nv = vues.length, nn = notions.filter(n => n.dispo).length;
    const atout = (t, i, h, d) => `<li class="atout" data-teinte="${t}"><span class="atout-i"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES_SECTION[i]}</svg></span><h3>${h}</h3><p>${d}</p></li>`;
    vue.innerHTML = `
      <main class="page accueil garde">
        <header class="page-tete garde-hero">
          ${inconnue ? `<p class="avis-introuvable" role="status">Cette page n'existe pas (ou plus). Voici l'accueil.</p>` : ''}
          <p class="eyebrow">${esc(S.public)}</p>
          <h1>${esc(S.accroche)}</h1>
          <p class="lead">${esc(S.presentation)}</p>
          <div class="garde-actions">
            <a class="btn primaire" href="#bases">Commencer par les bases</a>
            ${nq ? '<a class="btn secondaire" href="#tester">Tester mes connaissances</a>' : ''}
          </div>
          <p class="garde-meta">${nv ? `Vous avez déjà vu ${nv} notion${nv > 1 ? 's' : ''} sur ${nn}.` : `${pluriel(nn, 'notion')} à explorer`} · Gratuit, sans compte, et sans connexion une fois la page ouverte.</p>
        </header>
        <ul class="atouts">
          ${atout('rose', 'manipuler', 'Vous manipulez', 'Déplacez des points, glissez des curseurs, refaites des tirages : le résultat change sous vos yeux.')}
          ${atout('bleu', 'essentiel', 'Vous comprenez', 'Chaque notion tient en peu de mots, avec des exemples de psychologie et le vocabulaire de vos cours.')}
          ${atout('vert', 'verifier', 'Vous vérifiez', 'Des questions pour savoir où vous en êtes, avec un petit rappel à chaque erreur.')}
        </ul>
        <section class="garde-parcours" aria-labelledby="garde-titre">
          <h2 id="garde-titre">${['Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'][parties.length - 1] || parties.length} rubriques, dans cet ordre</h2>
          <div class="grandes-rubriques">
            ${parties.map((pa, i) => cartePartie(pa, i + 1)).join('')}
          </div>
        </section>
        ${nq ? `<section class="garde-parcours garde-test" aria-labelledby="garde-test">
          <h2 id="garde-test">Et à tout moment, entraînez-vous</h2>
          ${carteTest('#tester', E.titre, E.description, `${pluriel(nq, 'question')} sur ${pluriel(Object.keys(b).length, 'notion')}`, '')}
        </section>` : ''}
      </main>`;
  }

  // Les grandes rubriques de l'accueil : une carte par partie de sommaire.json.
  const parties = S.parties || [{ id: 'notions', titre: 'Les notions', description: '' }];
  const cartePartie = (pa, etape) => {
    const chs = S.chapitres.filter(ch => (ch.partie || parties[0].id) === pa.id);
    const ns = notions.filter(n => chs.includes(n.chapitre));
    const pretes = ns.filter(n => n.dispo).length;
    const meta = pretes === ns.length ? `${pluriel(ns.length, 'notion')} · ${pluriel(chs.length, 'chapitre')}` : `${pretes} notion${pretes > 1 ? 's' : ''} disponible${pretes > 1 ? 's' : ''} sur ${ns.length}, les autres arrivent`;
    return `<a class="carte-test glass" data-teinte="${esc(chs[0] ? chs[0].couleur || 'bleu' : 'bleu')}" href="#${pa.id}">
      <span class="ct-icone">${ICONES.notions}</span>
      <span class="ct-texte">${etape ? `<span class="ct-etape">Rubrique ${etape}</span>` : ''}<span class="ct-titre">${esc(pa.titre)}</span><span class="ct-desc">${esc(pa.description || '')}</span><span class="ct-meta">${meta}</span></span>
      <span class="btn primaire">Ouvrir</span>
    </a>`;
  };

  // Page d'une partie : ses chapitres, avec leurs notions.
  function vuePartie(pa) {
    const vues = memo.lire('vues', []);
    document.title = `${pa.titre} · ${S.titre}`;
    vue.innerHTML = `
      <main class="page accueil">
        <header class="page-tete">
          <p class="eyebrow"><a href="#">${ICONES.retour}Sommaire</a></p>
          <h1>${esc(pa.titre)}</h1>
          ${pa.description ? `<p class="lead">${esc(pa.description)}</p>` : ''}
        </header>
        ${encadreAvant(pa.avant, (S.chapitres.find(ch => ch.partie === pa.id) || {}).couleur, pa.avantTitre)}
        <div class="chapitres">
          ${S.chapitres.map((ch, i) => ({ ch, i })).filter(({ ch }) => (ch.partie || parties[0].id) === pa.id).map(({ ch, i }) => `
            <section class="chapitre glass" data-teinte="${esc(ch.couleur || 'bleu')}" aria-labelledby="chap-${i + 1}">
              <header class="chap-tete">
                <span class="chap-num" aria-hidden="true">${i + 1}</span>
                <div><h3 id="chap-${i + 1}">${esc(ch.titre)}</h3><p>${esc(ch.description)}</p></div>
              </header>
              <ul class="liste-notions">${notions.filter(n => n.chapitre === ch).map(n => ligneNotion(n, vues)).join('')}</ul>
            </section>`).join('')}
        </div>
      </main>`;
  }

  // ---------- Page d'une notion ----------
  let nettoyer = null;   // ce qu'il faut arrêter en quittant la page (suivi de lecture)
  let clavier = null;    // raccourcis clavier propres à la page affichée

  // Dernier résultat de l'étudiant sur une notion.
  function metaTest(n) {
    const sc = memo.lire('scores', {})[n.id];
    return sc && sc.t ? `Dernière fois ${sc.b} sur ${sc.t}` : '';
  }

  function voisine(n, lib, classe) {
    if (!n) return '<span></span>';
    const corps = `<span class="lib">${lib}</span><span class="titre">${esc(n.titre)}</span>`;
    if (!n.dispo) return `<div class="voisine glass inactive ${classe}">${corps}<span class="etat">Bientôt</span></div>`;
    return `<a class="voisine glass ${classe}" href="#${n.id}">${corps}</a>`;
  }

  // choixGaleries : l'activité affichée dans chaque galerie, gardée dans l'historique (bouton Retour).
  // Rappel « Ce qu'il faut avoir compris avant » d'une rubrique ou d'une notion (champ « avant » de sommaire.json)
  const encadreAvant = (avant, teinte, titre) => avant ? `<section class="chapitre glass avant" data-teinte="${esc(teinte || 'bleu')}"><header class="chap-tete"><div><h3>${esc(titre || "Ce qu'il faut avoir compris avant")}</h3></div></header>
          <ul>${avant.map(a => notions.some(n => n.id === a.id && n.dispo) ? `<li><a href="#${a.id}">${esc(a.texte)}</a></li>` : `<li>${esc(a.texte)}</li>`).join('')}</ul></section>` : '';

  function vueNotion(n, choixGaleries) {
    const source = document.createElement('div');
    source.innerHTML = C[n.id];
    const sections = [...source.children].filter(e => e.tagName === 'SECTION');
    const titres = sections.map(s => s.dataset.titre || '');
    const types = sections.map((s, k) => typeSection(s, titres[k]));
    const i = notions.indexOf(n);
    const nq = (lireBanque()[n.id] || []).length;
    document.title = `${n.titre} · ${S.titre}`;
    vue.innerHTML = `
      <main class="page notion" data-teinte="${esc(n.teinte)}">
        <div class="notion-grille">
          <aside class="plan" aria-label="Parties de la notion">
            <button type="button" class="plan-actuel" aria-expanded="false">
              <span class="plan-pos">1/${titres.length}</span><span class="plan-titre">${esc(titres[0])}</span>${ICONES.bas}
            </button>
            <div class="plan-corps">
              <p class="plan-lib">Dans cette notion</p>
              <ol class="plan-liste">
                ${titres.map((t, k) => `<li><button type="button" data-cible="s-${k + 1}"${types[k] ? ` class="s-${types[k]}"` : ''}><span class="plan-num${types[k] ? ' typee' : ''}">${pastille(types[k], k)}</span><span>${esc(t)}</span></button></li>`).join('')}
              </ol>
              ${nq ? `<a class="plan-test" data-nouveau-test href="#tester/${n.id}">${ICONES.tester}Se tester</a>` : ''}
              <a class="plan-retour" href="#">${ICONES.retour}Sommaire</a>
            </div>
          </aside>
          <div class="notion-contenu">
            <header class="page-tete">
              <p class="eyebrow chap-etiquette"><span class="pastille"></span>Chapitre ${n.numChap} · ${esc(n.chapitre.titre)}</p>
              <h1>${esc(n.titre)}</h1>
              <p class="lead">${esc(n.resume)}</p>
            </header>
            ${encadreAvant(n.avant, n.teinte)}
            <div class="sections"></div>
            ${nq ? carteTest('#tester/' + n.id, 'Testez-vous sur cette notion', `${pluriel(nq, 'question')}, et un petit rappel avec un exemple de la vie de tous les jours à chaque erreur.`, metaTest(n), 'vers-test') : ''}
            <nav class="suite" aria-label="Notions voisines">
              ${voisine(notions[i - 1], 'Notion précédente', 'precedente')}
              ${voisine(notions[i + 1], 'Notion suivante', 'suivante')}
            </nav>
            ${aPage('contact') ? `<p class="notion-contact">${ICONES.courrier}Une erreur ou une question sur cette notion ? <a href="#contact/${n.id}">Écrire à l'auteur</a></p>` : ''}
          </div>
        </div>
      </main>`;
    const conteneur = vue.querySelector('.sections');
    sections.forEach((s, k) => {
      const p = document.createElement('section');
      p.className = 'panneau glass prose';
      p.id = 's-' + (k + 1);
      if (types[k]) p.classList.add('s-' + types[k]);
      p.innerHTML = `<h2><span class="num-partie${types[k] ? ' typee' : ''}">${pastille(types[k], k)}</span>${esc(titres[k])}</h2>${s.innerHTML}`;
      conteneur.appendChild(p);
    });
    initGaleries(conteneur, choixGaleries);
    monterVisibles(conteneur);
    nettoyer = suivreLecture(vue.querySelector('.plan'), [...conteneur.children], titres);
    const vues = memo.lire('vues', []);
    if (!vues.includes(n.id)) memo.ecrire('vues', [...vues, n.id]);
  }

  // ---------- Pages d'information ----------
  // contenu/pages/<id>.html contient des <section data-titre="..." id="...">. Avec plusieurs sections, la page
  // a le même menu latéral qu'une notion ; « #page/section » ouvre la page directement sur une section.
  // Pour la page Contact, « #contact/<notion> » préremplit la notion concernée.
  function vuePage(p, ancre) {
    const source = document.createElement('div');
    source.innerHTML = P[p.id];
    const sections = [...source.children].filter(e => e.tagName === 'SECTION');
    const titres = sections.map(s => s.dataset.titre || '');
    const ids = sections.map((s, k) => (s.id ? 'p-' + s.id : 's-' + (k + 1)));
    const avecPlan = sections.length > 1;
    const autres = pages.filter(x => x.id !== p.id);
    document.title = `${p.titre} · ${S.titre}`;
    vue.innerHTML = `
      <main class="page annexe${avecPlan ? '' : ' simple'}" data-teinte="${esc(p.couleur || 'bleu')}">
        <div class="${avecPlan ? 'notion-grille' : 'annexe-colonne'}">
          ${avecPlan ? `<aside class="plan" aria-label="Parties de la page">
            <button type="button" class="plan-actuel" aria-expanded="false">
              <span class="plan-pos">1/${titres.length}</span><span class="plan-titre">${esc(titres[0])}</span>${ICONES.bas}
            </button>
            <div class="plan-corps">
              <p class="plan-lib">Dans cette page</p>
              <ol class="plan-liste">
                ${titres.map((t, k) => `<li><button type="button" data-cible="${ids[k]}"><span class="plan-num">${k + 1}</span><span>${esc(t)}</span></button></li>`).join('')}
              </ol>
              <a class="plan-retour" href="#">${ICONES.retour}Sommaire</a>
            </div>
          </aside>` : ''}
          <div class="notion-contenu">
            <header class="page-tete">
              <p class="eyebrow">Informations</p>
              <h1>${esc(p.titre)}</h1>
              ${p.resume ? `<p class="lead">${esc(p.resume)}</p>` : ''}
            </header>
            <div class="sections"></div>
            ${autres.length ? `<nav class="annexe-liens" aria-label="Autres pages d'information">${autres.map(x => `<a class="glass" href="#${x.id}">${x.id === 'contact' ? ICONES.courrier : ICONES.info}<span>${esc(x.court || x.titre)}</span>${ICONES.chevron}</a>`).join('')}</nav>` : ''}
          </div>
        </div>
      </main>`;
    const conteneur = vue.querySelector('.sections');
    sections.forEach((s, k) => {
      const panneau = document.createElement('section');
      panneau.className = 'panneau glass prose';
      panneau.id = ids[k];
      panneau.innerHTML = `${titres[k] ? `<h2>${avecPlan ? `<span class="num-partie">${k + 1}</span>` : ''}${esc(titres[k])}</h2>` : ''}${s.innerHTML}`;
      conteneur.appendChild(panneau);
    });
    conteneur.querySelectorAll('[data-version]').forEach(x => { x.textContent = S.version; });
    conteneur.querySelectorAll('a[href*="orcid.org"]').forEach(x => { x.classList.add('lien-orcid'); x.insertAdjacentHTML('afterbegin', ORCID); });
    if (p.id === 'contact' && ancre && notions.some(n => n.id === ancre && n.dispo)) {
      conteneur.querySelectorAll('[data-widget="contact"]').forEach(w => { w.dataset.notion = ancre; });
    }
    monterVisibles(conteneur);
    if (avecPlan) nettoyer = suivreLecture(vue.querySelector('.plan'), [...conteneur.children], titres);
    return ancre ? document.getElementById('p-' + ancre) : null;
  }

  // Menu latéral : met en avant la partie en cours de lecture ; sur téléphone, il se replie en une ligne.
  // Déplié, il se referme quand on fait défiler la page, quand on touche ailleurs et avec Échap.
  function suivreLecture(plan, panneaux, titres) {
    const boutons = [...plan.querySelectorAll('[data-cible]')];
    const actuel = plan.querySelector('.plan-actuel');
    let indice = -1;
    let yOuverture = 0;
    let tOuverture = 0;
    function maj() {
      if (plan.classList.contains('ouvert')) {
        // Déplier le menu décale la page (ancrage du défilement du navigateur) : ce décalage ne le referme pas.
        if (performance.now() - tOuverture < 300) yOuverture = window.scrollY;
        else if (Math.abs(window.scrollY - yOuverture) > 24) fermer();
      }
      const repere = window.innerHeight * 0.3;
      let k = 0;
      panneaux.forEach((p, j) => { if (p.getBoundingClientRect().top <= repere) k = j; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) k = panneaux.length - 1;
      if (k === indice) return;
      indice = k;
      boutons.forEach((b, j) => {
        b.classList.toggle('active', j === k);
        b.classList.toggle('lue', j < k);
        if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      actuel.className = 'plan-actuel ' + ([...boutons[k].classList].find(c => c.startsWith('s-')) || '');
      actuel.querySelector('.plan-pos').textContent = `${k + 1}/${titres.length}`;
      actuel.querySelector('.plan-titre').textContent = titres[k];
    }
    let attente = false;
    const auDefilement = () => {
      if (attente) return;
      attente = true;
      requestAnimationFrame(() => { attente = false; maj(); });
    };
    const fermer = () => { plan.classList.remove('ouvert'); actuel.setAttribute('aria-expanded', 'false'); };
    actuel.addEventListener('click', () => {
      const ouvert = plan.classList.toggle('ouvert');
      actuel.setAttribute('aria-expanded', String(ouvert));
      tOuverture = performance.now();
      yOuverture = window.scrollY;
    });
    plan.addEventListener('click', e => { if (e.target.closest('[data-cible]')) fermer(); });
    const ailleurs = e => { if (plan.classList.contains('ouvert') && !plan.contains(e.target)) fermer(); };
    const echap = e => {
      if (e.key !== 'Escape' || !plan.classList.contains('ouvert')) return;
      fermer();
      actuel.focus();
    };
    document.addEventListener('click', ailleurs);
    document.addEventListener('keydown', echap);
    window.addEventListener('scroll', auDefilement, { passive: true });
    window.addEventListener('resize', auDefilement);
    maj();
    return () => {
      document.removeEventListener('click', ailleurs);
      document.removeEventListener('keydown', echap);
      window.removeEventListener('scroll', auDefilement);
      window.removeEventListener('resize', auDefilement);
    };
  }

  // Monte les graphiques interactifs visibles ; ceux d'un graphique encore caché le seront à son affichage.
  function monterVisibles(portee) {
    portee.querySelectorAll('[data-widget]:not([data-monte])').forEach(e => {
      if (e.getClientRects().length) W.monter(e);
    });
  }

  // Plusieurs graphiques ou activités pour une même notion : un seul affiché, et un menu pour choisir.
  // <div class="galerie" data-libelle="activité"> contient des <div class="variante" data-titre="...">.
  // La liste est faite de simples boutons ; celui de l'activité affichée porte aria-current.
  // choix : l'activité à afficher dans chaque galerie de la page, dans l'ordre (par défaut la première).
  let numGalerie = 0;
  function initGaleries(portee, choix) {
    portee.querySelectorAll('.galerie').forEach((g, numero) => {
      const variantes = [...g.children].filter(e => e.classList.contains('variante'));
      if (variantes.length < 2) return;
      const libelle = g.dataset.libelle || 'graphique';
      const Lib = libelle.charAt(0).toUpperCase() + libelle.slice(1);
      const idListe = 'galerie-' + (++numGalerie);
      const voulu = Array.isArray(choix) ? choix[numero] : 0;
      let k = Number.isInteger(voulu) && voulu >= 0 && voulu < variantes.length ? voulu : 0;
      const tete = document.createElement('div');
      tete.className = 'galerie-tete';
      tete.innerHTML = `<p class="galerie-pos"><span class="galerie-num"></span><span class="galerie-titre"></span></p>
        <div class="galerie-choix">
          <button type="button" class="btn-autre" aria-expanded="false" aria-controls="${idListe}">Choisir un${libelle.startsWith('activ') ? 'e' : ''} ${libelle}${ICONES.bas}</button>
          <ul class="galerie-liste" id="${idListe}" aria-label="${Lib}s disponibles" hidden>
            ${variantes.map((v, j) => `<li><button type="button" data-variante="${j}"><span class="gl-num">${j + 1}</span><span>${esc(v.dataset.titre || Lib + ' ' + (j + 1))}</span>${ICONES.coche}</button></li>`).join('')}
          </ul>
        </div>`;
      g.prepend(tete);
      const bouton = tete.querySelector('.btn-autre');
      const liste = tete.querySelector('.galerie-liste');
      const ouvrir = o => { liste.hidden = !o; bouton.setAttribute('aria-expanded', String(o)); };
      const afficher = () => {
        variantes.forEach((v, j) => { v.hidden = j !== k; });
        g.dataset.choix = k;
        tete.querySelector('.galerie-num').textContent = `${Lib} ${k + 1} sur ${variantes.length}`;
        tete.querySelector('.galerie-titre').textContent = variantes[k].dataset.titre || '';
        liste.querySelectorAll('[data-variante]').forEach((b, j) => {
          if (j === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
        monterVisibles(g);
      };
      bouton.addEventListener('click', () => ouvrir(liste.hidden));
      liste.addEventListener('click', e => {
        const b = e.target.closest('[data-variante]');
        if (!b) return;
        k = +b.dataset.variante;
        ouvrir(false);
        afficher();
        memoriserPosition();
        bouton.focus();
      });
      tete.addEventListener('keydown', e => { if (e.key === 'Escape' && !liste.hidden) { e.stopPropagation(); ouvrir(false); bouton.focus(); } });
      afficher();
    });
  }

  // ---------- Espace « Testez vos connaissances » ----------
  // #tester : choix des notions et du nombre de questions. #tester/<notion> : toutes les questions d'une notion.
  // Le test en cours survit à un détour par une notion (lien « Revoir la notion », bouton retour du navigateur),
  // et à un rechargement de la page : il est gardé dans le navigateur (« test-en-cours ») à chaque réponse.
  // Un test commencé n'est jamais remplacé sans demander, une fois qu'on a répondu à une question.
  let test = null;
  let repriseImpossible = false;   // un test gardé n'a pas pu être reconstruit (questions changées depuis)
  let testGarde = false;           // le test en cours est bien gardé dans le navigateur (stockage disponible)
  const LETTRES = 'ABCDEF';
  const ICONE_RAPPEL = `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES_SECTION.retenir}</svg>`;
  const ICONE_VIE = `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES_SECTION.vie}</svg>`;

  function pageTest(contenu, classe) {
    vue.innerHTML = `<main class="page test ${classe}" data-teinte="vert">${contenu}</main>`;
    window.scrollTo(0, 0);
  }

  // Choix mélangés à chaque test, sauf quand l'ordre a un sens (<ol class="choix" data-fixe>). Le test garde une
  // copie de la question (base = l'originale, ordre = place d'origine de chaque choix affiché).
  const brasser = (q, ordre) => {
    const b = q.base || q;
    const tous = b.choix.map((_, i) => i);
    if (!(Array.isArray(ordre) && ordre.length === tous.length && new Set(ordre).size === tous.length && ordre.every(i => tous.includes(i)))) {
      ordre = b.fixe ? tous : melanger(tous.slice());
    }
    return { ...b, base: b, ordre, choix: ordre.map(i => b.choix[i]), bonne: ordre.indexOf(b.bonne) };
  };

  // Empreinte d'une question : si son texte a changé depuis, un test gardé n'est pas repris.
  const empreinte = q => {
    const s = q.enonce + '|' + q.choix.join('|');
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return h;
  };

  // Met à jour le bouton « S'entraîner » (pastille du test en cours) et le test gardé dans le navigateur.
  function suivreTest() {
    const enCours = !!(test && !test.fini);
    if (enCours) {
      memo.ecrire('test-en-cours', {
        origine: test.origine,
        revision: test.revision,
        k: test.k,
        reponses: test.reponses,
        questions: test.questions.map(q => [q.cle, empreinte(q.base || q), q.ordre])
      });
      testGarde = memo.lire('test-en-cours', null) !== null;
    } else if (memo.lire('test-en-cours', null) !== null) memo.retirer('test-en-cours');
    const bt = document.getElementById('btn-tester');
    if (!bt) return;
    bt.classList.toggle('en-cours', enCours);
    bt.title = enCours ? `Test en cours, question ${test.k + 1} sur ${test.questions.length}` : '';
  }

  // Reconstruit le test gardé, au chargement. Une question disparue ou modifiée fait abandonner la reprise.
  function reprendreTest() {
    const t = memo.lire('test-en-cours', null);
    if (!t) return null;
    const b = lireBanque();
    try {
      const parCle = {};
      Object.values(b).forEach(l => l.forEach(q => { parCle[q.cle] = q; }));
      const questions = t.questions.map(([cle, e, ordre]) => (parCle[cle] && empreinte(parCle[cle]) === e ? brasser(parCle[cle], ordre) : null));
      const reponses = t.reponses;
      const valide = questions.length > 0 && questions.every(Boolean)
        && Number.isInteger(t.k) && t.k >= 0 && t.k < questions.length
        && Array.isArray(reponses) && (reponses.length === t.k || reponses.length === t.k + 1)
        && reponses.every((r, j) => Number.isInteger(r) && r >= 0 && r < questions[j].choix.length)
        && (t.origine === 'tester' || !!b[t.origine]);
      if (valide) return { origine: t.origine, questions, k: t.k, reponses, fini: false, revision: !!t.revision };
    } catch (e) { /* données illisibles : abandon de la reprise */ }
    memo.retirer('test-en-cours');
    repriseImpossible = true;
    return null;
  }

  function vueTest(idNotion) {
    const b = lireBanque();
    document.title = `${E.titre} · ${S.titre}`;
    if (idNotion && !b[idNotion]) idNotion = '';
    if (idNotion && !(test && test.origine === idNotion)) {
      if (test && !test.fini && test.reponses.length) return ecranReprise(idNotion);
      nouveauTest([idNotion], 'toutes', idNotion);
    }
    if (!test) return ecranChoix();
    return test.fini ? ecranBilan() : ecranQuestion();
  }

  // Un autre test est en cours : le reprendre, ou commencer celui de la notion (l'autre est alors abandonné).
  function ecranReprise(idNotion) {
    const n = notions.find(x => x.id === idNotion);
    const autre = notions.find(x => x.id === test.origine);
    pageTest(`
      <header class="page-tete">
        <p class="eyebrow chap-etiquette">${ICONES.tester}${esc(E.court)}</p>
        <h1>Vous avez un test en cours</h1>
      </header>
      <section class="panneau glass tr">
        <p class="tr-texte">Vous en êtes à la question ${test.k + 1} sur ${test.questions.length}${autre ? ` du test sur « ${esc(autre.titre)} »` : ''}${test.revision ? ' (questions ratées)' : ''}. Si vous commencez le test sur « ${esc(n.titre)} », ce test-là sera abandonné.</p>
        <div class="tb-actions">
          <button type="button" class="btn primaire" data-reprendre>Reprendre ce test${ICONES.chevron}</button>
          <button type="button" class="btn secondaire" data-remplacer>Commencer le test sur cette notion</button>
        </div>
      </section>`, 'ecran-reprise');
    vue.querySelector('.tr').addEventListener('click', e => {
      if (e.target.closest('[data-reprendre]')) {
        location.replace('#tester' + (test.origine === 'tester' ? '' : '/' + test.origine));
      } else if (e.target.closest('[data-remplacer]')) {
        nouveauTest([idNotion], 'toutes', idNotion);
        ecranQuestion();
      }
    });
    focaliserTitre();
  }

  // Tirage équilibré : une question de chaque notion à tour de rôle, puis le tout dans le désordre.
  // Jamais deux questions d'une même famille (data-famille) dans un test, tant que c'est possible. Quand le
  // nombre demandé ne laisse pas le choix (« Toutes », ou trop peu de questions libres), on complète à tour
  // de rôle avec les questions écartées.
  function nouveauTest(ids, nombre, origine, imposees) {
    const b = lireBanque();
    let questions;
    if (imposees) questions = melanger(imposees.slice());
    else {
      const paquets = melanger(ids.filter(id => b[id]).map(id => melanger(b[id].slice())));
      const total = paquets.reduce((s, p) => s + p.length, 0);
      const n = nombre === 'toutes' ? total : Math.min(+nombre || 10, total);
      const prises = new Set();
      const libre = q => !q.familles.some(f => prises.has(f));
      questions = [];
      let avance = true;
      while (questions.length < n && avance) {
        avance = false;
        paquets.forEach(p => {
          const j = p.findIndex(libre);
          if (j < 0 || questions.length >= n) return;
          const q = p.splice(j, 1)[0];
          q.familles.forEach(f => prises.add(f));
          questions.push(q);
          avance = true;
        });
      }
      while (questions.length < n) paquets.forEach(p => { if (p.length && questions.length < n) questions.push(p.shift()); });
      melanger(questions);
    }
    questions = questions.map(q => brasser(q));
    test = { origine, questions, k: 0, reponses: [], fini: false, revision: !!imposees };
    suivreTest();
  }

  function ecranChoix() {
    const b = lireBanque();
    const ids = Object.keys(b);
    const scores = memo.lire('scores', {});
    const memoChoix = memo.lire('test-choix', null);
    const choisies = new Set(Array.isArray(memoChoix) ? memoChoix.filter(id => b[id]) : ids);
    if (!choisies.size) ids.forEach(id => choisies.add(id));
    let nombre = memo.lire('test-nombre', 10);
    if (![5, 10, 20, 'toutes'].includes(nombre)) nombre = 10;
    const chapitres = S.chapitres
      .map((ch, i) => ({ ch, i, liste: notions.filter(n => n.chapitre === ch && b[n.id]) }))
      .filter(x => x.liste.length);
    // Dernier test lancé depuis cet écran (les tests mélangés n'enregistrent rien notion par notion).
    const dernier = memo.lire('test-dernier', null);
    const ligneDernier = dernier && dernier.t > 0 && dernier.b >= 0 && dernier.b <= dernier.t && dernier.d
      ? `<p class="tc-dernier">Dernier test : ${virgule(Math.round(dernier.b / dernier.t * 40) / 2)}/20 sur ${pluriel(dernier.t, 'question')}, le ${dateCourte(dernier.d)}</p>` : '';
    const avisReprise = repriseImpossible ? '<p class="tc-avis" role="status">Le test que vous aviez commencé ne peut pas être repris, car ses questions ont changé depuis. Vous pouvez en commencer un nouveau.</p>' : '';
    repriseImpossible = false;
    pageTest(`
      <header class="page-tete">
        <p class="eyebrow chap-etiquette">${ICONES.tester}${esc(E.court)}</p>
        <h1>${esc(E.titre)}</h1>
        <p class="lead">Choisissez les notions sur lesquelles vous voulez vous tester. Vous aurez une note sur 20 à la fin, et chaque erreur sera suivie d'un petit rappel, avec un exemple de la vie de tous les jours.</p>
        ${ligneDernier}${avisReprise}
      </header>
      <section class="panneau glass tc" aria-labelledby="tc-titre">
        <div class="tc-tete">
          <h2 id="tc-titre">Les notions</h2>
          <div class="tc-tout"><button type="button" class="btn-lien" data-tout="1">Tout cocher</button><button type="button" class="btn-lien" data-tout="0">Tout décocher</button></div>
        </div>
        <div class="tc-chapitres">
          ${chapitres.map(({ ch, i, liste }) => `
            <fieldset class="tc-chap" data-teinte="${esc(ch.couleur || 'bleu')}">
              <legend class="tc-chap-titre"><span class="mc-num">${i + 1}</span>${esc(ch.titre)}</legend>
              <ul class="tc-notions">${liste.map(n => {
                const sc = scores[n.id];
                return `<li><label class="tc-notion">
                  <input type="checkbox" value="${esc(n.id)}"${choisies.has(n.id) ? ' checked' : ''}>
                  <span class="tc-case" aria-hidden="true">${ICONES.coche}</span>
                  <span class="ln-texte"><span class="ln-titre">${esc(n.titre)}</span><span class="ln-resume">${pluriel(b[n.id].length, 'question')}${sc && sc.t ? ` · dernière fois ${sc.b} sur ${sc.t}` : ''}</span></span>
                </label></li>`;
              }).join('')}</ul>
            </fieldset>`).join('')}
        </div>
        <div class="tc-bas">
          <div class="tc-nombre">
            <span class="ec-k" id="tc-nombre-lib">Nombre de questions</span>
            <div class="seg" role="group" aria-labelledby="tc-nombre-lib">${[5, 10, 20, 'toutes'].map(v => `<button type="button" data-nombre="${v}" aria-pressed="${v === nombre}">${v === 'toutes' ? 'Toutes' : v}</button>`).join('')}</div>
          </div>
          <div class="tc-go">
            <p class="tc-resume" aria-live="polite"></p>
            <button type="button" class="btn primaire" data-commencer>Commencer${ICONES.chevron}</button>
          </div>
        </div>
      </section>`, 'ecran-choix');
    const racine = vue.querySelector('.tc');
    const resume = racine.querySelector('.tc-resume');
    const go = racine.querySelector('[data-commencer]');
    const maj = () => {
      const total = [...choisies].reduce((s, id) => s + b[id].length, 0);
      const n = nombre === 'toutes' ? total : Math.min(nombre, total);
      const seule = choisies.size === 1 && notions.find(x => choisies.has(x.id));
      resume.textContent = !choisies.size ? 'Cochez au moins une notion.'
        : seule ? `${pluriel(n, 'question')} sur « ${seule.titre} »`
          : `${pluriel(n, 'question')} tirées parmi ${choisies.size} notions`;
      go.disabled = !choisies.size;
      memo.ecrire('test-choix', [...choisies]);
      memo.ecrire('test-nombre', nombre);
    };
    racine.addEventListener('change', e => {
      const c = e.target.closest('input[type="checkbox"]');
      if (!c) return;
      if (c.checked) choisies.add(c.value); else choisies.delete(c.value);
      maj();
    });
    racine.addEventListener('click', e => {
      const tout = e.target.closest('[data-tout]');
      if (tout) {
        racine.querySelectorAll('input[type="checkbox"]').forEach(c => {
          c.checked = tout.dataset.tout === '1';
          if (c.checked) choisies.add(c.value); else choisies.delete(c.value);
        });
        return maj();
      }
      const nb = e.target.closest('[data-nombre]');
      if (nb) {
        nombre = nb.dataset.nombre === 'toutes' ? 'toutes' : +nb.dataset.nombre;
        racine.querySelectorAll('[data-nombre]').forEach(x => x.setAttribute('aria-pressed', String(x === nb)));
        return maj();
      }
      if (e.target.closest('[data-commencer]') && choisies.size) {
        nouveauTest(ids.filter(id => choisies.has(id)), nombre, 'tester');
        ecranQuestion();
      }
    });
    maj();
    focaliserTitre();
  }

  // Rappel montré après une erreur : la notion réexpliquée en deux phrases, puis un exemple de la vie courante.
  function blocRappel(q) {
    const rappel = /^</.test(q.rappel) ? q.rappel : (q.rappel ? `<p>${q.rappel}</p>` : '');
    return `<div class="tq-rappel">
        <p class="tq-rappel-titre">${ICONE_RAPPEL}Petit rappel</p>
        ${rappel}
        ${q.exemple ? `<div class="tq-exemple"><p class="tq-exemple-titre">${ICONE_VIE}Dans la vie de tous les jours</p><p>${q.exemple}</p></div>` : ''}
        <a class="tq-revoir" href="#${esc(q.notion.id)}">Revoir la notion « ${esc(q.notion.titre)} »${ICONES.chevron}</a>
      </div>`;
  }

  function ecranQuestion() {
    const N = test.questions.length;
    const q = test.questions[test.k];
    const n = q.notion;
    const etat = j => {
      if (j < test.reponses.length) return test.reponses[j] === test.questions[j].bonne ? 'juste' : 'faux';
      return j === test.k ? 'actuelle' : '';
    };
    pageTest(`
      <h1 class="sr-only">${esc(E.titre)}</h1>
      <section class="tq glass" aria-labelledby="tq-enonce">
        <div class="tq-haut">
          <p class="tq-pos">Question <strong>${test.k + 1}</strong> sur ${N}</p>
          <button type="button" class="btn-lien tq-arreter" data-arreter>Arrêter</button>
        </div>
        <ol class="tq-progres${N > 24 ? ' serre' : ''}" aria-hidden="true">${test.questions.map((x, j) => `<li class="${etat(j)}"></li>`).join('')}</ol>
        <p class="tq-notion" data-teinte="${esc(n.teinte)}"><span class="pastille"></span>${esc(n.titre)}</p>
        <h2 class="tq-enonce" id="tq-enonce" tabindex="-1">${q.enonce}</h2>
        <ol class="tq-choix">${q.choix.map((c, j) => `
          <li><button type="button" class="tq-btn" data-choix="${j}"><span class="tq-lettre" aria-hidden="true">${LETTRES[j]}</span><span class="tq-texte">${c}</span></button></li>`).join('')}
        </ol>
        <div class="tq-retour" aria-live="polite"></div>
        <div class="tq-actions" hidden>
          <button type="button" class="btn primaire" data-suivante>${test.k === N - 1 ? 'Voir ma note' : 'Question suivante'}${ICONES.chevron}</button>
        </div>
      </section>`, 'ecran-question');
    const sec = vue.querySelector('.tq');
    const boutons = [...sec.querySelectorAll('.tq-btn')];
    const retour = sec.querySelector('.tq-retour');
    const actions = sec.querySelector('.tq-actions');
    const suivante = actions.querySelector('button');

    function corriger(nouveau) {
      const j = test.reponses[test.k];
      const juste = j === q.bonne;
      boutons.forEach((b, i) => {
        b.disabled = true;
        b.classList.add(i === q.bonne ? 'juste' : i === j ? 'faux' : 'estompe');
        if (!juste && (i === q.bonne || i === j)) b.insertAdjacentHTML('beforeend', `<span class="tq-marque">${i === j ? 'Votre réponse' : 'Bonne réponse'}</span>`);
      });
      sec.querySelector('.tq-progres').children[test.k].className = juste ? 'juste' : 'faux';
      retour.innerHTML = `
        <p class="verdict ${juste ? 'ok' : 'ko'}">${juste ? 'Bonne réponse.' : `Pas tout à fait. La bonne réponse est la ${LETTRES[q.bonne]}.`}</p>
        ${q.explication ? `<p class="tq-expl">${q.explication}</p>` : ''}
        ${!juste && (q.rappel || q.exemple) ? blocRappel(q) : ''}`;
      actions.hidden = false;
      if (!nouveau) return;
      suivante.focus({ preventScroll: true });
      // Fait apparaître la correction sans jamais faire sortir le verdict de l'écran.
      const bas = actions.getBoundingClientRect().bottom;
      if (bas > window.innerHeight - 16) {
        const haut = retour.getBoundingClientRect().top;
        window.scrollBy({ top: Math.min(bas - window.innerHeight + 24, haut - 110), behavior: mouvementReduit ? 'auto' : 'smooth' });
      }
    }
    function suivant() {
      test.k++;
      if (test.k < N) return ecranQuestion();
      test.fini = true;
      enregistrer();
      ecranBilan();
    }
    function arreter() {
      const faites = test.reponses.length;
      if (!faites) {
        const origine = test.origine;
        test = null;
        suivreTest();
        if (origine !== 'tester') location.hash = origine;
        else if (location.hash === '#tester') ecranChoix();
        else location.hash = 'tester';
        return;
      }
      test.questions = test.questions.slice(0, faites);
      test.arrete = true;
      test.fini = true;
      enregistrer();
      ecranBilan();
    }
    sec.addEventListener('click', e => {
      const b = e.target.closest('[data-choix]');
      if (b && !b.disabled && test.reponses.length === test.k) {
        test.reponses[test.k] = +b.dataset.choix;
        suivreTest();
        return corriger(true);
      }
      if (e.target.closest('[data-suivante]')) return suivant();
      if (e.target.closest('[data-arreter]')) arreter();
    });
    clavier = e => {
      if (e.key.length !== 1 || test.reponses.length > test.k) return;
      const t = e.key.toLowerCase();
      let j = '123456'.indexOf(t);
      if (j < 0) j = 'abcdef'.indexOf(t);
      if (j < 0 || j >= boutons.length) return;
      e.preventDefault();
      boutons[j].click();
    };
    if (test.reponses.length > test.k) corriger(false);
    else sec.querySelector('.tq-enonce').focus({ preventScroll: true });
    suivreTest();
  }

  // Résultats par notion, dans l'ordre du sommaire.
  function parNotion() {
    const groupes = new Map();
    test.questions.forEach((q, j) => {
      const g = groupes.get(q.notion) || { n: q.notion, b: 0, t: 0 };
      g.t++;
      if (test.reponses[j] === q.bonne) g.b++;
      groupes.set(q.notion, g);
    });
    return [...groupes.values()].sort((x, y) => notions.indexOf(x.n) - notions.indexOf(y.n));
  }

  // Un test donne une note sur 20 s'il est allé jusqu'au bout et compte au moins 5 questions. La reprise
  // des questions ratées n'a pas de note : elle compte les questions rattrapées.
  const avecNote = () => !test.revision && !test.arrete && test.questions.length >= 5;

  // Garde le dernier résultat de chaque notion, quand le test lui a posé au moins trois questions
  // (sauf quand on refait seulement les questions ratées), et la note du dernier test lancé depuis l'écran
  // de choix (« test-dernier »), montrée en tête de cet écran.
  function enregistrer() {
    suivreTest();
    if (test.revision) return;
    const scores = memo.lire('scores', {});
    parNotion().forEach(g => { if (g.t >= 3) scores[g.n.id] = { b: g.b, t: g.t, d: Date.now() }; });
    memo.ecrire('scores', scores);
    if (test.origine === 'tester' && avecNote()) {
      memo.ecrire('test-dernier', { b: test.questions.filter((q, j) => test.reponses[j] === q.bonne).length, t: test.questions.length, d: Date.now() });
    }
  }

  function ecranBilan() {
    const qs = test.questions;
    const M = qs.length;
    const bonnes = qs.filter((q, j) => test.reponses[j] === q.bonne).length;
    const r = bonnes / M;
    const note = Math.round(r * 40) / 2;
    const ratees = qs.map((q, j) => ({ q, rep: test.reponses[j] })).filter(x => x.rep !== x.q.bonne);
    const surNotion = test.origine !== 'tester';
    const groupes = parNotion();
    const circ = 2 * Math.PI * 52;
    const noteSur20 = avecNote();
    const reste = ratees.length;
    const message = test.revision
      ? (reste ? `Il reste ${pluriel(reste, 'question')} à revoir. Relisez ${reste > 1 ? 'leurs rappels juste en dessous, puis refaites-les' : 'son rappel juste en dessous, puis refaites-la'}.`
        : M > 1 ? 'Toutes les questions ratées sont maintenant rattrapées.' : 'La question ratée est maintenant rattrapée.')
      : M < 5 ? "C'est trop peu de questions pour faire le point. Pour avoir une note sur 20, faites un test d'au moins 5 questions jusqu'au bout."
        : test.arrete ? "Le test a été arrêté avant la fin, il n'y a donc pas de note sur 20. Pour en avoir une, faites un test jusqu'au bout."
          : r === 1 ? `Sans faute ! ${groupes.length > 1 ? 'Ces notions sont bien en place.' : 'Cette notion est bien en place.'}`
            : r >= 0.75 ? 'Très bien. Il reste quelques points à revoir, les rappels sont juste en dessous.'
              : r >= 0.5 ? "C'est un bon début. Relisez les rappels des questions ratées, puis refaites-les."
                : `${groupes.length > 1 ? 'Ces notions méritent' : 'Cette notion mérite'} une relecture. Prenez le temps de lire les rappels, puis refaites les questions ratées.`;
    const decompte = test.revision
      ? `${pluriel(bonnes, 'question rattrapée', 'questions rattrapées')} sur ${M}`
      : `${pluriel(bonnes, 'bonne réponse', 'bonnes réponses')} sur ${M}`;
    pageTest(`
      <header class="page-tete">
        <p class="eyebrow chap-etiquette">${ICONES.tester}${esc(E.court)}${test.arrete ? ` · test arrêté après ${pluriel(M, 'question')}` : ''}${test.revision ? ' · questions ratées' : ''}</p>
        <h1>${noteSur20 ? 'Votre note' : 'Votre résultat'}</h1>
      </header>
      <section class="panneau glass tb${noteSur20 ? '' : ' sans-note'}">
        ${noteSur20 ? `<div class="tb-score">
          <svg class="tb-anneau" viewBox="0 0 120 120" aria-hidden="true"><circle class="fond" cx="60" cy="60" r="52"/><circle class="valeur" cx="60" cy="60" r="52" style="stroke-dasharray:${circ.toFixed(1)};stroke-dashoffset:${circ.toFixed(1)}"/></svg>
          <p class="tb-note"><strong>${virgule(note)}</strong><span>sur 20</span></p>
        </div>` : ''}
        <div class="tb-texte">
          <p class="tb-bonnes">${decompte}</p>
          <p class="tb-message">${message}</p>
          <div class="tb-actions">
            ${ratees.length ? `<button type="button" class="btn primaire" data-refaire>Refaire ${ratees.length > 1 ? `les ${ratees.length} questions ratées` : 'la question ratée'}</button>` : ''}
            <button type="button" class="btn ${ratees.length ? 'secondaire' : 'primaire'}" data-nouveau>${surNotion ? "Choisir d'autres notions" : 'Nouveau test'}</button>
            <a class="btn-lien" href="#${surNotion ? esc(test.origine) : ''}">${surNotion ? 'Revenir à la notion' : 'Retour au sommaire'}</a>
          </div>
        </div>
      </section>
      ${groupes.length > 1 ? `
      <section class="panneau glass tb-notions" aria-labelledby="tb-n-titre">
        <h2 id="tb-n-titre">Notion par notion</h2>
        <ul>${groupes.map(g => `
          <li data-teinte="${esc(g.n.teinte)}">
            <a href="#${esc(g.n.id)}">${esc(g.n.titre)}</a>
            <span class="tb-barre"><span style="width:${(g.b / g.t * 100).toFixed(1)}%"></span></span>
            <span class="tb-n">${g.b} sur ${g.t}</span>
          </li>`).join('')}
        </ul>
      </section>` : ''}
      ${ratees.length ? `
      <section class="panneau glass tb-ratees" aria-labelledby="tb-r-titre">
        <h2 id="tb-r-titre">${ratees.length > 1 ? 'Les questions à revoir' : 'La question à revoir'}</h2>
        <p class="tb-aide">Ouvrez une question pour voir la bonne réponse et son rappel.</p>
        ${ratees.map(({ q, rep }) => `
          <details class="tb-q">
            <summary>
              <span class="tq-notion" data-teinte="${esc(q.notion.teinte)}"><span class="pastille"></span>${esc(q.notion.titre)}</span>
              <span class="tb-enonce">${q.enonce}</span>${ICONES.bas}
            </summary>
            <div class="tb-corps">
              <p class="tb-rep ko"><span class="tb-lib">Votre réponse</span><span>${q.choix[rep]}</span></p>
              <p class="tb-rep ok"><span class="tb-lib">Bonne réponse</span><span>${q.choix[q.bonne]}</span></p>
              ${q.explication ? `<p class="tq-expl">${q.explication}</p>` : ''}
              ${blocRappel(q)}
            </div>
          </details>`).join('')}
      </section>` : ''}`, 'ecran-bilan');
    const valeur = vue.querySelector('.tb-anneau .valeur');
    if (valeur) {
      const remplir = () => { valeur.style.strokeDashoffset = (circ * (1 - r)).toFixed(1); };
      if (!bonnes) valeur.style.display = 'none';
      if (mouvementReduit) remplir();
      else requestAnimationFrame(() => requestAnimationFrame(remplir));
    }
    vue.querySelector('.tb-actions').addEventListener('click', e => {
      if (e.target.closest('[data-refaire]')) {
        nouveauTest(null, null, test.origine, ratees.map(x => x.q));
        return ecranQuestion();
      }
      if (!e.target.closest('[data-nouveau]')) return;
      test = null;
      suivreTest();
      if (location.hash === '#tester') ecranChoix();
      else location.hash = 'tester';
    });
    focaliserTitre();
  }

  // ---------- Recherche ----------
  // Chaque mot tapé doit se trouver dans le titre, les mots-clés, le résumé ou le chapitre d'une notion. Ne
  // comptent pas : les accents et les majuscules, l'apostrophe (droite ' ou typographique ’), les élisions en
  // début de mot (l', d', qu'), les traits d'union, et un s ou un x final. Un mot d'une ou deux lettres (ET, VI,
  // Q1) doit être un mot entier. Sans aucun résultat exact, une faute de frappe est tolérée dans les mots de six
  // lettres ou plus (« Résultats approchés pour … »). Classement : un mot-clé identique à la recherche d'abord,
  // puis les mots trouvés dans le titre, dans les mots-clés, dans le résumé ou le chapitre.
  let selection = 0;
  const sansPluriel = m => (m.length > 3 && /[sx]$/.test(m) ? m.slice(0, -1) : m);
  const motsDe = s => normal(String(s)).replace(/[’‘ʼ]/g, "'").replace(/(^|[^a-z0-9])(?:l|d|qu)'/g, '$1')
    .split(/[^a-z0-9]+/).filter(Boolean).map(sansPluriel);
  // Vrai si a et b diffèrent d'une faute au plus : une lettre en plus, en moins ou remplacée, ou deux lettres inversées.
  function uneFaute(a, b) {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
    if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  const fiche = (texte, poids) => { const t = motsDe(texte); return { t, s: t.join(' '), poids }; };
  function trouveDans(m, f, approche) {
    if (m.length <= 2 ? f.t.includes(m) : f.s.includes(m)) return true;
    if (!approche || m.length < 6) return false;
    return f.t.some((t, i) => uneFaute(m, t) || uneFaute(m, t.slice(0, m.length)) || uneFaute(m, t.slice(0, m.length + 1))
      || (i + 1 < f.t.length && uneFaute(m, t + f.t[i + 1])));
  }
  let index = null;
  function indexRecherche() {
    if (index) return index;
    const entree = (objet, champs, motsCles) => ({
      objet,
      champs: champs.map(([texte, poids]) => fiche(texte, poids)),
      cles: (motsCles || []).map(k => motsDe(k).join(' '))
    });
    index = {
      notions: notions.map(n => entree(n, [[n.titre, 3], [(n.motsCles || []).join(' '), 2], [n.resume, 1], [n.chapitre.titre, 1]], n.motsCles)),
      pages: pages.map(p => entree(p, [[`${p.titre} ${p.court || ''}`, 3], [(p.motsCles || []).join(' '), 2], [p.resume || '', 1]], p.motsCles)),
      test: entree(null, [[`${E.court} ${E.titre} test tester quiz qcm questions score note entrainement exercices reviser revision verifier comprehension evaluation`, 1]])
    };
    return index;
  }
  // Note d'une notion ou d'une page pour les mots tapés (0 si l'un d'eux n'y est pas).
  function noter(x, mots, approche) {
    let total = x.cles.includes(mots.join(' ')) ? 10 : 0;
    for (const m of mots) {
      const p = Math.max(0, ...x.champs.filter(f => trouveDans(m, f, approche)).map(f => f.poids));
      if (!p) return 0;
      total += p;
    }
    return total;
  }
  function chercher() {
    const mots = motsDe(champ.value);
    const ix = indexRecherche();
    const trouver = approche => {
      const notees = ix.notions.map((x, i) => ({ n: x.objet, note: mots.length ? noter(x, mots, approche) : 1, i })).filter(x => x.note);
      notees.sort((a, b) => b.n.dispo - a.n.dispo || b.note - a.note || a.i - b.i);
      return {
        trouvees: notees.map(x => x.n),
        infos: mots.length ? ix.pages.filter(x => noter(x, mots, approche)).map(x => x.objet) : [],
        avecTest: nbQuestions() > 0 && (!mots.length || noter(ix.test, mots, approche) > 0)
      };
    };
    const rien = r => !r.trouvees.length && !r.infos.length && !r.avecTest;
    let r = trouver(false);
    const approche = mots.length > 0 && rien(r);
    if (approche) r = trouver(true);
    const { trouvees, infos, avecTest } = r;
    selection = 0;
    if (rien(r)) {
      resultats.innerHTML = `<li class="vide">Aucune notion ne correspond à « ${esc(champ.value.trim())} ».</li>`;
      return;
    }
    const entreeTest = avecTest ? `<li><a class="res res-test" data-teinte="vert" data-nouveau-test href="#tester"><span class="res-icone">${ICONES.tester}</span><span class="ln-texte"><span class="ln-titre">${esc(E.titre)}</span><span class="ln-resume">${esc(E.court)} · ${pluriel(nbQuestions(), 'question')}, une note sur 20</span></span>${ICONES.chevron}</a></li>` : '';
    resultats.innerHTML = (approche ? `<li class="approche">Résultats approchés pour « ${esc(champ.value.trim())} »</li>` : '') + (mots.length ? entreeTest : '') + trouvees.map(n => {
      const texte = `<span class="ln-texte"><span class="ln-titre">${esc(n.titre)}</span><span class="ln-resume">Chapitre ${n.numChap} · ${esc(n.chapitre.titre)}</span></span>`;
      return n.dispo
        ? `<li><a class="res" href="#${n.id}">${texte}${ICONES.chevron}</a></li>`
        : `<li><div class="res inactif">${texte}<span class="etat">Bientôt</span></div></li>`;
    }).join('') + (mots.length ? '' : entreeTest) + infos.map(p => `<li><a class="res res-page" data-teinte="bleu" href="#${p.id}"><span class="res-icone">${p.id === 'contact' ? ICONES.courrier : ICONES.info}</span><span class="ln-texte"><span class="ln-titre">${esc(p.titre)}</span><span class="ln-resume">${esc(p.resume || 'Informations')}</span></span>${ICONES.chevron}</a></li>`).join('');
    surligner();
  }
  function surligner() {
    resultats.querySelectorAll('a.res').forEach((a, k) => a.classList.toggle('actif', k === selection));
  }
  // Recherche ouverte : le reste de la page est inerte (ni clic, ni tabulation, ni lecteur d'écran), comme
  // l'annonce aria-modal.
  let dernierFocus = null;
  const fondRecherche = () => [app.querySelector('.lien-evitement'), app.querySelector('.barre'), menu, vue, app.querySelector('.pied')];
  function ouvrirRecherche() {
    basculerMenu(false);
    dernierFocus = document.activeElement;
    recherche.hidden = false;
    fondRecherche().forEach(x => { if (x) x.toggleAttribute('inert', true); });
    champ.value = '';
    chercher();
    champ.focus();
  }
  function fermerRecherche(rendreFocus = true) {
    if (recherche.hidden) return;
    recherche.hidden = true;
    fondRecherche().forEach(x => { if (x) x.toggleAttribute('inert', false); });
    if (rendreFocus && dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }
  champ.addEventListener('input', chercher);
  champ.addEventListener('keydown', e => {
    const liens = resultats.querySelectorAll('a.res');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!liens.length) return;
      selection = (selection + (e.key === 'ArrowDown' ? 1 : -1) + liens.length) % liens.length;
      surligner();
      liens[selection].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && liens[selection]) {
      e.preventDefault();
      const lien = liens[selection].getAttribute('href');
      if (lien === location.hash) return fermerRecherche();
      memoriserPosition();
      location.hash = lien;
    }
  });
  recherche.addEventListener('click', e => {
    if (e.target === recherche || e.target.closest('[data-ferme-recherche]')) fermerRecherche();
    const lien = e.target.closest('a.res');
    if (lien) fermerRecherche(lien.getAttribute('href') === location.hash);
  });

  // ---------- Position de lecture ----------
  // Chaque entrée de l'historique garde la position de défilement et l'activité choisie dans chaque galerie
  // (history.state) : le bouton Retour du navigateur et le rechargement ramènent là où l'on lisait.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  let minuteurPosition = 0;
  function memoriserPosition() {
    clearTimeout(minuteurPosition);
    try {
      const g = [...vue.querySelectorAll('.galerie')].map(x => +(x.dataset.choix || 0));
      history.replaceState(Object.assign({}, history.state, { y: Math.round(window.scrollY), g }), '');
    } catch (err) { /* historique indisponible : on continue sans */ }
  }
  window.addEventListener('scroll', () => {
    clearTimeout(minuteurPosition);
    minuteurPosition = setTimeout(memoriserPosition, 250);
  }, { passive: true });
  window.addEventListener('pagehide', memoriserPosition);
  // Avant de suivre un lien interne, la position de la page quittée est notée dans son entrée d'historique.
  document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) memoriserPosition(); }, true);

  // Place le focus sur le titre de la page affichée, pour qu'un lecteur d'écran annonce la nouvelle page.
  // Rien au premier affichage : le navigateur part déjà du haut du document.
  let demarrage = true;
  function focaliserTitre(defiler) {
    if (demarrage) return;
    const h = vue.querySelector('h1');
    if (!h) return;
    h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: !defiler });
  }

  // ---------- Événements globaux ----------
  document.addEventListener('click', e => {
    if (e.target.closest('[data-evitement]')) return focaliserTitre(true);
    if (e.target.closest('[data-ouvre-recherche]')) return ouvrirRecherche();
    const versTest = e.target.closest('[data-nouveau-test]');
    if (versTest) {
      if (test && test.fini) test = null;
      if (versTest.getAttribute('href') === location.hash) { e.preventDefault(); aiguiller(); }
    }
    const lienInfo = e.target.closest('.pied a[href^="#"], .annexe-liens a, .prose a[href^="#"]');
    if (lienInfo && lienInfo.getAttribute('href') === location.hash) { e.preventDefault(); aiguiller(); }
    document.querySelectorAll('.galerie-liste:not([hidden])').forEach(l => {
      if (l.parentElement.contains(e.target)) return;
      l.hidden = true;
      l.previousElementSibling.setAttribute('aria-expanded', 'false');
    });
    if (!menu.hidden && !e.target.closest('#menu-chapitres, #btn-chapitres')) basculerMenu(false);
    if (e.target.closest('.mc-notion')) basculerMenu(false);
    const cible = e.target.closest('[data-cible]');
    if (cible) {
      const sec = document.getElementById(cible.dataset.cible);
      if (sec) sec.scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block: 'start' });
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!menu.hidden) { basculerMenu(false); btnChapitres.focus(); }
      return fermerRecherche();
    }
    const tape = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (e.key === '/' && !tape && recherche.hidden) {
      e.preventDefault();
      return ouvrirRecherche();
    }
    if (clavier && !tape && recherche.hidden && menu.hidden && !e.ctrlKey && !e.metaKey && !e.altKey) clavier(e);
  });

  // Adresses : « #<notion> », ou « #<notion>/<partie> » pour ouvrir une partie (par exemple « #loi-normale/s-3 ») ;
  // « #tester » ou « #tester/<notion> » ; « #<page> » ou « #<page>/<section> ». Les majuscules, une barre finale
  // et ce qui suit « ? » ne comptent pas. Une adresse inconnue affiche le sommaire avec un message.
  // e : l'événement hashchange (Retour, Suivant, lien) ; absent quand on réaffiche la page en cours.
  function aiguiller(e) {
    clearTimeout(minuteurPosition);
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (err) { /* adresse mal encodée : prise telle quelle */ }
    const route = id.split('?')[0].replace(/\/+$/, '').toLowerCase();
    const [base, ...reste] = route.split('/');
    const partie = reste.join('/');
    const n = notions.find(x => x.id === base && x.dispo);
    const page = pages.find(x => x.id === base);
    const partieVue = S.parties && S.parties.find(x => x.id === base);
    const surTest = base === 'tester' && nbQuestions() > 0;
    const connue = !route || !!n || !!page || !!partieVue || surTest;
    const etat = (e || demarrage) && history.state && typeof history.state.y === 'number' ? history.state : null;
    if (connue && route !== id) {
      try { history.replaceState(history.state, '', '#' + route); } catch (err) { /* adresse laissée telle quelle */ }
    }
    routeActuelle = connue ? route : '';
    // « Tout effacer » (Mentions légales) a retiré le test gardé : le test en cours est abandonné aussi.
    if (test && !test.fini && testGarde && memo.lire('test-en-cours', null) === null) { test = null; testGarde = false; suivreTest(); }
    fermerRecherche(false);
    basculerMenu(false);
    if (nettoyer) { nettoyer(); nettoyer = null; }
    clavier = null;
    const bt = document.getElementById('btn-tester');
    if (bt) { if (surTest) bt.setAttribute('aria-current', 'page'); else bt.removeAttribute('aria-current'); }
    document.querySelectorAll('.pied-liens a').forEach(a => {
      if (a.getAttribute('href') === '#' + route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    let cible = null;
    if (surTest) vueTest(partie);
    else if (n) {
      vueNotion(n, etat && etat.g);
      cible = partie ? document.getElementById(partie) : null;
      if (cible && !vue.contains(cible)) cible = null;
    } else if (page) cible = vuePage(page, partie);
    else if (partieVue) vuePartie(partieVue);
    else vueAccueil(!connue);
    // Retour, Suivant ou rechargement : la position gardée ; sinon le haut de la page ou la partie demandée.
    if (etat && !surTest) window.scrollTo(0, etat.y);
    else {
      window.scrollTo(0, 0);
      if (cible) cible.scrollIntoView({ block: 'start' });
    }
    if (!vue.contains(document.activeElement)) focaliserTitre();
    demarrage = false;
  }
  window.addEventListener('hashchange', aiguiller);
  test = reprendreTest();
  suivreTest();
  aiguiller();
})();
