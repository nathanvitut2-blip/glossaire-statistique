/* « trajet » : la durée de 20 trajets jusqu'à la fac, en bus ou à vélo. Les deux ont la même médiane
   (25 minutes), mais pas la même dispersion. On choisit combien de minutes avant le partiel on part,
   et l'on compte les jours où l'on serait arrivé en retard. Des raccourcis placent le départ sur la
   médiane, sur Q3 ou sur le trajet le plus long. Sur un écran étroit, les points trop proches s'empilent.

   Contenu (dans le fichier de la notion) : le message montré selon le moment du départ.
     <div data-widget="trajet" data-config='{"id": "trajet"}'>
       <p data-cas="tous">Parti trop tard pour tous les trajets</p>
       <p data-cas="mediane">Départ sur la médiane</p>
       <p data-cas="q3">Départ sur Q3</p>
       <p data-cas="max">Départ sur le trajet le plus long</p>
       <p data-cas="jamais">Départ plus tôt que le trajet le plus long</p>
     </div>
   Dans ces textes, {retards} est le nombre de retards, {jours} le nombre de jours, {ecart} le nombre de
   minutes entre le trajet le plus long et la médiane.
   Réglages facultatifs : "bus" et "velo" (20 durées en minutes chacun), "depart" (minutes, 25). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  // Durées imaginées : même médiane (25 min), dispersion très différente.
  const BUS = [26, 21, 34, 19, 24, 48, 22, 30, 17, 27, 41, 23, 21, 32, 26, 18, 37, 24, 20, 29];
  const VELO = [24, 26, 23, 28, 21, 24, 26, 29, 23, 24, 31, 26, 22, 24, 28, 26, 23, 29, 24, 26];
  const DEFAUT = {
    tous: 'Vous seriez arrivé en retard tous les jours.',
    mediane: 'C’est le temps médian. Vous seriez en retard un jour sur deux.',
    q3: 'C’est Q3. Vous seriez à l’heure trois jours sur quatre.',
    max: 'C’est le trajet le plus long. Jamais en retard, mais vous partez {ecart} minutes plus tôt qu’au temps médian.',
    jamais: 'Jamais en retard sur ces {jours} jours.'
  };
  const MODES = { bus: 'En bus', velo: 'À vélo' };

  W.trajet = function (racine, cfg) {
    const fmt = W.fmt;
    const series = { bus: cfg.bus || BUS, velo: cfg.velo || VELO };
    const MIN = 10;
    const MAX = 50;
    const uid = 'tj-' + Math.random().toString(36).slice(2, 7);
    const textes = Object.assign({}, DEFAUT);
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => { textes[p.dataset.cas] = p.innerHTML; });
    let mode = 'bus';
    let marge = cfg.depart ?? 25;

    racine.classList.add('w-trajet');
    racine.innerHTML = `
      <div class="seg eq-seg eq-tj-modes" role="radiogroup" aria-label="Moyen de transport">
        ${Object.keys(MODES).map(k => `<button type="button" role="radio" data-valeur="${k}" aria-checked="${k === mode}">${MODES[k]}</button>`).join('')}
      </div>
      <div class="eq-graphe">
        <p class="eq-graphe-titre"></p>
        <svg class="eq-svg" role="img"></svg>
        <p class="eq-tj-legende" aria-hidden="true"><span><i class="eq-rond"></i>À l’heure</span><span><i class="eq-rond eq-rond-ko"></i>En retard</span><span><i class="eq-trait-depart"></i>Votre départ</span></p>
      </div>
      <div class="eq-tj-bas">
        <div class="eq-tj-reglage">
          <div class="reglage-tete"><label for="${uid}">Départ avant le partiel</label><output for="${uid}"></output></div>
          <input type="range" id="${uid}" min="15" max="${MAX}" step="1" value="${marge}">
          <div class="eq-raccourcis" role="group" aria-label="Partir sur un repère">
            <button type="button" data-repere="mediane">La médiane</button>
            <button type="button" data-repere="q3">Q3</button>
            <button type="button" data-repere="max">Le plus long</button>
          </div>
        </div>
        <div class="eq-tj-resultat" aria-live="polite">
          <p class="eq-tj-compte"></p>
          <p class="eq-tj-phrase"></p>
        </div>
      </div>
      <dl class="eq-tj-chiffres"></dl>`;

    const svg = racine.querySelector('svg');
    const titre = racine.querySelector('.eq-graphe-titre');
    const curseur = racine.querySelector('input');
    const sortie = racine.querySelector('output');
    const compte = racine.querySelector('.eq-tj-compte');
    const phrase = racine.querySelector('.eq-tj-phrase');
    const chiffres = racine.querySelector('.eq-tj-chiffres');
    const graphe = W.eqGraphe(svg, { min: MIN, max: MAX, pas: 1 });

    function maj() {
      const vals = series[mode];
      const n = vals.length;
      const d = W.dispersion(vals);
      const retards = vals.filter(v => v > marge).length;
      // La plus haute pile des deux séries fixe la hauteur : le graphique ne saute pas d'un mode à l'autre
      const pileMax = Math.max(...Object.values(series).map(graphe.hauteurPile));
      graphe.dessiner(vals.map((v, i) => ({ id: i, v, classe: v > marge ? 'eq-retard' : '' })), { marge, pileMin: pileMax + 1 });
      titre.textContent = `${MODES[mode]}, ${n} trajets, en minutes`;
      svg.setAttribute('aria-label', `${n} trajets ${mode === 'bus' ? 'en bus' : 'à vélo'}, de ${fmt(d.min)} à ${fmt(d.max)} minutes. Médiane ${fmt(d.mediane)}, Q1 ${fmt(d.q1)}, Q3 ${fmt(d.q3)}. Départ ${fmt(marge)} minutes avant.`);
      curseur.value = marge;
      sortie.textContent = `${fmt(marge)} min`;
      compte.innerHTML = `<strong>${retards}</strong> retard${retards > 1 ? 's' : ''} <span>sur ${n} jours</span>`;
      compte.classList.toggle('zero', retards === 0);
      let cas = '';
      if (retards === n) cas = 'tous';
      else if (marge === d.mediane) cas = 'mediane';
      else if (marge === d.q3) cas = 'q3';
      else if (marge === d.max) cas = 'max';
      else if (marge > d.max) cas = 'jamais';
      const v = { retards, jours: n, ecart: fmt(d.max - d.mediane) };
      phrase.innerHTML = cas ? textes[cas].replace(/\{(\w+)\}/g, (m, cle) => (cle in v ? v[cle] : m)) : '';
      racine.querySelectorAll('[data-repere]').forEach(b => {
        const cible = { mediane: d.mediane, q3: d.q3, max: d.max }[b.dataset.repere];
        b.setAttribute('aria-pressed', String(cible === marge));
        b.innerHTML = `${{ mediane: 'La médiane', q3: 'Q3', max: 'Le plus long' }[b.dataset.repere]} <small>${fmt(cible)}&nbsp;min</small>`;
      });
      chiffres.innerHTML = `
        <div class="eq-tj-ch eq-ch-med"><dt>Médiane</dt><dd>${fmt(d.mediane)} min</dd></div>
        <div class="eq-tj-ch eq-ch-iqr"><dt>Écart interquartile</dt><dd>${fmt(d.iqr)} min</dd></div>
        <div class="eq-tj-ch eq-ch-et"><dt>Étendue</dt><dd>${fmt(d.etendue)} min</dd></div>`;
    }

    W.eqSeg(racine.querySelector('.eq-tj-modes'), v => { mode = v; maj(); });
    curseur.addEventListener('input', () => { marge = +curseur.value; maj(); });
    racine.addEventListener('click', e => {
      const b = e.target.closest('[data-repere]');
      if (!b) return;
      const d = W.dispersion(series[mode]);
      marge = { mediane: d.mediane, q3: d.q3, max: d.max }[b.dataset.repere];
      maj();
    });

    maj();
    if (window.ResizeObserver) {
      let largeur = graphe.G.w;
      new ResizeObserver(() => {
        const w = Math.round(svg.parentElement.clientWidth);
        if (w && Math.abs(w - largeur) > 1) { largeur = w; graphe.geometrie(); maj(); }
      }).observe(svg.parentElement);
    }
  };
})();
