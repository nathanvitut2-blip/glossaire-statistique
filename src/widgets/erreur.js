/* « erreur » : mesurer l'erreur d'une droite. Mêmes 30 étudiants que « droite » (W.droiteDonnees), mêmes poignées à
   attraper. Chaque étudiant a une erreur, l'écart entre sa note et la note prédite, tracée en trait ou en carré
   (un carré de côté |erreur| : son aire est l'erreur au carré). L'erreur totale additionne ces carrés.
   Référence : la droite plate, qui prédit la moyenne (9,7) pour tous. Son erreur totale vaut 339,4 : c'est la
   variabilité des notes (sa division par 30 donne la variance du chapitre 3, 11,3). Droite au plus près : erreur
   totale 190,3, soit 43,9 % de l'erreur supprimée, c'est le R². Une droite de pente 3 passant par la moyenne fait
   pire que la droite plate (349,0).
   Défis : supprimer au moins 40 % de l'erreur à la main, trouver une droite qui fait pire que la droite plate,
   descendre l'erreur totale à 200 ou moins.
   Contenu : <div data-widget="erreur" data-config='{"id": "erreur-droite"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const X0 = 3, X1 = 11, Y0 = 0, Y1 = 20, A = 4.5, B = 9.5;
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  const clamp = v => Math.min(Y1, Math.max(Y0, v));

  W.erreur = function (racine, cfg) {
    const el = W.svg;
    const { DONNEES, moyenne: my, PENTE, ORIGINE } = W.droiteDonnees;
    const ERR = (a0, b0) => DONNEES.reduce((s, p) => s + (p[1] - a0 - b0 * (p[0] - A)) ** 2, 0);   // droite : a0 à 4,5 h, pente b0
    const PLATE = ERR(my, 0);
    let a = my, b = my, carres = false, touche = false;
    const fait = { quart: false, pire: false, bas: false };
    const pente = () => (b - a) / (B - A);
    const pred = h => a + pente() * (h - A);
    const total = () => ERR(a, pente());

    const DEFIS = [
      { id: 'part', texte: 'Placez la droite à la main pour supprimer au moins 40 % de l’erreur de la droite plate.', test: () => fait.quart },
      { id: 'pire', texte: 'Trouvez une droite qui se trompe plus que la droite plate. Comment est-ce possible ?', test: () => fait.pire },
      { id: 'bas', texte: 'Descendez l’erreur totale à 200 ou moins.', test: () => fait.bas }
    ];

    racine.classList.add('w-tir', 'w-dr', 'w-er');   // w-dr : poignées et points de « droite »
    racine.innerHTML = `
      <div class="qt-reglages">
        <button type="button" class="btn secondaire" data-plate>Droite plate</button>
        <button type="button" class="btn secondaire" data-proche>Droite au plus près</button>
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-v">Erreur de chaque étudiant</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-v">
            <button type="button" role="radio" data-forme="0" aria-checked="true">En traits</button>
            <button type="button" role="radio" data-forme="1" aria-checked="false">En carrés</button>
          </div>
        </div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">Un point par étudiant · orange : son erreur, en trait ou en carré</p><svg class="w-svg" role="group" aria-label="Graphique : les 30 étudiants, la droite et leurs erreurs"></svg></div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="mediane"><span class="indice-tete"><span class="pastille"></span>Droite plate<span class="bascule">erreur totale</span></span><span class="indice-val">${f1(PLATE)}</span></div>
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Votre droite<span class="bascule">erreur totale</span></span><span class="indice-val" data-v="total"></span></div>
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Erreur supprimée<span class="bascule">par rapport à la droite plate</span></span><span class="indice-val" data-v="part"></span></div>
      </div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const svg = racine.querySelector('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const G = W.infGraphe([svg], { min: X0, max: X1, etiquettes: 0, hPlot: g => (g.etroit ? 200 : 250) });
    const Y = v => G.yAxe - (clamp(v) - Y0) / (Y1 - Y0) * G.hPlot;
    const set = (v, t) => { racine.querySelector(`[data-v="${v}"]`).textContent = t; };
    const bouger = (cle, v) => {   // poignées : même principe que « droite »
      v = Math.round(clamp(v) * 10) / 10;
      if (cle === 'a') a = v; else b = v;
      touche = true;
      dessiner();
    };

    function dessiner() {
      const foc = svg.contains(document.activeElement) ? document.activeElement.dataset.h : null;
      svg.textContent = '';
      for (let v = 5; v < Y1; v += 5) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(v), y2: Y(v) }, svg);
        el('text', { class: 'axe-lib en-yl en-yr', x: G.px + G.pw - 2, y: Y(v) - 4 }, svg).textContent = v;
      }
      W.infAxe(svg, G, { pas: 0.5, pasLib: 1, nom: 'heures de sommeil la veille de l’examen', fmt: String });
      DONNEES.forEach(([h, n]) => {
        const x = G.X(h), y1 = Y(n), y2 = Y(pred(h)), c = Math.abs(y1 - y2);
        if (carres) el('rect', { class: 'er-carre', x, y: Math.min(y1, y2), width: c, height: c }, svg);
        else el('line', { class: 'er-trait', x1: x, x2: x, y1, y2 }, svg);
      });
      DONNEES.forEach(p => el('circle', { class: 'dr-pt', cx: G.X(p[0]), cy: Y(p[1]), r: 4.5 }, svg));
      const [va, vb] = W.drVisible(X0, X1, pred, Y0, Y1);
      el('line', { class: 'dr-droite', x1: G.X(va), y1: Y(pred(va)), x2: G.X(vb), y2: Y(pred(vb)) }, svg);
      [['a', A], ['b', B]].forEach(([cle, h]) => W.drPoignee(svg, G.X(h), Y(cle === 'a' ? a : b), cle, `Droite à ${f1(h)} h de sommeil, note prédite`, cle === 'a' ? a : b, 0, 20));
      if (foc) svg.querySelector(`[data-h="${foc}"]`).focus();

      const t = total(), part = 1 - t / PLATE, pe = pente();
      set('total', f1(t));
      set('part', Math.round(part * 100).toLocaleString('fr-FR').replace('-', '−') + ' %');
      const proche = Math.abs(t - ERR(ORIGINE + PENTE * A, PENTE)) < 0.5;
      let v;
      if (!touche) v = `La droite plate se trompe de ${f1(PLATE)} au total, c'est le point de départ. Attrapez les points violets et faites baisser l'erreur totale. Basculez en carrés pour voir l'aire que chaque erreur représente.`;
      else if (t > PLATE + 0.05) v = `Votre droite se trompe <strong>plus que la droite plate</strong> (${f1(t)} contre ${f1(PLATE)}). Une pente trop forte ou dans le mauvais sens peut faire pire que de prédire la moyenne pour tout le monde.`;
      else if (proche) v = `C'est la droite qui rend l'erreur totale la plus petite possible, <strong>${f1(t)}</strong>. Aucune autre droite ne fait mieux. Elle supprime ${Math.round(part * 100)} % de l’erreur de la droite plate. Autrement dit, <strong>${Math.round(part * 100)} % de la variabilité des notes est liée au sommeil</strong>. Le reste tient à d’autres facteurs, que la droite ne contient pas, au hasard et aux erreurs de mesure.`;
      else v = `L'erreur totale est de <strong>${f1(t)}</strong>, contre ${f1(PLATE)} pour la droite plate. Vous en supprimez ${Math.round(part * 100)} %.` + (part < 0.4 ? ' On peut faire mieux : suivez la direction des points.' : ' Vous êtes proche du mieux possible, cherchez encore.');
      verdict.innerHTML = v;
      if (touche && part >= 0.4) fait.quart = true;
      if (touche && t > PLATE + 0.05) fait.pire = true;
      if (touche && t <= 200) fait.bas = true;
      majDefis();
    }

    W.drEcouter(svg, G, py => Y0 + (G.yAxe - py) / G.hPlot * (Y1 - Y0), cle => (cle === 'a' ? a : b), bouger, 0.5);
    racine.addEventListener('click', ev => {
      const f = ev.target.closest('[data-forme]');
      if (f) {
        carres = f.dataset.forme === '1';
        f.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === f)));
      } else if (ev.target.closest('[data-plate]')) a = b = my;
      else if (ev.target.closest('[data-proche]')) { a = ORIGINE + PENTE * A; b = ORIGINE + PENTE * B; }
      else return;
      touche = true;
      dessiner();
    });

    G.suivre(dessiner);
  };
})();
