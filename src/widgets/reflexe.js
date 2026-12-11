/* Faites l'expérience : un petit test de temps de réaction, joué par l'étudiant lui-même.
   Dès que le rond devient vert, on touche la zone le plus vite possible. Pour la moitié des essais,
   des formes clignotent autour du rond, dont certaines sont vertes : seul le rond du milieu compte, ce
   qui rend la distraction plus forte. La distraction est la VI (provoquée : c'est le programme qui la
   fait varier), le temps de réaction est la VD. À la fin, on montre les temps de l'étudiant dans les
   deux conditions, sans conclusion statistique : quelques essais chez une seule personne ne disent
   rien de la population.

   Contenu (dans le fichier de la notion) :
     <div data-widget="reflexe" data-config='{"id": "reflexe"}'></div>
   Réglage facultatif : "essais", le nombre d'essais par condition (5 par défaut). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const CONDITIONS = ['Sans distraction', 'Avec distraction'];
  const FORMES = ['rond', 'carre', 'triangle', 'losange'];
  const FORMES_VERTES = ['carre', 'triangle', 'losange']; // jamais de rond vert : la cible reste le seul rond vert
  const NB_FORMES = 10;          // réserve de formes ; 2 à 4 s'allument à la fois
  const ATTENTE = [1300, 3200]; // délai avant le vert, tiré au hasard dans cet intervalle (ms)
  const LIMITE = 2500;          // au-delà, l'essai est annulé (ms)
  const ms = v => `${Math.round(v)} ms`;
  const moyenne = a => a.reduce((s, x) => s + x, 0) / a.length;

  W.reflexe = function (racine, cfg) {
    const N = Math.max(2, Math.min(10, Math.round(+cfg.essais) || 5));
    const id = cfg.id || 'reflexe';
    const reduit = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let etat = 'accueil'; // accueil, attente, go, resultat, tot, lent, pause, fin
    let plan = [];
    let k = 0;
    let temps = [[], []];
    let tot = [0, 0]; // essais où l'on a touché trop tôt, dans chaque condition
    let t0 = 0;
    let minuteur = 0;
    let minuteurFlash = 0;

    racine.classList.add('w-reflexe');
    racine.innerHTML = `
      <div class="rf-fiche">
        <div class="rf-var vi"><span class="vv-tag vi">VI</span><span class="rf-var-txt"><strong>La distraction visuelle</strong><small>absente ou présente, c'est une VI provoquée</small></span></div>
        <span class="rf-fl" aria-hidden="true"></span>
        <div class="rf-var vd"><span class="vv-tag vd">VD</span><span class="rf-var-txt"><strong>Votre temps de réaction</strong><small>mesuré en millisecondes (ms)</small></span></div>
      </div>
      <div class="rf-jeu">
        <div class="rf-colonne">
          <div class="rf-tete"><span class="rf-essai"></span><span class="rf-cond" hidden></span></div>
          <div class="rf-scene" tabindex="0" role="button" aria-describedby="${id}-aide" data-etat="accueil">
            <div class="rf-formes" aria-hidden="true">${'<i class="rf-forme"></i>'.repeat(NB_FORMES)}</div>
            <div class="rf-rond"><span class="rf-msg"><strong></strong><small></small></span></div>
          </div>
          <p class="sr-only" aria-live="assertive" data-annonce></p>
        </div>
        <div class="rf-suivi">
          <span class="ec-k">Vos essais</span>
          ${CONDITIONS.map((c, j) => `
            <div class="rf-rangee c${j}">
              <span class="rf-lib"><i class="rf-pt c${j}" aria-hidden="true"></i>${c}</span>
              <ol class="rf-cases">${'<li></li>'.repeat(N)}</ol>
            </div>`).join('')}
          <p class="w-aide" id="${id}-aide">Touchez la zone dès que le rond du milieu devient vert. Les formes qui clignotent autour ne comptent pas, même quand elles sont vertes. Sur ordinateur, vous pouvez cliquer ou appuyer sur la barre d'espace. Si vous touchez trop tôt, l'essai recommence.</p>
        </div>
      </div>
      <div class="rf-resultats" hidden></div>
      <div class="rf-actions" hidden><button type="button" class="btn secondaire" data-recommencer>Recommencer l'expérience</button></div>`;

    const scene = racine.querySelector('.rf-scene');
    const msgFort = racine.querySelector('.rf-msg strong');
    const msgSous = racine.querySelector('.rf-msg small');
    const annonce = racine.querySelector('[data-annonce]');
    const essai = racine.querySelector('.rf-essai');
    const cond = racine.querySelector('.rf-cond');
    const jeu = racine.querySelector('.rf-jeu');
    const resultats = racine.querySelector('.rf-resultats');
    const actions = racine.querySelector('.rf-actions');
    const formes = [...racine.querySelectorAll('.rf-forme')];
    const rond = racine.querySelector('.rf-rond');
    const rangees = [...racine.querySelectorAll('.rf-rangee')];

    const visible = () => racine.isConnected && racine.getClientRects().length > 0 && !document.hidden;

    function afficher(e, fort, sous, lu) {
      scene.dataset.etat = e;
      msgFort.textContent = fort;
      msgSous.textContent = sous || '';
      scene.setAttribute('aria-label', fort + (sous ? '. ' + sous : ''));
      if (lu) annonce.textContent = lu;
    }

    function majTete() {
      if (etat === 'accueil') {
        essai.textContent = `${2 * N} essais`;
        cond.hidden = true;
        return;
      }
      essai.textContent = `Essai ${Math.min(k + 1, plan.length)} sur ${plan.length}`;
      const c = plan[Math.min(k, plan.length - 1)];
      cond.hidden = false;
      cond.dataset.c = c;
      cond.innerHTML = `<i class="rf-pt c${c}" aria-hidden="true"></i>${CONDITIONS[c]}`;
    }

    function majSuivi() {
      const joue = ['attente', 'go', 'tot', 'lent'].includes(etat);
      const enCours = joue ? plan[k] : etat === 'resultat' ? plan[k - 1] : -1;
      rangees.forEach((r, c) => {
        r.classList.toggle('actif', c === enCours);
        [...r.querySelectorAll('li')].forEach((li, j) => {
          const v = temps[c][j];
          li.textContent = v === undefined ? '' : Math.round(v);
          if (v === undefined) li.className = joue && c === enCours && j === temps[c].length ? 'courant' : '';
          else li.className = etat === 'resultat' && c === enCours && j === temps[c].length - 1 ? 'fait nouveau' : 'fait';
        });
      });
    }

    // ---------- Les formes qui clignotent ----------
    function eteindre() {
      clearTimeout(minuteurFlash);
      minuteurFlash = 0;
      formes.forEach(f => f.classList.remove('on'));
    }
    // Des positions au hasard autour du rond, sans le toucher, sans sortir de la zone et sans se chevaucher
    function positions(nb) {
      const w = scene.clientWidth;
      const h = scene.clientHeight;
      const rMin = rond.offsetWidth / 2 + 34;
      const marge = 28;
      const pts = [];
      for (let essai = 0; essai < 60 && pts.length < nb; essai++) {
        const a = Math.random() * 2 * Math.PI;
        const c = Math.abs(Math.cos(a)) || 1e-6;
        const sn = Math.abs(Math.sin(a)) || 1e-6;
        const rMax = Math.min((w / 2 - marge) / c, (h / 2 - marge) / sn, 230);
        if (rMax <= rMin) continue;
        const r = rMin + Math.random() * (rMax - rMin);
        const x = w / 2 + Math.cos(a) * r;
        const y = h / 2 + Math.sin(a) * r;
        if (pts.every(q => Math.hypot(q[0] - x, q[1] - y) > 58)) pts.push([x, y]);
      }
      return pts;
    }
    function clignoter() {
      if (!visible()) { eteindre(); return; }
      // Les formes qui viennent de s'éteindre ne servent pas tout de suite : chaque apparition est nouvelle
      const libres = formes.filter(f => !f.classList.contains('on'));
      formes.forEach(f => f.classList.remove('on'));
      positions(2 + Math.floor(Math.random() * 3)).forEach(([x, y], i) => {
        const f = libres[i];
        if (!f) return;
        // Souvent une forme verte, pour tenter de faire toucher trop tôt
        const vert = Math.random() < (i ? 0.25 : 0.6);
        f.className = vert
          ? `rf-forme ${FORMES_VERTES[Math.floor(Math.random() * FORMES_VERTES.length)]} vert`
          : `rf-forme ${FORMES[Math.floor(Math.random() * FORMES.length)]} k${Math.floor(Math.random() * 4)}`;
        f.style.left = `${x.toFixed(1)}px`;
        f.style.top = `${y.toFixed(1)}px`;
        f.style.setProperty('--rot', `${Math.round(Math.random() * 40 - 20)}deg`);
        f.classList.add('on');
      });
      // Pas plus de trois changements par seconde ; plus lent si l'on a demandé moins d'animations
      minuteurFlash = setTimeout(clignoter, reduit() ? 900 : 380 + Math.random() * 260);
    }

    // ---------- Déroulement d'un essai ----------
    function lancer() {
      clearTimeout(minuteur);
      eteindre();
      etat = 'attente';
      majTete();
      majSuivi();
      afficher('attente', 'Attendez le vert…', '', 'Attendez le vert.');
      if (plan[k] === 1) minuteurFlash = setTimeout(clignoter, 150);
      minuteur = setTimeout(() => {
        if (!visible()) return pause();
        etat = 'go';
        afficher('go', 'Touchez !', '', 'Touchez !');
        t0 = performance.now();
        // Au plus près de l'affichage du vert
        requestAnimationFrame(() => { if (etat === 'go') t0 = performance.now(); });
        minuteur = setTimeout(tropLent, LIMITE);
      }, ATTENTE[0] + Math.random() * (ATTENTE[1] - ATTENTE[0]));
    }

    function relancerApres(delai) {
      minuteur = setTimeout(() => {
        if (!visible()) return pause();
        lancer();
      }, delai);
    }

    function tropTot() {
      clearTimeout(minuteur);
      eteindre();
      tot[plan[k]]++;
      etat = 'tot';
      afficher('tot', 'Trop tôt !', 'On recommence cet essai.', 'Trop tôt. On recommence cet essai.');
      relancerApres(1500);
    }

    function tropLent() {
      eteindre();
      etat = 'lent';
      afficher('lent', 'Trop lent', 'On recommence cet essai.', 'Trop lent. On recommence cet essai.');
      relancerApres(1700);
    }

    function horodatage(ev) {
      const maintenant = performance.now();
      const t = ev && ev.timeStamp;
      return t && Math.abs(maintenant - t) < 1000 ? t : maintenant;
    }

    function repondre(ev) {
      if (etat === 'attente') return tropTot();
      if (etat !== 'go') return;
      const rt = horodatage(ev) - t0;
      if (rt < 100) return tropTot(); // trop rapide pour être une vraie réaction : on a anticipé
      clearTimeout(minuteur);
      eteindre();
      temps[plan[k]].push(rt);
      etat = 'resultat';
      afficher('resultat', ms(rt), '', ms(rt));
      k++;
      majSuivi();
      minuteur = setTimeout(() => {
        if (k >= plan.length) return fin();
        if (!visible()) return pause();
        lancer();
      }, 1100);
    }

    function pause() {
      clearTimeout(minuteur);
      eteindre();
      if (!racine.isConnected) { document.removeEventListener('visibilitychange', surVisibilite); return; }
      etat = 'pause';
      majSuivi();
      afficher('pause', 'Pause', 'Touchez la zone pour reprendre.');
    }

    function surVisibilite() {
      if (!racine.isConnected) { document.removeEventListener('visibilitychange', surVisibilite); clearTimeout(minuteur); eteindre(); return; }
      if (document.hidden && ['attente', 'go', 'resultat', 'tot', 'lent'].includes(etat)) {
        if (etat === 'resultat' && k >= plan.length) return; // le dernier essai est fait : les résultats suivront
        pause();
      }
    }
    document.addEventListener('visibilitychange', surVisibilite);

    function demarrer() {
      if (etat === 'accueil') {
        // Autant d'essais dans chaque condition, dans un ordre tiré au hasard
        plan = [...Array(N).fill(0), ...Array(N).fill(1)];
        for (let i = plan.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [plan[i], plan[j]] = [plan[j], plan[i]];
        }
        k = 0;
        temps = [[], []];
        tot = [0, 0];
        actions.hidden = false;
      } else if (etat !== 'pause') return;
      lancer();
    }

    function accueil() {
      clearTimeout(minuteur);
      eteindre();
      etat = 'accueil';
      plan = [];
      k = 0;
      temps = [[], []];
      tot = [0, 0];
      jeu.hidden = false;
      resultats.hidden = true;
      resultats.innerHTML = '';
      actions.hidden = true;
      majTete();
      majSuivi();
      afficher('accueil', 'Commencer', 'Touchez ici pour démarrer', '');
    }

    // ---------- Résultats ----------
    function fin() {
      clearTimeout(minuteur);
      eteindre();
      etat = 'fin';
      scene.dataset.etat = 'fin';
      const m = temps.map(moyenne);
      const tous = temps[0].concat(temps[1]);
      let lo = Math.floor((Math.min(...tous) - 20) / 50) * 50;
      let hi = Math.ceil((Math.max(...tous) + 20) / 50) * 50;
      if (hi - lo < 300) { const c = (hi + lo) / 2; lo = Math.floor((c - 150) / 50) * 50; hi = lo + 300; }
      lo = Math.max(0, lo);
      const pos = v => ((v - lo) / (hi - lo)) * 100;

      const d = Math.round(m[1]) - Math.round(m[0]); // sur les moyennes arrondies, celles qui sont affichées
      let constat;
      if (Math.abs(d) < 10) constat = '<strong>Chez vous, ici, la distraction n\'a presque rien changé.</strong> Vos deux moyennes sont à moins de 10 ms l\'une de l\'autre.';
      else if (d > 0) constat = `<strong>Chez vous, ici, vos réponses ont été plus lentes avec la distraction</strong>, de ${Math.round(d)} ms en moyenne.`;
      else constat = `<strong>Chez vous, ici, vos réponses ont été plus rapides avec la distraction</strong>, de ${Math.round(-d)} ms en moyenne. Cela arrive, par exemple quand on se concentre davantage pour ne pas se laisser distraire.`;
      if (tot[1] > tot[0]) constat += ` Les formes vertes vous ont aussi fait toucher trop tôt ${tot[1]} fois, contre ${tot[0] || 'aucune'} sans distraction.`;

      resultats.innerHTML = `
        <div class="rf-moyennes">
          ${m.map((v, c) => `<div class="rf-moy c${c}"><span class="rf-lib"><i class="rf-pt c${c}" aria-hidden="true"></i>${CONDITIONS[c]}</span><strong>${ms(v)}</strong><small>en moyenne sur ${N} essais</small><span class="rf-tot${tot[c] ? ' oui' : ''}">${tot[c] ? `Touché trop tôt ${tot[c]} fois` : 'Jamais touché trop tôt'}</span></div>`).join('')}
        </div>
        <figure class="rf-nuage">
          <div class="rf-graphe" role="img" aria-label="Vos temps de réaction, essai par essai. Sans distraction, moyenne ${ms(m[0])}. Avec distraction, moyenne ${ms(m[1])}.">
            ${[0, 1].map(c => `
              <div class="rf-ligne c${c}">
                <span class="rf-lib-court">${c ? 'Avec' : 'Sans'}</span>
                <div class="rf-bande"><b class="rf-trait c${c}" style="left:${pos(m[c]).toFixed(2)}%"></b></div>
              </div>`).join('')}
            <div class="rf-axe"><span class="rf-lib-court"></span><div></div></div>
          </div>
          <figcaption class="w-aide">Chaque point est un essai, en millisecondes. Le trait vertical marque votre moyenne dans chaque condition.</figcaption>
        </figure>
        <p class="qt-verdict">${constat} Dans cette expérience, la distraction était la VI. C'est le programme qui la faisait varier d'un essai à l'autre, c'est une VI provoquée. Votre temps de réaction était la VD.</p>
        <p class="w-aide rf-prudence">Vos temps changent aussi d'un essai à l'autre, même dans une seule condition. Avec ${N} essais chez une seule personne, impossible d'en tirer une règle générale. Pour savoir si la distraction ralentit les gens en général, il faudrait beaucoup de participants et des outils statistiques que vous verrez plus tard.</p>`;
      jeu.hidden = true;
      resultats.hidden = false;
      actions.hidden = false;

      // Points et graduations, une fois la largeur du graphique connue
      const largeur = resultats.querySelector('.rf-bande').clientWidth || 600;
      const pasAxe = [50, 100, 200, 500].find(p => (p / (hi - lo)) * largeur >= 46) || 500;
      const graduations = [];
      for (let v = Math.ceil(lo / pasAxe) * pasAxe; v <= hi; v += pasAxe) graduations.push(v);
      resultats.querySelector('.rf-axe > div').innerHTML = graduations.map(v => `<span style="left:${pos(v).toFixed(2)}%">${v}</span>`).join('');
      // Les points trop proches s'empilent au lieu de se cacher
      const ecart = (17 / largeur) * 100;
      resultats.querySelectorAll('.rf-bande').forEach((bande, c) => {
        const niveaux = [];
        bande.insertAdjacentHTML('afterbegin', [...temps[c]].sort((a, b) => a - b).map(v => {
          let r = 0;
          while ((niveaux[r] || []).some(x => Math.abs(pos(x) - pos(v)) < ecart)) r++;
          (niveaux[r] = niveaux[r] || []).push(v);
          return `<i class="rf-point c${c}" style="left:${pos(v).toFixed(2)}%;--rang:${r}" title="${ms(v)}"></i>`;
        }).join(''));
      });
      annonce.textContent = `Terminé. Sans distraction, ${ms(m[0])} en moyenne. Avec distraction, ${ms(m[1])} en moyenne.`;
    }

    // ---------- Commandes : souris, doigt et clavier ----------
    scene.addEventListener('pointerdown', ev => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (etat === 'attente' || etat === 'go') {
        ev.preventDefault();
        repondre(ev);
      }
    });
    // Le départ se fait au « clic », qui n'a pas lieu quand on fait seulement défiler la page du doigt
    scene.addEventListener('click', () => { if (etat === 'accueil' || etat === 'pause') demarrer(); });
    scene.addEventListener('keydown', ev => {
      if (ev.key !== ' ' && ev.key !== 'Enter') return;
      ev.preventDefault();
      if (ev.repeat) return;
      if (etat === 'attente' || etat === 'go') repondre(ev);
      else if (etat === 'accueil' || etat === 'pause') demarrer();
    });
    racine.querySelector('[data-recommencer]').addEventListener('click', () => {
      accueil();
      scene.focus({ preventScroll: true });
    });

    accueil();
  };
})();
