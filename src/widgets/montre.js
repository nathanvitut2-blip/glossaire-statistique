/* La montre qui compte les pas : le nombre de pas est une façon d'opérationnaliser l'activité
   physique. On compose sa journée et l'on compare ce que dit la montre avec ce que l'on a vraiment
   fait. Les chiffres sont imaginés pour l'exemple, mais les écarts sont bien connus des montres
   portées au poignet.

   Contenu (dans le fichier de la notion) :
     <div data-widget="montre" data-config='{"id": "montre"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const nf = new Intl.NumberFormat('fr-FR');

  const OBJECTIF = 10000;
  const ACTIVITES = [
    { nom: 'Marcher', duree: 30, pas: 3600, effort: 'modéré' },
    { nom: 'Courir', duree: 20, pas: 3200, effort: 'soutenu' },
    { nom: 'Faire du vélo', duree: 45, pas: 250, effort: 'soutenu', court: 'le vélo', oubli: true },
    { nom: 'Pousser une poussette', duree: 40, pas: 700, effort: 'modéré', court: 'la poussette', oubli: true },
    { nom: 'Applaudir à un concert', duree: 20, pas: 1500, effort: null }
  ];
  const duree = min => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ' ' + String(min % 60).padStart(2, '0') : ''}`);

  W.montre = function (racine) {
    const choisies = new Set([0]);

    racine.classList.add('w-montre');
    racine.innerHTML = `
      <div class="mo-choix">
        <span class="ec-k">Votre journée</span>
        <div class="mo-activites">${ACTIVITES.map((a, k) => `
          <button type="button" class="mo-act" data-act="${k}" aria-pressed="${choisies.has(k)}">
            <span class="mo-coche" aria-hidden="true"></span><span>${a.nom}</span><small>${duree(a.duree)}</small>
          </button>`).join('')}
        </div>
      </div>
      <div class="mo-resultats">
        <div class="mo-carte">
          <span class="ec-k">Ce que dit la montre</span>
          <div class="mo-cadran"><div><strong data-pas>0</strong><small>pas</small></div></div>
          <p class="mo-objectif" data-objectif></p>
        </div>
        <div class="mo-carte">
          <span class="ec-k">Ce que vous avez vraiment fait</span>
          <p class="mo-total"><strong data-effort>0 min</strong> d'activité physique</p>
          <ul class="mo-liste"></ul>
        </div>
      </div>
      <p class="qt-verdict mo-verdict" aria-live="polite"></p>
      <p class="mo-fidele"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4.5h4.5"/></svg><span>Pourtant, la montre est fidèle. Refaites la même journée demain, elle comptera à peu près le même nombre de pas. Une mesure peut être fidèle sans être tout à fait valide.</span></p>`;

    const cadran = racine.querySelector('.mo-cadran');
    const nbPas = racine.querySelector('[data-pas]');
    const objectif = racine.querySelector('[data-objectif]');
    const effort = racine.querySelector('[data-effort]');
    const liste = racine.querySelector('.mo-liste');
    const verdict = racine.querySelector('.mo-verdict');

    function maj() {
      const acts = ACTIVITES.filter((a, k) => choisies.has(k));
      const pas = acts.reduce((s, a) => s + a.pas, 0);
      const minutes = acts.filter(a => a.effort).reduce((s, a) => s + a.duree, 0);
      nbPas.textContent = nf.format(pas);
      cadran.style.setProperty('--p', Math.min(100, (pas / OBJECTIF) * 100).toFixed(1));
      objectif.textContent = pas >= OBJECTIF ? 'Objectif de 10 000 pas atteint !' : `Encore ${nf.format(OBJECTIF - pas)} pas pour l'objectif de 10 000.`;
      effort.textContent = duree(minutes);
      liste.innerHTML = acts.map(a => {
        const oubliee = a.oubli;
        const fausse = !a.effort;
        return `<li class="${oubliee ? 'oubliee' : fausse ? 'fausse' : ''}"><span>${a.nom}, ${duree(a.duree)}${oubliee ? '<em>presque ignorée par la montre</em>' : fausse ? '<em>comptée à tort</em>' : ''}</span><small>${a.effort ? `effort ${a.effort}` : 'presque aucun effort'} · ${nf.format(a.pas)} pas comptés</small></li>`;
      }).join('') || '<li class="vide">Choisissez au moins une activité.</li>';

      if (!acts.length) { verdict.innerHTML = 'Composez votre journée en choisissant des activités.'; return; }
      const oubliees = acts.filter(a => a.oubli);
      const fausses = acts.filter(a => !a.effort);
      const phrases = [];
      if (!oubliees.length && !fausses.length) {
        phrases.push('<strong>Ici, la montre et la réalité sont d\'accord.</strong> Le nombre de pas mesure bien la marche et la course.');
        phrases.push('Ajoutez du vélo ou un concert à votre journée pour voir ce qui se passe.');
      } else {
        phrases.push('<strong>La montre se trompe sur votre journée.</strong>');
        if (oubliees.length) phrases.push(`Elle a presque ignoré ${oubliees.map(a => a.court).join(' et ')}, parce que vos bras bougeaient à peine.`);
        if (fausses.length) phrases.push(`Elle a compté ${nf.format(fausses[0].pas)} pas pendant que vous applaudissiez, assis.`);
        phrases.push('Au poignet, elle repère surtout des mouvements du bras qui ressemblent à la marche. Le nombre de pas mesure donc bien la marche, beaucoup moins l\'activité physique en général.');
      }
      verdict.innerHTML = phrases.join(' ');
    }

    racine.querySelector('.mo-activites').addEventListener('click', ev => {
      const b = ev.target.closest('[data-act]');
      if (!b) return;
      const k = +b.dataset.act;
      if (choisies.has(k)) choisies.delete(k); else choisies.add(k);
      b.setAttribute('aria-pressed', String(choisies.has(k)));
      maj();
    });

    maj();
  };
})();
