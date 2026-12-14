/* « regle-droite » : lire une droite en la posant. Chaque personnage donne une règle (« note = 2 + 1,5 × heures »),
   et l'on pose sa droite en attrapant deux poignées violettes (mêmes poignées que « droite » : W.drPoignee,
   W.drEcouter). La poignée de gauche est à x = 0, elle se règle donc sur l'ordonnée à l'origine ; celle de
   droite demande de calculer la prédiction au bout de l'axe, donc d'utiliser la pente.
   Deux modes :
   - « heures » (Une droite qui prédit) : x de 0 à 10 h de sommeil, note de 0 à 20, pas de 0,5 ;
   - « groupes » (Coder un groupe en 0 et 1) : x vaut 0 ou 1 (indicatrice), loyer de 500 à 900 €, pas de 10 €.
     Chaque règle donne alors le nom des deux groupes (« codes »).
   Une règle est réussie quand les deux poignées sont exactement sur la droite de la règle. Défis = les règles.
   Contenu : <div data-widget="regle-droite" data-config='{"id": "…", "mode": "heures", "regles": [{"qui": "Mme Roux",
   "texte": "…", "origine": 4, "pente": 1}]}'></div> (en mode « groupes », chaque règle a aussi "codes": ["…", "…"]). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const MODES = {
    heures: { xb: 10, min: -1, max: 10.4, y0: 0, y1: 20, pas: 0.5, grille: 5, unite: '', par: 'point par heure de sommeil', nomX: 'heures de sommeil la veille de l’examen', nom: 'note', predit: 'note prédite' },
    groupes: { xb: 1, min: -0.7, max: 1.7, y0: 500, y1: 900, pas: 10, grille: 100, unite: ' €', par: 'euros entre les deux groupes', nomX: 'code de l’indicatrice', nom: 'loyer', predit: 'loyer prédit' }
  };
  const nb = v => (Math.round(v * 100) / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 }).replace('-', '−');

  W['regle-droite'] = function (racine, cfg) {
    const el = W.svg, M = MODES[cfg.mode] || MODES.heures, R = cfg.regles;
    const milieu = Math.round((M.y0 + M.y1) / 2 / M.pas) * M.pas;
    let k = 0, a = milieu, b = milieu, touche = false;
    const reussies = new Set();
    const cible = () => ({ a: R[k].origine, b: R[k].origine + R[k].pente * M.xb });
    const pente = () => (b - a) / M.xb;
    const pred = x => a + pente() * x;
    const qui = i => (cfg.mode === 'groupes' ? 'l’agence ' : '') + R[i].qui;
    const juste = () => Math.abs(a - cible().a) < 1e-6 && Math.abs(b - cible().b) < 1e-6;
    const clamp = v => Math.min(M.y1, Math.max(M.y0, v));

    racine.classList.add('w-tir', 'w-dr', 'w-rd');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-r">${cfg.mode === 'groupes' ? 'Agence' : 'Règle de…'}</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-r">${R.map((r, i) =>
            `<button type="button" role="radio" data-regle="${i}" aria-checked="${i === k}">${r.qui}</button>`).join('')}</div>
        </div>
      </div>
      <p class="rd-regle"></p>
      <div class="w-indices">
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Ordonnée à l'origine<span class="bascule">de votre droite</span></span><span class="indice-val" data-v="origine"></span></div>
        <div class="indice tir-ind" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Pente<span class="bascule">${M.par}</span></span><span class="indice-val" data-v="pente"></span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre" data-v="equation"></p><svg class="w-svg" role="group" aria-label="Graphique : la droite à poser"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'),
      R.map((r, i) => ({ id: 'r' + i, texte: `Posez la droite de ${qui(i)}.`, test: () => reussies.has(i) })), 'defis:' + cfg.id);
    const svg = racine.querySelector('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const G = W.infGraphe([svg], { min: M.min, max: M.max, etiquettes: 0, hPlot: g => (g.etroit ? 210 : 250) });
    const Y = v => G.yAxe - (clamp(v) - M.y0) / (M.y1 - M.y0) * G.hPlot;
    const set = (v, t) => { racine.querySelector(`[data-v="${v}"]`).textContent = t; };
    const avecUnite = v => nb(v) + M.unite;

    function axe() {
      const y = G.yAxe, groupes = cfg.mode === 'groupes';
      el('line', { class: 'axe-ligne', x1: G.px - 8, x2: G.px + G.pw + 8, y1: y, y2: y }, svg);
      (groupes ? [0, 1] : [...Array(11).keys()]).forEach(x => {
        el('line', { class: 'axe-tick', x1: G.X(x), x2: G.X(x), y1: y, y2: y + 6 }, svg);
        el('text', { class: 'axe-lib', x: G.X(x), y: y + 21 }, svg).textContent = groupes ? `${x} · ${R[k].codes[x]}` : x;
      });
      el('text', { class: 'axe-lib tir-unite', x: G.px + G.pw / 2, y: y + 40 }, svg).textContent = M.nomX;
    }

    function dessiner() {
      const foc = svg.contains(document.activeElement) ? document.activeElement.dataset.h : null;
      svg.textContent = '';
      for (let v = M.y0 + M.grille; v < M.y1; v += M.grille) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(v), y2: Y(v) }, svg);
        el('text', { class: 'axe-lib en-yl', x: G.px + 2, y: Y(v) - 4 }, svg).textContent = v;
      }
      axe();
      el('line', { class: 'rd-zero', x1: G.X(0), x2: G.X(0), y1: G.hautLib, y2: G.yAxe }, svg);
      const [va, vb] = W.drVisible(M.min, M.max, pred, M.y0, M.y1);
      el('line', { class: 'dr-droite', x1: G.X(va), y1: Y(pred(va)), x2: G.X(vb), y2: Y(pred(vb)) }, svg);
      [['a', 0], ['b', M.xb]].forEach(([cle, x]) => W.drPoignee(svg, G.X(x), Y(cle === 'a' ? a : b), cle, `Droite pour ${x}${cfg.mode === 'groupes' ? '' : ' h'}, ${M.predit}`, cle === 'a' ? a : b, M.y0, M.y1));
      if (foc) svg.querySelector(`[data-h="${foc}"]`).focus();

      const pe = pente(), r = R[k], c = cible();
      set('origine', avecUnite(a));
      set('pente', (pe < 0 ? '−' : pe > 0 ? '+' : '') + nb(Math.abs(pe)));
      set('equation', `Votre droite : ${M.predit} = ${nb(a)} ${pe < 0 ? '−' : '+'} ${nb(Math.abs(pe))} × ${cfg.mode === 'groupes' ? 'code' : 'heures'}`);
      racine.querySelector('.rd-regle').innerHTML = r.texte;

      let t;
      if (juste()) {
        reussies.add(k);
        if (cfg.mode === 'groupes') t = `C'est la droite de ${qui(k)}. Son ordonnée à l'origine, <strong>${avecUnite(c.a)}</strong>, est le ${M.predit} pour le groupe codé 0, ${r.codes[0].toLowerCase()}. `
          + (r.pente ? `Sa pente, <strong>${nb(r.pente)}</strong>, est l'écart entre les deux groupes. Le groupe codé 1, ${r.codes[1].toLowerCase()}, est donc à ${nb(c.a)} ${r.pente < 0 ? '−' : '+'} ${nb(Math.abs(r.pente))} = ${avecUnite(c.b)}.`
            : 'Sa pente vaut 0, les deux groupes ont le même loyer prédit.');
        else t = `C'est la droite de ${qui(k)}. Elle part de <strong>${nb(c.a)}</strong> pour 0 h, c'est l'ordonnée à l'origine. `
          + (r.pente ? `Elle ${r.pente > 0 ? 'monte' : 'descend'} de <strong>${nb(Math.abs(r.pente))} point</strong> par heure, c'est la pente. Pour 10 h, ${nb(c.a)} ${r.pente < 0 ? '−' : '+'} ${nb(Math.abs(r.pente))} × 10 = ${nb(c.b)}.`
            : 'Sa pente vaut 0, donc la note prédite ne dépend pas du sommeil.');
      } else if (!touche) t = `Attrapez les deux points violets pour poser la droite de ${qui(k)}. Celui de gauche est à ${cfg.mode === 'groupes' ? 'x = 0' : '0 h'}.`;
      else if (Math.abs(a - c.a) > 1e-6) t = `Le point de gauche est à ${cfg.mode === 'groupes' ? 'x = 0' : '0 h'}. Que donne la règle de ${qui(k)} pour ${cfg.mode === 'groupes' ? 'le code 0' : '0 h'} ?`;
      else t = `Le point de gauche est bien placé. Que donne la règle pour ${cfg.mode === 'groupes' ? 'le code 1' : '10 h'} ?`;
      verdict.innerHTML = t;
      majDefis();
    }

    const bouger = (cle, v) => {
      v = Math.round(clamp(v) / M.pas) * M.pas;
      if (cle === 'a') a = v; else b = v;
      touche = true;
      dessiner();
    };
    W.drEcouter(svg, G, py => M.y0 + (G.yAxe - py) / G.hPlot * (M.y1 - M.y0), cle => (cle === 'a' ? a : b), bouger, M.pas);
    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-regle]');
      if (!t || +t.dataset.regle === k) return;
      k = +t.dataset.regle;
      a = b = milieu;
      touche = false;
      t.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === t)));
      dessiner();
    });
    G.suivre(dessiner);
  };
})();
