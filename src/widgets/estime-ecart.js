/* « estime-ecart » : un nuage de points simulés, plus ou moins étalés. À l'œil, l'étudiant règle en
   tirant une poignée sur le graphique la largeur d'une bande en pointillés (de la moyenne moins son estimation à la moyenne plus
   son estimation), puis révèle le vrai écart-type : la vraie bande apparaît, avec le nombre de points
   qu'elle contient. Chaque série démarre sans bande, et l'on ne peut rien révéler avant d'avoir réglé
   le curseur. Quatre séries, toujours les mêmes (tirage à graine fixe), dont une avec deux
   valeurs très éloignées qui font grimper l'écart-type.

   Contenu (dans le fichier de la notion) : le message montré après la révélation, selon l'estimation.
     <div data-widget="estime-ecart" data-config='{"id": "estime"}'>
       <p data-cas="proche">Estimation assez proche (à 20 % près)</p>
       <p data-cas="large">Estimation trop grande</p>
       <p data-cas="etroite">Estimation trop petite</p>
     </div>
   Dans ces textes, {vrai} est le vrai écart-type et {estime} l'estimation, avec leur unité.
   Les séries (intitulé, nombre de points, moyenne et écart-type visés, axe) se modifient ici. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const SERIES = [
    { lib: 'Les heures de sommeil de 30 étudiants', nom: 'nuits', unite: 'h', n: 30, moy: 7, et: 0.6, arrondi: 0.25, min: 3, max: 11, dec: 1, pas: 0.1, graine: 31 },
    { lib: 'Les heures de sommeil de 30 autres étudiants', nom: 'nuits', unite: 'h', n: 30, moy: 7, et: 1.6, arrondi: 0.25, min: 3, max: 11, dec: 1, pas: 0.1, graine: 32 },
    { lib: 'Les temps de réaction de 40 participants, en millisecondes', nom: 'temps', unite: 'ms', n: 38, moy: 310, et: 32, extremes: [590, 660], arrondi: 5, min: 150, max: 750, dec: 0, pas: 5, graine: 33 },
    { lib: 'Les notes sur 20 de 40 étudiants', nom: 'notes', unite: 'points', n: 40, moy: 11, et: 3.4, arrondi: 1, min: 0, max: 20, dec: 1, pas: 0.1, graine: 34 }
  ];
  const DEFAUT = {
    proche: 'Bien vu. L’écart-type vaut {vrai}, et vous aviez proposé {estime}.',
    large: 'L’écart-type vaut {vrai}, moins que vos {estime}. La bande ne contient pas tous les points, seulement une bonne partie.',
    etroite: 'L’écart-type vaut {vrai}, plus que vos {estime}. Les points éloignés de la moyenne pèsent lourd, car leurs écarts sont mis au carré.'
  };

  // Les valeurs simulées d'une série, arrondies et gardées dans l'axe
  function simuler(s) {
    const r = W.alea(s.graine);
    const v = Array.from({ length: s.n }, () => {
      const x = s.moy + W.gauss(r) * s.et;
      return Math.min(s.max, Math.max(s.min, Math.round(x / s.arrondi) * s.arrondi));
    });
    return v.concat(s.extremes || []).map(x => +x.toFixed(6));
  }

  W['estime-ecart'] = function (racine, cfg) {
    const textes = Object.assign({}, DEFAUT);
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => { textes[p.dataset.cas] = p.innerHTML; });
    const series = SERIES.map(s => ({ s, valeurs: simuler(s) }));
    let k = 0;
    let estime = 0;
    let revele = false;

    racine.classList.add('w-estime', 'w-dr');
    racine.innerHTML = `
      <div class="eq-cq-tete">
        <p class="eq-cq-lib"><span class="eq-cq-num"></span><span class="eq-cq-sit"></span></p>
      </div>
      <div class="ve-graphe"><svg class="ve-svg" role="img"></svg></div>
      <div class="ve-es-bas">
        <div class="ve-es-reglage">
          <div class="reglage-tete"><span>Votre écart-type</span><output></output></div>
          <div class="eq-actions">
            <button type="button" class="btn primaire" data-action></button>
          </div>
        </div>
        <div class="ve-es-resultat" aria-live="polite"></div>
      </div>`;

    const svg = racine.querySelector('svg');
    const sortie = racine.querySelector('output');
    const action = racine.querySelector('[data-action]');
    const resultat = racine.querySelector('.ve-es-resultat');
    let graphe = null;

    const avecUnite = (x, s) => `${W.veFmt(x, s.dec)} ${s.unite}`;

    let focus = false;
    function dessiner() {
      const { s, valeurs } = series[k];
      const d = W.ecartType(valeurs);
      const pileMin = Math.max(...series.filter(x => x.s.min === s.min && x.s.max === s.max).map(x => graphe.hauteurPile(x.valeurs))) + 1;
      graphe.dessiner(valeurs.map((v, i) => ({ id: i, v })), {
        moyenne: d.moyenne, pMoyenne: `Moyenne ${avecUnite(d.moyenne, s)}`,
        estime: estime > 0 ? [d.moyenne - estime, d.moyenne + estime] : null,
        bande: revele ? [d.moyenne - d.et, d.moyenne + d.et] : null,
        pBande: revele ? `Écart-type ${avecUnite(d.et, s)}` : null,
        pileMin
      });
      // Poignée violette au bord droit de votre bande : on la tire pour élargir la bande à l'œil
      const yP = Math.round((graphe.G.hautLib + graphe.G.yAxe) / 2);
      svg.querySelector('.dr-poignee')?.remove();
      W.drPoignee(svg, graphe.X(d.moyenne + estime), yP, 'e', 'Votre écart-type', estime, 0, (s.max - s.min) / 2, true);
      if (focus) svg.querySelector('.dr-poignee').focus();
      const votreBande = estime > 0 ? `Votre bande va de ${avecUnite(d.moyenne - estime, s)} à ${avecUnite(d.moyenne + estime, s)}.` : 'Pas encore de bande.';
      svg.setAttribute('aria-label', `${s.lib} : ${valeurs.length} points, moyenne ${avecUnite(d.moyenne, s)}. ${votreBande}${revele ? ` L’écart-type vaut ${avecUnite(d.et, s)}.` : ''}`);
      sortie.textContent = avecUnite(estime, s);
      action.textContent = revele ? (k === series.length - 1 ? 'Revoir la première série' : 'Série suivante') : 'Révéler l’écart-type';
      if (!revele) {
        resultat.className = 've-es-resultat';
        resultat.innerHTML = '<p class="ve-es-attente">Attrapez le point violet et tirez-le vers la droite pour élargir la bande à l’œil, puis révélez l’écart-type.</p>';
        return;
      }
      const vrai = d.et;
      const ecart = estime - vrai;
      const cas = Math.abs(ecart) <= Math.max(0.2 * vrai, s.pas) ? 'proche' : ecart > 0 ? 'large' : 'etroite';
      const dans = valeurs.filter(v => v >= d.moyenne - vrai - 1e-9 && v <= d.moyenne + vrai + 1e-9).length;
      const v = { vrai: avecUnite(vrai, s), estime: avecUnite(estime, s) };
      resultat.className = 've-es-resultat ve-cas-' + cas;
      resultat.innerHTML = `
        <p class="ve-es-vrai"><span>Écart-type</span><strong>${avecUnite(vrai, s)}</strong></p>
        <p class="ve-es-msg">${textes[cas].replace(/\{(\w+)\}/g, (m, cle) => (cle in v ? v[cle] : m))}</p>
        <p class="ve-es-compte">${dans} ${s.nom} sur ${valeurs.length} dans la vraie bande.</p>`;
    }

    function serie(j) {
      k = j;
      const { s } = series[k];
      revele = false;
      estime = 0;
      racine.querySelector('.eq-cq-num').textContent = `Série ${k + 1} sur ${series.length}`;
      racine.querySelector('.eq-cq-sit').textContent = s.lib;
      if (!graphe) graphe = W.veGraphe(svg, { min: s.min, max: s.max, pas: s.arrondi, rangs: 2, rayon: [4.5, 7] });
      else {
        svg.textContent = '';
        graphe = W.veGraphe(svg, { min: s.min, max: s.max, pas: s.arrondi, rangs: 2, rayon: [4.5, 7] });
      }
      dessiner();
    }

    const borne = (x, s) => Math.min((s.max - s.min) / 2, Math.max(0, Math.round(x / s.pas) * s.pas));
    W.drEcouter(svg, { get w() { return graphe.G.w; } }, p => series[k].s.min + (p - graphe.G.px) / graphe.G.pw * (series[k].s.max - series[k].s.min),
      () => W.ecartType(series[k].valeurs).moyenne + estime, (c, x) => {
        if (revele) return;
        estime = borne(x - W.ecartType(series[k].valeurs).moyenne, series[k].s);
        focus = true;
        dessiner();
        focus = false;
      }, () => series[k].s.pas, true);
    action.addEventListener('click', () => {
      if (revele) return serie((k + 1) % series.length);
      // Sans bande, il n'y a rien à comparer : on demande d'abord de régler le curseur
      if (estime === 0) {
        resultat.className = 've-es-resultat';
        resultat.innerHTML = `<p class="ve-es-msg">Élargissez d'abord la bande en tirant le point violet.</p>`;
        return;
      }
      revele = true;
      dessiner();
    });

    serie(0);
    W.veSuivreLargeur(svg.parentElement, () => { graphe.geometrie(); dessiner(); });
  };
})();
