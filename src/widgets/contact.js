/* Formulaire de contact (page Contact).
   Tant que le glossaire est un simple fichier, « Envoyer » ouvre la messagerie de l'étudiant avec le message
   déjà rempli : la page elle-même n'envoie rien et ne garde rien. Une fois le site en ligne, il suffit de
   renseigner « formulaire » dans sommaire.json (adresse d'un service comme Formspree) pour que le message
   parte directement. L'adresse e-mail est rangée en deux morceaux dans sommaire.json (« courriel »), pour
   ne pas être ramassée par les robots qui cherchent des adresses dans les pages. */
(function () {
  'use strict';
  const W = window.Widgets = window.Widgets || {};

  const OBJETS = [
    ['question', 'Une question'],
    ['erreur', 'Une erreur à signaler'],
    ['suggestion', 'Une suggestion'],
    ['autre', 'Autre chose']
  ];

  W.contact = function (el) {
    const S = window.SOMMAIRE || {};
    const C = window.CONTENUS || {};
    const reglages = S.contact || {};
    const adresse = (reglages.courriel || []).join('@');
    const direct = !!reglages.formulaire && /^https?:$/.test(location.protocol);
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const choisie = el.dataset.notion || '';
    const options = (S.chapitres || []).map(ch => {
      const dispo = ch.notions.filter(n => Object.prototype.hasOwnProperty.call(C, n.id));
      if (!dispo.length) return '';
      return `<optgroup label="${esc(ch.titre)}">${dispo.map(n => `<option value="${esc(n.id)}"${n.id === choisie ? ' selected' : ''}>${esc(n.titre)}</option>`).join('')}</optgroup>`;
    }).join('');

    el.classList.add('w-contact');
    el.innerHTML = `
      <form class="ctc-form" novalidate>
        <div class="ctc-ligne">
          <label class="ctc-champ"><span class="ctc-lib">Votre nom <span class="ctc-option">facultatif</span></span>
            <input name="nom" type="text" autocomplete="name" maxlength="120"></label>
          ${direct ? `<label class="ctc-champ"><span class="ctc-lib">Votre adresse e-mail, pour la réponse</span>
            <input name="courriel" type="email" autocomplete="email" required maxlength="200"></label>` : ''}
        </div>
        <fieldset class="ctc-objets">
          <legend class="ctc-lib">Vous écrivez pour</legend>
          <div class="ctc-puces">${OBJETS.map(([v, lib], k) => `
            <label class="ctc-puce"><input type="radio" name="objet" value="${v}"${k === 0 ? ' checked' : ''}><span>${lib}</span></label>`).join('')}
          </div>
        </fieldset>
        <label class="ctc-champ"><span class="ctc-lib">Notion concernée <span class="ctc-option">facultatif</span></span>
          <select name="notion"><option value="">Aucune en particulier</option>${options}</select></label>
        <label class="ctc-champ"><span class="ctc-lib">Votre message</span>
          <textarea name="message" rows="7" maxlength="4000" required></textarea></label>
        <p class="ctc-erreur" role="alert" hidden></p>
        <div class="ctc-actions">
          <button type="submit" class="btn primaire">Envoyer le message</button>
          <p class="ctc-aide">${direct
            ? 'Votre nom et votre adresse servent seulement à vous répondre.'
            : 'Votre messagerie va s\'ouvrir avec le message déjà rempli. Il ne restera qu\'à l\'envoyer.'}</p>
        </div>
      </form>
      <div class="ctc-fait" tabindex="-1" hidden></div>`;

    const form = el.querySelector('form');
    const fait = el.querySelector('.ctc-fait');
    const erreur = el.querySelector('.ctc-erreur');
    const champ = nom => form.elements[nom];

    function lire() {
      const objet = (form.querySelector('[name="objet"]:checked') || {}).value || 'question';
      const id = champ('notion').value;
      let titreNotion = '';
      (S.chapitres || []).forEach(ch => ch.notions.forEach(n => { if (n.id === id) titreNotion = n.titre; }));
      return {
        nom: champ('nom').value.trim(),
        courriel: champ('courriel') ? champ('courriel').value.trim() : '',
        objet: OBJETS.find(o => o[0] === objet)[1],
        notion: titreNotion,
        message: champ('message').value.trim()
      };
    }
    const sujet = m => `[${S.titre || 'Glossaire'}] ${m.objet}${m.notion ? ' · ' + m.notion : ''}`;
    const corps = m => [
      m.message,
      '',
      '--',
      m.nom ? 'Nom : ' + m.nom : '',
      m.notion ? 'Notion : ' + m.notion : '',
      'Version du glossaire : ' + (S.version || '?')
    ].filter((l, k) => k < 3 || l).join('\n');
    const lienMessagerie = m => `mailto:${adresse}?subject=${encodeURIComponent(sujet(m))}&body=${encodeURIComponent(corps(m).replace(/\n/g, '\r\n'))}`;

    function signaler(texte, cible) {
      erreur.textContent = texte;
      erreur.hidden = !texte;
      form.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
      if (cible) {
        cible.setAttribute('aria-invalid', 'true');
        cible.focus();
      }
    }

    // Écran affiché une fois le message parti, ou confié à la messagerie de l'étudiant.
    function afficherFait(m, mode) {
      const titre = {
        envoye: 'Merci, votre message est bien parti.',
        messagerie: 'Votre messagerie s\'ouvre avec le message prêt.',
        echec: 'Le message n\'a pas pu partir.'
      }[mode];
      const texte = {
        envoye: 'Vous recevrez une réponse à l\'adresse indiquée.',
        messagerie: 'Relisez-le, puis envoyez-le depuis votre messagerie.',
        echec: 'Vous pouvez l\'envoyer depuis votre propre messagerie.'
      }[mode];
      fait.innerHTML = `
        <p class="ctc-fait-titre">${titre}</p>
        <p>${texte}</p>
        ${mode === 'envoye' ? '' : `
        <div class="ctc-secours">
          <p>${mode === 'messagerie' ? 'Rien ne s\'est ouvert ? ' : ''}Copiez le message, puis collez-le dans un e-mail adressé à l'auteur.</p>
          <div class="ctc-boutons">
            <button type="button" class="btn secondaire" data-copier="message">Copier le message</button>
            <button type="button" class="btn secondaire" data-adresse>Afficher l'adresse</button>
            <a class="btn secondaire" href="${esc(lienMessagerie(m))}">Ouvrir la messagerie</a>
          </div>
          <p class="ctc-adresse" hidden><span class="ctc-adresse-texte"></span>
            <button type="button" class="btn-lien" data-copier="adresse">Copier l'adresse</button></p>
          <p class="ctc-copie" role="status"></p>
        </div>`}
        <button type="button" class="btn-lien" data-autre>Écrire un autre message</button>`;
      fait.hidden = false;
      form.hidden = true;
      fait.focus();
      fait.dataset.texte = `${sujet(m)}\n\n${corps(m)}`;
    }

    async function copier(texte, quoi) {
      const statut = fait.querySelector('.ctc-copie');
      let ok = false;
      try {
        await navigator.clipboard.writeText(texte);
        ok = true;
      } catch (e) {
        const zone = document.createElement('textarea');
        zone.value = texte;
        zone.setAttribute('readonly', '');
        zone.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
        document.body.appendChild(zone);
        zone.select();
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        zone.remove();
      }
      if (statut) statut.textContent = ok ? (quoi === 'adresse' ? 'Adresse copiée.' : 'Message copié.') : 'La copie n\'a pas marché. Sélectionnez le texte à la main.';
    }

    fait.addEventListener('click', e => {
      if (e.target.closest('[data-autre]')) {
        form.reset();
        if (choisie) champ('notion').value = choisie;
        fait.hidden = true;
        form.hidden = false;
        champ('message').focus();
        return;
      }
      if (e.target.closest('[data-adresse]')) {
        const p = fait.querySelector('.ctc-adresse');
        p.querySelector('.ctc-adresse-texte').textContent = adresse;
        p.hidden = false;
        return;
      }
      const bouton = e.target.closest('[data-copier]');
      if (bouton) copier(bouton.dataset.copier === 'adresse' ? adresse : fait.dataset.texte, bouton.dataset.copier);
    });

    form.addEventListener('input', () => { if (!erreur.hidden) signaler(''); });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const m = lire();
      if (direct && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.courriel)) return signaler('Indiquez une adresse e-mail valide, pour que l\'auteur puisse vous répondre.', champ('courriel'));
      if (m.message.length < 5) return signaler('Écrivez votre message avant de l\'envoyer.', champ('message'));
      signaler('');
      if (!direct) {
        afficherFait(m, 'messagerie');
        window.location.href = lienMessagerie(m);
        return;
      }
      const bouton = form.querySelector('[type="submit"]');
      bouton.disabled = true;
      bouton.textContent = 'Envoi en cours…';
      try {
        const donnees = new FormData();
        donnees.append('nom', m.nom);
        donnees.append('email', m.courriel);
        donnees.append('_replyto', m.courriel);
        donnees.append('_subject', sujet(m));
        donnees.append('objet', m.objet);
        donnees.append('notion', m.notion);
        donnees.append('message', m.message);
        donnees.append('version', S.version || '');
        const rep = await fetch(reglages.formulaire, { method: 'POST', body: donnees, headers: { Accept: 'application/json' } });
        afficherFait(m, rep.ok ? 'envoye' : 'echec');
      } catch (err) {
        afficherFait(m, 'echec');
      } finally {
        bouton.disabled = false;
        bouton.textContent = 'Envoyer le message';
      }
    });
  };

  /* Ce que le glossaire garde sur l'appareil (page Mentions légales), avec un bouton pour tout effacer. */
  W.memoire = function (el) {
    const SORTES = [
      [k => k === 'theme', 'Le thème clair ou sombre que vous avez choisi'],
      [k => k === 'vues', 'Les notions déjà ouvertes, marquées « Vue » au sommaire'],
      [k => k === 'scores', 'Vos derniers résultats aux tests'],
      [k => k === 'test-en-cours', 'Le test que vous avez commencé, pour le reprendre plus tard'],
      [k => k === 'test-dernier', 'La note de votre dernier test'],
      [k => k.startsWith('test-'), 'Vos derniers réglages de test'],
      [() => true, 'Les défis et activités réussis']
    ];
    el.classList.add('w-memoire');
    function afficher(message) {
      const cles = W.memo.cles();
      const presentes = SORTES.filter(([f], k) => cles.some(c => SORTES.findIndex(([g]) => g(c)) === k));
      el.innerHTML = presentes.length
        ? `<p class="mem-tete">Sur cet appareil, le glossaire garde en ce moment :</p>
           <ul class="mem-liste">${presentes.map(([, lib]) => `<li>${lib}</li>`).join('')}</ul>
           <button type="button" class="btn secondaire" data-effacer-tout>Tout effacer</button>`
        : `<p class="mem-tete">${message || 'Le glossaire ne garde rien sur cet appareil pour le moment.'}</p>`;
    }
    el.addEventListener('click', e => {
      if (!e.target.closest('[data-effacer-tout]')) return;
      W.memo.effacer();
      afficher('C\'est fait. Plus rien n\'est enregistré sur cet appareil.');
      const p = el.querySelector('.mem-tete');
      if (p) { p.setAttribute('role', 'status'); }
    });
    afficher();
  };
})();
