/* Graphique « salaires » : neuf salaires fixes et celui de la dirigeante, réglable au curseur.
   Montre que la moyenne suit la valeur extrême alors que la médiane ne bouge pas. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W.salaires = function (racine, cfg) {
    const equipe = cfg.equipe || [
      ['Alex', 1700], ['Camille', 1800], ['Charlie', 1900], ['Dominique', 2000], ['Lou', 2000],
      ['Sacha', 2100], ['Noa', 2200], ['Maxime', 2300], ['Morgan', 2500]
    ];
    const libDirigeante = cfg.dirigeante || 'Dirigeante';
    const echelle = cfg.echelle || 20000;
    const depart = cfg.depart || 12000;
    const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    const id = 'sal-' + Math.random().toString(36).slice(2, 8);
    const pc = v => (v / echelle) * 100 + '%';
    const total = equipe.length + 1;

    racine.classList.add('w-sal');
    racine.innerHTML = `
      <div class="w-sal-reglage">
        <label for="${id}">Salaire mensuel de la dirigeante</label>
        <output for="${id}"></output>
        <input type="range" id="${id}" min="2500" max="${echelle}" step="500" value="${depart}">
      </div>
      <div class="w-sal-graphe" aria-hidden="true">
        <ul class="w-sal-noms">
          ${equipe.map(e => `<li>${e[0]}</li>`).join('')}
          <li class="boss">${libDirigeante}</li>
        </ul>
        <div class="w-sal-pistes">
          ${equipe.map(e => `<div class="w-sal-piste"><span class="w-sal-barre" style="width:${pc(e[1])}"></span></div>`).join('')}
          <div class="w-sal-piste"><span class="w-sal-barre boss"></span></div>
          <span class="w-sal-ligne moy"></span>
          <span class="w-sal-ligne med"></span>
          <div class="w-sal-axe">
            ${[0, 5000, 10000, 15000, 20000].filter(v => v <= echelle).map(v => `<span style="left:${pc(v)}">${v ? v / 1000 + ' k€' : '0'}</span>`).join('')}
          </div>
        </div>
      </div>
      <div class="w-sal-chiffres" aria-live="polite">
        <div class="stat moy"><span class="lib"><span class="pastille"></span>Salaire moyen</span><span class="val"></span></div>
        <div class="stat med"><span class="lib"><span class="pastille"></span>Salaire médian</span><span class="val"></span></div>
        <div class="stat"><span class="lib">Sous la moyenne</span><span class="val sous"></span></div>
      </div>`;

    const curseur = racine.querySelector('input');
    const sortie = racine.querySelector('output');
    const barre = racine.querySelector('.w-sal-barre.boss');
    const ligneMoy = racine.querySelector('.w-sal-ligne.moy');
    const ligneMed = racine.querySelector('.w-sal-ligne.med');
    const [valMoy, valMed, valSous] = racine.querySelectorAll('.stat .val');

    function maj() {
      const b = +curseur.value;
      const valeurs = [...equipe.map(e => e[1]), b];
      const s = W.statistiques(valeurs);
      const sous = valeurs.filter(v => v < s.moyenne).length;
      sortie.textContent = eur.format(b);
      barre.style.width = pc(b);
      ligneMoy.style.left = pc(s.moyenne);
      ligneMed.style.left = pc(s.mediane);
      valMoy.textContent = eur.format(s.moyenne);
      valMed.textContent = eur.format(s.mediane);
      valSous.textContent = `${sous} personne${sous > 1 ? 's' : ''} sur ${total}`;
    }
    curseur.addEventListener('input', maj);
    maj();
  };
})();
