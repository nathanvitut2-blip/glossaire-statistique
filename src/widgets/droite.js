/* « droite » : une droite qui prédit. 30 étudiants inventés (W.alea(5)) : heures de sommeil la veille (4,5 à 9,5 h)
   et note à l'examen sur 20, un point noir par étudiant. La droite se règle en attrapant ses deux poignées sur le
   graphique (aux extrémités des données, 4,5 h et 9,5 h), à la souris, au doigt ou aux flèches du clavier. Quatre
   nouveaux étudiants, Léa 6 h, Samir 7,5 h, Inès 9 h et Tom 3 h, n'ont pas encore passé l'examen : la droite
   donne leur note prédite. Tom dort moins que tous les étudiants de l'étude, la droite extrapole et le texte prévient.
   Droite plate = la moyenne des notes (9,7), c'est le modèle 1 de « Un test compare deux modèles ».
   Droite au plus près des points (moindres carrés, calculée ici) : pente 1,48, note = −1,03 + 1,48 × heures,
   prédictions 7,8 (Léa), 10,0 (Samir), 12,3 (Inès), 3,4 (Tom). Pas d'erreur totale ici : elle vient avec
   « Mesurer l'erreur ».
   Défis : une droite plate, une droite réglée à la main près de la meilleure (pente à 0,25 près, prédiction pour
   Samir à 1 point près), une droite qui prédit moins pour Inès que pour Léa.
   Contenu : <div data-widget="droite" data-config='{"id": "droite-sommeil"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const X0 = 3, X1 = 11, Y0 = 0, Y1 = 20, A = 4.5, B = 9.5;
  const NOUVEAUX = [['Tom', 3], ['Léa', 6], ['Samir', 7.5], ['Inès', 9]];
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  const signe = v => (v < 0 ? '−' : '+') + f1(Math.abs(v));

  const r = W.alea(5);
  const DONNEES = Array.from({ length: 30 }, () => {
    const x = Math.round((4.5 + 5 * r()) * 10) / 10;
    return [x, Math.min(19.5, Math.max(1, Math.round((6 + 1.5 * (x - 4.5) + 2.1 * W.gauss(r)) * 2) / 2))];
  });
  const mx = W.infMoyenne(DONNEES.map(p => p[0])), my = W.infMoyenne(DONNEES.map(p => p[1]));
  const PENTE = DONNEES.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / DONNEES.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  const ORIGINE = my - PENTE * mx;
  W.droiteDonnees = { DONNEES, moyenne: my, PENTE, ORIGINE };   // réutilisé par « erreur »
  const clamp = v => Math.min(Y1, Math.max(Y0, v));

  // Poignées violettes à attraper (souris, doigt, flèches du clavier), partagées par « droite », « erreur » et
  // « indicatrice ». drPoignee dessine une poignée ; drEcouter suit le glisser : versValeur(y en px) donne la
  // valeur visée, valeur(cle) la valeur actuelle, bouger(cle, v) applique et redessine. Avec horiz = true
  // (« cloche », « estime-ecart »), la poignée glisse de gauche à droite et versValeur reçoit x en px.
  W.drPoignee = function (svg, x, cy, cle, nom, val, min, max, horiz) {
    const g = W.svg('g', { class: 'dr-poignee' + (horiz ? ' dr-h' : ''), 'data-h': cle, tabindex: 0, role: 'slider', 'aria-label': nom, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': val }, svg);
    W.svg('circle', { class: 'dr-zone', cx: x, cy, r: 22 }, g);
    W.svg('circle', { class: 'dr-bouton', cx: x, cy, r: 10 }, g);
    W.svg('path', { class: 'dr-fleches', d: horiz
      ? `M${x - 2.5} ${cy - 3.5}L${x - 6} ${cy}L${x - 2.5} ${cy + 3.5}M${x + 2.5} ${cy - 3.5}L${x + 6} ${cy}L${x + 2.5} ${cy + 3.5}`
      : `M${x - 3.5} ${cy - 2.5}L${x} ${cy - 6}L${x + 3.5} ${cy - 2.5}M${x - 3.5} ${cy + 2.5}L${x} ${cy + 6}L${x + 3.5} ${cy + 2.5}` }, g);
    return g;
  };
  W.drEcouter = function (svg, G, versValeur, valeur, bouger, pas, horiz) {
    let prise = null;
    svg.addEventListener('pointerdown', ev => {
      const h = ev.target.closest('[data-h]');
      if (!h) return;
      ev.preventDefault();
      prise = h.dataset.h;
      h.focus();
    });
    window.addEventListener('pointermove', ev => {
      if (!prise) return;
      const r = svg.getBoundingClientRect();
      bouger(prise, versValeur(horiz ? (ev.clientX - r.left) * (G.w / r.width) : (ev.clientY - r.top) * (G.h / r.height)));
    });
    window.addEventListener('pointerup', () => { prise = null; });
    svg.addEventListener('keydown', ev => {
      const p = typeof pas === 'function' ? pas() : pas, h = ev.target.closest('[data-h]'), d = { ArrowUp: p, ArrowRight: p, ArrowDown: -p, ArrowLeft: -p }[ev.key];
      if (!h || !d) return;
      ev.preventDefault();
      bouger(h.dataset.h, valeur(h.dataset.h) + d);
    });
  };

  // Bornes en x de la partie visible de la droite f entre x0 et x1, quand ses valeurs restent entre lo et hi.
  // Sans elle, les bouts de la droite étaient ramenés au bord du graphique et la droite ne passait plus par les poignées.
  W.drVisible = function (x0, x1, f, lo, hi) {
    const m = (f(x1) - f(x0)) / (x1 - x0);
    if (!m) return [x0, x1];
    const xa = x0 + (lo - f(x0)) / m, xb = x0 + (hi - f(x0)) / m;
    return [Math.max(x0, Math.min(xa, xb)), Math.min(x1, Math.max(xa, xb))];
  };

  W.droite = function (racine, cfg) {
    const el = W.svg;
    let a = my, b = my, touche = false;   // notes prédites pour 4,5 h et 9,5 h (les poignées)
    const fait = { plate: false, proche: false, inverse: false };
    const pente = () => (b - a) / (B - A);
    const pred = h => a + pente() * (h - A);
    const origine = () => pred(0);

    const DEFIS = [
      { id: 'plate', texte: 'Posez une droite plate. Que prédit-elle pour Léa, et pour Inès ?', test: () => fait.plate },
      { id: 'proche', texte: 'Placez la droite à la main au plus près des points, puis vérifiez avec le bouton « Droite au plus près ».', test: () => fait.proche },
      { id: 'inverse', texte: 'Trouvez une droite qui prédit une note plus basse pour Inès que pour Léa, alors qu’elle dort plus. Que veut dire sa pente ?', test: () => fait.inverse }
    ];

    racine.classList.add('w-tir', 'w-dr');
    racine.innerHTML = `
      <div class="qt-reglages">
        <button type="button" class="btn secondaire" data-plate>Droite plate</button>
        <button type="button" class="btn secondaire" data-proche>Droite au plus près</button>
      </div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Pente de votre droite<span class="bascule">points par heure de sommeil en plus</span></span><span class="indice-val" data-v="pente"></span></div>
        <div class="indice tir-ind" data-k="mediane"><span class="indice-tete"><span class="pastille"></span>Note moyenne des 30 étudiants</span><span class="indice-val">${f1(my)}</span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre" data-v="equation"></p><svg class="w-svg" role="group" aria-label="Graphique : les 30 étudiants et la droite"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-bas">
        <div class="w-carte dr-pred"><h3>Notes prédites pour quatre nouveaux étudiants</h3><p class="w-expl">Ils n'ont pas encore passé l'examen. La droite donne la note que l'on attend.</p><ul></ul></div>
        <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>
      </div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const svg = racine.querySelector('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const G = W.infGraphe([svg], { min: X0, max: X1, etiquettes: 1, hPlot: g => (g.etroit ? 200 : 250) });
    const Y = v => G.yAxe - (clamp(v) - Y0) / (Y1 - Y0) * G.hPlot;
    const set = (v, t) => { racine.querySelector(`[data-v="${v}"]`).textContent = t; };
    const bouger = (cle, v) => {
      v = Math.round(clamp(v) * 10) / 10;
      if (cle === 'a') a = v; else b = v;
      touche = true;
      if (Math.abs(pente() - PENTE) <= 0.25 && Math.abs(pred(7.5) - (ORIGINE + PENTE * 7.5)) <= 1) fait.proche = true;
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
      DONNEES.forEach(p => el('circle', { class: 'dr-pt', cx: G.X(p[0]), cy: Y(p[1]), r: 4.5 }, svg));
      const [va, vb] = W.drVisible(X0, X1, pred, Y0, Y1);
      el('line', { class: 'dr-droite', x1: G.X(va), y1: Y(pred(va)), x2: G.X(vb), y2: Y(pred(vb)) }, svg);
      NOUVEAUX.forEach(([nom, h]) => {
        const cx = G.X(h), cy = Y(pred(h));
        el('line', { class: 'dr-lecture', x1: cx, x2: cx, y1: G.yAxe, y2: cy }, svg);
        el('circle', { class: 'en-now', cx, cy, r: 6 }, svg);
        el('text', { class: 'axe-lib dr-lib', x: cx, y: Math.min(cy, G.yAxe - 14) - 11 }, svg).textContent = nom;
      });
      [['a', A], ['b', B]].forEach(([cle, h]) => W.drPoignee(svg, G.X(h), Y(cle === 'a' ? a : b), cle, `Droite à ${f1(h)} h de sommeil, note prédite`, cle === 'a' ? a : b, 0, 20));
      if (foc) svg.querySelector(`[data-h="${foc}"]`).focus();

      const pe = pente(), plate = Math.abs(pe) < 0.05;
      set('pente', signe(pe));
      set('equation', `Un point par étudiant déjà noté · droite : note prédite = ${f1(origine())} ${pe < 0 ? '−' : '+'} ${f1(Math.abs(pe))} × heures`);
      racine.querySelector('.dr-pred ul').innerHTML = NOUVEAUX.map(([nom, h]) => `<li><span><b>${nom}</b> a dormi ${f1(h).replace(',0', '')}&nbsp;h</span><strong>${f1(pred(h))}</strong>${h < 4.5 ? '<small>moins que tous les étudiants de l\'étude</small>' : ''}</li>`).join('');

      const lea = pred(6), ines = pred(9);
      let t;
      if (!touche) t = 'Votre droite est plate, elle donne la même note à tout le monde. Attrapez un des deux points violets et déplacez-le vers le haut ou vers le bas.';
      else if (plate) t = `La droite est plate. Elle prédit la même note, <strong>${f1(a)}</strong>, pour Léa comme pour Inès. C'est la moyenne : le modèle 1 de la notion « Un test compare deux modèles », qui ne tient pas compte du sommeil.`;
      else if (pe < 0) t = `La pente est négative. Votre droite prédit une note plus basse pour Inès (${f1(ines)}) que pour Léa (${f1(lea)}), alors qu'elle dort plus. Les points montent plutôt vers la droite, et cette droite ne les suit pas.`;
      else t = `Chaque heure de sommeil en plus fait monter la note prédite de <strong>${f1(pe)} point</strong>. Léa, qui a dormi 6 h, a une note prédite de ${f1(lea)}, et Inès, qui a dormi 9 h, de ${f1(ines)}.`;
      if (touche && !plate && Math.abs(pe - PENTE) > 0.5) t += ' La droite ne passe pas encore au plus près des points. Essayez de suivre leur direction.';
      if (pred(3) < 0 || pred(3) > 20) t += ' Pour Tom, la note prédite est même impossible.';
      verdict.innerHTML = t;
      if (plate && touche) fait.plate = true;
      if (pe < -0.05 && ines < lea) fait.inverse = true;
      majDefis();
    }

    W.drEcouter(svg, G, py => Y0 + (G.yAxe - py) / G.hPlot * (Y1 - Y0), cle => (cle === 'a' ? a : b), bouger, 0.5);
    racine.addEventListener('click', ev => {
      if (ev.target.closest('[data-plate]')) a = b = my;
      else if (ev.target.closest('[data-proche]')) { a = ORIGINE + PENTE * A; b = ORIGINE + PENTE * B; }
      else return;
      touche = true;
      dessiner();
    });

    G.suivre(dessiner);
  };
})();
