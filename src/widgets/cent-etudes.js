/* « cent-etudes » : les erreurs de type I et II. On lance des études de deux groupes de 20, 50 ou 100 étudiants
   tirés parmi les 5 000 de W.infPopulation, dans un monde sans aucune différence, ou avec une vraie différence
   de 0,5 h ou de 1 h (ajoutée au premier groupe). Chaque étude fait un t de Student (variances regroupées,
   2 × n − 2 degrés de liberté) : elle conclut à une différence si |t| atteint la valeur critique du seuil α.
   Valeurs critiques (20, 50, 100 par groupe) : 1 % 2,712 / 2,627 / 2,601 ; 5 % 2,024 / 1,984 / 1,972 ;
   10 % 1,686 / 1,660 / 1,653.
   Le graphique est une grille de 100 cases, une par étude (les 100 dernières) : orange quand l'étude conclut
   à une différence, cerclée de rouge quand elle se trompe (orange sans vraie différence, grise avec une).
   Taux attendus à 20 par groupe (écart-type 1,14 h) : sans différence, α ; avec 0,5 h, 11, 27 et 39 % d'études
   qui concluent (α = 1, 5, 10 %) ; avec 1 h, 53, 77 et 86 %. Avec 100 par groupe et 0,5 h : environ 87 % à α = 5 %.
   Changer α garde les études et refait seulement les décisions. Changer de monde ou de taille les efface.
   Au départ, seul le bouton « Lancer » est visible : les trois réglages apparaissent après le premier défi.
   Défis : 500 études sans différence ; les trois seuils avec 0,5 h ; plus de 75 % de détection de 0,5 h.
   Contenu : <div data-widget="cent-etudes" data-config='{"id": "cent-etudes"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const TAILLES = [20, 50, 100], MAX = 1000;
  const EFFETS = [0, 0.5, 1];
  const SEUILS = [{ a: 1, t: [2.712, 2.627, 2.601] }, { a: 5, t: [2.024, 1.984, 1.972] }, { a: 10, t: [1.686, 1.660, 1.653] }];
  const f1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fn = v => v.toLocaleString('fr-FR');
  const pc = (x, n) => Math.round(100 * x / n) + ' %';
  const etu = (x, n) => (x ? `${fn(x)} étude${x > 1 ? 's' : ''} sur ${fn(n)}` : `Aucune étude sur ${fn(n)}`);

  W['cent-etudes'] = function (racine, cfg) {
    const { pop } = W.infPopulation();
    let e = 0, s = 1, g = 0, etudes = [], nouveaux = 0;
    const seuilsVus = new Set(), fait = { typeI: false, fort: false };
    const DEFIS = [
      { id: 'type1', texte: 'Sans aucune différence dans la population, lancez au moins 500 études. La part d’erreurs de type I est-elle proche du seuil\u00a0α\u00a0?', test: () => fait.typeI },
      { id: 'seuils', texte: 'Avec une vraie différence de 0,5\u00a0h, essayez les trois seuils α sur au moins 100 études. Lequel détecte le plus souvent la différence\u00a0?', test: () => seuilsVus.size === SEUILS.length },
      { id: 'fort', texte: 'Avec une vraie différence de 0,5\u00a0h, trouvez un réglage où plus de 3 études sur 4 la détectent.', test: () => fait.fort }
    ];

    racine.classList.add('w-tir', 'w-cent');
    racine.innerHTML = `
      <div class="qt-reglages">
        <div class="ec-groupe" data-plus hidden>
          <span class="ec-k" id="${cfg.id}-e">Vraie différence dans la population</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-e">${EFFETS.map((v, i) =>
            `<button type="button" role="radio" data-effet="${i}" aria-checked="${i === e}">${v ? f1(v) + ' h' : 'Aucune'}</button>`).join('')}</div>
        </div>
        <div class="ec-groupe" data-plus hidden>
          <span class="ec-k" id="${cfg.id}-g">Étudiants par groupe</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-g">${TAILLES.map((v, i) =>
            `<button type="button" role="radio" data-taille="${i}" aria-checked="${i === g}">${v}</button>`).join('')}</div>
        </div>
        <div class="ec-groupe" data-plus hidden>
          <span class="ec-k" id="${cfg.id}-a">Seuil α</span>
          <div class="seg" role="radiogroup" aria-labelledby="${cfg.id}-a">${SEUILS.map((v, i) =>
            `<button type="button" role="radio" data-seuil="${i}" aria-checked="${i === s}">${v.a} %</button>`).join('')}</div>
        </div>
        <button type="button" class="btn primaire" data-lancer>Lancer 100 études</button>
        <button type="button" class="btn-lien ec-effacer" data-effacer>Tout effacer</button>
      </div>
      <div class="w-indices">
        <div class="indice tir-ind"><span class="indice-tete">Études lancées<span class="bascule" data-v="taille"></span></span><span class="indice-val" data-v="n">0</span></div>
        <div class="indice tir-ind" data-k="moyenne"><span class="indice-tete"><span class="pastille"></span>Concluent à une différence<span class="bascule" data-v="pc"></span></span><span class="indice-val" data-v="sig">–</span></div>
        <div class="indice tir-ind ce-err"><span class="indice-tete"><span class="pastille"></span>Erreurs<span class="bascule" data-v="type"></span></span><span class="indice-val" data-v="err">–</span></div>
      </div>
      <div class="w-graphe"><p class="w-graphe-titre">Les 100 dernières études, une case par étude · orange : l'étude conclut à une différence · cerclée de rouge : l'étude se trompe</p><div class="ce-grille" role="img"></div></div>
      <p class="qt-verdict" aria-live="polite"></p>
      <div class="w-carte w-defis"><h3>Défis</h3><ul></ul><p class="total"></p></div>`;

    const majDefis = W.creerDefis(racine.querySelector('.w-defis'), DEFIS, 'defis:' + cfg.id);
    const grille = racine.querySelector('.ce-grille');
    grille.innerHTML = '<i></i>'.repeat(100);
    const cases = grille.children;
    const verdict = racine.querySelector('.qt-verdict');
    const conclut = et => Math.abs(et.t) >= SEUILS[s].t[g];

    function lancer() {
      const N = TAILLES[g], a = W.infTirer(pop, 2 * N);
      const g1 = a.slice(0, N).map(v => v + EFFETS[e]), g2 = a.slice(N);
      const m1 = W.infMoyenne(g1), m2 = W.infMoyenne(g2);
      const sc = (g, m) => g.reduce((t, v) => t + (v - m) ** 2, 0);
      const sp = Math.sqrt((sc(g1, m1) + sc(g2, m2)) / (2 * N - 2));
      etudes.push({ t: (m1 - m2) / (sp * Math.sqrt(2 / N)) });
    }

    function dessiner() {
      const n = etudes.length, eff = EFFETS[e], N = TAILLES[g];
      const dernieres = etudes.slice(-100);
      Array.from(cases).forEach((c, i) => {
        const et = dernieres[i], oui = et && conclut(et);
        c.className = !et ? '' : (oui ? 'oui' : 'non') + (oui !== !!eff ? ' err' : '') + (i >= dernieres.length - nouveaux ? ' vient' : '');
        c.style.animationDelay = i >= dernieres.length - nouveaux ? Math.min(500, i * 5) + 'ms' : '';
      });
      grille.setAttribute('aria-label', n ? `${dernieres.length} dernières études sur ${n}.` : 'Aucune étude lancée.');

      const sig = etudes.filter(conclut).length, err = eff ? n - sig : sig, a = SEUILS[s].a;
      racine.querySelector('[data-v="n"]').textContent = fn(n);
      racine.querySelector('[data-v="sig"]').textContent = n ? fn(sig) : '–';
      racine.querySelector('[data-v="pc"]').textContent = n ? pc(sig, n) : '';
      racine.querySelector('[data-v="err"]').textContent = n ? fn(err) : '–';
      racine.querySelector('[data-v="type"]').textContent = n ? `type ${eff ? 'II' : 'I'}, ${pc(err, n)}` : '';
      racine.querySelector('[data-lancer]').disabled = n >= MAX;
      racine.querySelector('[data-v="taille"]').textContent = `${N} + ${N} étudiants`;

      if (!eff && n >= 500) fait.typeI = true;
      const ouvert = fait.typeI || W.memo.lire('defis:' + cfg.id, []).includes('type1');
      racine.querySelectorAll('[data-plus]').forEach(x => { x.hidden = !ouvert; });
      let t;
      if (!n) t = `Lancez 100 études de deux groupes de ${N} étudiants. Ici, on sait ce qui est vrai dans la population, ce qui est impossible dans une vraie recherche. On peut donc compter les erreurs.`;
      else if (!eff) t = (sig ? `Il n'y a aucune différence dans la population. Pourtant, <strong>${etu(sig, n)} (${pc(sig, n)})</strong> ${sig > 1 ? 'concluent' : 'conclut'} à une différence. ${sig > 1 ? 'Ce sont des' : 'C\'est une'} <strong>erreur${sig > 1 ? 's' : ''} de type I</strong>, et leur proportion reste proche du seuil α de ${a}&nbsp;%.`
          : `Aucune des ${fn(n)} études ne conclut à une différence. Avec un seuil α de ${a}&nbsp;%, les erreurs de type I restent rares, mais elles finissent par arriver.`)
        + (n < 300 ? ' Lancez-en d\'autres pour que la proportion se stabilise.' : n < 500 && !ouvert ? ' Allez jusqu\'à 500 études pour débloquer les réglages.' : ' Changez le seuil α, et la proportion d\'erreurs le suit. Vous pouvez maintenant aussi régler la vraie différence et la taille des groupes.');
      else t = `Il existe une vraie différence de ${f1(eff)}&nbsp;h. <strong>${etu(sig, n)} (${pc(sig, n)})</strong> la ${sig > 1 ? 'détectent' : 'détecte'}, et cette proportion estime la <strong>puissance</strong> du test. ${err ? `${err > 1 ? `Les ${fn(err)} autres ne peuvent pas conclure. Ce sont des` : 'La dernière ne peut pas conclure. C\'est une'} <strong>erreur${err > 1 ? 's' : ''} de type II</strong>.` : ''}`
        + (n >= 100 && sig / n < 0.6 ? ` Avec ${N} étudiants par groupe, une différence de cette taille passe souvent inaperçue. Essayez des groupes plus grands.` : n >= 100 && sig / n > 0.75 ? ` Avec ${N} étudiants par groupe, cette différence est rarement manquée.` : '')
        + ' Un seuil α plus bas réduit les erreurs de type I, mais augmente les erreurs de type II.';
      if (n >= MAX) t += ` Vous avez atteint ${fn(MAX)} études, le maximum.`;
      verdict.innerHTML = t;
      if (!eff && n >= 500) fait.typeI = true;
      if (eff === 0.5 && n >= 100) seuilsVus.add(s);
      if (eff === 0.5 && n >= 100 && sig / n > 0.75) fait.fort = true;
      majDefis();
      nouveaux = 0;
    }

    racine.addEventListener('click', ev => {
      const b = ev.target.closest('[data-effet], [data-seuil], [data-taille]');
      if (b) {
        if (b.dataset.effet !== undefined) {
          if (+b.dataset.effet === e) return;
          e = +b.dataset.effet; etudes = [];
        } else if (b.dataset.taille !== undefined) {
          if (+b.dataset.taille === g) return;
          g = +b.dataset.taille; etudes = [];
        } else s = +b.dataset.seuil;
        b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === b)));
        return dessiner();
      }
      if (ev.target.closest('[data-lancer]')) {
        const avant = etudes.length;
        for (let j = 0; j < 100 && etudes.length < MAX; j++) lancer();
        nouveaux = etudes.length - avant;
        dessiner();
      } else if (ev.target.closest('[data-effacer]')) {
        etudes = [];
        dessiner();
      }
    });

    dessiner();
  };
})();
