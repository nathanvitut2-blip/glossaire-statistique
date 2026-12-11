/* Discrète ou continue : une tâche d'attention de 5 minutes, que l'on fait avancer au curseur ou que
   l'on lance. Le nombre d'erreurs (on compte) saute d'un entier à l'autre ; le temps écoulé (on mesure)
   glisse sans à-coups. Les moments des erreurs sont imaginés pour l'exemple.

   Contenu (dans le fichier de la notion) :
     <div data-widget="compteur" data-config='{"id": "compteur"}'></div>
   Réglage facultatif : "erreurs", les moments des erreurs en secondes (entre 0 et 300). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const f0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  const f1 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const DUREE = 300;    // la tâche dure 5 minutes (s)
  const LECTURE = 9000; // durée de la lecture accélérée (ms)

  W.compteur = function (racine, cfg) {
    const id = cfg.id || 'compteur';
    const erreurs = (Array.isArray(cfg.erreurs) ? cfg.erreurs : [34, 81, 129, 178, 226, 271]).filter(x => x > 0 && x <= DUREE).sort((a, b) => a - b);
    const N = Math.max(1, erreurs.length);
    let t = 0;
    let joue = false;
    let raf = 0;
    let t0 = 0;
    let tDepart = 0;
    let dernierN = 0;
    let derniereSeconde = -1;

    racine.classList.add('w-compteur');
    racine.innerHTML = `
      <div class="dc-cartes">
        <div class="dc-carte d">
          <div class="dc-tete"><span class="dc-tag">Discrète</span><span class="dc-sous">On compte</span></div>
          <p class="dc-nom">Nombre d'erreurs</p>
          <p class="dc-val"><strong data-n>0</strong><small data-unite>erreur</small></p>
          <div class="dc-axe" aria-hidden="true">
            <div class="dc-rail d">${Array.from({ length: N }, () => '<i class="dc-case"></i>').join('')}<b class="dc-point"></b></div>
            <div class="dc-libs">${Array.from({ length: N + 1 }, (_, k) => `<span style="left:${(k / N) * 100}%">${k}</span>`).join('')}</div>
          </div>
          <p class="dc-note">Entre 2 et 3 erreurs, il n'y a rien.</p>
        </div>
        <div class="dc-carte c">
          <div class="dc-tete"><span class="dc-tag">Continue</span><span class="dc-sous">On mesure</span></div>
          <p class="dc-nom">Temps écoulé</p>
          <p class="dc-val"><strong data-t>0,0</strong><small>s</small></p>
          <div class="dc-axe" aria-hidden="true">
            <div class="dc-rail c"><i class="dc-rempli"></i><b class="dc-point"></b></div>
            <div class="dc-libs">${[0, 60, 120, 180, 240, 300].map(s => `<span style="left:${(s / DUREE) * 100}%">${s ? s / 60 + ' min' : '0'}</span>`).join('')}</div>
          </div>
          <p class="dc-note" data-entre></p>
        </div>
      </div>
      <div class="dc-commande">
        <button type="button" class="btn primaire dc-lancer" data-lancer></button>
        <div class="reglage dc-reglage">
          <div class="reglage-tete"><label for="${id}-t">Avancer dans la tâche</label><output for="${id}-t"></output></div>
          <input type="range" id="${id}-t" min="0" max="${DUREE}" step="0.1" value="0">
        </div>
      </div>
      <p class="qt-verdict dc-verdict"></p>`;

    const nbErr = racine.querySelector('[data-n]');
    const unite = racine.querySelector('[data-unite]');
    const tps = racine.querySelector('[data-t]');
    const entre = racine.querySelector('[data-entre]');
    const ptD = racine.querySelector('.dc-rail.d .dc-point');
    const ptC = racine.querySelector('.dc-rail.c .dc-point');
    const rempli = racine.querySelector('.dc-rempli');
    const cases = [...racine.querySelectorAll('.dc-case')];
    const curseur = racine.querySelector('input');
    const sortie = racine.querySelector('output');
    const bouton = racine.querySelector('[data-lancer]');
    const verdict = racine.querySelector('.dc-verdict');

    const LECTURE_ICONE = '<svg class="dc-icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
    const PAUSE_ICONE = '<svg class="dc-icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';

    function majBouton() {
      bouton.innerHTML = joue ? `${PAUSE_ICONE}Pause`
        : t >= DUREE ? `${LECTURE_ICONE}Recommencer la tâche`
          : t > 0 ? `${LECTURE_ICONE}Reprendre` : `${LECTURE_ICONE}Lancer la tâche`;
    }

    // Pendant la lecture, le texte ne change qu'à chaque nouvelle seconde ou erreur ; force le met à jour tout de suite
    function maj(force) {
      const n = erreurs.filter(x => x <= t).length;
      const s = Math.min(DUREE - 1, Math.floor(t));
      nbErr.textContent = n;
      unite.textContent = n > 1 ? 'erreurs' : 'erreur';
      ptD.style.left = `${(n / N) * 100}%`;
      cases.forEach((c, k) => c.classList.toggle('pleine', k < n));
      if (n !== dernierN) {
        // Petit saut du point à chaque nouvelle erreur
        ptD.classList.remove('saute');
        void ptD.offsetWidth;
        ptD.classList.add('saute');
      }
      tps.textContent = f1.format(t);
      ptC.style.left = `${(t / DUREE) * 100}%`;
      rempli.style.width = `${(t / DUREE) * 100}%`;
      sortie.textContent = `${f1.format(t)}\u00a0s`;
      if (+curseur.value !== t) curseur.value = t;
      if (force || n !== dernierN || s !== derniereSeconde) {
        entre.textContent = `Entre ${f0.format(s)} et ${f0.format(s + 1)}\u00a0s, une infinité de valeurs.`;
        verdict.innerHTML = t === 0
          ? '<strong>La tâche n\'a pas encore commencé.</strong> Lancez-la, ou faites glisser le curseur.'
          : `<strong>Au bout de ${f1.format(t)}\u00a0s, ${n} erreur${n > 1 ? 's' : ''}.</strong> Le nombre d'erreurs saute d'un entier à l'autre. On fait 2 ou 3 erreurs, jamais 2,5. Le temps, lui, glisse sans à-coups, et entre ${f0.format(s)} et ${f0.format(s + 1)}\u00a0secondes, il existe une infinité de valeurs.`;
      }
      dernierN = n;
      derniereSeconde = s;
    }

    function boucle(maintenant) {
      if (!joue) return;
      if (!racine.isConnected) { joue = false; return; }
      t = Math.min(DUREE, tDepart + ((maintenant - t0) / LECTURE) * DUREE);
      maj();
      if (t >= DUREE) { arreter(); return; }
      raf = requestAnimationFrame(boucle);
    }
    function lancer() {
      if (t >= DUREE) t = 0;
      joue = true;
      tDepart = t;
      t0 = performance.now();
      raf = requestAnimationFrame(boucle);
      majBouton();
    }
    function arreter() {
      joue = false;
      cancelAnimationFrame(raf);
      majBouton();
      maj(true);
    }

    bouton.addEventListener('click', () => (joue ? arreter() : lancer()));
    curseur.addEventListener('input', () => {
      if (joue) { joue = false; cancelAnimationFrame(raf); }
      t = +curseur.value;
      maj(true);
      majBouton();
    });

    dernierN = -1;
    maj();
    ptD.classList.remove('saute');
    majBouton();
  };
})();
