/* « etalement » : les notes d'un groupe posées sur un axe, avec la médiane, Q1 et Q3, la bande de
   l'écart interquartile et le trait de l'étendue. On fait glisser une note (au doigt, à la souris, ou
   au clavier avec les flèches) et l'on voit lequel des deux indices réagit. Une valeur extrême que l'on
   éloigne change l'étendue, mais pas l'écart interquartile.

   Contenu (dans le fichier de la notion) : le message montré après chaque changement, selon le cas.
     <div data-widget="etalement" data-config='{"id": "etalement"}'>
       <p data-cas="etendue">Seule l'étendue a changé</p>
       <p data-cas="iqr">Seul l'écart interquartile a changé</p>
       <p data-cas="deux">Les deux ont changé</p>
       <p data-cas="aucun">Aucun des deux n'a changé</p>
     </div>
   Dans ces textes, {etendueAvant}, {etendue}, {iqrAvant} et {iqr} sont remplacés par les valeurs.
   Réglages facultatifs : "valeurs", "min", "max", "unite" (« points »), "nom" (« note »). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const VALEURS = [14, 9, 19, 6, 12, 20, 11, 17, 8, 15, 12, 19];
  const DEFAUT = {
    etendue: 'L’étendue passe de {etendueAvant} à {etendue} points. L’écart interquartile, lui, ne bouge pas.',
    iqr: 'L’écart interquartile passe de {iqrAvant} à {iqr} points. L’étendue, elle, ne bouge pas.',
    deux: 'L’étendue passe de {etendueAvant} à {etendue} points, et l’écart interquartile de {iqrAvant} à {iqr}.',
    aucun: 'Ni l’étendue ni l’écart interquartile ne bougent.'
  };

  W.etalement = function (racine, cfg) {
    const fmt = W.fmt;
    const depart = cfg.valeurs || VALEURS;
    const min = cfg.min ?? 0;
    const max = cfg.max ?? 20;
    const unite = cfg.unite || 'points';
    const nom = cfg.nom || 'note';
    const textes = Object.assign({}, DEFAUT);
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => { textes[p.dataset.cas] = p.innerHTML; });

    let pts = depart.map((v, i) => ({ id: i, v }));
    let drag = null;
    let finGlisse = 0;

    racine.classList.add('w-etalement');
    racine.innerHTML = `
      <div class="eq-stats">
        <div class="eq-stat eq-s-et">
          <span class="eq-stat-lib"><i class="eq-icone-et" aria-hidden="true"></i>Étendue</span>
          <span class="eq-stat-val"></span>
          <span class="eq-stat-calc"></span>
        </div>
        <div class="eq-stat eq-s-iqr">
          <span class="eq-stat-lib"><i class="eq-icone-iqr" aria-hidden="true"></i>Écart interquartile</span>
          <span class="eq-stat-val"></span>
          <span class="eq-stat-calc"></span>
        </div>
      </div>
      <div class="eq-graphe">
        <p class="eq-graphe-titre">Notes sur ${fmt(max)} de ${depart.length} étudiants</p>
        <svg class="eq-svg" role="group" aria-label="Les ${depart.length} ${nom}s, sur un axe de ${fmt(min)} à ${fmt(max)}"></svg>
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
    const graphe = W.eqGraphe(svg, { min, max, pas: 1 });

    function dessiner() {
      const d = graphe.dessiner(pts.map(p => ({ id: p.id, v: p.v, classe: drag && drag.id === p.id ? 'eq-tenu' : '' })), { focusable: true, nom });
      valEt.innerHTML = `${fmt(d.etendue)}<small>${unite}</small>`;
      valIqr.innerHTML = `${fmt(d.iqr)}<small>${unite}</small>`;
      calcEt.innerHTML = `<span>${fmt(d.max)} − ${fmt(d.min)}</span>`;
      calcIqr.innerHTML = `<span>Q3 − Q1</span> <span>= ${fmt(d.q3)} − ${fmt(d.q1)}</span>`;
      return d;
    }

    // Le message compare la série à ce qu'elle était avant le geste
    function annoncer(avant) {
      const d = W.dispersion(pts.map(p => p.v));
      const et = d.etendue !== avant.etendue;
      const q = d.iqr !== avant.iqr;
      const cas = et && q ? 'deux' : et ? 'etendue' : q ? 'iqr' : 'aucun';
      const v = { etendueAvant: fmt(avant.etendue), etendue: fmt(d.etendue), iqrAvant: fmt(avant.iqr), iqr: fmt(d.iqr) };
      retour.className = 'eq-retour-txt eq-cas-' + cas;
      retour.innerHTML = textes[cas].replace(/\{(\w+)\}/g, (m, cle) => (cle in v ? v[cle] : m));
    }
    const etat = () => W.dispersion(pts.map(p => p.v));

    // ---------- Au doigt et à la souris ----------
    const gPts = svg.querySelector('.eq-pts');
    gPts.addEventListener('pointerdown', e => {
      const g = e.target.closest('.eq-pt');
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
      if (e.target.closest && e.target.closest('.eq-pt')) e.preventDefault();
    }, { passive: false });

    // ---------- Au clavier ----------
    // Des appuis rapprochés sur le même point comptent comme un seul geste : le message compare
    // la série à ce qu'elle était avant le premier appui.
    let geste = null;
    gPts.addEventListener('keydown', e => {
      const g = e.target.closest('.eq-pt');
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
      const avant = etat();
      if (b.hasAttribute('data-zero')) {
        const bas = pts.reduce((a, p) => (p.v < a.v ? p : a), pts[0]);
        bas.v = min;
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
    if (window.ResizeObserver) {
      let largeur = graphe.G.w;
      new ResizeObserver(() => {
        const w = Math.round(svg.parentElement.clientWidth);
        if (w && Math.abs(w - largeur) > 1) { largeur = w; graphe.geometrie(); dessiner(); }
      }).observe(svg.parentElement);
    }
  };
})();
