/* Où est la VD ? Chaque phrase est une hypothèse de recherche, dans laquelle deux passages sont des
   variables. L'étudiant touche celle que l'on cherche à expliquer (la VD), puis lit l'explication.
   La VD n'est pas toujours à la fin de la phrase : c'est tout l'intérêt de l'exercice.

   Contenu (dans le fichier de la notion) :
     <div data-widget="hypothese" data-config='{"id": "…"}'>
       <p class="item" data-expl="Pourquoi">Une <b data-role="vi">distraction</b> allonge <b data-role="vd">le temps de réaction</b>.</p> …
     </div>
   Réglages facultatifs : "fin", les messages de fin de partie {"parfait": "…", "bien": "…", "revoir": "…"} ;
   "libelle", "consigne" et "badges" (["VD", "VI"] par défaut) pour réutiliser le jeu ailleurs, par exemple
   toucher le paramètre que fixe le modèle compact (notion « Écrire les deux modèles »). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W.hypothese = function (racine, cfg) {
    const items = [...racine.querySelectorAll(':scope > .item')].map(p => {
      const t = document.createElement('div');
      t.innerHTML = p.innerHTML;
      const vd = t.querySelector('[data-role="vd"]');
      t.querySelectorAll('[data-role]').forEach(b => {
        const s = document.createElement('span');
        s.className = 'hy-var';
        s.dataset.role = b.dataset.role === 'vd' ? 'vd' : 'vi';
        s.setAttribute('role', 'button');
        s.tabIndex = 0;
        s.innerHTML = `<span class="hy-badge" aria-hidden="true"></span>${b.innerHTML}`;
        b.replaceWith(s);
      });
      const texteVd = vd ? vd.textContent.trim() : '';
      return { html: t.innerHTML, expl: p.dataset.expl || '', vd: texteVd.charAt(0).toLowerCase() + texteVd.slice(1) };
    }).filter(it => it.vd);
    if (!items.length) return;
    const cle = 'hypothese:' + (cfg.id || 'jeu');
    const messages = Object.assign({
      parfait: 'Parfait, aucune erreur.',
      bien: 'Très bien. Relisez les explications des hypothèses ratées.',
      revoir: 'Relisez la partie « L\'essentiel » plus haut, puis retentez votre chance.'
    }, cfg.fin || {});
    const n = items.length;
    const [bon, autre] = cfg.badges || ['VD', 'VI'];
    const libelle = cfg.libelle || 'Hypothèse';
    let k = 0;
    let score = 0;
    let repondu = false;

    racine.classList.add('w-hypothese');
    const bonnes = s => `${s} bonne${s > 1 ? 's' : ''} réponse${s > 1 ? 's' : ''}`;

    function question() {
      const it = items[k];
      repondu = false;
      racine.innerHTML = `
        <div class="cl-tete"><span>${libelle} ${k + 1} sur ${n}</span><span data-score>${bonnes(score)}</span></div>
        <div class="cl-jauge" aria-hidden="true"><span style="width:${(k / n) * 100}%"></span></div>
        <p class="hy-consigne"><span class="vv-tag vd">${bon}</span>${cfg.consigne || 'Touchez la variable que l\'on cherche à expliquer.'}</p>
        <p class="hy-phrase">${it.html}</p>
        <div class="cl-retour hy-retour" aria-live="polite"></div>`;
    }

    function repondre(el) {
      if (repondu) return;
      repondu = true;
      const it = items[k];
      const juste = el.dataset.role === 'vd';
      if (juste) score++;
      racine.querySelectorAll('.hy-var').forEach(v => {
        v.classList.add('revele', v.dataset.role);
        v.querySelector('.hy-badge').textContent = v.dataset.role === 'vd' ? bon : autre;
        v.removeAttribute('tabindex');
        v.setAttribute('aria-disabled', 'true');
      });
      if (!juste) el.classList.add('faux');
      const dernier = k === n - 1;
      racine.querySelector('.hy-retour').innerHTML = `
        <p class="verdict ${juste ? 'ok' : 'ko'}">${juste ? 'Bien vu.' : `Pas tout à fait. ${cfg.badges ? 'La bonne réponse était' : 'La VD était'} « ${it.vd} ».`}</p>
        ${it.expl ? `<p class="explication">${it.expl}</p>` : ''}
        <button type="button" class="btn primaire" data-suivante>${dernier ? 'Voir mon score' : `${libelle} suivante`}</button>`;
      racine.querySelector('.cl-jauge span').style.width = `${((k + 1) / n) * 100}%`;
      racine.querySelector('[data-score]').textContent = bonnes(score);
      racine.querySelector('[data-suivante]').focus({ preventScroll: true });
    }

    function fin() {
      const meilleur = Math.max(score, W.memo.lire(cle, 0));
      W.memo.ecrire(cle, meilleur);
      const msg = score === n ? messages.parfait : score >= n * 0.7 ? messages.bien : messages.revoir;
      racine.innerHTML = `
        <div class="cl-jauge" aria-hidden="true"><span style="width:100%"></span></div>
        <div class="cl-fin" aria-live="polite">
          <p class="cl-score">${score} <small>sur ${n}</small></p>
          <p>${msg}</p>
          ${meilleur > score ? `<p class="w-aide">Votre meilleur score est de ${meilleur} sur ${n}.</p>` : ''}
          <button type="button" class="btn primaire" data-recommencer>Recommencer</button>
        </div>`;
    }

    racine.addEventListener('click', e => {
      const v = e.target.closest('.hy-var');
      if (v) { repondre(v); return; }
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-suivante')) { k++; if (k < n) question(); else fin(); }
      else if (b.hasAttribute('data-recommencer')) { k = 0; score = 0; question(); }
    });
    racine.addEventListener('keydown', e => {
      const v = e.target.closest('.hy-var');
      if (!v || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      repondre(v);
    });

    question();
  };
})();
