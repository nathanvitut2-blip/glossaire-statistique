/* Jeu de tri : une situation à la fois, l'étudiant choisit la bonne catégorie, puis lit l'explication.
   Réutilisable (étapes d'une recherche, types de variables…).

   Contenu (dans le fichier de la notion) :
     <div data-widget="classer" data-config='{"id": "…", "categories": ["A", "B", …], "consigne": "…"}'>
       <p class="item" data-cat="0" data-expl="Pourquoi c'est la catégorie A">Situation</p> …
     </div>
   data-cat est le numéro de la bonne catégorie (en partant de 0).
   Réglages facultatifs : "libelle" (« Situation » par défaut, ou « Question »…) et "fin", les messages
   de fin de partie : {"parfait": "…", "bien": "…", "revoir": "…"}. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W.classer = function (racine, cfg) {
    const cats = cfg.categories || [];
    const items = [...racine.querySelectorAll(':scope > .item')].map(p => ({
      texte: p.innerHTML,
      cat: +p.dataset.cat,
      expl: p.dataset.expl || ''
    }));
    if (!items.length || !cats.length) return;
    const cle = 'classer:' + (cfg.id || 'jeu');
    const libelle = cfg.libelle || 'Situation';
    const messages = Object.assign({
      parfait: 'Parfait, aucune erreur.',
      bien: 'Très bien. Relisez les explications des réponses ratées.',
      revoir: 'Relisez la partie « L\'essentiel » plus haut, puis retentez votre chance.'
    }, cfg.fin || {});
    let ordre = [];
    let k = 0;
    let score = 0;

    racine.classList.add('w-classer');

    function melanger() {
      ordre = [...items.keys()];
      for (let i = ordre.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
      }
    }

    function question() {
      const it = items[ordre[k]];
      racine.innerHTML = `
        <div class="cl-tete"><span>${libelle} ${k + 1} sur ${items.length}</span><span>${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''}</span></div>
        <div class="cl-jauge" aria-hidden="true"><span style="width:${(k / items.length) * 100}%"></span></div>
        <blockquote class="cl-item">${it.texte}</blockquote>
        <p class="cl-consigne">${cfg.consigne || 'À quelle catégorie cela correspond-il ?'}</p>
        <div class="cl-cats" role="group" aria-label="Réponses possibles">
          ${cats.map((c, j) => `<button type="button" data-cat="${j}"><span class="cl-n">${j + 1}</span>${c}</button>`).join('')}
        </div>
        <div class="cl-retour" aria-live="polite"></div>`;
    }

    function repondre(j) {
      const it = items[ordre[k]];
      const juste = j === it.cat;
      if (juste) score++;
      racine.querySelectorAll('.cl-cats button').forEach(b => {
        const c = +b.dataset.cat;
        b.disabled = true;
        if (c === it.cat) b.classList.add('juste');
        else if (c === j) b.classList.add('faux');
      });
      const dernier = k === items.length - 1;
      racine.querySelector('.cl-retour').innerHTML = `
        <p class="verdict ${juste ? 'ok' : 'ko'}">${juste ? 'Bien vu.' : `Pas tout à fait. C'était « ${cats[it.cat]} ».`}</p>
        ${it.expl ? `<p class="explication">${it.expl}</p>` : ''}
        <button type="button" class="btn primaire" data-suivante>${dernier ? 'Voir mon score' : libelle + ' suivante'}</button>`;
      racine.querySelector('.cl-jauge span').style.width = `${((k + 1) / items.length) * 100}%`;
      racine.querySelector('.cl-tete span:last-child').textContent = `${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''}`;
      racine.querySelector('[data-suivante]').focus({ preventScroll: true });
    }

    function fin() {
      const meilleur = Math.max(score, W.memo.lire(cle, 0));
      W.memo.ecrire(cle, meilleur);
      const n = items.length;
      const msg = score === n ? messages.parfait : score >= n * 0.7 ? messages.bien : messages.revoir;
      racine.innerHTML = `
        <div class="cl-jauge" aria-hidden="true"><span style="width:100%"></span></div>
        <div class="cl-fin" aria-live="polite">
          <p class="cl-score">${score} <small>sur ${n}</small></p>
          <p>${msg}</p>
          ${meilleur > score ? `<p class="w-aide">Votre meilleur score est de ${meilleur} sur ${n}.</p>` : ''}
          <button type="button" class="btn primaire" data-recommencer>Recommencer, dans un autre ordre</button>
        </div>`;
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.cat !== undefined) repondre(+b.dataset.cat);
      else if (b.hasAttribute('data-suivante')) { k++; if (k < items.length) question(); else fin(); }
      else if (b.hasAttribute('data-recommencer')) { melanger(); k = 0; score = 0; question(); }
    });

    melanger();
    question();
  };
})();
