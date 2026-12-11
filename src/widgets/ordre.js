/* Remettre dans l'ordre les étapes d'une recherche. Les cartes arrivent mélangées ; l'étudiant les
   fait glisser (poignée à gauche) ou les déplace avec les flèches, puis vérifie.

   Contenu (dans le fichier de la notion) :
     <div data-widget="ordre" data-config='{"id": "…", "etapes": ["Observer", …]}'>
       <ol class="etude" data-titre="Nom de l'étude" data-note="Remarque affichée une fois l'étude réussie">
         <li>Carte de l'étape 1</li> … (dans le bon ordre)
       </ol> …
     </div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const POIGNEE = '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="6" cy="4" r="1.6"/><circle cx="12" cy="4" r="1.6"/><circle cx="6" cy="9" r="1.6"/><circle cx="12" cy="9" r="1.6"/><circle cx="6" cy="14" r="1.6"/><circle cx="12" cy="14" r="1.6"/></svg>';
  const HAUT = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  const BAS = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  W.ordre = function (racine, cfg) {
    const noms = cfg.etapes || [];
    const etudes = [...racine.querySelectorAll(':scope > .etude')].map(ol => ({
      titre: ol.dataset.titre || '',
      note: ol.dataset.note || '',
      cartes: [...ol.children].map(li => li.innerHTML)
    })).filter(e => e.cartes.length > 1);
    if (!etudes.length) return;
    const cle = 'ordre:' + (cfg.id || 'etapes');
    const reussies = new Set(W.memo.lire(cle, []));
    let e = 0;
    let verifie = false;
    let drag = null;

    racine.classList.add('w-ordre');
    racine.innerHTML = `
      <div class="or-tete">
        <p class="or-etude"></p>
        <p class="or-reussies"></p>
      </div>
      <p class="w-aide">Faites glisser les cartes par leur poignée, ou utilisez les flèches, pour remettre cette recherche dans l'ordre. Puis vérifiez.</p>
      <ol class="or-liste"></ol>
      <div class="or-actions">
        <button type="button" class="btn primaire" data-verifier>Vérifier l'ordre</button>
        <button type="button" class="btn-lien" data-melanger>Mélanger à nouveau</button>
        ${etudes.length > 1 ? '<button type="button" class="btn-lien" data-autre>Une autre étude ›</button>' : ''}
      </div>
      <p class="or-bilan" aria-live="polite"></p>`;
    const liste = racine.querySelector('.or-liste');
    const bilan = racine.querySelector('.or-bilan');

    function melanger(n) {
      const ordre = [...Array(n).keys()];
      do {
        for (let i = n - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
        }
      } while (ordre.filter((v, i) => v === i).length > 1);
      return ordre;
    }

    function charger() {
      const et = etudes[e];
      racine.querySelector('.or-etude').innerHTML = `<span>Étude ${e + 1} sur ${etudes.length}</span>${et.titre}`;
      liste.innerHTML = melanger(et.cartes.length).map(i => `
        <li class="or-carte" data-i="${i}">
          <span class="or-poignee" title="Faire glisser">${POIGNEE}</span>
          <span class="or-rang"></span>
          <span class="or-corps"><span class="or-texte">${et.cartes[i]}</span><span class="or-etape" hidden></span></span>
          <span class="or-fleches">
            <button type="button" data-dir="-1" aria-label="Monter cette carte">${HAUT}</button>
            <button type="button" data-dir="1" aria-label="Descendre cette carte">${BAS}</button>
          </span>
        </li>`).join('');
      effacer();
    }

    function cartes() { return [...liste.children]; }

    function numeroter() {
      const cs = cartes();
      cs.forEach((c, p) => {
        c.querySelector('.or-rang').textContent = p + 1;
        c.querySelector('[data-dir="-1"]').disabled = p === 0;
        c.querySelector('[data-dir="1"]').disabled = p === cs.length - 1;
      });
    }

    function effacer() {
      verifie = false;
      cartes().forEach(c => {
        c.classList.remove('juste', 'faux');
        c.querySelector('.or-etape').hidden = true;
      });
      bilan.className = 'or-bilan';
      bilan.textContent = '';
      numeroter();
      majReussies();
    }

    function majReussies() {
      racine.querySelector('.or-reussies').textContent = `Études remises en ordre : ${[...reussies].filter(t => etudes.some(x => x.titre === t)).length} sur ${etudes.length}`;
    }

    // Anime le déplacement des autres cartes (technique « FLIP »).
    function deplacer(changer) {
      const cs = cartes();
      const avant = new Map(cs.map(c => [c, c.getBoundingClientRect().top]));
      changer();
      cs.forEach(c => {
        if (drag && c === drag.carte) return;
        const d = avant.get(c) - c.getBoundingClientRect().top;
        if (!d) return;
        c.style.transition = 'none';
        c.style.transform = `translateY(${d}px)`;
        void c.offsetWidth;
        c.style.transition = '';
        c.style.transform = '';
      });
      if (verifie) effacer(); else numeroter();
    }

    function verifier() {
      const et = etudes[e];
      const cs = cartes();
      let bons = 0;
      cs.forEach((c, p) => {
        const i = +c.dataset.i;
        const ok = i === p;
        if (ok) bons++;
        c.classList.toggle('juste', ok);
        c.classList.toggle('faux', !ok);
        const lib = c.querySelector('.or-etape');
        lib.hidden = false;
        lib.textContent = `Étape ${i + 1}${noms[i] ? ' · ' + noms[i] : ''}${ok ? '' : ' (pas ici)'}`;
      });
      verifie = true;
      if (bons === cs.length) {
        reussies.add(et.titre);
        W.memo.ecrire(cle, [...reussies]);
        bilan.className = 'or-bilan ok';
        bilan.innerHTML = `<strong>Bravo, cette recherche est dans l'ordre.</strong>${et.note ? ' ' + et.note : ''}`;
        majReussies();
      } else {
        bilan.className = 'or-bilan';
        bilan.innerHTML = `<strong>${bons ? `${bons} carte${bons > 1 ? 's' : ''} sur ${cs.length} à la bonne place.` : 'Aucune carte n\'est à la bonne place.'}</strong> Chaque carte indique maintenant sa vraie étape. Déplacez celles en rouge, puis vérifiez à nouveau.`;
      }
    }

    // Glisser-déposer avec la poignée (souris, doigt ou stylet)
    liste.addEventListener('pointerdown', ev => {
      const p = ev.target.closest('.or-poignee');
      if (!p || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      ev.preventDefault();
      const carte = p.closest('.or-carte');
      const r = carte.getBoundingClientRect();
      try { p.setPointerCapture(ev.pointerId); } catch (err) { /* rien */ }
      drag = { carte, id: ev.pointerId, dy: ev.clientY - r.top, h: r.height };
      carte.classList.add('tient');
      // Écoute sur la fenêtre : déplacer la carte dans la page lui fait perdre la « capture » du pointeur.
      window.addEventListener('pointermove', bouger);
      window.addEventListener('pointerup', lacher);
      window.addEventListener('pointercancel', lacher);
    });
    function bouger(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      const { carte } = drag;
      const centre = ev.clientY - drag.dy + drag.h / 2;
      let cible = null;
      for (const c of cartes()) {
        if (c === carte) continue;
        const r = c.getBoundingClientRect();
        if (centre < r.top + r.height / 2) { cible = c; break; }
      }
      if (carte.nextElementSibling !== cible) deplacer(() => liste.insertBefore(carte, cible));
      carte.style.transform = '';
      const haut = carte.getBoundingClientRect().top;
      const zone = liste.getBoundingClientRect();
      const y = Math.min(Math.max(ev.clientY - drag.dy, zone.top - 12), zone.bottom - drag.h + 12);
      carte.style.transform = `translateY(${y - haut}px)`;
    }
    function lacher(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      const { carte } = drag;
      drag = null;
      window.removeEventListener('pointermove', bouger);
      window.removeEventListener('pointerup', lacher);
      window.removeEventListener('pointercancel', lacher);
      carte.classList.remove('tient');
      carte.style.transform = '';
    }

    liste.addEventListener('click', ev => {
      const b = ev.target.closest('[data-dir]');
      if (!b) return;
      const carte = b.closest('.or-carte');
      const dir = +b.dataset.dir;
      deplacer(() => {
        if (dir < 0 && carte.previousElementSibling) liste.insertBefore(carte, carte.previousElementSibling);
        else if (dir > 0 && carte.nextElementSibling) liste.insertBefore(carte.nextElementSibling, carte);
      });
      const meme = carte.querySelector(`[data-dir="${dir}"]`);
      (meme.disabled ? carte.querySelector(`[data-dir="${-dir}"]`) : meme).focus();
    });

    racine.querySelector('[data-verifier]').addEventListener('click', verifier);
    racine.querySelector('[data-melanger]').addEventListener('click', charger);
    const autre = racine.querySelector('[data-autre]');
    if (autre) autre.addEventListener('click', () => { e = (e + 1) % etudes.length; charger(); });
    charger();
  };
})();
