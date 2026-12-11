/* « quel-graphique » : un petit assistant. L'étudiant indique le type de la variable à représenter
   (qualitative nominale, qualitative ordinale, quantitative) et ce qu'il veut montrer (la répartition
   d'une variable, une comparaison entre groupes, le lien entre deux variables quantitatives). Il obtient
   le graphique conseillé, avec une vignette, une phrase, éventuellement une autre possibilité, et le nom
   de la notion du chapitre qui le détaillera. Les deux combinaisons qui n'ont pas de sens (le lien entre
   deux variables quantitatives avec une variable qualitative) donnent une explication à la place.

   Contenu (dans le fichier de la notion) : un paragraphe par combinaison, data-cas="<type>-<message>"
   avec type = nominale, ordinale ou quantitative et message = repartition, comparaison ou lien.
     <p data-cas="nominale-repartition" data-graphique="Diagramme en barres" data-vignette="barres"
        data-autre="Diagramme en secteurs" data-vignette-autre="secteurs"
        data-notion="graphiques-qualitatives">La phrase.</p>
   data-graphique est le nom affiché (absent : combinaison sans graphique) ; data-vignette et
   data-vignette-autre choisissent un dessin parmi ceux de W.reVignette (05-representer.js) ;
   data-autre (facultatif) est une autre possibilité, que data-autre-detail peut préciser ; data-notion, l'identifiant d'une notion de
   sommaire.json (séparez-en deux par une espace). Le titre de la notion est lu dans le sommaire ; tant
   qu'elle n'est pas en ligne, il s'affiche sans lien (« Détaillé bientôt dans… »). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const TYPES = [
    { id: 'nominale', lib: 'Qualitative nominale', ex: 'Type de musique, filière' },
    { id: 'ordinale', lib: 'Qualitative ordinale', ex: 'Satisfaction, de faible à très élevée' },
    { id: 'quantitative', lib: 'Quantitative', ex: 'Temps de réaction, score' }
  ];
  const MESSAGES = [
    { id: 'repartition', lib: 'La répartition d’une variable', ex: 'Combien de fois chaque valeur revient' },
    { id: 'comparaison', lib: 'Une comparaison entre groupes', ex: 'Selon la musique écoutée, par exemple' },
    { id: 'lien', lib: 'Le lien entre deux variables quantitatives', ex: 'Heures de sommeil et notes, par exemple' }
  ];

  W['quel-graphique'] = function (racine, cfg) {
    const cas = {};
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => {
      cas[p.dataset.cas] = {
        texte: p.innerHTML.trim(),
        graphique: p.dataset.graphique || '',
        vignette: p.dataset.vignette || (p.dataset.graphique ? 'barres' : 'aucun'),
        autre: p.dataset.autre || '',
        autreDetail: p.dataset.autreDetail || '',
        vignetteAutre: p.dataset.vignetteAutre || '',
        notions: (p.dataset.notion || '').split(/\s+/).filter(Boolean)
      };
    });
    const uid = 'qg-' + Math.random().toString(36).slice(2, 7);
    const choix = { type: null, message: null };

    const groupe = (nom, titre, liste) => `
      <div class="re-qg-question">
        <p class="re-qg-lib" id="${uid}-${nom}"><span class="re-qg-num">${nom === 'type' ? 1 : 2}</span>${titre}</p>
        <div class="re-qg-options" role="radiogroup" aria-labelledby="${uid}-${nom}" data-groupe="${nom}">
          ${liste.map(o => `<button type="button" role="radio" aria-checked="false" data-valeur="${o.id}"><strong>${o.lib}</strong><small>${o.ex}</small></button>`).join('')}
        </div>
      </div>`;

    racine.classList.add('w-quel-graphique');
    racine.innerHTML = `
      <div class="re-qg-questions">
        ${groupe('type', 'La variable à représenter est…', TYPES)}
        ${groupe('message', 'Vous voulez montrer…', MESSAGES)}
      </div>
      <div class="re-qg-resultat" aria-live="polite"></div>`;

    const resultat = racine.querySelector('.re-qg-resultat');

    function lienNotions(ids) {
      const ns = ids.map(id => W.reNotion(id)).filter(Boolean);
      if (!ns.length) return '';
      const noms = ns.map(n => (n.dispo ? `<a href="#${n.id}">${n.titre}</a>` : `« ${n.titre} »`));
      const bientot = ns.every(n => !n.dispo) ? ' bientôt' : '';
      return `<p class="re-qg-notion">Détaillé${bientot} dans ${W.listeFr(noms)}.</p>`;
    }

    function afficher() {
      if (!choix.type || !choix.message) {
        resultat.className = 're-qg-resultat re-qg-attente';
        resultat.innerHTML = `${W.reVignette('aucun')}<p>${!choix.type && !choix.message ? 'Choisissez le type de la variable, puis ce que vous voulez montrer.' : !choix.type ? 'Choisissez maintenant le type de la variable.' : 'Choisissez maintenant ce que vous voulez montrer.'}</p>`;
        racine.dataset.etat = JSON.stringify({ type: choix.type, message: choix.message, graphique: null });
        return;
      }
      const c = cas[`${choix.type}-${choix.message}`] || { texte: '', graphique: '', vignette: 'aucun', notions: [] };
      const possible = !!c.graphique;
      resultat.className = 're-qg-resultat ' + (possible ? 're-qg-ok' : 're-qg-non');
      resultat.innerHTML = `
        <div class="re-qg-image">${W.reVignette(c.vignette)}</div>
        <div class="re-qg-texte">
          <p class="re-qg-titre">${possible ? `<span class="re-etiquette">Conseillé</span>${c.graphique}` : 'Pas de graphique pour ce choix'}</p>
          <p class="re-qg-phrase">${c.texte}</p>
          ${c.autre ? `<p class="re-qg-autre">${c.vignetteAutre ? W.reVignette(c.vignetteAutre) : ''}<span><span class="re-etiquette re-etiquette-douce">Aussi possible</span><strong>${c.autre}</strong>${c.autreDetail ? ', ' + c.autreDetail : ''}</span></p>` : ''}
          ${possible ? lienNotions(c.notions) : ''}
        </div>`;
      racine.dataset.etat = JSON.stringify({ type: choix.type, message: choix.message, graphique: c.graphique || null, autre: c.autre || null, vignette: c.vignette, notions: c.notions });
    }

    racine.querySelectorAll('.re-qg-options').forEach(g => {
      W.reRadios(g, v => { choix[g.dataset.groupe] = v; afficher(); });
    });
    afficher();
  };
})();
