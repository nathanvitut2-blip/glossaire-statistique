/* « amphis » : les notes de deux amphis de 30 étudiants, qui ont la même moyenne (11) mais pas le même
   écart-type (1,5 et 4). Notes inventées pour l'exemple. On règle sa propre note au curseur (14 au
   départ) : un trait la place sur les deux graphiques, et l'on compte, dans chaque amphi, les étudiants
   qui ont fait mieux. Les points de ces étudiants restent foncés, les autres pâlissent. La bande
   violette va de la moyenne moins l'écart-type à la moyenne plus l'écart-type.

   Contenu (dans le fichier de la notion) :
     <div data-widget="amphis" data-config='{"id": "amphis", "note": 14}'></div>
   Réglages facultatifs : "note" (la note de départ), "amphis" ([{ "nom": "Amphi A", "notes": [...] }, …]).
   Les notes par défaut sont calculées pour tomber juste : moyenne 11 dans les deux amphis, écart-type
   (en divisant par 30) 1,5 dans l'amphi A et 4 dans l'amphi B. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const AMPHIS = [
    { nom: 'Amphi A', notes: [8, 8.5, 9, 9, 9.5, 9.5, 10, 10, 10, 10.5, 10.5, 10.5, 10.5, 11, 11, 11, 11, 11.5, 11.5, 11.5, 11.5, 12, 12, 12, 12, 12.5, 12.5, 13, 13.5, 15] },
    { nom: 'Amphi B', notes: [4, 5, 5, 6, 7, 7, 7, 8, 8, 9, 9, 9, 10, 10, 11, 11, 11, 12, 12, 13, 13, 13, 14, 15, 15, 16, 16, 17, 18, 19] }
  ];

  W.amphis = function (racine, cfg) {
    const fmt = W.fmt;
    const amphis = (cfg.amphis || AMPHIS).map(a => Object.assign({ d: W.ecartType(a.notes) }, a));
    const uid = 'am-' + Math.random().toString(36).slice(2, 7);
    let note = cfg.note ?? 14;

    racine.classList.add('w-amphis');
    racine.innerHTML = `
      <div class="ve-am-reglage">
        <div class="reglage-tete"><label for="${uid}">Votre note</label><output for="${uid}"></output></div>
        <input type="range" id="${uid}" min="0" max="20" step="0.5" value="${note}">
      </div>
      ${amphis.map(a => `
        <div class="ve-am-amphi">
          <div class="ve-am-tete">
            <p class="ve-am-nom"><strong>${a.nom}</strong>
              <span class="ve-am-chiffre ve-am-moy">Moyenne ${fmt(a.d.moyenne)}</span>
              <span class="ve-am-chiffre ve-am-et">Écart-type ${fmt(a.d.et)}</span></p>
            <p class="ve-am-res"></p>
          </div>
          <div class="ve-graphe"><svg class="ve-svg" role="img"></svg></div>
        </div>`).join('')}
      <p class="ve-am-legende" aria-hidden="true"><span><i class="ve-rond"></i>Mieux que vous</span><span><i class="ve-rond ve-rond-pale"></i>Les autres</span><span><i class="ve-icone-bande"></i>Moyenne ± écart-type</span></p>
      <p class="sr-only" aria-live="polite"></p>`;

    const curseur = racine.querySelector('input');
    const sortie = racine.querySelector('output');
    const annonce = racine.querySelector('[aria-live]');
    const blocs = [...racine.querySelectorAll('.ve-am-amphi')];
    const graphes = blocs.map(b => W.veGraphe(b.querySelector('svg'), { min: 0, max: 20, pas: 0.5, rangs: 1, rayon: [4.5, 7] }));

    function maj() {
      sortie.textContent = fmt(note);
      const pileMin = Math.max(...amphis.map((a, i) => graphes[i].hauteurPile(a.notes))) + 1;
      const phrases = [];
      amphis.forEach((a, i) => {
        const mieux = a.notes.filter(v => v > note).length;
        const n = a.notes.length;
        graphes[i].dessiner(a.notes.map((v, j) => ({ id: j, v, classe: v > note ? 've-mieux' : 've-pale' })), {
          moyenne: a.d.moyenne, bande: [a.d.moyenne - a.d.et, a.d.moyenne + a.d.et],
          repere: { v: note, texte: `Vous ${fmt(note)}`, rang: 0 }, pileMin
        });
        const res = blocs[i].querySelector('.ve-am-res');
        res.innerHTML = `<strong>${mieux}</strong> <span>sur ${n} ${mieux > 1 ? 'ont' : 'a'} fait mieux que vous</span>`;
        res.classList.toggle('ve-peu', mieux <= n / 10);
        blocs[i].querySelector('svg').setAttribute('aria-label', `${a.nom} : ${n} notes de ${fmt(Math.min(...a.notes))} à ${fmt(Math.max(...a.notes))}, moyenne ${fmt(a.d.moyenne)}, écart-type ${fmt(a.d.et)}. Votre note, ${fmt(note)}, est dépassée par ${mieux} étudiant${mieux > 1 ? 's' : ''}.`);
        phrases.push(`${a.nom}, ${mieux} sur ${n}`);
      });
      annonce.textContent = `Avec ${fmt(note)}, ont fait mieux que vous : ${phrases.join(' ; ')}.`;
    }

    curseur.addEventListener('input', () => { note = +curseur.value; maj(); });
    maj();
    blocs.forEach((b, i) => W.veSuivreLargeur(b.querySelector('.ve-graphe'), () => { graphes[i].geometrie(); maj(); }));
  };
})();
