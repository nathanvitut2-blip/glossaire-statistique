/* « modele » : le modèle le plus simple, la même prédiction pour tous. Mêmes 30 étudiants que « droite »
   (W.droiteDonnees), mais sans leurs heures de sommeil : un point par étudiant, rangés de la plus faible note à
   la plus forte. On attrape la ligne plate (une poignée) pour choisir la note prédite pour tous. Chaque erreur
   (note − prédiction) se voit en trait ou en carré, comme dans « erreur ». Le second graphique trace l'erreur
   totale (somme des carrés) pour chaque prédiction possible : une cuvette dont le fond est la moyenne des notes
   (9,7 ; erreur totale 339,4, la même que la droite plate de « Mesurer l'erreur »).
   Défis : trouver la plus petite erreur totale, essayer la médiane, et une prédiction qui fait plus du double.
   Contenu : <div data-widget="modele" data-config='{"id": "modele-nul"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const Y0 = 0, Y1 = 20;
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  const clamp = v => Math.min(Y1, Math.max(Y0, v));

  W.modele = function (racine, cfg) {
    const el = W.svg;
    const NOTES = W.droiteDonnees.DONNEES.map(p => p[1]).sort((x, y) => x - y);
    const N = NOTES.length, MOY = W.droiteDonnees.moyenne;
    const MED = (NOTES[N / 2 - 1] + NOTES[N / 2]) / 2;
    const SS = c => NOTES.reduce((s, n) => s + (n - c) ** 2, 0);
    const MIN = SS(MOY), HAUT = Math.max(SS(Y0), SS(Y1));
    let c = 15, carres = false, touche = false, meilleur = Infinity;
    const fait = { min: false, med: false, double: false };

    const DEFIS = [
      { id: 'min', texte: 'Trouvez la note prédite qui rend l’erreur totale la plus petite possible.', test: () => fait.min },
      { id: 'med', texte: `Placez la ligne sur la médiane des notes, ${f1(MED)}. Fait-elle mieux que votre meilleure valeur ?`, test: () => fait.med },
      { id: 'double', texte: 'Trouvez une prédiction dont l’erreur totale dépasse le double de la plus petite.', test: () => fait.double }
    ];

    racine.classList.add('w-tir', 'w-dr', 'w-er');   // mêmes points, poignées et erreurs que « droite » et « erreur »
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-v">Erreur de chaque étudiant</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-v">
            <button type="button" role="radio" data-forme="0" aria-checked="true">En traits</button>
            <button type="button" role="radio" data-forme="1" aria-checked="false">En carrés</button>
          </div>
        </div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">Un point par étudiant, rangés par note · violet : la note prédite pour tous · orange : les erreurs</p><svg class="w-svg" data-g="1" role="group" aria-label="Graphique : les notes des 30 étudiants, la prédiction et les erreurs"></svg></div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Note prédite<span class="bascule">la même pour tous</span></span><span class="indice-val" data-v="c"></span></div>
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Erreur totale<span class="bascule">somme des carrés</span></span><span class="indice-val" data-v="ss"></span></div>
        <div class="indice tir-ind" data-k="mediane"><span class="indice-tete"><span class="pastille"></span>Votre meilleure<span class="bascule">erreur totale</span></span><span class="indice-val" data-v="best"></span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">Erreur totale selon la note prédite</p><svg class="w-svg" data-g="2" role="img" aria-label="Courbe de l'erreur totale selon la note prédite pour tous"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const svg = racine.querySelector('[data-g="1"]'), svg2 = racine.querySelector('[data-g="2"]');
    const verdict = racine.querySelector('.qt-verdict');
    const G = W.infGraphe([svg], { min: 0, max: N + 1, etiquettes: 0, hPlot: g => (g.etroit ? 200 : 250) });
    const G2 = W.infGraphe([svg2], { min: Y0, max: Y1, etiquettes: 0, hPlot: g => (g.etroit ? 110 : 140) });
    const Y = v => G.yAxe - (clamp(v) - Y0) / (Y1 - Y0) * G.hPlot;
    const Y2 = v => G2.yAxe - v / HAUT * G2.hPlot;
    const set = (k, t) => { racine.querySelector(`[data-v="${k}"]`).textContent = t; };
    const bouger = (cle, v) => { c = Math.round(clamp(v) * 10) / 10; touche = true; dessiner(); };

    function dessiner() {
      const foc = svg.contains(document.activeElement);
      svg.textContent = '';
      for (let v = 5; v < Y1; v += 5) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(v), y2: Y(v) }, svg);
        el('text', { class: 'axe-lib en-yl en-yr', x: G.px + G.pw - 2, y: Y(v) - 4 }, svg).textContent = v;
      }
      el('line', { class: 'axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: G.yAxe, y2: G.yAxe }, svg);
      el('text', { class: 'axe-lib tir-unite', x: G.px + G.pw / 2, y: G.yAxe + 26 }, svg).textContent = 'les 30 étudiants, de la plus faible note à la plus forte';
      NOTES.forEach((n, i) => {
        const x = G.X(i + 1), y1 = Y(n), y2 = Y(c), s = Math.abs(y1 - y2);
        if (carres) el('rect', { class: 'er-carre', x: i < N / 2 ? x : x - s, y: Math.min(y1, y2), width: s, height: s }, svg);   // à droite, les carrés partent vers la gauche pour rester dans le cadre
        else el('line', { class: 'er-trait', x1: x, x2: x, y1, y2 }, svg);
      });
      NOTES.forEach((n, i) => el('circle', { class: 'dr-pt', cx: G.X(i + 1), cy: Y(n), r: 4.5 }, svg));
      el('line', { class: 'dr-droite', x1: G.X(0), y1: Y(c), x2: G.X(N + 1), y2: Y(c) }, svg);
      W.drPoignee(svg, G.X(0.5), Y(c), 'c', 'Note prédite pour tous', c, Y0, Y1);
      if (foc) svg.querySelector('[data-h="c"]').focus();

      // La cuvette : erreur totale pour chaque prédiction de 0 à 20.
      svg2.textContent = '';
      W.infAxe(svg2, G2, { pas: 1, pasLib: 5, nom: 'note prédite pour tous', fmt: String });
      let d = '';
      for (let v = Y0; v <= Y1 + 1e-9; v += 0.25) d += `${d ? 'L' : 'M'}${G2.X(v).toFixed(1)} ${Y2(SS(v)).toFixed(1)}`;
      el('path', { class: 'mo-courbe', d }, svg2);
      const t = SS(c);
      el('line', { class: 'dr-lecture', x1: G2.X(c), x2: G2.X(c), y1: G2.yAxe, y2: Y2(t) }, svg2);
      el('circle', { class: 'en-now', cx: G2.X(c), cy: Y2(t), r: 6 }, svg2);

      if (touche) meilleur = Math.min(meilleur, t);
      set('c', f1(c));
      set('ss', f1(t));
      set('best', meilleur < Infinity ? f1(meilleur) : '—');
      const auFond = Math.abs(c - MOY) <= 0.05;
      let v;
      if (!touche) v = `Pour l'instant, la ligne prédit 15 pour tout le monde, et l'erreur totale vaut <strong>${f1(t)}</strong>. Attrapez le point violet et cherchez la note prédite qui se trompe le moins. Regardez la courbe du dessous en même temps.`;
      else if (auFond) v = `Vous êtes au fond de la cuvette. Prédire <strong>${f1(c)}</strong> pour tous donne une erreur totale de <strong>${f1(t)}</strong>, et aucune autre valeur ne fait mieux. C'est la <strong>moyenne</strong> des 30 notes. Quand l'erreur se mesure par la somme des carrés, la meilleure prédiction unique est toujours la moyenne.`;
      else if (Math.abs(c - MED) < 0.05) v = `C'est la médiane des notes. L'erreur totale vaut ${f1(t)}, un peu plus que le minimum. Avec la somme des carrés, la médiane n'est pas la meilleure prédiction unique.`;
      else v = `L'erreur totale vaut <strong>${f1(t)}</strong>. ${c > MOY ? 'Vous prédisez trop haut pour la plupart des étudiants. Descendez.' : 'Vous prédisez trop bas pour la plupart des étudiants. Montez.'}`;
      verdict.innerHTML = v;
      if (touche && auFond) fait.min = true;
      if (touche && Math.abs(c - MED) < 0.05) fait.med = true;
      if (touche && t > 2 * MIN) fait.double = true;
      majDefis();
    }

    W.drEcouter(svg, G, py => Y0 + (G.yAxe - py) / G.hPlot * (Y1 - Y0), () => c, bouger, 0.1);
    racine.addEventListener('click', ev => {
      const f = ev.target.closest('[data-forme]');
      if (!f) return;
      carres = f.dataset.forme === '1';
      f.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === f)));
      dessiner();
    });

    G2.suivre(() => {});
    G.suivre(dessiner);
  };
})();
