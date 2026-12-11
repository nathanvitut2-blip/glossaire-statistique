/* « barres-erreur » : les trois moyennes de l'étude sur la musique et la concentration, en diagramme en
   barres (l'axe part de 0). Deux bascules ajoutent, l'une les barres d'erreur (± 1 écart-type, de M − ET
   à M + ET), l'autre les 30 participants de chaque groupe, un point chacun, posés par-dessus les barres.
   Toucher une colonne (ou les flèches du clavier) donne M, ET, les bornes M − ET et M + ET, et le nombre
   de participants qui tombent vraiment entre ces bornes, compté sur les séries. Les participants hors de
   ces bornes sont alors dessinés en creux, et la bande M ± ET est surlignée. Une légende écrit ce que
   représentent les barres d'erreur dès qu'elles sont affichées.

   Les 90 temps sont ceux de la notion précédente (W.ccMusique, dans 08-comparer.js) : les moyennes et
   écarts-types retombent exactement sur ceux du tableau du glossaire. L'axe va de 0 à 800 ms dans tous
   les états, pour que les barres ne changent pas d'échelle quand on ajoute les points.

   Contenu (dans le fichier de la notion) :
     <div data-widget="barres-erreur" data-config='{"id": "…", "titre": "…", "axe": "…", "legende": "…",
          "bascules": ["…", "…"], "chevauchement": {"groupe": 2, "moyenneDe": 1}}'>
       <p data-cas="barres">…</p> <p data-cas="erreur">…</p> <p data-cas="points">… {n} … {total} …</p>
       <p data-cas="invite">…</p>
       <p data-cas="lecture">… {groupe} … {m} … {et} … {bas} … {haut} … {dedans} … {n} …</p>
     </div>
   "chevauchement" choisit la phrase de « points » : {n} est le nombre de participants du groupe "groupe"
   (0 aucune musique, 1 classique, 2 rock) plus rapides que la moyenne du groupe "moyenneDe", {total} son
   effectif. Tous les réglages sont facultatifs. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W['barres-erreur'] = function (racine, cfg) {
    const f = W.reFmt;
    const textes = W.ccTextes(racine);
    const M0 = W.ccMusique;
    const noms = cfg.groupes || M0.noms;
    const courts = cfg.courts || M0.courts;
    const series = (cfg.series || M0.series).map(s => s.map(Number));
    const groupes = series.map((v, i) => ({ i, nom: noms[i], court: courts[i], classe: W.ccCouleur(noms[i], i), valeurs: v, I: W.ccIndices(v) }));
    const ch = cfg.chevauchement || { groupe: 2, moyenneDe: 1 };
    const gA = groupes[ch.groupe] || groupes[groupes.length - 1];
    const gB = groupes[ch.moyenneDe] || groupes[0];
    const nPlus = gA.valeurs.filter(v => v < gB.I.moyenne).length;
    const [lib1, lib2] = cfg.bascules || ['Barres d’erreur (± 1 écart-type)', 'Les participants, un point chacun'];
    const ech = { M: cfg.max || W.ccEchelle(Math.max(...groupes.map(g => Math.max(g.I.max, g.I.haut))), 8).M };
    let erreur = false;
    let points = false;
    let choix = null;
    let apparait = null;

    racine.classList.add('w-barres-erreur');
    racine.innerHTML = `
      <div class="gq-corps cc-corps">
        <div class="gq-cadre cc-cadre">
          <p class="gq-cadre-titre">${cfg.titre || 'Temps de réaction moyen selon la musique écoutée'}</p>
          <p class="cc-legende" hidden><span class="cc-icone-erreur" aria-hidden="true"></span><span>${W.ccInsecable(cfg.legende || 'Barres d’erreur : ± 1 écart-type')}</span></p>
          <svg class="re-svg gx-svg cc-svg" tabindex="0" role="img"></svg>
          <p class="gx-lecture cc-lecture" aria-live="polite"></p>
        </div>
        <div class="gq-cote">
          <div class="cc-bascules">
            <button type="button" class="gq-bascule" data-bascule="erreur" aria-pressed="false"><span class="gq-interrupteur" aria-hidden="true"></span><span>${W.ccInsecable(lib1)}</span></button>
            <button type="button" class="gq-bascule" data-bascule="points" aria-pressed="false"><span class="gq-interrupteur" aria-hidden="true"></span><span>${W.ccInsecable(lib2)}</span></button>
          </div>
          <p class="gq-msg" aria-live="polite"></p>
        </div>
      </div>`;

    const cadre = racine.querySelector('.cc-cadre');
    const svg = racine.querySelector('svg');
    const legende = racine.querySelector('.cc-legende');
    const lecture = racine.querySelector('.cc-lecture');
    const msg = racine.querySelector('.gq-msg');
    const graphe = W.ccColonnes(svg, { nomAxe: cfg.axe || 'Temps de réaction (ms)', unite: 'ms', dec: 1 });

    function largeurUtile(e) {
      const cs = getComputedStyle(e);
      return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    function pasAxe() { return graphe.G.etroit ? W.rePas(ech.M, 4) : W.rePas(ech.M, 8); }

    function dessiner() {
      const g = choix === null ? null : groupes[choix];
      graphe.dessiner({
        groupes, M: ech.M, pas: pasAxe(), barres: true, erreur, points, choix, bande: choix !== null, apparait,
        classePoint: (i, v) => (g && i === g.i && (v < g.I.bas - 1e-9 || v > g.I.haut + 1e-9) ? 'cc-pt-dehors' : '')
      });
      apparait = null;
      decrireSvg();
    }

    function decrireSvg() {
      const parts = groupes.map(g => `${g.nom} : moyenne ${f(g.I.moyenne, 1)} ms` + (erreur ? `, barre d'erreur de ${f(g.I.bas, 1)} à ${f(g.I.haut, 1)} ms` : '') + (points ? `, ${g.valeurs.length} participants de ${f(g.I.min)} à ${f(g.I.max)} ms` : ''));
      svg.setAttribute('aria-label', `Diagramme en barres des moyennes, axe de 0 à ${f(ech.M)} ms.${erreur ? ' ' + (cfg.legende || 'Barres d’erreur : ± 1 écart-type') + '.' : ''} ${parts.join(' ; ')}. Flèches pour lire chaque barre.`);
    }

    function decrire() {
      if (choix === null) { lecture.innerHTML = textes.invite || ''; return; }
      const g = groupes[choix];
      lecture.innerHTML = W.reRemplir(textes.lecture, {
        groupe: g.nom, m: f(g.I.moyenne, 1), et: f(g.I.et, 1), bas: f(g.I.bas, 1), haut: f(g.I.haut, 1), dedans: f(g.I.dedans), n: f(g.valeurs.length)
      });
    }

    function message() {
      const cas = points ? 'points' : erreur ? 'erreur' : 'barres';
      msg.innerHTML = W.reRemplir(textes[cas] || '', { n: f(nPlus), total: f(gA.valeurs.length), groupe: gA.nom, autre: gB.nom, m: f(gB.I.moyenne, 1) });
    }

    function exposer() {
      racine.dataset.etat = JSON.stringify({
        erreur, points, choix, legende: !legende.hidden, M: ech.M, pas: pasAxe(), nPlus,
        groupes: groupes.map(g => ({ nom: g.nom, n: g.valeurs.length, moyenne: g.I.moyenne, et: g.I.et, bas: g.I.bas, haut: g.I.haut, dedans: g.I.dedans })),
        y0: graphe.G.y0, ph: graphe.G.ph, axL: graphe.G.axL, colW: graphe.G.colW,
        nPoints: svg.querySelectorAll('.cc-pt').length, nCreux: svg.querySelectorAll('.cc-pt-dehors').length
      });
    }

    function maj() {
      legende.hidden = !erreur;
      dessiner();
      decrire();
      exposer();
    }

    racine.querySelectorAll('[data-bascule]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.bascule;
      if (k === 'erreur') { erreur = !erreur; if (erreur) apparait = 'erreur'; }
      else { points = !points; if (points) apparait = 'points'; }
      b.setAttribute('aria-pressed', String(k === 'erreur' ? erreur : points));
      message();
      maj();
    }));

    svg.addEventListener('click', ev => {
      const i = graphe.colonne(ev);
      if (i < 0) return;
      choix = i;
      maj();
    });
    svg.addEventListener('keydown', ev => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (!d && ev.key !== 'Home' && ev.key !== 'End') return;
      ev.preventDefault();
      const n = groupes.length;
      if (ev.key === 'Home') choix = 0;
      else if (ev.key === 'End') choix = n - 1;
      else choix = choix === null ? (d > 0 ? 0 : n - 1) : Math.max(0, Math.min(n - 1, choix + d));
      maj();
    });

    graphe.geometrie(largeurUtile(cadre));
    message();
    maj();
    W.veSuivreLargeur(cadre, () => { graphe.geometrie(largeurUtile(cadre)); maj(); });
  };
})();
