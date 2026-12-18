/* « pre » : combien d'erreur en moins ? Trois études, chacune avec son modèle compact (la moyenne pour tous, tirets
   sarcelle) et son modèle augmenté (la droite, violet). Sous le nuage, une barre représente l'erreur totale du modèle
   compact. On fait glisser la poignée là où l'on pense que s'arrête l'erreur du modèle augmenté, puis on vérifie.
   PRE = (erreur compact − erreur augmenté) / erreur compact.
   Études : sommeil et note (W.droiteDonnees : 339,4 → 190,3, PRE 0,439, le R² de la régression) ; écran au lit
   (W.infEtude(0.9), groupes codés 0 et 1 : 59,6 → 51,5, PRE 0,136, le R² de jamovi) ; pointure et note (mêmes 30 notes,
   pointures tirées sans lien avec la note, graine 26 : PRE 0,021, jamais exactement 0).
   Défis : trois estimations à moins de 10 points ; comparer sommeil et pointure ; vérifier que PRE = R².
   Contenu : <div data-widget="pre" data-config='{"id": "pre-trois"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  const pc = v => Math.round(v * 100) + ' %';

  function ajuster(xs, ys) {
    const n = xs.length, mx = W.infMoyenne(xs), my = W.infMoyenne(ys);
    const b = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), a = my - b * mx;
    const c = ys.reduce((s, y) => s + (y - my) ** 2, 0), e = ys.reduce((s, y, i) => s + (y - a - b * xs[i]) ** 2, 0);
    return { xs, ys, n, my, a, b, c, e, pre: (c - e) / c };
  }

  function etudes() {
    const D = W.droiteDonnees.DONNEES, notes = D.map(d => d[1]);
    const q = W.alea(26), pointures = notes.map(() => Math.round((39 + 2.2 * W.gauss(q)) * 2) / 2);
    const { sans, avec } = W.infEtude(0.9), r = W.alea(3);
    const ec = ajuster(sans.map(() => 0).concat(avec.map(() => 1)), sans.concat(avec));
    ec.dx = ec.xs.map(() => (r() - 0.5) * 0.36);   // décalage des points autour de 0 et de 1, pour les voir tous
    return [
      Object.assign(ajuster(D.map(d => d[0]), notes), { nom: 'Sommeil et note', vd: 'note', vi: 'heures', min: 4, max: 10, y: [0, 20], pas: 0.5, lib: 1, axe: 'heures de sommeil · note sur 20', unite: '' }),
      Object.assign(ec, { nom: 'Écran au lit', vd: 'sommeil', vi: 'écran', min: -1, max: 2, y: [4, 10], pas: 1, lib: 1, axe: 'écran au lit (0 : non, 1 : oui) · heures de sommeil', unite: ' h²', dec: 2 }),
      Object.assign(ajuster(pointures, notes), { nom: 'Pointure et note', vd: 'note', vi: 'pointure', min: 34, max: 45, y: [0, 20], pas: 1, lib: 2, axe: 'pointure · note sur 20', unite: '' })
    ];
  }

  W.pre = function (racine, cfg) {
    const el = W.svg, E = etudes();
    let k = 0;
    const devine = E.map(() => 0.8), verifie = E.map(() => false);
    const proche = i => verifie[i] && Math.abs((1 - devine[i]) - E[i].pre) <= 0.1;

    const DEFIS = [
      { id: 'trois', texte: 'Pour les trois études, estimez la PRE à moins de 10 points près.', test: () => E.every((_, i) => proche(i)) },
      { id: 'zero', texte: 'Vérifiez l’étude « Pointure et note ». Pourquoi sa PRE n’est-elle pas exactement 0 ?', test: () => verifie[2] },
      { id: 'r2', texte: 'Vérifiez l’étude « Écran au lit » et comparez sa PRE au R² de jamovi, 0,136.', test: () => verifie[1] }
    ];

    racine.classList.add('w-tir', 'w-dr', 'w-pre');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe">
          <span class="ec-k" id="${cfg.id}-e">Étude</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-e">${E.map((e, i) =>
            `<button type="button" role="radio" data-etude="${i}" aria-checked="${i === k}">${e.nom}</button>`).join('')}</div>
        </div>
      </div>
      <p class="rd-regle" data-v="modeles"></p>
      <div class="w-graphe"><p class="w-graphe-titre">Un point par personne · tirets : le modèle compact · violet : le modèle augmenté</p><svg class="w-svg" role="img"></svg></div>
      <div class="w-graphe"><p class="w-graphe-titre">La barre entière : l’erreur totale du modèle compact · glissez la poignée là où s’arrête l’erreur du modèle augmenté</p><svg class="w-svg" role="img"></svg></div>
      <div class="qt-reglages"><button type="button" class="btn primaire" data-verifier>Vérifier</button></div>
      <div class="w-indices">
        <div class="indice" data-k="mediane"><span class="indice-tete"><span class="pastille"></span>Erreur du compact</span><span class="indice-val" data-v="c"></span></div>
        <div class="indice" data-k="mode"><span class="indice-tete"><span class="pastille"></span>Erreur de l’augmenté</span><span class="indice-val" data-v="e"></span></div>
        <div class="indice" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>PRE</span><span class="indice-val" data-v="pre"></span></div>
      </div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const [s1, s2] = racine.querySelectorAll('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const G = W.infGraphe([s1], { min: 4, max: 10, etiquettes: 0, hPlot: g => (g.etroit ? 180 : 220) });
    const G2 = W.infGraphe([s2], { min: 0, max: 1, etiquettes: 1, hPlot: 44 });
    const set = (c, t) => { racine.querySelector(`[data-v="${c}"]`).innerHTML = t; };

    function nuage() {
      const e = E[k], [y0, y1] = e.y, Y = v => G.yAxe - (Math.min(y1, Math.max(y0, v)) - y0) / (y1 - y0) * G.hPlot;
      Object.assign(G, { min: e.min, max: e.max });
      s1.textContent = '';
      for (let v = y0 + (y1 - y0) / 4; v < y1; v += (y1 - y0) / 4) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(v), y2: Y(v) }, s1);
        el('text', { class: 'axe-lib en-yl en-yr', x: G.px + G.pw - 2, y: Y(v) - 4 }, s1).textContent = String(v).replace('.', ',');
      }
      W.infAxe(s1, G, { pas: e.pas, pasLib: e.lib, nom: e.axe, fmt: v => (e.dx && (v < 0 || v > 1) ? '' : String(v).replace('.', ',')) });
      el('line', { class: 'pre-compact', x1: G.px, x2: G.px + G.pw, y1: Y(e.my), y2: Y(e.my) }, s1);
      e.xs.forEach((x, i) => el('circle', { class: 'dr-pt', cx: G.X(x + (e.dx ? e.dx[i] : 0)), cy: Y(e.ys[i]), r: 3.5 }, s1));
      const f = x => e.a + e.b * x, [va, vb] = W.drVisible(e.min, e.max, f, y0, y1);
      el('line', { class: 'dr-droite', x1: G.X(va), y1: Y(f(va)), x2: G.X(vb), y2: Y(f(vb)) }, s1);
      s1.setAttribute('aria-label', `${e.nom}, ${e.n} personnes. Modèle compact ${f1(e.my)} pour tous, modèle augmenté ${f1(e.a)} + ${f1(e.b)} × ${e.vi}.`);
    }

    function barre() {
      const e = E[k], g = devine[k], y = G2.hautLib, h = G2.hPlot - 8;
      s2.textContent = '';
      el('rect', { class: 'pre-tout', x: G2.X(0), y, width: G2.pw, height: h, rx: 8 }, s2);
      el('rect', { class: 'pre-reste', x: G2.X(0), y, width: G2.X(g) - G2.X(0), height: h, rx: 8 }, s2);
      W.infAxe(s2, G2, { pas: 0.1, pasLib: 0.5, nom: 'part de l’erreur du modèle compact', fmt: v => pc(v) });
      if (verifie[k]) W.marqueurs(el('g', { class: 'marq' }, s2), [{ k: 'mode', vals: [e.e / e.c], texte: `Erreur de l’augmenté : ${pc(e.e / e.c)}`, visible: true }], { X: G2.X, yAxe: G2.yAxe, w: G2.w });
      W.drPoignee(s2, G2.X(g), y + h / 2, 'g', 'Erreur du modèle augmenté, en part de l’erreur du compact', Math.round(g * 100), 0, 100, true);
      s2.setAttribute('aria-label', `Votre estimation. L’erreur du modèle augmenté vaut ${pc(g)} de celle du compact, soit une PRE de ${pc(1 - g)}.`);
    }

    function textes() {
      const e = E[k], g = devine[k], u = e.unite, fm = v => v.toLocaleString('fr-FR', { minimumFractionDigits: e.dec || 1, maximumFractionDigits: e.dec || 1 });
      set('modeles', `<strong>Modèle compact</strong> · ${e.vd} = ${fm(e.my)} pour tous<br><strong>Modèle augmenté</strong> · ${e.vd} = ${fm(e.a).replace('-', '−')} ${e.b < 0 ? '−' : '+'} ${fm(Math.abs(e.b))} × ${e.vi}`);
      set('c', f1(e.c) + u);
      set('e', verifie[k] ? f1(e.e) + u : '?');
      set('pre', verifie[k] ? pc(e.pre) : `${pc(1 - g)} ?`);
      if (!verifie[k]) verdict.innerHTML = `D’après votre estimation, le modèle augmenté garde ${pc(g)} de l’erreur du compact, donc il en retire <strong>${pc(1 - g)}</strong>. C’est la PRE que vous proposez. Comparez les deux droites du nuage, ajustez la poignée, puis vérifiez.`;
      else {
        const ecart = Math.round(Math.abs((1 - g) - e.pre) * 100);
        verdict.innerHTML = `PRE = (${f1(e.c)} − ${f1(e.e)}) / ${f1(e.c)} = <strong>${pc(e.pre)}</strong>. Vous aviez proposé ${pc(1 - g)}, ${ecart <= 10 ? 'bien vu' : `soit ${ecart} points d’écart`}. `
          + [`Tenir compte des heures de sommeil retire ${pc(e.pre)} de l’erreur. C’est le R² de cette droite.`,
            `Tenir compte de l’écran retire ${pc(e.pre)} de l’erreur, le R² de ,136 que donne jamovi.`,
            `La pointure n’a rien à voir avec la note, et pourtant la droite retire ${pc(e.pre)} de l’erreur. Une droite qui s’ajuste aux données trouve toujours un peu de pente par hasard, donc la PRE n’est jamais exactement 0.`][k];
      }
      racine.querySelector('[data-verifier]').disabled = verifie[k];
    }

    function dessiner() { nuage(); barre(); textes(); majDefis(); }

    W.drEcouter(s2, G2, px => (px - G2.px) / G2.pw * 100, () => devine[k] * 100, (cle, v) => {   // en points de pourcentage
      if (verifie[k]) return;
      devine[k] = Math.min(1, Math.max(0, Math.round(v) / 100));
      const focus = s2.contains(document.activeElement);
      barre(); textes();
      if (focus) s2.querySelector('[data-h]').focus();   // la poignée est redessinée : on lui rend le focus clavier
    }, 1, true);
    racine.addEventListener('click', ev => {
      const t = ev.target.closest('[data-etude]');
      if (t) {
        k = +t.dataset.etude;
        t.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === t)));
      } else if (ev.target.closest('[data-verifier]')) verifie[k] = true;
      else return;
      dessiner();
    });
    G2.suivre(() => {});
    G.suivre(dessiner);
  };
})();
