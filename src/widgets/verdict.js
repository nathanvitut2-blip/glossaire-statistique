/* « verdict » : quel modèle retenir ? Quatre chercheurs ont chacun une étude de deux groupes de 20 et une baisse
   d'erreur quand on tient compte du groupe (modèle 2 contre modèle 1). Pour chacun, le graphique montre 1 000
   baisses d'erreur simulées quand le hasard seul joue (aucune différence dans la population), la zone violette
   des 95 % les plus petites, et la baisse observée. On rend son verdict, puis le graphique révèle combien de
   baisses simulées vont au moins aussi loin (la p-valeur estimée).
   Sous le hasard seul, avec deux groupes, la baisse vaut et² × z², z normal : elle ne dépend pas de la taille
   des groupes, seulement de l'écart-type « et » du sommeil d'un étudiant à l'autre. Simulation à graine fixe.
   Cas de la page : Hugo et 1,15, baisse 8,1 (l'étude des écrans, p ≈ 0,013) ; Inès 1,15, 0,9 (p ≈ 0,41) ;
   Malik 1,15, 5,9 (p ≈ 0,035) ; Camille et 2,5, baisse 8,1 comme Hugo (p ≈ 0,26).
   Défis : rendre les quatre verdicts ; quatre verdicts justes ; comparer Hugo et Camille.
   Contenu : <div data-widget="verdict" data-config='{"id": "…", "cas": [{"qui": "Hugo", "texte": "…", "baisse": 8.1, "et": 1.15}]}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const N = 1000;
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const f3 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  W.verdict = function (racine, cfg) {
    const el = W.svg, C = cfg.cas;
    const sims = C.map((c, i) => { const r = W.alea(200 + i); return Array.from({ length: N }, () => c.et * c.et * W.gauss(r) ** 2); });
    const loin = i => sims[i].filter(v => v >= C[i].baisse).length;
    const bon = i => (loin(i) / N <= 0.05 ? 2 : 1);
    const choix = C.map(() => 0);   // 0 : pas encore de verdict, 1 ou 2 : le modèle retenu
    let k = 0;

    const DEFIS = [
      { id: 'tous', texte: 'Rendez un verdict pour les quatre études.', test: () => choix.every(Boolean) },
      { id: 'justes', texte: 'Obtenez quatre verdicts justes.', test: () => choix.every((m, i) => m === bon(i)) },
      { id: 'meme', texte: 'Hugo et Camille ont la même baisse d’erreur. Rendez vos deux verdicts, puis comparez leurs graphiques.', test: () => choix[0] && choix[3] }
    ];

    racine.classList.add('w-tir', 'w-vd');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-c">Étude de…</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-c">${C.map((c, i) =>
            `<button type="button" role="radio" data-cas="${i}" aria-checked="${i === k}">${c.qui}</button>`).join('')}</div>
        </div>
      </div>
      <p class="rd-regle" data-v="texte"></p>
      <div class="w-graphe"><p class="w-graphe-titre">Si le hasard seul jouait : 1 000 études simulées, un point par étude · violet : les 95 % de baisses les plus petites</p><svg class="w-svg" role="img"></svg></div>
      <div class="qt-reglages vd-choix">
        <button type="button" class="btn secondaire" data-modele="1">Je garde le modèle 1, sans les groupes</button>
        <button type="button" class="btn secondaire" data-modele="2">Je retiens le modèle 2, avec les groupes</button>
      </div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-bas">
        <div class="w-carte dr-pred vd-liste"><h3>Vos verdicts</h3><ul></ul></div>
        <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>
      </div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const svg = racine.querySelector('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const G = W.infGraphe([svg], { min: 0, max: 15, etiquettes: 3 });

    function dessiner() {
      const c = C[k], s = sims[k], fait = choix[k], p = loin(k) / N;
      G.max = [15, 30, 60].find(m => m >= 9 * c.et * c.et) || 60;
      svg.textContent = '';
      const p95 = [...s].sort((x, y) => x - y)[Math.ceil(N * 0.95) - 1];
      el('rect', { class: 'tir-zone', x: G.X(0), width: G.X(p95) - G.X(0), y: G.hautLib - 6, height: G.yAxe - G.hautLib + 6 }, svg);
      W.infAxe(svg, G, { pas: G.max / 15, pasLib: G.max / 3, nom: 'baisse de l’erreur totale (h²)', fmt: String });
      const gm = el('g', { class: 'marq' }, svg);
      W.infPoints(svg, G, s, { rMax: 5, classePoint: i => (fait && s[i] >= c.baisse ? 'loin' : '') });
      W.marqueurs(gm, [
        { k: 'mediane', vals: [0], texte: 'Aucune baisse', visible: true },
        { k: 'mode', vals: [p95], texte: `95 % des baisses sous ${f1(p95)}`, visible: true },
        { k: 'moyenne', vals: [c.baisse], texte: `Baisse observée ${f1(c.baisse)} h²`, visible: true }
      ], { X: G.X, yAxe: G.yAxe, w: G.w });
      svg.setAttribute('aria-label', `1 000 baisses d'erreur simulées sans aucune différence. 95 % sont sous ${f1(p95)} h². La baisse observée vaut ${f1(c.baisse)} h².`);
      racine.querySelector('[data-v="texte"]').innerHTML = c.texte;
      racine.querySelectorAll('[data-modele]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.modele === fait)));

      let t;
      if (!fait) t = `La baisse observée de ${c.qui} est-elle rare quand le hasard seul joue ? Regardez où elle tombe par rapport à la zone violette, puis rendez votre verdict.`;
      else {
        const ok = fait === bon(k), n = loin(k);
        t = `${ok ? '<strong>Verdict juste.</strong>' : '<strong>Ce n’est pas le bon verdict.</strong>'} Sur 1 000 études simulées, ${n ? (n === 1 ? 'une seule va' : n.toLocaleString('fr-FR') + ' vont') : 'aucune ne va'} au moins aussi loin que ${f1(c.baisse)} h², soit une p-valeur estimée de ${f3(p)}. `
          + (bon(k) === 2 ? 'C’est sous 0,05. Une baisse pareille est rare avec le seul hasard, donc on retient le modèle avec les groupes.'
            : 'C’est au-dessus de 0,05. Le hasard seul donne souvent une baisse de cette taille, donc on garde le modèle simple. Cela ne prouve pas que les groupes sont identiques.');
        if (k === 3 && choix[0]) t += ' Chez Hugo, la même baisse était rare. Ici, le sommeil varie tellement d’un étudiant à l’autre que le hasard seul produit souvent de grandes baisses.';
      }
      verdict.innerHTML = t;
      racine.querySelector('.vd-liste ul').innerHTML = C.map((x, i) =>
        `<li><span><b>${x.qui}</b> · baisse ${f1(x.baisse)} h²</span><strong>${!choix[i] ? '–' : 'modèle ' + choix[i] + (choix[i] === bon(i) ? ' ✓' : ' ✗')}</strong></li>`).join('');
      majDefis();
    }

    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-cas]'), m = ev.target.closest('[data-modele]');
      if (t) {
        k = +t.dataset.cas;
        t.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === t)));
      } else if (m) choix[k] = +m.dataset.modele;
      else return;
      dessiner();
    });
    G.suivre(dessiner);
  };
})();
