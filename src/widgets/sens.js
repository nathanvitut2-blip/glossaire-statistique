/* Qui dépend de quoi ? Deux variables reliées par une flèche que l'on retourne d'un geste. La flèche va
   de la VI vers la VD. Dans un sens la phrase tient debout, dans l'autre elle devient absurde, et c'est
   le moyen le plus simple de repérer la VD.

   Contenu (dans le fichier de la notion) :
     <div data-widget="sens" data-config='{"id": "sens"}'>
       <div class="paire" data-depart="envers">
         <span data-role="vi">La distraction visuelle</span>
         <span data-role="vd">Le temps de réaction</span>
         <p data-sens="bon">Le temps de réaction dépend peut-être de la distraction.</p>
         <p data-sens="envers">La distraction dépendrait du temps de réaction ? …</p>
       </div> …
     </div>
   data-depart="envers" : pour cet exemple, la flèche part dans le mauvais sens. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const FLECHE = '<svg class="sn-svg" viewBox="0 0 64 24" aria-hidden="true"><path d="M4 12h52"/><path d="M45 3.5 57 12 45 20.5"/></svg>';
  const OK = '<svg class="etat-icone ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M7 12.4l3.3 3.3L17 9"/></svg>';
  const KO = '<svg class="etat-icone ko" viewBox="0 0 24 24" aria-hidden="true"><path class="fond" d="M12 2.8 22.6 20.8H1.4Z"/><path d="M12 9.2v5.2"/><circle cx="12" cy="17.6" r="1.25"/></svg>';

  W.sens = function (racine, cfg) {
    const paires = [...racine.querySelectorAll(':scope > .paire')].map(p => {
      const html = sel => (p.querySelector(sel) ? p.querySelector(sel).innerHTML : '');
      return {
        vi: html('[data-role="vi"]'),
        vd: html('[data-role="vd"]'),
        bon: html('[data-sens="bon"]'),
        envers: html('[data-sens="envers"]'),
        envDepart: p.dataset.depart === 'envers'
      };
    }).filter(p => p.vi && p.vd);
    if (!paires.length) return;
    const id = cfg.id || 'sens';
    let k = 0;
    let versDroite = true; // la flèche pointe vers la variable de droite
    let viAGauche = true;

    racine.classList.add('w-sens');
    racine.innerHTML = `
      <div class="sn-tete">
        <span class="ec-k sn-num"></span>
        <button type="button" class="btn secondaire sn-suivant">Exemple suivant</button>
      </div>
      <div class="sn-scene">
        <div class="sn-var" data-cote="g"><span class="vv-tag"></span><strong></strong></div>
        <button type="button" class="sn-fleche" aria-describedby="${id}-phrase">${FLECHE}<span class="sn-lib">Retourner</span></button>
        <div class="sn-var" data-cote="d"><span class="vv-tag"></span><strong></strong></div>
      </div>
      <p class="sn-phrase" id="${id}-phrase" aria-live="polite"></p>
      <p class="w-aide">La flèche part de la VI et pointe vers la VD. Touchez-la pour la retourner, puis lisez la phrase.</p>`;

    const num = racine.querySelector('.sn-num');
    const fleche = racine.querySelector('.sn-fleche');
    const phrase = racine.querySelector('.sn-phrase');
    const vars = { g: racine.querySelector('[data-cote="g"]'), d: racine.querySelector('[data-cote="d"]') };

    function poser(el, texte, role, anime) {
      el.querySelector('strong').innerHTML = texte;
      const tag = el.querySelector('.vv-tag');
      const avant = tag.textContent;
      tag.className = `vv-tag ${role}`;
      tag.textContent = role.toUpperCase();
      el.classList.toggle('vd', role === 'vd');
      if (anime && avant !== tag.textContent) {
        tag.classList.remove('sn-pop');
        void tag.offsetWidth;
        tag.classList.add('sn-pop');
      }
    }

    function maj(anime) {
      const p = paires[k];
      // La flèche pointe vers la VD supposée : à droite ou à gauche
      const roleG = versDroite ? 'vi' : 'vd';
      const roleD = versDroite ? 'vd' : 'vi';
      poser(vars.g, viAGauche ? p.vi : p.vd, roleG, anime);
      poser(vars.d, viAGauche ? p.vd : p.vi, roleD, anime);
      const bon = versDroite === viAGauche;
      fleche.classList.toggle('gauche', !versDroite);
      fleche.classList.toggle('faux', !bon);
      fleche.setAttribute('aria-label', `Retourner la flèche. Elle pointe vers la ${versDroite ? 'droite' : 'gauche'}.`);
      phrase.className = `sn-phrase ${bon ? 'ok' : 'ko'}`;
      phrase.innerHTML = bon
        ? `${OK}<span><strong>Cette lecture tient debout.</strong> ${p.bon}</span>`
        : `${KO}<span><strong>Cette lecture ne tient pas debout.</strong> ${p.envers}</span>`;
      num.textContent = `Exemple ${k + 1} sur ${paires.length}`;
    }

    function charger(j) {
      k = j;
      viAGauche = k % 2 === 0; // la VI n'est pas toujours du même côté
      versDroite = paires[k].envDepart ? !viAGauche : viAGauche;
      maj(false);
    }

    fleche.addEventListener('click', () => { versDroite = !versDroite; maj(true); });
    racine.querySelector('.sn-suivant').addEventListener('click', () => charger((k + 1) % paires.length));
    charger(0);
  };
})();
