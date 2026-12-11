/* « tableau-graphique » : le tableau du glossaire (musique et temps de réaction), puis un bouton qui le
   transforme en diagramme en barres. Les nombres de la colonne marquée data-barres glissent jusqu'au
   sommet de leur barre pendant que les barres montent ; les autres colonnes (écart-type, effectif)
   disparaissent avec le tableau. L'axe vertical part de 0, il porte un nom et une unité. Le bouton
   fait aussi le chemin inverse. Après la première transformation, une ou deux petites questions
   demandent quelle vue répond le mieux.

   Contenu (dans le fichier de la notion) :
     <div data-widget="tableau-graphique" data-config='{"id": "…", "axe": "Nom de l’axe (unité)"}'>
       <table>
         <caption>Titre commun au tableau et au graphique</caption>
         <thead><tr><th>Condition</th><th data-barres>M (ms)</th><th>ET</th><th>n</th></tr></thead>
         <tbody><tr><th>Aucune musique</th><td>520</td><td>80</td><td>30</td></tr> …</tbody>
       </table>
       <p class="re-note">Note sous le tableau</p>
       <div class="re-question" data-bonne="graphique">
         <p>La question</p>
         <p data-cas="graphique">Message si l'on choisit le graphique</p>
         <p data-cas="tableau">Message si l'on choisit le tableau</p>
       </div> …
     </div>
   La première cellule de chaque ligne donne le nom de la barre. Réglages facultatifs : "max" (le haut
   de l'axe, arrondi au-dessus de la plus grande valeur sinon) et "pas" (l'écart entre deux graduations).
   Les classes data-col="moyenne" ou "ecart" sur un <th> colorent la colonne (orange, violet). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const lireNombre = t => parseFloat(String(t).replace(/<[^>]+>/g, '').replace(/[\s  ]/g, '').replace('−', '-').replace(',', '.'));

  W['tableau-graphique'] = function (racine, cfg) {
    const f = W.reFmt;
    const table = racine.querySelector(':scope > table');
    if (!table) return;
    const titre = table.querySelector('caption') ? table.querySelector('caption').innerHTML.trim() : '';
    const entetes = [...table.querySelectorAll('thead th')].map(th => ({ html: th.innerHTML.trim(), barres: th.hasAttribute('data-barres'), col: th.dataset.col || '' }));
    const iBarres = Math.max(1, entetes.findIndex(e => e.barres));
    const lignes = [...table.querySelectorAll('tbody tr')].map(tr => [...tr.children].map(c => c.innerHTML.trim()));
    const valeurs = lignes.map(l => lireNombre(l[iBarres]));
    const noteEl = racine.querySelector(':scope > .re-note');
    const note = noteEl ? noteEl.innerHTML.trim() : '';
    const questions = [...racine.querySelectorAll(':scope > .re-question')].map(q => {
      const textes = {};
      q.querySelectorAll('[data-cas]').forEach(p => { textes[p.dataset.cas] = p.innerHTML.trim(); });
      const enonce = q.querySelector('p:not([data-cas])');
      return { bonne: q.dataset.bonne, enonce: enonce ? enonce.innerHTML.trim() : '', textes };
    });
    const vMax = Math.max(...valeurs);
    const pas = cfg.pas || W.rePas(vMax, 6);
    const haut = cfg.max || Math.ceil(vMax / pas - 1e-9) * pas;
    const nomAxe = cfg.axe || entetes[iBarres].html;
    const pct = v => (Math.max(0, v) / haut * 100).toFixed(3) + '%';
    const graduations = [];
    for (let v = 0; v <= haut + 1e-9; v += pas) graduations.push(+v.toFixed(6));
    const uid = 'tg-' + Math.random().toString(36).slice(2, 7);
    let vue = 'tableau';
    let premiere = true;
    let minuterie = null;

    racine.classList.add('w-tableau-graphique');
    racine.innerHTML = `
      <div class="re-tg-corps">
        <div class="re-tg-gauche">
          ${titre ? `<p class="re-tg-titre" id="${uid}-t">${titre}</p>` : ''}
          <div class="re-tg-scene" data-vue="tableau">
            <div class="re-tg-vue re-tg-tableau">
              <div class="re-tableau-boite">
                <table class="re-tableau"${titre ? ` aria-labelledby="${uid}-t"` : ''}>
                  <thead><tr>${entetes.map((e, j) => `<th scope="col" class="${j === iBarres ? 're-col-barres' : ''} ${e.col ? 're-col-' + e.col : ''}">${e.html}</th>`).join('')}</tr></thead>
                  <tbody>${lignes.map(l => `<tr>${l.map((c, j) => (j === 0 ? `<th scope="row">${c}</th>` : `<td class="${j === iBarres ? 're-col-barres' : ''} ${entetes[j] && entetes[j].col ? 're-col-' + entetes[j].col : ''}">${j === iBarres ? `<span class="re-tg-nb">${c}</span>` : c}</td>`)).join('')}</tr>`).join('')}</tbody>
                </table>
              </div>
              ${note ? `<p class="re-note">${note}</p>` : ''}
            </div>
            <div class="re-tg-vue re-tg-graphe" role="img" aria-label="Diagramme en barres. ${nomAxe}, axe de 0 à ${f(haut)}. ${lignes.map((l, i) => `${l[0].replace(/<[^>]+>/g, '')} : ${f(valeurs[i])}`).join(', ')}.">
              <p class="re-tg-axe-nom" aria-hidden="true">${nomAxe}</p>
              <div class="re-tg-plot" aria-hidden="true">
                ${graduations.map(v => `<span class="re-tg-grad${v === 0 ? ' re-tg-zero' : ''}" style="bottom:${pct(v)}"><b>${f(v)}</b></span>`).join('')}
                <div class="re-tg-cols">
                  ${valeurs.map((v, i) => `<div class="re-tg-col"><span class="re-tg-barre" style="height:${pct(v)}"></span><span class="re-tg-val" style="bottom:${pct(v)}">${lignes[i][iBarres]}</span></div>`).join('')}
                </div>
              </div>
              <div class="re-tg-noms" aria-hidden="true">${lignes.map(l => `<span>${l[0]}</span>`).join('')}</div>
            </div>
          </div>
        </div>
        <div class="re-tg-droite">
          <div class="re-tg-actions"><button type="button" class="btn primaire" data-bascule>Transformer en graphique</button></div>
          ${questions.length ? `
          <div class="re-tg-questions" hidden>
            <p class="re-tg-consigne">Quelle vue répond le mieux ?</p>
            ${questions.map((q, i) => `
              <div class="re-tg-q" data-q="${i}">
                <p class="re-tg-enonce" id="${uid}-q${i}">${q.enonce}</p>
                <div class="re-tg-choix" role="group" aria-labelledby="${uid}-q${i}">
                  <button type="button" class="btn secondaire" data-rep="tableau">Le tableau</button>
                  <button type="button" class="btn secondaire" data-rep="graphique">Le graphique</button>
                </div>
                <p class="re-tg-retour" aria-live="polite"></p>
              </div>`).join('')}
          </div>` : ''}
          <p class="sr-only" aria-live="polite" data-annonce></p>
        </div>
      </div>`;

    const scene = racine.querySelector('.re-tg-scene');
    const bouton = racine.querySelector('[data-bascule]');
    const blocQuestions = racine.querySelector('.re-tg-questions');
    const annonce = racine.querySelector('[data-annonce]');
    const nbTableau = [...racine.querySelectorAll('.re-tg-nb')];
    const nbGraphe = [...racine.querySelectorAll('.re-tg-val')];
    const reponses = questions.map(() => null);

    function etat() {
      racine.dataset.etat = JSON.stringify({ vue, valeurs, haut, pas, graduations, reponses });
    }

    function appliquer() {
      scene.dataset.vue = vue;
      racine.querySelector('.re-tg-tableau').setAttribute('aria-hidden', String(vue !== 'tableau'));
      racine.querySelector('.re-tg-graphe').setAttribute('aria-hidden', String(vue !== 'graphe'));
      bouton.textContent = vue === 'tableau' ? 'Transformer en graphique' : 'Revenir au tableau';
      etat();
    }

    // Les nombres de la colonne glissent d'une vue à l'autre (technique « FLIP » : on mesure le départ,
    // on bascule, on mesure l'arrivée, puis on fait voler une copie de chaque nombre)
    function basculer() {
      const versGraphe = vue === 'tableau';
      const depart = (versGraphe ? nbTableau : nbGraphe).map(e => e.getBoundingClientRect());
      vue = versGraphe ? 'graphe' : 'tableau';
      clearTimeout(minuterie);
      scene.querySelectorAll('.re-tg-volant').forEach(v => v.remove());
      if (!W.reReduit()) {
        scene.classList.add('re-tg-en-vol');
        appliquer();
        const R = scene.getBoundingClientRect();
        const arrivees = (versGraphe ? nbGraphe : nbTableau);
        const vols = arrivees.map((e, i) => {
          const a = e.getBoundingClientRect();
          const d = depart[i];
          const v = document.createElement('span');
          v.className = 're-tg-volant';
          v.setAttribute('aria-hidden', 'true');
          v.innerHTML = e.innerHTML;
          v.style.left = `${(a.left - R.left).toFixed(1)}px`;
          v.style.top = `${(a.top - R.top).toFixed(1)}px`;
          v.style.transform = `translate(${(d.left - a.left).toFixed(1)}px, ${(d.top - a.top).toFixed(1)}px)`;
          scene.appendChild(v);
          return v;
        });
        void scene.offsetWidth;
        vols.forEach(v => { v.style.transform = 'translate(0px, 0px)'; });
        minuterie = setTimeout(() => {
          vols.forEach(v => v.remove());
          scene.classList.remove('re-tg-en-vol');
        }, 760);
      } else {
        appliquer();
      }
      annonce.textContent = versGraphe
        ? `Le tableau est devenu un diagramme en barres. Il ne montre plus que les moyennes.`
        : `Retour au tableau, avec toutes ses colonnes.`;
      if (versGraphe && premiere && blocQuestions) { premiere = false; blocQuestions.hidden = false; }
    }

    bouton.addEventListener('click', basculer);
    if (blocQuestions) {
      blocQuestions.addEventListener('click', e => {
        const b = e.target.closest('[data-rep]');
        if (!b || b.getAttribute('aria-disabled') === 'true') return;
        const bloc = b.closest('.re-tg-q');
        const i = +bloc.dataset.q;
        const q = questions[i];
        const juste = b.dataset.rep === q.bonne;
        reponses[i] = b.dataset.rep;
        // aria-disabled plutôt que disabled : le bouton garde le focus du clavier
        bloc.querySelectorAll('[data-rep]').forEach(x => {
          x.setAttribute('aria-disabled', 'true');
          x.classList.toggle('juste', x.dataset.rep === q.bonne);
          x.classList.toggle('faux', x === b && !juste);
        });
        const retour = bloc.querySelector('.re-tg-retour');
        retour.className = 're-tg-retour ' + (juste ? 're-ok' : 're-ko');
        retour.innerHTML = `<strong>${juste ? 'Bien vu.' : 'Pas tout à fait.'}</strong> ${q.textes[b.dataset.rep] || ''}`;
        etat();
      });
    }
    appliquer();
  };
})();
