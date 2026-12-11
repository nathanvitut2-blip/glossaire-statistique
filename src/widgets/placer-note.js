/* « placer-note » : le signe de l'erreur, à la main. Mêmes 30 étudiants et même droite au plus près que
   « droite » (W.droiteDonnees, note = −1,03 + 1,48 × heures). Trois nouveaux étudiants (Léa 6 h, Samir 7,5 h,
   Inès 9 h) ont passé l'examen : on attrape leur point (poignée orange) pour placer leur note, et le trait
   orange montre l'erreur, note réelle moins note prédite, avec son signe.
   Prédictions : Léa 7,8 ; Samir 10,0 ; Inès 12,3. Défis = les trois consignes (erreur +1,2, −2, 0, à 0,06 près).
   Contenu : <div data-widget="placer-note" data-config='{"id": "placer-note"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const X0 = 3, X1 = 11, Y0 = 0, Y1 = 20;
  const f1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  const signe = v => (Math.abs(v) < 0.05 ? '' : v < 0 ? '−' : '+') + f1(Math.abs(v));
  const clamp = v => Math.min(Y1, Math.max(Y0, v));
  // nom, heures de sommeil, note de départ, erreur visée, consigne
  const ELEVES = [
    ['Léa', 6, 5, 1.2, 'Léa a eu 1,2 point de plus que ce que la droite prédisait. Placez sa note.'],
    ['Samir', 7.5, 14, -2, 'Samir a eu 2 points de moins que prévu. Placez sa note.'],
    ['Inès', 9, 16, 0, 'Inès a eu exactement la note prédite. Placez sa note.']
  ];

  W['placer-note'] = function (racine, cfg) {
    const el = W.svg;
    const { DONNEES, PENTE, ORIGINE } = W.droiteDonnees;
    const pred = h => ORIGINE + PENTE * h;
    const notes = ELEVES.map(e => e[2]);
    let dernier = -1;
    const erreur = i => notes[i] - pred(ELEVES[i][1]);
    const juste = i => Math.abs(erreur(i) - ELEVES[i][3]) <= 0.06;

    racine.classList.add('w-tir', 'w-dr', 'w-er', 'w-pn');
    racine.innerHTML = `
      <div class="w-graphe"><p class="w-graphe-titre">Un point gris par étudiant déjà noté · violet : la droite au plus près · orange : la note de Léa, Samir et Inès, et leur erreur</p><svg class="w-svg" role="group" aria-label="Graphique : la droite et les notes de Léa, Samir et Inès"></svg></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-bas">
        <div class="w-carte dr-pred pn-liste"><h3>Erreur = note réelle − note prédite</h3><ul></ul></div>
        <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>
      </div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'),
      ELEVES.map((e, i) => ({ id: e[0], texte: e[4], test: () => juste(i) })), 'defis:' + cfg.id);
    const svg = racine.querySelector('svg');
    const verdict = racine.querySelector('.qt-verdict');
    const G = W.infGraphe([svg], { min: X0, max: X1, etiquettes: 0, hPlot: g => (g.etroit ? 220 : 270) });
    const Y = v => G.yAxe - (clamp(v) - Y0) / (Y1 - Y0) * G.hPlot;

    function dessiner() {
      const foc = svg.contains(document.activeElement) ? document.activeElement.dataset.h : null;
      svg.textContent = '';
      for (let v = 5; v < Y1; v += 5) {
        el('line', { class: 'en-grille', x1: G.px, x2: G.px + G.pw, y1: Y(v), y2: Y(v) }, svg);
        el('text', { class: 'axe-lib en-yl en-yr', x: G.px + G.pw - 2, y: Y(v) - 4 }, svg).textContent = v;
      }
      W.infAxe(svg, G, { pas: 0.5, pasLib: 1, nom: 'heures de sommeil la veille de l’examen', fmt: String });
      DONNEES.forEach(p => el('circle', { class: 'dr-pt pn-gris', cx: G.X(p[0]), cy: Y(p[1]), r: 4 }, svg));
      el('line', { class: 'dr-droite', x1: G.X(X0), y1: Y(pred(X0)), x2: G.X(X1), y2: Y(pred(X1)) }, svg);
      ELEVES.forEach(([nom, h], i) => {
        const x = G.X(h), yN = Y(notes[i]), yP = Y(pred(h)), e = erreur(i);
        el('line', { class: 'er-trait pn-trait', x1: x, x2: x, y1: yN, y2: yP }, svg);
        el('circle', { class: 'pn-pred', cx: x, cy: yP, r: 3.5 }, svg);
        W.drPoignee(svg, x, yN, String(i), `Note de ${nom}`, notes[i], 0, 20);
        svg.lastChild.classList.add('pn-eleve');
        el('text', { class: 'axe-lib dr-lib', x, y: Math.min(yN, yP) - 26 }, svg).textContent = nom;
        if (Math.abs(yN - yP) > 18) el('text', { class: 'axe-lib pn-err', x: x + 9, y: (yN + yP) / 2 + 4 }, svg).textContent = signe(e);
      });
      if (foc) svg.querySelector(`[data-h="${foc}"]`).focus();

      racine.querySelector('.pn-liste ul').innerHTML = ELEVES.map(([nom, h], i) =>
        `<li><span><b>${nom}</b> a dormi ${f1(h).replace(',0', '')}&nbsp;h · note ${f1(notes[i])} − prédite ${f1(pred(h))}</span><strong>${signe(erreur(i))}</strong></li>`).join('');

      let t;
      if (dernier < 0) t = 'Léa, Samir et Inès ont passé l’examen. Leur note est pour l’instant mal placée. Attrapez un point orange et faites-le monter ou descendre. Le trait orange va de la note prédite, sur la droite, à la note réelle.';
      else {
        const [nom, h] = ELEVES[dernier], e = erreur(dernier);
        t = `${nom} a ${f1(notes[dernier])}, la droite prédisait ${f1(pred(h))}. Son erreur vaut ${f1(notes[dernier])} − ${f1(pred(h))} = <strong>${signe(e)}</strong>. `
          + (Math.abs(e) < 0.05 ? 'Il n’y a pas d’erreur, le point est sur la droite.'
            : e > 0 ? `Elle est positive, car ${nom} a fait mieux que prévu. Son point est au-dessus de la droite.`
              : `Elle est négative, car ${nom} a fait moins bien que prévu. Son point est sous la droite.`);
      }
      verdict.innerHTML = t;
      majDefis();
    }

    const bouger = (cle, v) => { dernier = +cle; notes[dernier] = Math.round(clamp(v) * 10) / 10; dessiner(); };
    W.drEcouter(svg, G, py => Y0 + (G.yAxe - py) / G.hPlot * (Y1 - Y0), cle => notes[+cle], bouger, 0.1);
    G.suivre(dessiner);
  };
})();
