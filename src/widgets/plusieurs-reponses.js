/* « plusieurs-reponses » : un sondage où chacun peut cocher plusieurs réponses (chiffres inventés). En
   barres, chaque barre se lit sur l'ensemble des personnes interrogées, et les pourcentages n'ont pas
   à faire 100 % ensemble. En secteurs, on donne à chaque réponse sa part du cercle, sa proportion ×
   360°, les unes à la suite des autres : un tour complet vaut 100 %, et la somme des parts dépasse un
   tour. Le premier tour remplit le disque, les suivants s'enroulent en anneaux autour de lui, pendant
   qu'un compteur additionne les pourcentages. Le dessin se fait en un peu plus d'une seconde
   (requestAnimationFrame seulement pendant ce temps), d'un coup quand l'appareil demande des
   animations réduites. Les barres ont un axe qui part de 0 et va jusqu'à 100 %.

   Contenu (dans le fichier de la notion) :
     <div data-widget="plusieurs-reponses" data-config='{"id": "…", "question": "…", "unite": "étudiants",
          "total": 200, "categories": ["Instagram", …], "effectifs": [156, …]}'>
       <p data-cas="barres">…</p> <p data-cas="secteurs">…</p>
     </div>
   "total" est le nombre de personnes interrogées ; chaque effectif est le nombre de personnes qui ont
   coché la réponse. Dans les messages, {somme} est la somme des pourcentages et {total} le nombre de
   personnes, {tours} le nombre de tours de cercle qu'occuperaient les parts. Les couleurs des réponses sont dans 06-qualitatives.js. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const POLICE = '600 12.5px system-ui, sans-serif';

  W['plusieurs-reponses'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const textes = W.reTextes(racine);
    const noms = cfg.categories || [];
    const eff = (cfg.effectifs || []).map(Number);
    const N = +cfg.total || 0;
    if (!noms.length || eff.length !== noms.length || !N) return;
    const unite = cfg.unite || 'personnes';
    const pcts = eff.map(n => W.gqPct(n, N));
    // La somme des pourcentages, sur des entiers (dixièmes de point) : celle des valeurs affichées
    const somme = W.gqSommeAffichee(eff, N);
    const tours = eff.reduce((a, b) => a + b, 0) / N;      // en tours de cercle
    let vue = 'barres';
    let avance = 0;          // tours déjà dessinés sur le camembert
    let arreter = () => {};
    const G = {};

    racine.classList.add('w-plusieurs-reponses');
    racine.innerHTML = `
      <div class="gq-pr-haut">
        <div class="seg eq-seg gq-seg" role="radiogroup" aria-label="Type de graphique">
          <button type="button" role="radio" data-valeur="barres" aria-checked="true">Barres</button>
          <button type="button" role="radio" data-valeur="secteurs" aria-checked="false">Secteurs</button>
        </div>
        <p class="gq-pr-somme"><span class="gq-pr-somme-lib">Somme des parts</span><output class="gq-pr-compteur"></output></p>
      </div>
      <div class="gq-cadre">
        <p class="gq-cadre-titre">« ${cfg.question || ''} » · ${f(N)}&nbsp;${unite}, plusieurs réponses possibles</p>
        <svg class="re-svg gq-svg gq-pr-svg" role="img"></svg>
        <p class="gq-pr-note" hidden>Chaque tour de cercle vaut 100&nbsp;%.</p>
      </div>
      <p class="gq-msg" aria-live="polite"></p>`;

    const cadre = racine.querySelector('.gq-cadre');
    const svg = racine.querySelector('svg');
    const compteur = racine.querySelector('.gq-pr-compteur');
    const note = racine.querySelector('.gq-pr-note');
    const msg = racine.querySelector('.gq-msg');

    function geometrie() {
      const w = Math.max(240, Math.round(cadre.clientWidth || 500) - 2);
      G.w = w;
      G.etroit = w < 460;
      return w;
    }

    function dessinerBarres() {
      const w = G.w;
      const lw = Math.max(...noms.map(n => W.gqLargeur(n, POLICE))) + 12;
      const x0 = lw + 8;
      const xR = w - (G.etroit ? 46 : 60);
      const top = 10;
      const ligne = G.etroit ? 38 : 42;
      const bt = 24;
      const h = top + noms.length * ligne + 52;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      svg.textContent = '';
      const pas = G.etroit ? 25 : 20;
      const sx = (xR - x0) / 100;
      const yAxe = top + noms.length * ligne + 4;
      for (let v = 0; v <= 100; v += pas) {
        const x = x0 + v * sx;
        el('line', { class: v ? 'gq-ligne' : 're-axe-ligne', x1: x, x2: x, y1: top - 4, y2: yAxe }, svg);
        el('text', { class: 're-axe-lib', x, y: yAxe + 17 }, svg).textContent = f(v) + '\u00a0%';
      }
      const nomAxe = el('text', { class: 're-axe-nom', x: (x0 + xR) / 2, y: h - 6 }, svg);
      nomAxe.textContent = `Pourcentage des ${f(N)}\u00a0${unite}`;
      W.gqCentrer(nomAxe, (x0 + xR) / 2, w);
      const largeurs = [];
      noms.forEach((nom, i) => {
        const y = top + i * ligne + (ligne - bt) / 2;
        const lg = pcts[i].v * sx;
        el('text', { class: 'gq-bs-nom', x: x0 - 8, y: y + bt / 2 + 4.5, 'text-anchor': 'end' }, svg).textContent = nom;
        el('rect', { class: 'gq-part gq-pr-barre ' + W.gqCouleur(nom, i), x: x0, y, width: lg, height: bt, rx: 5 }, svg);
        el('text', { class: 'gq-pr-val', x: x0 + lg + 7, y: y + bt / 2 + 4.5 }, svg).textContent = pcts[i].texte;
        largeurs.push(+lg.toFixed(2));
      });
      G.barres = { x0, sx, largeurs };
    }

    // Les parts à la suite les unes des autres, en tours de cercle ; le tour n + 1 est un anneau autour du tour n
    function dessinerSecteurs(jusque) {
      const w = G.w;
      const nTours = Math.max(1, Math.ceil(tours - 1e-9));
      const rt = Math.min(G.etroit ? 118 : 138, w / 2 - 10);
      const h = 2 * rt + 20;
      const cx = w / 2;
      const cy = h / 2;
      const ecart = 4;
      const r0 = nTours > 1 ? rt * 0.46 : rt;
      const ep = nTours > 1 ? (rt - r0 - ecart * (nTours - 1)) / (nTours - 1) : 0;
      const rayons = L => (L === 0 ? [0, r0] : [r0 + L * ecart + (L - 1) * ep, r0 + L * ecart + L * ep]);
      const angle = s => -Math.PI / 2 + 2 * Math.PI * s;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      svg.textContent = '';
      // Les emplacements des tours, en pointillés
      for (let L = 0; L < nTours; L++) {
        const ro = rayons(L)[1];
        // Un seul cercle en pointillés par limite de tour (au milieu de l'espace entre deux tours)
        el('circle', { class: 'gq-pr-tour', cx, cy, r: L === nTours - 1 ? ro : ro + ecart / 2 }, svg);
      }
      let cumul = 0;
      const segments = [];
      const etiquettes = [];
      noms.forEach((nom, i) => {
        const debut = cumul;
        const fin = cumul + eff[i] / N;
        cumul = fin;
        const morceaux = [];
        for (let L = Math.floor(debut); L < Math.ceil(fin - 1e-12) && L < nTours; L++) {
          const a = Math.max(debut, L);
          const b = Math.min(fin, L + 1, jusque);
          if (b <= a) continue;
          const [ri, ro] = rayons(L);
          el('path', { class: 'gq-part ' + W.gqCouleur(nom, i), d: W.gqSecteur(cx, cy, ri, ro, angle(a - L), angle(b - L)) }, svg);
          segments.push({ nom, tour: L + 1, de: +(a - L).toFixed(4), a: +(b - L).toFixed(4) });
          morceaux.push({ de: a - L, a: b - L, r: L === 0 ? r0 * 0.58 : (ri + ro) / 2, longueur: (b - a) * (ri + ro) / 2 });
        }
        if (morceaux.length && fin <= jusque + 1e-9) {
          morceaux.sort((m, n) => n.longueur - m.longueur);
          etiquettes.push({ nom, morceaux, largeur: W.gqLargeur(nom, '650 11.5px system-ui, sans-serif') + 14 });
        }
      });
      // Le départ des tours, à midi
      el('line', { class: 'gq-pr-depart', x1: cx, x2: cx, y1: cy - rt - 4, y2: cy }, svg);
      // Chaque étiquette se pose sur un morceau de sa part, sans toucher les étiquettes déjà posées
      // (les parts les plus courtes choisissent d'abord, elles ont le moins de place)
      const posees = [];
      const chevauche = (x, y, lw) => posees.some(o => Math.abs(o.x - x) < (o.lw + lw) / 2 + 3 && Math.abs(o.y - y) < 23);
      etiquettes.sort((e, d) => e.morceaux[0].longueur - d.morceaux[0].longueur).forEach(e => {
        let pos = null;
        for (const m of e.morceaux) {
          for (const t of [0.5, 0.35, 0.65, 0.22, 0.78]) {
            const a = angle(m.de + (m.a - m.de) * t);
            const x = cx + m.r * Math.cos(a);
            const y = cy + m.r * Math.sin(a);
            if (!pos) pos = { x, y };
            if (!chevauche(x, y, e.largeur)) { pos = { x, y }; break; }
          }
          if (!chevauche(pos.x, pos.y, e.largeur)) break;
        }
        posees.push({ x: pos.x, y: pos.y, lw: e.largeur });
        const g = el('g', { class: 'gq-pr-etiq' }, svg);
        el('rect', { x: pos.x - e.largeur / 2, y: pos.y - 10, width: e.largeur, height: 20, rx: 10 }, g);
        el('text', { x: pos.x, y: pos.y + 4 }, g).textContent = e.nom;
      });
      G.secteurs = { cx, cy, rt, r0, ep, nTours, segments };
    }

    function etat() {
      racine.classList.toggle('gq-pr-deborde', vue === 'secteurs' && avance > 1 + 1e-9);
      compteur.textContent = vue === 'barres' ? somme.texte : W.reFmt(Math.round(Math.min(avance, tours) * 1000) / 10, 1) + '\u00a0%';
      const liste = noms.map((n, i) => `${n} ${pcts[i].texte}`).join(', ');
      svg.setAttribute('aria-label', vue === 'barres'
        ? `Diagramme en barres : ${liste}, sur ${f(N)} ${unite}.`
        : `Diagramme en secteurs impossible : les parts font ${somme.texte}, soit plus de ${Math.floor(tours)} tours de cercle.`);
      racine.dataset.etat = JSON.stringify({
        vue, total: N, pourcents: pcts.map(p => p.texte), somme: somme.texte, tours: +tours.toFixed(4), avance: +avance.toFixed(4),
        barres: vue === 'barres' ? G.barres : null, secteurs: vue === 'secteurs' ? G.secteurs : null, compteur: compteur.textContent
      });
    }

    function afficher() {
      arreter();
      geometrie();
      note.hidden = vue !== 'secteurs';
      svg.classList.toggle('gq-pr-anneaux', vue === 'secteurs');
      if (vue === 'barres') {
        avance = 0;
        dessinerBarres();
        etat();
        return;
      }
      avance = 0;
      arreter = W.gqAnimer(1300, u => {
        avance = tours * u;
        dessinerSecteurs(avance);
        etat();
      }, () => { avance = tours; dessinerSecteurs(tours); etat(); });
    }

    // {tours} : le nombre de tours de cercle, au centième (2,27 tours), précédé de « environ » s'il a fallu arrondir
    const toursExact = (eff.reduce((a, b) => a + b, 0) * 100) % N === 0;
    const valeurs = { somme: somme.texte, total: f(N), tours: (toursExact ? '' : 'environ ') + f(Math.round(tours * 100) / 100, 2) + '\u00a0tours' };
    W.eqSeg(racine.querySelector('.gq-seg'), v => {
      vue = v;
      msg.innerHTML = W.reRemplir(textes[v] || '', valeurs);
      afficher();
    });

    msg.innerHTML = W.reRemplir(textes.barres || '', valeurs);
    afficher();
    W.veSuivreLargeur(cadre, () => {
      if (vue === 'barres') { geometrie(); dessinerBarres(); etat(); }
      else { arreter(); geometrie(); avance = tours; dessinerSecteurs(tours); etat(); }
    });
  };
})();
