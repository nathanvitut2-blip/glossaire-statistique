/* « indicatrice » : coder un groupe en 0 et 1. Étude des écrans au lit (W.infEtude(0.9)) : 20 étudiants sans écran
   (moyenne 7,3 h) et 20 avec (6,4 h). Chaque groupe reçoit un code, placé en abscisse ; on pose une droite en
   attrapant ses deux poignées, une par groupe (W.drPoignee et W.drEcouter de « droite »).
   La droite au plus près passe par les deux moyennes : pente = écart entre les groupes, ordonnée à l'origine = la
   moyenne du groupe codé 0. Erreur totale 51,5 h², celle du modèle 2 de « deux-modeles » ; droite plate (6,85 h)
   59,6 h², le modèle 1.
   Trois codages : sans 0 / avec 1 (pente −0,9, origine 7,3) ; sans 1 / avec 0 (pente +0,9, origine 6,4) ; sans 1 /
   avec 2 (pente −0,9, origine 8,2, qui ne correspond à aucun groupe). Les prédictions et l'erreur ne changent pas.
   Défis : la meilleure droite posée à la main ; la meilleure droite avec le codage 1/0 ; puis avec le codage 1/2.
   Contenu : <div data-widget="indicatrice" data-config='{"id": "indicatrice-ecrans"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const X0 = -0.5, X1 = 2.5, Y0 = 3.5, Y1 = 10.5, H0 = 4, H1 = 10;   // graphique un peu plus haut que la course des poignées : la droite reste visible au droit des points décalés
  const CODAGES = [{ s: 0, a: 1, lib: '0 et 1' }, { s: 1, a: 0, lib: '1 et 0' }, { s: 1, a: 2, lib: '1 et 2' }];
  const f1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  const f2 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const clamp = v => Math.min(Y1, Math.max(Y0, v));
  const ss = (v, c) => v.reduce((s, x) => s + (x - c) ** 2, 0);

  W.indicatrice = function (racine, cfg) {
    const el = W.svg;
    const { sans, avec } = W.infEtude(0.9);
    const MS = W.infMoyenne(sans), MA = W.infMoyenne(avec), M = W.infMoyenne(sans.concat(avec));
    const PLATE = ss(sans, M) + ss(avec, M), MIN = ss(sans, MS) + ss(avec, MA);
    let ps = M, pa = M, k = 0, touche = false;   // sommeil prédit pour chaque groupe (les poignées)
    const fait = { main: false, signe: false, origine: false };
    const c = () => CODAGES[k];
    const pente = () => (pa - ps) / (c().a - c().s);
    const origine = () => ps - pente() * c().s;
    const pred = x => origine() + pente() * x;
    const total = () => ss(sans, ps) + ss(avec, pa);
    const meilleure = () => Math.abs(ps - MS) < 0.05 && Math.abs(pa - MA) < 0.05;

    const DEFIS = [
      { id: 'main', texte: 'Posez à la main la droite qui se trompe le moins (erreur totale de 51,5).', test: () => fait.main },
      { id: 'signe', texte: 'Passez au codage « 1 et 0 » avec la meilleure droite. Pourquoi la pente change-t-elle de signe ?', test: () => fait.signe },
      { id: 'origine', texte: 'Passez au codage « 1 et 2 » avec la meilleure droite. À quel groupe correspond l’ordonnée à l’origine ?', test: () => fait.origine }
    ];

    racine.classList.add('w-tir', 'w-dr', 'w-ind');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-c">Codes : sans écran, puis écran au lit</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-c">${CODAGES.map((v, i) =>
            `<button type="button" role="radio" data-codage="${i}" aria-checked="${i === k}">${v.lib}</button>`).join('')}</div>
        </div>
        <button type="button" class="btn secondaire" data-plate>Droite plate</button>
        <button type="button" class="btn secondaire" data-proche>Droite au plus près</button>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre" data-v="equation"></p><svg class="w-svg" role="group" aria-label="Graphique : les deux groupes de 20 étudiants et la droite"></svg></div>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Pente<span class="bascule">quand le code augmente de 1</span></span><span class="indice-val" data-v="pente"></span></div>
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Ordonnée à l'origine<span class="bascule">sommeil prédit pour le code 0</span></span><span class="indice-val" data-v="origine"></span></div>
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Erreur totale<span class="bascule">droite plate : ${f1(PLATE)}</span></span><span class="indice-val" data-v="total"></span></div>
      </div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const svg = racine.querySelector('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const G = W.infGraphe([svg], { min: X0, max: X1, etiquettes: 0, hPlot: g => (g.etroit ? 210 : 260) });
    const Y = v => G.yAxe - (clamp(v) - Y0) / (Y1 - Y0) * G.hPlot;
    const set = (v, t) => { racine.querySelector(`[data-v="${v}"]`).textContent = t; };
    const bouger = (cle, v) => {
      v = Math.round(Math.min(H1, Math.max(H0, v)) * 10) / 10;
      if (cle === 's') ps = v; else pa = v;
      touche = true;
      if (meilleure()) fait.main = true;
      dessiner();
    };

    function dessiner() {
      const foc = svg.contains(document.activeElement) ? document.activeElement.dataset.h : null;
      svg.textContent = '';
      for (let v = 5; v <= 10; v++) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(v), y2: Y(v) }, svg);
        el('text', { class: 'axe-lib en-yl', x: G.px + 2, y: Y(v) - 4 }, svg).textContent = v + ' h';
      }
      el('line', { class: 'axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: G.yAxe, y2: G.yAxe }, svg);
      [0, 1, 2].forEach(v => {
        el('line', { class: 'axe-tick', x1: G.X(v), x2: G.X(v), y1: G.yAxe, y2: G.yAxe + 6 }, svg);
        el('text', { class: 'axe-lib', x: G.X(v), y: G.yAxe + 21 }, svg).textContent = v;
      });
      const groupes = [{ cle: 's', nom: 'Sans écran', classe: 'gx-aucune', v: sans, code: c().s, p: ps },
        { cle: 'a', nom: 'Écran au lit', classe: 'gx-classique', v: avec, code: c().a, p: pa }];
      groupes.forEach(g => {
        const x0 = G.X(g.code);
        el('text', { class: 'axe-lib in-nom ' + g.classe, x: x0, y: G.yAxe + 40 }, svg).textContent = g.nom;
        g.v.forEach((v, i) => {   // colonne de points, légèrement décalés pour ne pas se cacher
          const x = x0 + ((i % 5) - 2) * (G.etroit ? 5 : 8);
          // le trait s'arrête sur la droite, à la hauteur du point décalé, pour ne jamais la traverser
          el('line', { class: 'er-trait', x1: x, x2: x, y1: Y(v), y2: Y(pred(g.code + (x - x0) / G.pw * (X1 - X0))) }, svg);
          el('circle', { class: 'in-pt ' + g.classe, cx: x, cy: Y(v), r: 4.5 }, svg);
        });
      });
      const [va, vb] = W.drVisible(X0, X1, pred, Y0, Y1);
      el('line', { class: 'dr-droite', x1: G.X(va), y1: Y(pred(va)), x2: G.X(vb), y2: Y(pred(vb)) }, svg);
      if (c().s && c().a) {   // aucun groupe au code 0 : on montre où la droite coupe l'axe
        el('circle', { class: 'in-origine', cx: G.X(0), cy: Y(origine()), r: 4 }, svg);
        el('text', { class: 'axe-lib in-orig-lib', x: G.X(0) - 14, y: Y(origine()) + 4 }, svg).textContent = f1(origine());
      }
      groupes.forEach(g => W.drPoignee(svg, G.X(g.code), Y(g.p), g.cle, `Sommeil prédit pour le groupe ${g.nom.toLowerCase()}`, g.p, H0, H1));
      if (foc) svg.querySelector(`[data-h="${foc}"]`).focus();

      const pe = pente(), t = total(), m = meilleure();
      set('pente', (pe < 0 ? '−' : '+') + f1(Math.abs(pe)));
      set('origine', f1(origine()) + ' h');
      set('total', f1(t));
      set('equation', `Un point par étudiant · droite : sommeil prédit = ${f1(origine())} ${pe < 0 ? '−' : '+'} ${f1(Math.abs(pe))} × code`);

      let v;
      if (!touche) v = `La droite est plate. Elle prédit ${f2(M)}&nbsp;h, la moyenne des 40, pour tout le monde. C'est le modèle 1 de la notion « Un test compare deux modèles ». Attrapez les points violets et placez chacun au milieu de son groupe.`;
      else if (m && k === 0) v = `La droite passe par les deux moyennes, ${f1(MS)}&nbsp;h et ${f1(MA)}&nbsp;h. Sa <strong>pente, −0,9, est l'écart entre les groupes</strong>. Son <strong>ordonnée à l'origine, ${f1(MS)}, est la moyenne du groupe codé 0</strong>. Son erreur totale, ${f1(MIN)}, est celle du modèle 2 de « Un test compare deux modèles ». Ce modèle était déjà une droite.`;
      else if (m && k === 1) v = `Avec ce codage, la pente devient <strong>+0,9</strong> et l'ordonnée à l'origine vaut ${f1(MA)}, la moyenne du groupe écran au lit, codé 0 cette fois. Les prédictions et l'erreur totale (${f1(MIN)}) n'ont pas bougé.`;
      else if (m) v = `Avec les codes 1 et 2, la pente reste −0,9, mais l'ordonnée à l'origine vaut <strong>${f1(origine())}</strong>. Aucun groupe n'est codé 0, ce nombre ne correspond donc à personne. Les prédictions et l'erreur totale (${f1(MIN)}) n'ont pas bougé.`;
      else v = `Votre droite prédit ${f1(ps)}&nbsp;h pour les étudiants sans écran et ${f1(pa)}&nbsp;h pour ceux qui en ont un. Son erreur totale est de ${f1(t)}, contre ${f1(PLATE)} pour la droite plate.`
        + (t > PLATE ? ' Elle fait pire que la droite plate.' : ' Placez chaque point violet au milieu de son groupe, c\'est là que l\'erreur est la plus petite.');
      verdict.innerHTML = v;
      if (m && k === 1) fait.signe = true;
      if (m && k === 2) fait.origine = true;
      majDefis();
    }

    W.drEcouter(svg, G, py => Y0 + (G.yAxe - py) / G.hPlot * (Y1 - Y0), cle => (cle === 's' ? ps : pa), bouger, 0.1);
    racine.addEventListener('click', ev => {
      const b = ev.target.closest('[data-codage]');
      if (b) {
        k = +b.dataset.codage;
        b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === b)));
      } else if (ev.target.closest('[data-plate]')) ps = pa = M;
      else if (ev.target.closest('[data-proche]')) { ps = MS; pa = MA; }
      else return;
      if (!b) touche = true;
      dessiner();
    });

    G.suivre(dessiner);
  };
})();
