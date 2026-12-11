/* L'exemple du glossaire : un chercheur étudie les personnes climatosceptiques, mais son échantillon
   de 100 participants n'en compte qu'environ 15. On compare un recrutement « tout venant » à un
   recrutement en groupes de même taille (50 dans chaque groupe), et l'on refait l'étude plusieurs fois pour voir
   la moyenne du petit groupe bouger d'une étude à l'autre.
   Les scores sont simulés (confiance dans les informations scientifiques, sur 10).

   Contenu (dans le fichier de la notion) :
     <div data-widget="quotas" data-config='{"id": "quotas-climat"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const f1 = x => x.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const GROUPES = [
    { cle: 'cs', nom: 'Climatosceptiques', moy: 4 },
    { cle: 'autres', nom: 'Les autres participants', moy: 6.5 }
  ];
  const MODES = ['Tout venant', 'Groupes de même taille'];
  const ET = 2;
  const AXE = [2, 9]; // bornes de la bande des études, en points sur 10
  const MAX_ETUDES = 12;
  const EFFACER = '<svg class="ec-icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>';

  W.quotas = function (racine, cfg) {
    const r = W.alea(cfg.graine || 85);
    let mode = 0;
    let etude = null;
    const etudes = [[], []];

    racine.classList.add('w-quotas');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-mode">Recrutement</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-mode">${MODES.map((m, k) =>
            `<button type="button" role="radio" data-mode="${k}" aria-checked="${k === mode}">${m}</button>`).join('')}</div>
        </div>
        <button type="button" class="btn primaire" data-refaire>Refaire l'étude</button>
      </div>
      <div class="qt-corps">
        <figure class="qt-gens">
          <div class="qt-grille" aria-hidden="true"></div>
          <figcaption></figcaption>
        </figure>
        <div class="qt-groupes">
          <p class="ec-k">Confiance dans les informations scientifiques, sur 10</p>
          ${GROUPES.map(g => `
            <div class="qt-groupe ${g.cle}">
              <p class="qt-tete"><i class="qt-pt ${g.cle}"></i><strong>${g.nom}</strong><span class="qt-n"></span></p>
              <div class="qt-piste"></div>
            </div>`).join('')}
          <div class="qt-axe">${Array.from({ length: 11 }, (_, v) => `<span style="left:${v * 10}%">${v}</span>`).join('')}</div>
        </div>
      </div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="qt-etudes">
        <div class="ec-histo-tete">
          <p class="ec-k">La moyenne des climatosceptiques, étude après étude</p>
          <button type="button" class="btn-lien ec-effacer" data-effacer>${EFFACER}Remettre à zéro</button>
        </div>
        ${MODES.map((m, k) => `
          <div class="qt-rangee" data-rangee="${k}">
            <span class="qt-lib">${m}</span>
            <div class="qt-bande"><span class="qt-vraie" style="left:${pos(GROUPES[0].moy)}%"></span></div>
          </div>`).join('')}
        <div class="qt-rangee"><span class="qt-lib"></span><div class="qt-axe">${[2, 3, 4, 5, 6, 7, 8, 9].map(v => `<span style="left:${pos(v)}%">${v}</span>`).join('')}</div></div>
        <p class="qt-ecarts w-aide"></p>
      </div>`;

    function pos(v) {
      return (Math.min(1, Math.max(0, (v - AXE[0]) / (AXE[1] - AXE[0]))) * 100).toFixed(2);
    }

    const grille = racine.querySelector('.qt-grille');
    const legende = racine.querySelector('.qt-gens figcaption');
    const pistes = [...racine.querySelectorAll('.qt-piste')];
    const nombres = [...racine.querySelectorAll('.qt-n')];
    const bandes = [...racine.querySelectorAll('.qt-bande')];
    const verdict = racine.querySelector('.qt-verdict');
    const ecarts = racine.querySelector('.qt-ecarts');
    const effacer = racine.querySelector('[data-effacer]');

    function nouvelleEtude() {
      let ncs = 50;
      if (mode === 0) {
        ncs = 0;
        if (!etudes[0].length) ncs = 15; // la première étude suit l'exemple du glossaire (85 % / 15 %)
        else for (let i = 0; i < 100; i++) ncs += r() < 0.15 ? 1 : 0;
      }
      const gens = Array.from({ length: 100 }, (_, i) => {
        const g = i < ncs ? 0 : 1;
        return { g, score: Math.min(10, Math.max(0, Math.round(GROUPES[g].moy + ET * W.gauss(r)))) };
      });
      for (let i = gens.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [gens[i], gens[j]] = [gens[j], gens[i]];
      }
      const moy = [0, 1].map(g => {
        const s = gens.filter(p => p.g === g);
        return s.length ? s.reduce((a, p) => a + p.score, 0) / s.length : NaN;
      });
      etude = { gens, ncs, moy };
      etudes[mode].push(moy);
      if (etudes[mode].length > MAX_ETUDES) etudes[mode].shift();
      afficher();
    }

    // Chaque participant est un point, empilé sur son score (2 à 4 points par rangée selon la largeur)
    function dessinerPistes() {
      const { gens, ncs, moy } = etude;
      const larg = pistes[0].clientWidth || 600;
      const nc = Math.max(2, Math.min(4, Math.floor((larg / 10 - 2) / 9)));
      [0, 1].forEach(g => {
        const tas = Array(11).fill(0);
        let html = '';
        gens.filter(p => p.g === g).forEach(p => {
          const k = tas[p.score]++;
          html += `<i class="qt-pt ${GROUPES[g].cle}" style="left:calc(${p.score * 10}% + ${((k % nc) - (nc - 1) / 2) * 9}px);bottom:${Math.floor(k / nc) * 9 + 2}px"></i>`;
        });
        const rangs = Math.max(1, ...tas.map(n => Math.ceil(n / nc)));
        const n = g ? 100 - ncs : ncs;
        html += `<span class="qt-moy" style="left:${moy[g] * 10}%"><span>Moyenne ${f1(moy[g])}</span></span>`;
        pistes[g].innerHTML = html;
        pistes[g].style.height = rangs * 9 + 34 + 'px';
        nombres[g].textContent = `${n} personne${n > 1 ? 's' : ''}`;
      });
    }

    function afficher() {
      const { gens, ncs } = etude;
      grille.innerHTML = gens.map((p, i) => `<i class="${GROUPES[p.g].cle}" style="--i:${i}"></i>`).join('');
      legende.innerHTML = `100 participants, dont <strong>${ncs} climatosceptiques</strong>`;

      dessinerPistes();
      dessinerEtudes();

      verdict.innerHTML = mode === 0
        ? `<strong>${ncs} climatosceptiques sur 100.</strong> Tout ce que l'étude dira de ce groupe repose sur ${ncs} personnes, contre ${100 - ncs} pour les autres participants. Refaites l'étude plusieurs fois et regardez la moyenne du petit groupe bouger.`
        : '<strong>50 climatosceptiques et 50 autres participants.</strong> On recrute autant de personnes dans chaque groupe. Les deux moyennes reposent sur autant de monde, et l\'on peut comparer les groupes sur des bases équilibrées. En revanche, ces 100 participants ne reflètent plus la population, où les climatosceptiques sont environ 15 sur 100. Faire la moyenne de tous les participants donnerait trop de poids à ce groupe. Pour décrire toute la population, il faudrait compter chaque groupe à sa vraie part, soit 15 % et 85 %.';
    }

    // La moyenne des climatosceptiques dans chaque étude, une rangée par façon de recruter
    function dessinerEtudes() {
      [0, 1].forEach(md => {
        const liste = etudes[md];
        bandes[md].parentNode.classList.toggle('actif', md === mode);
        bandes[md].querySelectorAll('.qt-etude').forEach(e => e.remove());
        const places = [];
        liste.forEach((m, k) => {
          const x = +pos(m[0]);
          let rang = 0;
          while (places.some(o => o.rang === rang && Math.abs(o.x - x) < 2)) rang++;
          places.push({ x, rang });
          const pt = document.createElement('i');
          pt.className = `qt-etude cs${md === mode && k === liste.length - 1 ? ' dernier' : ''}`;
          pt.style.left = x + '%';
          pt.style.setProperty('--rang', Math.min(rang, 3));
          bandes[md].appendChild(pt);
        });
      });
      effacer.disabled = !etudes[0].length && !etudes[1].length;

      const etendue = l => {
        const v = l.map(m => m[0]);
        return [Math.min(...v), Math.max(...v)];
      };
      const phrases = [];
      [0, 1].forEach(md => {
        if (etudes[md].length < 3) return;
        const [a, b] = etendue(etudes[md]);
        phrases.push(`${md ? 'Avec des groupes de même taille' : 'En tout venant'}, sur ${etudes[md].length} études, la moyenne des climatosceptiques est allée de ${f1(a)} à ${f1(b)}.`);
      });
      ecarts.textContent = phrases.length ? phrases.join(' ')
        : 'Chaque point est une étude. Le trait fin indique la moyenne de tous les climatosceptiques de la population simulée.';
    }

    racine.addEventListener('click', ev => {
      const b = ev.target.closest('[data-mode]');
      if (b) {
        const m = +b.dataset.mode;
        if (m === mode) return;
        mode = m;
        racine.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
        nouvelleEtude();
        return;
      }
      if (ev.target.closest('[data-refaire]')) nouvelleEtude();
      else if (ev.target.closest('[data-effacer]')) { etudes[0].length = 0; etudes[1].length = 0; dessinerEtudes(); }
    });

    // Le nombre de points par rangée dépend de la largeur : on redessine si elle change
    let largeur = 0;
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        const l = pistes[0].clientWidth;
        if (etude && l && Math.abs(l - largeur) > 20) { largeur = l; dessinerPistes(); }
      }).observe(pistes[0]);
    }

    nouvelleEtude();
  };
})();
