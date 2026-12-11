/* La batterie du téléphone : son autonomie est la VD. On règle soi-même la luminosité de l'écran
   (VI provoquée) et l'on observe l'autonomie qui change, tout le reste étant identique. L'âge du
   téléphone, lui, ne se règle pas (VI invoquée) : pour voir son effet, il faut comparer avec un autre
   téléphone, qui diffère aussi par bien d'autres choses. Chiffres imaginés pour l'exemple.

   Contenu (dans le fichier de la notion) :
     <div data-widget="batterie" data-config='{"id": "batterie"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const NIVEAUX = [
    { nom: 'Faible', h: 15 },
    { nom: 'Moyenne', h: 12 },
    { nom: 'Forte', h: 8 }
  ];
  const LEA = [21, 18, 14]; // autonomie du téléphone neuf de Léa, à la même luminosité que le vôtre (heures)
  const MAX = 22;           // pour la jauge
  const DIFFERENCES = ['L\'âge, 3 ans ou neuf', 'Le modèle', 'La batterie d\'origine', 'Les applications installées', 'La façon de s\'en servir'];
  const CADENAS = '<svg class="bt-cadenas" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';

  // Un téléphone dessiné : un halo autour du soleil grandit avec la luminosité de l'écran.
  function telephone(cle) {
    const rayons = [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="0" y1="-18" x2="0" y2="-25" transform="rotate(${a})"/>`).join('');
    return `<svg class="bt-tel" viewBox="0 0 140 250" aria-hidden="true">
        <defs>
          <radialGradient id="${cle}-halo"><stop class="bt-stop0" offset="0"/><stop class="bt-stop1" offset="1"/></radialGradient>
          <clipPath id="${cle}-ecran"><rect x="13" y="13" width="114" height="224" rx="18"/></clipPath>
        </defs>
        <rect class="bt-coque" x="4" y="4" width="132" height="242" rx="26"/>
        <rect class="bt-ecran" x="13" y="13" width="114" height="224" rx="18"/>
        <g clip-path="url(#${cle}-ecran)"><circle class="bt-halo" cx="70" cy="84" r="100" fill="url(#${cle}-halo)"/></g>
        <rect class="bt-encoche" x="54" y="21" width="32" height="8" rx="4"/>
        <g transform="translate(70 84)"><g class="bt-rayons">${rayons}</g><circle class="bt-soleil" r="11"/></g>
        <g transform="translate(40 136)">
          <rect class="bt-pile" x="0" y="0" width="56" height="28" rx="7"/>
          <rect class="bt-pile-bout" x="58.5" y="9" width="4" height="10" rx="1.5"/>
          <rect class="bt-niveau" x="4.5" y="4.5" width="47" height="19" rx="3.5"/>
        </g>
        <text class="bt-heures" x="70" y="200" text-anchor="middle"></text>
        <text class="bt-sous" x="70" y="218" text-anchor="middle">d'autonomie</text>
      </svg>`;
  }

  W.batterie = function (racine, cfg) {
    const id = cfg.id || 'batterie';
    let lum = 1;
    let compare = false;
    const essayes = new Set([lum]);

    racine.classList.add('w-batterie');
    racine.innerHTML = `
      <div class="bt-haut">
        <div class="bt-tels">
          <figure class="bt-fig" data-qui="vous">${telephone(id + '-vous')}<figcaption><strong>Votre téléphone</strong><small>3 ans</small></figcaption></figure>
          <figure class="bt-fig" data-qui="lea" hidden>${telephone(id + '-lea')}<figcaption><strong>Celui de Léa</strong><small>neuf</small></figcaption></figure>
        </div>
        <div class="bt-panneau">
          <div class="bt-var p">
            <div class="bt-tete"><span class="vv-tag p">VI provoquée</span><span class="bt-nom" id="${id}-lum">Luminosité de l'écran</span></div>
            <div class="seg" role="radiogroup" aria-labelledby="${id}-lum">${NIVEAUX.map((n, j) =>
              `<button type="button" role="radio" data-lum="${j}" aria-checked="${j === lum}">${n.nom}</button>`).join('')}</div>
            <p class="bt-note">Vous la réglez vous-même, quand vous voulez.</p>
          </div>
          <div class="bt-var i">
            <div class="bt-tete"><span class="vv-tag i">VI invoquée</span><span class="bt-nom">Âge du téléphone</span></div>
            <p class="bt-fixe">${CADENAS}<strong>3 ans</strong></p>
            <p class="bt-note">Impossible de le rajeunir.</p>
          </div>
          <div class="bt-var d">
            <div class="bt-tete"><span class="vv-tag vd">VD</span><span class="bt-nom">Autonomie de la batterie</span></div>
            <div class="bt-barres">${NIVEAUX.map((n, j) => `
              <div class="bt-barre" data-niv="${j}"><span class="bt-niv">${n.nom}</span><span class="bt-piste"><i></i></span><span class="bt-h"></span></div>`).join('')}
            </div>
            <p class="bt-note">Ce que vous observez, pour chaque luminosité essayée.</p>
          </div>
        </div>
      </div>
      <div class="bt-bas">
        <button type="button" class="btn secondaire bt-comparer" aria-pressed="false"></button>
        <div class="bt-diff" hidden>
          <span class="ec-k">Ce qui change entre les deux téléphones</span>
          <ul>${DIFFERENCES.map((d, j) => `<li${j ? '' : ' class="age"'}>${d}</li>`).join('')}</ul>
        </div>
        <p class="qt-verdict" aria-live="polite"></p>
      </div>`;

    const figVous = racine.querySelector('[data-qui="vous"]');
    const figLea = racine.querySelector('[data-qui="lea"]');
    const diff = racine.querySelector('.bt-diff');
    const verdict = racine.querySelector('.qt-verdict');
    const bComparer = racine.querySelector('.bt-comparer');

    function regler(fig, niveau, heures) {
      const svg = fig.querySelector('svg');
      svg.dataset.eclat = niveau;
      svg.querySelector('.bt-niveau').setAttribute('width', (47 * heures / MAX).toFixed(1));
      svg.classList.toggle('faible', heures < 10);
      svg.querySelector('.bt-heures').textContent = `${heures} h`;
    }

    function maj() {
      const h = NIVEAUX[lum].h;
      regler(figVous, lum, h);
      regler(figLea, lum, LEA[lum]);
      figLea.hidden = !compare;
      diff.hidden = !compare;
      racine.classList.toggle('compare', compare);
      bComparer.setAttribute('aria-pressed', String(compare));
      bComparer.textContent = compare ? 'Masquer celui de Léa' : 'Comparer avec celui de Léa';

      racine.querySelectorAll('.bt-barre').forEach((b, j) => {
        const vu = essayes.has(j);
        b.classList.toggle('vu', vu);
        b.classList.toggle('actuel', j === lum);
        b.querySelector('i').style.width = vu ? `${(NIVEAUX[j].h / MAX) * 100}%` : '0%';
        b.querySelector('.bt-h').textContent = vu ? `${NIVEAUX[j].h} h` : '?';
      });

      if (compare) {
        verdict.innerHTML = `<strong>À luminosité égale, le téléphone de Léa tient ${LEA[lum] - h} h de plus que le vôtre.</strong> Est-ce parce qu'il est neuf ? Peut-être. Mais les deux téléphones diffèrent aussi sur bien d'autres points. Impossible de savoir quelle part de l'écart vient vraiment de l'âge. C'est la limite d'une VI invoquée, et la raison d'une conclusion prudente.`;
      } else if (essayes.size < 2) {
        verdict.innerHTML = `<strong>Avec une luminosité ${NIVEAUX[lum].nom.toLowerCase()}, votre téléphone tient environ ${h} h.</strong> Changez la luminosité pour voir comment l'autonomie réagit.`;
      } else {
        verdict.innerHTML = '<strong>Plus l\'écran est lumineux, moins la batterie tient.</strong> Vous n\'avez changé que la luminosité. Le téléphone, son âge et ses applications sont restés les mêmes. L\'écart vient donc bien de la luminosité, c\'est tout l\'intérêt d\'une VI provoquée. Pour l\'âge, il faudra comparer avec un autre téléphone.';
      }
    }

    racine.addEventListener('click', ev => {
      const b = ev.target.closest('[data-lum]');
      if (b) {
        const j = +b.dataset.lum;
        if (j === lum) return;
        lum = j;
        essayes.add(j);
        racine.querySelectorAll('[data-lum]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
        maj();
        return;
      }
      if (ev.target.closest('.bt-comparer')) { compare = !compare; maj(); }
    });

    maj();
  };
})();
