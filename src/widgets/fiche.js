/* La fiche d'un restaurant dans une appli de livraison : presque chaque information est d'un type
   différent. On touche une information pour voir son échelle, les questions qu'elle permet de poser
   et ce que l'on peut (ou non) en dire, en comparant avec le restaurant d'en face. Les « lunettes de
   statisticien » révèlent tous les types d'un coup. Restaurants et chiffres imaginés pour l'exemple.

   Contenu (dans le fichier de la notion) :
     <div data-widget="fiche" data-config='{"id": "fiche"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const ECHELLES = ['Nominale', 'Ordinale', 'Intervalle', 'Rapport'];
  const FAMILLE = ['qualitative', 'qualitative', 'quantitative', 'quantitative'];
  const QUESTIONS = [['=', 'Est-ce pareil ?'], ['>', 'Lequel est au-dessus ?'], ['−', 'De combien ?'], ['×', 'Combien de fois plus ?']];
  const ETOILE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  const ICONES = {
    lieu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    scooter: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="17" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M8.6 17h6.8M15 6h2.5l2 8.5M15 6l-2.5 7H6.5M4 11h5"/></svg>',
    horloge: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    lunettes: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.5" cy="14" r="3.6"/><circle cx="17.5" cy="14" r="3.6"/><path d="M10.1 13.4c1.2-.8 2.6-.8 3.8 0M2.9 13.2 4.5 7M21.1 13.2 19.5 7"/></svg>',
    oui: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    non: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'
  };

  // e : échelle ; nature : pour les quantitatives ; oui / non : une phrase que l'on peut dire, ou pas,
  // en comparant avec Sushi Hana, le japonais d'en face ; pourquoi : l'explication.
  const INFOS = [
    { nom: 'Type de cuisine', valeur: 'Italienne', e: 0,
      oui: '« Luigi et Sushi Hana, le japonais d’en face, ne servent pas la même cuisine. »',
      non: '« La cuisine italienne est au-dessus de la japonaise. »',
      pourquoi: 'Ce sont deux catégories, sans aucun ordre entre elles.' },
    { nom: 'Gamme de prix', valeur: '€€ sur €€€€', e: 1,
      oui: '« Sushi Hana, avec €€€, est plus cher que Luigi. »',
      non: '« Sushi Hana coûte 50 % plus cher. »',
      pourquoi: 'Un € de plus peut vouloir dire 3 euros ou 15 euros. On sait qui est le plus cher, pas de combien.' },
    { nom: 'Note', valeur: '4 étoiles sur 5', e: 1,
      oui: '« Avec 4 étoiles, Luigi est mieux noté que Sushi Hana, qui en a 3. »',
      non: '« 4 étoiles, c’est deux fois mieux que 2 étoiles. »',
      pourquoi: 'Les étoiles donnent un ordre, pas une mesure.' },
    { nom: 'Nombre d’avis', valeur: '1 284 avis', e: 3, nature: 'discrète',
      oui: '« Luigi a deux fois plus d’avis que Sushi Hana, qui en a 642. »',
      pourquoi: 'Zéro avis voudrait dire aucun avis, c’est un vrai zéro. Et les avis se comptent un par un, 1 284,5 avis n’existe pas. La variable est discrète.' },
    { nom: 'Distance', valeur: '1,2\u00a0km', e: 3, nature: 'continue',
      oui: '« Sushi Hana, à 2,4\u00a0km, est deux fois plus loin. »',
      pourquoi: '0\u00a0km voudrait dire que vous êtes sur place, c’est un vrai zéro. Une distance peut valoir 1,2\u00a0km, 1,25\u00a0km ou 1,257\u00a0km, la variable est continue.' },
    { nom: 'Temps de livraison', valeur: '25\u00a0min', e: 3, nature: 'continue',
      oui: '« Chez Sushi Hana, la livraison prend 40\u00a0minutes, soit 15\u00a0minutes de plus, et 1,6 fois plus de temps. »',
      pourquoi: 'Zéro minute voudrait dire une livraison instantanée, c’est un vrai zéro. Le temps s’écoule sans sauter d’une valeur à l’autre, la variable est continue.' },
    { nom: 'Heure d’ouverture', valeur: 'Ouvre à 11\u00a0h\u00a030', e: 2, nature: 'continue',
      oui: '« Sushi Hana ouvre à 18\u00a0h, soit 6\u00a0h\u00a030 plus tard que Luigi. »',
      non: '« 18\u00a0h, c’est 1,6 fois plus tard que 11\u00a0h\u00a030. »',
      pourquoi: 'Minuit est un repère choisi par convention, comme le 0\u00a0°C. Les heures de la journée se lisent sur une échelle d’intervalle.' }
  ];

  W.fiche = function (racine, cfg) {
    const vues = new Set();
    let sel = -1;
    let lunettes = false;
    const etoiles = k => Array.from({ length: 5 }, (_, i) => `<span class="fi-etoile${i < k ? ' pleine' : ''}">${ETOILE}</span>`).join('');
    const info = (i, contenu, classe = '') => `
      <button type="button" class="fi-info sc-${INFOS[i].e} ${classe}" data-i="${i}" aria-pressed="false">
        <span class="fi-valeur">${contenu}</span>
        <span class="fi-type sc-${INFOS[i].e}" aria-hidden="true">${ECHELLES[INFOS[i].e]}</span>
      </button>`;

    racine.classList.add('w-fiche');
    racine.innerHTML = `
      <div class="fi-cadre">
        <div class="fi-appli">
          <div class="fi-banniere" aria-hidden="true">
            <svg class="fi-pizza" viewBox="0 0 120 120"><circle class="croute" cx="60" cy="60" r="52"/><circle class="sauce" cx="60" cy="60" r="43"/><circle class="fromage" cx="60" cy="60" r="38"/>
              <g class="garniture"><circle cx="45" cy="42" r="7"/><circle cx="76" cy="48" r="7"/><circle cx="52" cy="74" r="7"/><circle cx="80" cy="78" r="6"/><circle cx="34" cy="64" r="5.5"/></g>
              <g class="basilic"><ellipse cx="64" cy="33" rx="5" ry="2.6" transform="rotate(-30 64 33)"/><ellipse cx="68" cy="66" rx="5" ry="2.6" transform="rotate(25 68 66)"/><ellipse cx="38" cy="82" rx="4.5" ry="2.4" transform="rotate(-10 38 82)"/></g></svg>
            <span class="fi-ouvert">Ouvert</span>
          </div>
          <div class="fi-corps">
            <h3 class="fi-nom">Trattoria Luigi</h3>
            <div class="fi-rangee">
              ${info(0, '<span class="fi-chip">Italienne</span>')}
              ${info(1, '<span class="fi-prix">€€<span class="fi-gris">€€</span></span><span class="sr-only"> sur 4</span>')}
            </div>
            <div class="fi-rangee">
              ${info(2, `<span class="fi-etoiles" aria-hidden="true">${etoiles(4)}</span><span class="sr-only">4 étoiles sur 5</span>`)}
              ${info(3, '1 284 avis', 'fi-discret')}
            </div>
            <div class="fi-rangee fi-meta">
              ${info(4, `${ICONES.lieu}1,2\u00a0km`)}
              ${info(5, `${ICONES.scooter}25\u00a0min`)}
              ${info(6, `${ICONES.horloge}Ouvre à 11\u00a0h\u00a030`)}
            </div>
            <span class="fi-commander" aria-hidden="true">Voir le menu</span>
          </div>
        </div>
        <div class="fi-cote">
          <div class="fi-detail" aria-live="polite"></div>
          <div class="fi-bas">
            <span class="fi-compte"></span>
            <button type="button" class="btn secondaire fi-lunettes" aria-pressed="false">${ICONES.lunettes}<span></span></button>
          </div>
        </div>
      </div>`;

    const detail = racine.querySelector('.fi-detail');
    const boutons = [...racine.querySelectorAll('.fi-info')];
    const bLunettes = racine.querySelector('.fi-lunettes');

    function maj() {
      boutons.forEach((b, i) => {
        b.classList.toggle('revele', lunettes || vues.has(i));
        b.classList.toggle('choisi', i === sel);
        b.setAttribute('aria-pressed', String(i === sel));
        b.setAttribute('aria-label', `${INFOS[i].nom}, ${INFOS[i].valeur}${lunettes || vues.has(i) ? ', échelle ' + ECHELLES[INFOS[i].e].toLowerCase() : ''}`);
      });
      const nb = lunettes ? INFOS.length : vues.size;
      racine.querySelector('.fi-compte').textContent = `Informations typées : ${nb} sur ${INFOS.length}`;
      bLunettes.setAttribute('aria-pressed', String(lunettes));
      bLunettes.querySelector('span').textContent = lunettes ? 'Ranger les lunettes' : 'Lunettes de statisticien';
      if (sel < 0) {
        detail.innerHTML = `<p class="fi-vide">${lunettes ? 'Chaque information porte maintenant son type. Touchez-en une pour savoir ce qu\'elle permet de dire.' : 'Touchez une information de la fiche pour découvrir son type.'}</p>`;
        return;
      }
      const it = INFOS[sel];
      detail.innerHTML = `
        <div class="fi-dtete">
          <span class="ec-k">${it.nom} · ${it.valeur}</span>
          <p><span class="es-tag sc-${it.e}">${ECHELLES[it.e]}</span><span class="fi-famille">Variable ${FAMILLE[it.e]}${it.nature ? ' ' + it.nature : ''}</span></p>
        </div>
        <ul class="fi-questions">${QUESTIONS.map(([s, q], j) => `
          <li class="${j <= it.e ? 'oui sc-' + j : 'non'}"><b>${s}</b>${q}<span class="sr-only">${j <= it.e ? ' Oui.' : ' Non.'}</span></li>`).join('')}
        </ul>
        <div class="fi-phrase oui">${ICONES.oui}<p><span class="fi-lib">Vous pouvez dire</span>${it.oui}</p></div>
        ${it.non ? `<div class="fi-phrase non">${ICONES.non}<p><span class="fi-lib">Mais pas</span>${it.non}</p></div>` : ''}
        <p class="fi-pourquoi">${it.pourquoi}</p>`;
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('.fi-info');
      if (b) {
        const i = +b.dataset.i;
        sel = i;
        vues.add(i);
        maj();
        // Sur téléphone, l'explication est sous la fiche : on la rapproche si elle est hors de l'écran
        const r = detail.getBoundingClientRect();
        if (r.top > window.innerHeight - 80) detail.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }
      if (e.target.closest('.fi-lunettes')) { lunettes = !lunettes; maj(); }
    });

    maj();
  };
})();
