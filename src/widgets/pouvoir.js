/* VI provoquée ou invoquée : ce que le chercheur peut choisir. Deux cartes, chacune avec un petit
   essai. Pour la VI provoquée, on choisit soi-même la condition du participant (avec ou sans
   distracteurs). Pour la VI invoquée, on essaie de changer l'âge du participant, et c'est impossible.

   Contenu (dans le fichier de la notion) :
     <div data-widget="pouvoir" data-config='{"id": "pouvoir"}'>
       <div class="carte-def" data-couleur="mediane" data-demo="provoquee"><h3>…</h3><p>…</p></div>
       <div class="carte-def" data-couleur="mode" data-demo="invoquee"><h3>…</h3><p>…</p></div>
     </div>
   Les textes des cartes se modifient dans le contenu ; ceux des petits essais, ici. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const MOTS = ['chaise', 'nuage', 'citron', 'vélo', 'tambour'];
  // Formes autour de la liste quand il y a des distracteurs : [forme, couleur, x %, y %, rotation]
  const FORMES = [
    ['triangle', 'k1', 9, 24, -12], ['carre', 'k2', 88, 18, 10], ['rond', 'k0', 12, 78, 0],
    ['losange', 'k3', 90, 74, 0], ['carre', 'k0', 50, 8, -8], ['triangle', 'k2', 76, 92, 14]
  ];
  const CADENAS = '<svg class="pv-cadenas" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
  const PERSONNE = '<svg class="pv-avatar" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23"/><circle class="pv-tete" cx="24" cy="19" r="8"/><path class="pv-corps" d="M10.5 40.5c2.2-7.2 7.5-10.8 13.5-10.8s11.3 3.6 13.5 10.8"/></svg>';

  W.pouvoir = function (racine, cfg) {
    const id = cfg.id || 'pouvoir';
    racine.classList.add('w-pouvoir');

    // ---------- VI provoquée : vous choisissez la condition ----------
    const cp = racine.querySelector('[data-demo="provoquee"]');
    if (cp) {
      let avec = false;
      let choisi = false;
      const demo = document.createElement('div');
      demo.className = 'pv-demo';
      demo.innerHTML = `
        <p class="pv-contexte">Une étude sur la mémoire. Le participant apprend une liste de mots.</p>
        <div class="pv-scene" aria-hidden="true">
          ${FORMES.map(([f, c, x, y, r]) => `<i class="pv-forme ${f} ${c}" style="left:${x}%;top:${y}%;--rot:${r}deg"></i>`).join('')}
          <div class="pv-liste">${MOTS.map(m => `<span>${m}</span>`).join('')}</div>
        </div>
        <div class="seg" role="radiogroup" aria-label="Condition du participant">
          <button type="button" role="radio" data-avec="0" aria-checked="true">Au calme</button>
          <button type="button" role="radio" data-avec="1" aria-checked="false">Avec distracteurs</button>
        </div>
        <p class="pv-retour" aria-live="polite"></p>`;
      cp.appendChild(demo);
      const scene = demo.querySelector('.pv-scene');
      const retour = demo.querySelector('.pv-retour');
      const maj = () => {
        scene.classList.toggle('avec', avec);
        demo.querySelectorAll('[data-avec]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.avec === +avec)));
        retour.innerHTML = choisi
          ? `<strong>C'est vous qui avez décidé.</strong> Ce participant apprendra la liste ${avec ? 'avec des formes colorées tout autour, pour le distraire' : 'au calme'}.`
          : 'Choisissez la condition de ce participant.';
      };
      demo.addEventListener('click', ev => {
        const b = ev.target.closest('[data-avec]');
        if (!b) return;
        avec = b.dataset.avec === '1';
        choisi = true;
        maj();
      });
      maj();
    }

    // ---------- VI invoquée : on ne peut pas changer l'âge ----------
    const ci = racine.querySelector('[data-demo="invoquee"]');
    if (ci) {
      let essais = 0;
      const demo = document.createElement('div');
      demo.className = 'pv-demo';
      demo.innerHTML = `
        <p class="pv-contexte">Une étude sur l'âge. Voici l'un des participants.</p>
        <div class="pv-fiche">
          ${PERSONNE}
          <div class="pv-age">
            <span class="ec-k" id="${id}-age">Âge</span>
            <div class="pv-reglage">
              <button type="button" class="pv-bouton" data-age="-1" aria-label="Rajeunir le participant">−</button>
              <strong class="pv-val" aria-describedby="${id}-age">21 ans</strong>
              <button type="button" class="pv-bouton" data-age="1" aria-label="Vieillir le participant">+</button>
              ${CADENAS}
            </div>
          </div>
        </div>
        <p class="pv-retour" aria-live="polite">Essayez de changer son âge.</p>
        <p class="pv-prudence" hidden>Les personnes de 20 ans et celles de 70 ans diffèrent aussi sur bien d'autres choses, comme les études suivies ou les habitudes de vie. La conclusion doit alors rester plus prudente.</p>`;
      ci.appendChild(demo);
      const val = demo.querySelector('.pv-val');
      const verrou = demo.querySelector('.pv-cadenas');
      const retour = demo.querySelector('.pv-retour');
      demo.addEventListener('click', ev => {
        if (!ev.target.closest('[data-age]')) return;
        essais++;
        [val, verrou].forEach(el => {
          el.classList.remove('refus');
          void el.getBoundingClientRect();
          el.classList.add('refus');
        });
        retour.innerHTML = '<strong>Impossible.</strong> Personne ne peut décider qu\'une personne aura 20 ans ou 70 ans. Pour étudier l\'âge, on compare des personnes qui ont déjà des âges différents.';
        demo.querySelector('.pv-prudence').hidden = false;
        if (essais > 2) retour.innerHTML = '<strong>Toujours 21 ans.</strong> Le chercheur constate l\'âge, il ne le choisit pas.';
      });
    }
  };
})();
