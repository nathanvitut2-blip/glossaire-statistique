/* « calcul-variance » : une petite série tirée au hasard (de 4 à 6 valeurs entières, avec une moyenne
   entière), dont l'étudiant calcule la variance et l'écart-type, en divisant par le nombre de valeurs.
   Il vérifie ses réponses (un indice court pour la première erreur, qui reconnaît les erreurs les plus
   courantes : diviser par n − 1, oublier de diviser, oublier les carrés, oublier la racine), voit la
   solution détaillée dans un tableau, puis passe à une autre série. L'écart-type est accepté à 0,05
   près, pour laisser l'arrondi au dixième. Les séries viennent d'un tirage à graine fixe : ce sont les
   mêmes, dans le même ordre, à chaque visite.

   Contenu (dans le fichier de la notion) :
     <div data-widget="calcul-variance" data-config='{"id": "calcul-variance"}'></div>
   Les situations (notes, sommeil, trajets) et les messages sont écrits ici. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  // Chaque situation : un intitulé, l'unité, la plage de la moyenne et l'écart le plus grand permis
  const SITUATIONS = [
    { lib: n => `Les notes sur 20 de ${n} étudiants`, unite: 'points', moy: [9, 13], ecart: 5, min: 0, max: 20 },
    { lib: n => `Les heures de sommeil de ${n} étudiants`, unite: 'heures', moy: [6, 8], ecart: 3, min: 3, max: 11 },
    { lib: n => `La durée du trajet jusqu’à la fac de ${n} étudiants, en minutes`, unite: 'minutes', moy: [18, 30], ecart: 6, min: 5, max: 60 }
  ];
  const TOL_VARIANCE = 0.051;
  const TOL_ET = 0.051;

  W['calcul-variance'] = function (racine, cfg) {
    const fmt = W.fmt;
    const nb = ' ';
    const graine = cfg.graine || 271;
    const uid = 'cv-' + Math.random().toString(36).slice(2, 7);
    let num = 0;
    let serie = null;

    racine.classList.add('w-calcul-variance');
    racine.innerHTML = `
      <div class="eq-cq-tete">
        <p class="eq-cq-lib"><span class="eq-cq-num"></span><span class="eq-cq-sit"></span></p>
        <button type="button" class="btn secondaire" data-nouvelle>Une autre série</button>
      </div>
      <ul class="ve-jetons" aria-label="Les valeurs de la série"></ul>
      <div class="ve-cv-champs">
        <div class="eq-champ ve-ch-var">
          <label for="${uid}-var">Variance</label>
          <span class="eq-saisie"><input id="${uid}-var" data-k="variance" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"><span class="eq-marque" aria-hidden="true"></span></span>
        </div>
        <div class="eq-champ ve-ch-et">
          <label for="${uid}-et">Écart-type <small>au dixième</small></label>
          <span class="eq-saisie"><input id="${uid}-et" data-k="et" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"><span class="eq-marque" aria-hidden="true"></span></span>
        </div>
      </div>
      <div class="eq-actions">
        <button type="button" class="btn primaire" data-verifier>Vérifier</button>
        <button type="button" class="btn-lien" data-solution>Voir la solution</button>
      </div>
      <p class="eq-retour-txt" aria-live="polite"></p>
      <div class="ve-solution" hidden></div>`;

    const jetons = racine.querySelector('.ve-jetons');
    const retour = racine.querySelector('.eq-retour-txt');
    const solution = racine.querySelector('.ve-solution');
    const champs = { variance: racine.querySelector('input[data-k="variance"]'), et: racine.querySelector('input[data-k="et"]') };

    // Écarts entiers de somme nulle, autour d'une moyenne entière. Pour 6 valeurs, la somme des carrés
    // est un multiple de 3, pour que la variance tombe juste avec une décimale au plus.
    function tirer(k) {
      const r = W.alea(graine + 131 * k);
      const s = SITUATIONS[k % SITUATIONS.length];
      const n = k === 0 ? 4 : 4 + Math.floor(r() * 3);
      const entier = (a, b) => a + Math.floor(r() * (b - a + 1));
      for (let essai = 0; essai < 400; essai++) {
        const m = entier(s.moy[0], s.moy[1]);
        const e = Array.from({ length: n - 1 }, () => entier(-s.ecart, s.ecart));
        const dernier = -e.reduce((a, b) => a + b, 0);
        if (Math.abs(dernier) > s.ecart) continue;
        e.push(dernier);
        const valeurs = e.map(x => m + x);
        if (valeurs.some(v => v < s.min || v > s.max)) continue;
        const d = W.ecartType(valeurs);
        const absolus = new Set(e.map(Math.abs));
        if (!d.sommeCarres || absolus.size < 2) continue;
        if (n === 6 && d.sommeCarres % 3) continue;
        if (d.sommeCarres > 90) continue;
        return { s, n, valeurs, d };
      }
      return { s, n: 4, valeurs: [8, 10, 12, 14], d: W.ecartType([8, 10, 12, 14]) };
    }

    function nouvelle() {
      serie = tirer(num);
      racine.querySelector('.eq-cq-num').textContent = `Série ${num + 1}`;
      racine.querySelector('.eq-cq-sit').textContent = serie.s.lib(serie.n);
      jetons.innerHTML = serie.valeurs.map(v => `<li>${fmt(v)}</li>`).join('');
      Object.values(champs).forEach(inp => {
        inp.value = '';
        inp.removeAttribute('aria-invalid');
        inp.closest('.eq-champ').classList.remove('ok', 'ko');
      });
      retour.textContent = '';
      retour.className = 'eq-retour-txt';
      solution.hidden = true;
      solution.innerHTML = '';
    }

    const lire = inp => {
      const t = inp.value.replace(/\s/g, '').replace(',', '.');
      if (t === '' || !/^-?\d*\.?\d+$/.test(t)) return null;
      return +t;
    };
    const proche = (a, b, tol) => Math.abs(a - b) <= tol;

    // Un indice court, qui reconnaît les erreurs les plus fréquentes
    function indice(k, v) {
      const { d, n } = serie;
      if (k === 'variance') {
        if (proche(v, d.varianceN1, 0.051)) return `Vous avez divisé par ${n - 1}. Ici, on divise la somme des carrés par le nombre de valeurs, ${n}.`;
        if (proche(v, d.sommeCarres, 0.001)) return `C’est la somme des carrés. Il reste à la diviser par le nombre de valeurs, ${n}.`;
        if (proche(v, d.ecarts.reduce((a, e) => a + Math.abs(e), 0) / n, 0.051)) return 'Vous avez fait la moyenne des écarts sans les mettre au carré.';
        return `Calculez d’abord la moyenne, puis l’écart de chaque valeur à cette moyenne. La variance est la moyenne de leurs carrés.`;
      }
      if (proche(v, d.variance, 0.001)) return 'C’est la variance. L’écart-type est sa racine carrée.';
      if (proche(v, d.etN1, TOL_ET)) return `Vous avez divisé par ${n - 1}. Ici, on divise par le nombre de valeurs, ${n}.`;
      return 'L’écart-type est la racine carrée de la variance, arrondie au dixième.';
    }

    function verifier() {
      const { d } = serie;
      const attendu = { variance: [d.variance, TOL_VARIANCE], et: [d.et, TOL_ET] };
      let vides = 0;
      let premiere = null;
      Object.entries(champs).forEach(([k, inp]) => {
        const v = lire(inp);
        const boite = inp.closest('.eq-champ');
        boite.classList.remove('ok', 'ko');
        inp.removeAttribute('aria-invalid');
        if (v === null) { vides++; return; }
        const juste = proche(v, attendu[k][0], attendu[k][1]);
        boite.classList.add(juste ? 'ok' : 'ko');
        if (!juste) {
          inp.setAttribute('aria-invalid', 'true');
          if (!premiere) premiere = [k, v];
        }
      });
      if (premiere) {
        retour.className = 'eq-retour-txt eq-cas-ko';
        retour.textContent = `${premiere[0] === 'variance' ? 'La variance' : 'L’écart-type'} n’est pas juste. ${indice(premiere[0], premiere[1])}`;
      } else if (vides) {
        retour.className = 'eq-retour-txt';
        retour.textContent = vides === 2 ? 'Remplissez les deux cases, puis vérifiez.' : 'Pour l’instant, c’est juste. Il reste une case à remplir.';
      } else {
        retour.className = 'eq-retour-txt eq-cas-ok';
        retour.textContent = `Tout est juste. La variance se compte en ${serie.s.unite} au carré, l’écart-type en ${serie.s.unite}.`;
      }
    }

    function montrerSolution() {
      const { d, valeurs, n, s } = serie;
      const signe = e => (e > 0 ? '+' : e < 0 ? '−' : '') + fmt(Math.abs(e));
      const etExact = Number.isInteger(+d.et.toFixed(9));
      solution.innerHTML = `
        <div class="ve-tableau-boite">
          <table class="ve-tableau">
            <tbody>
              <tr><th scope="row">Valeur</th>${valeurs.map(v => `<td>${fmt(v)}</td>`).join('')}</tr>
              <tr class="ve-t-ecart"><th scope="row">Écart à ${fmt(d.moyenne)}</th>${d.ecarts.map(e => `<td>${signe(e)}</td>`).join('')}</tr>
              <tr class="ve-t-carre"><th scope="row">Carré</th>${d.carres.map(c => `<td>${fmt(c)}</td>`).join('')}</tr>
            </tbody>
          </table>
        </div>
        <ul class="ve-etapes-sol">
          <li><span class="ve-sol-lib ve-sol-moy">Moyenne</span><span>${fmt(d.somme)}${nb}÷${nb}${n} =${nb}${fmt(d.moyenne)}</span></li>
          <li><span class="ve-sol-lib ve-sol-var">Variance</span><span>(${d.carres.map(fmt).join(nb + '+ ')})${nb}÷${nb}${n} =${nb}${fmt(d.variance)} ${s.unite} au carré</span></li>
          <li><span class="ve-sol-lib ve-sol-et">Écart-type</span><span>√${fmt(d.variance)} ${etExact ? '=' : '≈'}${nb}${W.veFmt(d.et, etExact ? 0 : 2)} ${s.unite}</span></li>
        </ul>`;
      solution.hidden = false;
      retour.className = 'eq-retour-txt';
      retour.textContent = 'Pour vous relire, la somme des écarts fait toujours 0.';
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-nouvelle')) { num++; nouvelle(); }
      else if (b.hasAttribute('data-verifier')) verifier();
      else if (b.hasAttribute('data-solution')) montrerSolution();
    });
    racine.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); verifier(); }
    });
    racine.addEventListener('input', e => {
      const boite = e.target.closest('.eq-champ');
      if (boite) { boite.classList.remove('ok', 'ko'); e.target.removeAttribute('aria-invalid'); }
    });

    nouvelle();
  };
})();
