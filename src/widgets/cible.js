/* La cible : validité et fidélité d'une mesure. Le centre représente ce que l'on veut mesurer,
   chaque point est une mesure de la même personne. On règle la validité (viser le bon centre) et la
   fidélité (tomber toujours au même endroit), puis on mesure dix fois.

   Contenu (dans le fichier de la notion) :
     <div data-widget="cible" data-config='{"id": "cible"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const C0 = 160; // centre du dessin
  const ANNEAUX = [150, 120, 90, 60, 30];
  const DECALAGE = [62, -58]; // où vise une mesure peu valide
  const DISPERSION = { fidele: 8, pasFidele: 40 };
  const CAS = {
    11: {
      titre: 'Valide et fidèle',
      texte: 'Les mesures tombent au centre, et presque toujours au même endroit. C\'est ce que l\'on cherche.',
      ex: 'Un questionnaire d\'anxiété validé scientifiquement, conçu pour couvrir les différentes facettes de l\'anxiété.'
    },
    '01': {
      titre: 'Fidèle, mais pas valide',
      texte: 'Les mesures sont groupées, donc stables d\'une fois à l\'autre. Mais elles tombent à côté du centre, parce que l\'outil saisit autre chose que le concept voulu.',
      ex: 'Pour mesurer l\'anxiété, un questionnaire qui mesure surtout la timidité. Il donne toujours le même résultat, mais sur le mauvais concept.'
    },
    10: {
      titre: 'Valide en moyenne, mais pas fidèle',
      texte: 'Les mesures visent le bon centre, mais elles s\'éparpillent d\'une fois à l\'autre. En pratique, une mesure aussi peu fidèle ne peut pas être vraiment valide, puisque l\'on ne sait jamais où tombera la prochaine.',
      ex: 'Des temps de réaction mesurés avec un chronomètre déclenché à la main. On mesure bien un temps, mais la main ajoute à chaque fois une erreur différente.'
    },
    '00': {
      titre: 'Ni valide, ni fidèle',
      texte: 'Les mesures s\'éparpillent, et en plus elles visent à côté du centre.',
      ex: 'Une seule question, « Je me sens anxieux », pour mesurer l\'anxiété. Elle ne couvre qu\'une facette du concept, et la réponse change avec l\'humeur du moment.'
    }
  };

  W.cible = function (racine, cfg) {
    const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let valide = true;
    let fidele = true;
    let minuteur = 0;
    const id = cfg.id || 'cible';

    const seg = (nom, lib) => `
      <div class="ec-groupe">
        <span class="ec-k" id="${id}-${nom}">${lib}</span>
        <div class="seg" role="radiogroup" aria-labelledby="${id}-${nom}">
          <button type="button" role="radio" data-${nom}="1" aria-checked="true">Bonne</button>
          <button type="button" role="radio" data-${nom}="0" aria-checked="false">Mauvaise</button>
        </div>
      </div>`;

    racine.classList.add('w-cible');
    racine.innerHTML = `
      <figure class="ci-figure">
        <svg class="ci-svg" viewBox="0 0 320 320" role="img" aria-label="Une cible. Le centre représente ce que l'on veut mesurer.">
          ${ANNEAUX.map((r, k) => `<circle class="anneau k${k}" cx="${C0}" cy="${C0}" r="${r}"/>`).join('')}
          <line class="ci-axe" x1="${C0}" y1="6" x2="${C0}" y2="314"/>
          <line class="ci-axe" x1="6" y1="${C0}" x2="314" y2="${C0}"/>
          <g class="ci-tirs"></g>
          <g class="ci-moyenne" style="display:none"><line x1="-9" y1="-9" x2="9" y2="9"/><line x1="-9" y1="9" x2="9" y2="-9"/></g>
        </svg>
        <figcaption class="w-aide">Le centre représente ce que l'on veut mesurer, par exemple l'anxiété réelle d'une personne. Chaque point est une mesure de cette même personne. La croix indique la moyenne des mesures.</figcaption>
      </figure>
      <div class="ci-panneau">
        <div class="ci-reglages">
          ${seg('valide', 'Validité')}
          ${seg('fidele', 'Fidélité')}
        </div>
        <div class="ci-boutons">
          <button type="button" class="btn primaire" data-mesurer>Mesurer 10 fois</button>
          <button type="button" class="btn secondaire" data-effacer>Effacer</button>
        </div>
        <div class="ci-texte" aria-live="polite"></div>
      </div>`;

    const tirs = racine.querySelector('.ci-tirs');
    const croix = racine.querySelector('.ci-moyenne');
    const texte = racine.querySelector('.ci-texte');
    const svg = racine.querySelector('.ci-svg');
    let points = [];

    function majTexte() {
      const c = CAS[`${+valide}${+fidele}`];
      texte.innerHTML = `
        <h3>${c.titre}</h3>
        <p>${c.texte}</p>
        <p class="ci-ex"><strong>Exemple.</strong> ${c.ex}</p>`;
    }

    function effacer() {
      clearTimeout(minuteur);
      tirs.textContent = '';
      croix.style.display = 'none';
      points = [];
    }

    function tirage() {
      const s = fidele ? DISPERSION.fidele : DISPERSION.pasFidele;
      for (let essai = 0; essai < 50; essai++) {
        const x = (valide ? 0 : DECALAGE[0]) + s * W.gauss(Math.random);
        const y = (valide ? 0 : DECALAGE[1]) + s * W.gauss(Math.random);
        if (x * x + y * y < 150 * 150) return [C0 + x, C0 + y];
      }
      return [C0, C0];
    }

    function mesurer() {
      // Les mesures précédentes pâlissent, les nouvelles arrivent une à une
      clearTimeout(minuteur);
      tirs.querySelectorAll('circle').forEach(c => c.classList.add('ancien'));
      croix.style.display = 'none';
      points = [];
      let k = 0;
      const un = () => {
        const [x, y] = tirage();
        points.push([x, y]);
        W.svg('circle', { class: 'tir', cx: x.toFixed(1), cy: y.toFixed(1), r: 7 }, tirs);
        k++;
        if (k < 10) minuteur = setTimeout(un, reduit() ? 0 : 110);
        else {
          const mx = points.reduce((a, p) => a + p[0], 0) / points.length;
          const my = points.reduce((a, p) => a + p[1], 0) / points.length;
          croix.setAttribute('transform', `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
          croix.style.display = '';
          svg.setAttribute('aria-label', `Une cible. Dix mesures de la même personne. ${CAS[`${+valide}${+fidele}`].titre}.`);
        }
      };
      un();
    }

    racine.addEventListener('click', ev => {
      const b = ev.target.closest('[data-valide], [data-fidele]');
      if (b) {
        const cle = 'valide' in b.dataset ? 'valide' : 'fidele';
        const v = b.dataset[cle] === '1';
        if (cle === 'valide') { if (v === valide) return; valide = v; } else { if (v === fidele) return; fidele = v; }
        racine.querySelectorAll(`[data-${cle}]`).forEach(x => x.setAttribute('aria-checked', String(x === b)));
        majTexte();
        effacer();
        mesurer();
        return;
      }
      if (ev.target.closest('[data-mesurer]')) mesurer();
      else if (ev.target.closest('[data-effacer]')) effacer();
    });

    majTexte();
    mesurer();
  };
})();
