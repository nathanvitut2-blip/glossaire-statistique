/* « ecart-iqr » : des notes posées sur un axe, avec la moyenne et la bande « moyenne ± écart-type ».
   Sous l'axe, deux barres comparent les deux indices de dispersion : l'écart-type (de la moyenne moins
   l'écart-type à la moyenne plus l'écart-type) et l'écart interquartile (de Q1 à Q3). On fait glisser
   une note (au doigt, à la souris, ou au clavier avec les flèches) : une valeur extrême que l'on
   éloigne fait grimper l'écart-type, mais pas l'écart interquartile. La carte de l'écart-type compte
   les notes qui tombent dans la bande : une bonne partie, jamais forcément toutes.

   Contenu (dans le fichier de la notion) : le message montré après chaque geste, selon le cas.
     <div data-widget="ecart-iqr" data-config='{"id": "ecart-iqr"}'>
       <p data-cas="monte">Seul l'écart-type a changé, il augmente</p>
       <p data-cas="baisse">Seul l'écart-type a changé, il diminue</p>
       <p data-cas="iqr">Seul l'écart interquartile a changé</p>
       <p data-cas="deux">Les deux ont changé</p>
       <p data-cas="aucun">Aucun des deux n'a changé</p>
     </div>
   Dans ces textes, {etAvant}, {et}, {iqrAvant} et {iqr} sont remplacés par les valeurs.
   Réglages facultatifs : "valeurs", "min", "max", "unite" (« points »), "nom" (« note »), "noms". Les
   quartiles suivent la règle de la notion précédente (W.dispersion). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const VALEURS = [14, 9, 19, 6, 12, 20, 11, 17, 8, 15, 12, 19];
  const DEFAUT = {
    monte: 'L’écart-type grimpe de {etAvant} à {et} points, mais l’écart interquartile ne bouge pas.',
    baisse: 'L’écart-type baisse de {etAvant} à {et} points, mais l’écart interquartile ne bouge pas.',
    iqr: 'L’écart interquartile passe de {iqrAvant} à {iqr} points, mais l’écart-type ne bouge pas.',
    deux: 'L’écart-type passe de {etAvant} à {et} points, et l’écart interquartile de {iqrAvant} à {iqr}.',
    aucun: 'Ni l’écart-type ni l’écart interquartile ne bougent.'
  };

  W['ecart-iqr'] = function (racine, cfg) {
    const fmt = W.fmt;
    const depart = cfg.valeurs || VALEURS;
    const min = cfg.min ?? 0;
    const max = cfg.max ?? 20;
    const unite = cfg.unite || 'points';
    const nom = cfg.nom || 'note';
    const noms = cfg.noms || nom + 's';
    const textes = Object.assign({}, DEFAUT);
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => { textes[p.dataset.cas] = p.innerHTML; });

    let pts = depart.map((v, i) => ({ id: i, v }));
    let drag = null;
    let finGlisse = 0;

    racine.classList.add('w-ecart-iqr');
    racine.innerHTML = `
      <div class="eq-stats">
        <div class="eq-stat ve-s-et">
          <span class="eq-stat-lib"><i class="ve-icone-et" aria-hidden="true"></i>Écart-type</span>
          <span class="eq-stat-val"></span>
          <span class="eq-stat-calc"></span>
        </div>
        <div class="eq-stat ve-s-iqr">
          <span class="eq-stat-lib"><i class="ve-icone-iqr" aria-hidden="true"></i>Écart interquartile</span>
          <span class="eq-stat-val"></span>
          <span class="eq-stat-calc"></span>
        </div>
      </div>
      <div class="ve-graphe">
        <p class="ve-graphe-titre">Notes sur ${fmt(max)} de ${depart.length} étudiants</p>
        <svg class="ve-svg" role="group" aria-label="Les ${depart.length} ${noms}, sur un axe de ${fmt(min)} à ${fmt(max)}"></svg>
      </div>
      <p class="eq-retour-txt" aria-live="polite"></p>
      <div class="eq-actions">
        <button type="button" class="btn secondaire" data-zero>La note la plus basse à ${fmt(min)}</button>
        <button type="button" class="btn-lien" data-remettre>Remettre les notes</button>
        <p class="w-aide">Faites glisser un point. Au clavier, choisissez-le avec Tab, puis utilisez les flèches.</p>
      </div>`;

    const svg = racine.querySelector('svg');
    const retour = racine.querySelector('.eq-retour-txt');
    const [valEt, valIqr] = racine.querySelectorAll('.eq-stat-val');
    const [calcEt, calcIqr] = racine.querySelectorAll('.eq-stat-calc');
    const graphe = W.veGraphe(svg, { min, max, pas: 1, rangs: 2 });
    const pileMin = graphe.hauteurPile(depart) + 2;

    const etat = () => {
      const v = pts.map(p => p.v);
      return { s: W.ecartType(v), q: W.dispersion(v) };
    };

    function dessiner() {
      const { s, q } = etat();
      const bande = [s.moyenne - s.et, s.moyenne + s.et];
      const dans = pts.filter(p => p.v >= bande[0] - 1e-9 && p.v <= bande[1] + 1e-9).length;
      graphe.dessiner(pts.map(p => ({ id: p.id, v: p.v, classe: drag && drag.id === p.id ? 've-tenu' : '' })), {
        moyenne: s.moyenne, pMoyenne: `Moyenne ${fmt(s.moyenne)}`,
        bande, pBande: 'Moyenne ± écart-type',
        sous: [{ classe: 've-barre-et', a: bande[0], b: bande[1] }, { classe: 've-barre-iqr', a: q.q1, b: q.q3 }],
        focusable: true, nom, pileMin
      });
      valEt.innerHTML = `${fmt(s.et)}<small>${unite}</small>`;
      valIqr.innerHTML = `${fmt(q.iqr)}<small>${unite}</small>`;
      calcEt.innerHTML = `<span>${dans} ${dans > 1 ? noms : nom} sur ${pts.length}</span> <span>dans la bande</span>`;
      calcIqr.innerHTML = `<span>Q3 − Q1</span> <span>= ${fmt(q.q3)} − ${fmt(q.q1)}</span>`;
    }

    // Le message compare la série à ce qu'elle était avant le geste (valeurs arrondies comme à l'écran)
    function annoncer(avant) {
      const { s, q } = etat();
      const a = +avant.s.et.toFixed(2);
      const b = +s.et.toFixed(2);
      const et = a !== b;
      const iq = q.iqr !== avant.q.iqr;
      const cas = et && iq ? 'deux' : et ? (b > a ? 'monte' : 'baisse') : iq ? 'iqr' : 'aucun';
      const v = { etAvant: fmt(a), et: fmt(b), iqrAvant: fmt(avant.q.iqr), iqr: fmt(q.iqr) };
      retour.className = 'eq-retour-txt ve-cas-' + cas;
      retour.innerHTML = textes[cas].replace(/\{(\w+)\}/g, (m, cle) => (cle in v ? v[cle] : m));
    }

    // ---------- Au doigt et à la souris ----------
    const gPts = svg.querySelector('.ve-pts');
    gPts.addEventListener('pointerdown', e => {
      const g = e.target.closest('.ve-pt');
      if (!g || e.button > 0) return;
      e.preventDefault();
      geste = null;
      drag = { id: +g.dataset.id, avant: etat(), x0: e.clientX, bouge: false };
      svg.setPointerCapture(e.pointerId);
      g.focus({ preventScroll: true });
      dessiner();
    });
    svg.addEventListener('pointermove', e => {
      if (!drag) return;
      const p = pts.find(q => q.id === drag.id);
      const r = svg.getBoundingClientRect();
      if (Math.abs(e.clientX - drag.x0) > 3) drag.bouge = true;
      const v = graphe.valeurA((e.clientX - r.left) * (graphe.G.w / r.width));
      if (v !== p.v) { p.v = v; dessiner(); }
    });
    function lacher() {
      if (!drag) return;
      const avant = drag.avant;
      if (drag.bouge) finGlisse = performance.now();
      drag = null;
      dessiner();
      annoncer(avant);
    }
    svg.addEventListener('pointerup', lacher);
    svg.addEventListener('pointercancel', lacher);
    svg.addEventListener('lostpointercapture', lacher);
    svg.addEventListener('touchstart', e => {
      if (e.target.closest && e.target.closest('.ve-pt')) e.preventDefault();
    }, { passive: false });

    // ---------- Au clavier ----------
    // Des appuis rapprochés sur le même point comptent comme un seul geste : le message compare
    // la série à ce qu'elle était avant le premier appui.
    let geste = null;
    gPts.addEventListener('keydown', e => {
      const g = e.target.closest('.ve-pt');
      if (!g) return;
      const p = pts.find(q => q.id === +g.dataset.id);
      let v = p.v;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v -= 1;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v += 1;
      else if (e.key === 'PageDown') v -= 5;
      else if (e.key === 'PageUp') v += 5;
      else if (e.key === 'Home') v = min;
      else if (e.key === 'End') v = max;
      else return;
      e.preventDefault();
      const t = performance.now();
      if (!geste || geste.id !== p.id || t - geste.t > 2500) geste = { id: p.id, avant: etat() };
      geste.t = t;
      p.v = graphe.arrondi(v);
      dessiner();
      annoncer(geste.avant);
    });
    gPts.addEventListener('focusout', () => { geste = null; });

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || performance.now() - finGlisse < 80) return;
      geste = null;
      if (b.hasAttribute('data-zero')) {
        const avant = etat();
        const plusBas = pts.reduce((a, p) => (p.v < a.v ? p : a), pts[0]);
        plusBas.v = min;
        dessiner();
        annoncer(avant);
      } else if (b.hasAttribute('data-remettre')) {
        pts = depart.map((v, i) => ({ id: i, v }));
        dessiner();
        retour.textContent = '';
        retour.className = 'eq-retour-txt';
      }
    });

    dessiner();
    W.veSuivreLargeur(svg.parentElement, () => { graphe.geometrie(); dessiner(); });
  };
})();
