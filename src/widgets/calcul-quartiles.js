/* « calcul-quartiles » : une petite série tirée au hasard (de 7 à 12 valeurs), dont l'étudiant calcule
   l'étendue, Q1, Q3 et l'écart interquartile. Il peut ranger les valeurs d'un geste, vérifier ses
   réponses (un indice court pour la première erreur), voir la solution, puis passer à une autre série.
   Les séries viennent d'un tirage à graine fixe : ce sont les mêmes, dans le même ordre, à chaque visite.

   Contenu (dans le fichier de la notion) :
     <div data-widget="calcul-quartiles" data-config='{"id": "calcul"}'></div>
   Les situations (notes, trajets, sommeil, âges) et les messages sont écrits ici. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  // Chaque situation : un intitulé, l'unité, et de quoi tirer des valeurs plausibles
  const SITUATIONS = [
    { lib: n => `Les notes sur 20 de ${n} étudiants à un partiel`, unite: 'points', centre: 11, et: 3.6, min: 0, max: 20 },
    { lib: n => `La durée du trajet jusqu’à la fac de ${n} étudiants, en minutes`, unite: 'minutes', centre: 28, et: 11, min: 5, max: 70 },
    { lib: n => `Les heures de sommeil de ${n} étudiants la veille d’un partiel`, unite: 'heures', centre: 7, et: 1.3, min: 3, max: 11 },
    { lib: n => `L’âge des ${n} participants d’une étude`, unite: 'ans', centre: 21, et: 2.4, min: 18, max: 35 }
  ];
  const CHAMPS = [
    { k: 'etendue', lib: 'Étendue' },
    { k: 'q1', lib: 'Q1' },
    { k: 'q3', lib: 'Q3' },
    { k: 'iqr', lib: 'Écart interquartile' }
  ];

  W['calcul-quartiles'] = function (racine, cfg) {
    const fmt = W.fmt;
    const graine = cfg.graine || 314;
    const uid = 'cq-' + Math.random().toString(36).slice(2, 7);
    let num = 0;
    let serie = null;
    let trie = false;
    let solution = false;

    racine.classList.add('w-calcul');
    racine.innerHTML = `
      <div class="eq-cq-tete">
        <p class="eq-cq-lib"><span class="eq-cq-num"></span><span class="eq-cq-sit"></span></p>
        <button type="button" class="btn secondaire" data-nouvelle>Une autre série</button>
      </div>
      <div class="eq-scene"><div class="eq-rangee-boite"></div></div>
      <div class="eq-cq-outils">
        <button type="button" class="btn-lien" data-ranger aria-pressed="false"></button>
      </div>
      <div class="eq-cq-champs">
        ${CHAMPS.map(c => `
          <div class="eq-champ eq-ch-${c.k}">
            <label for="${uid}-${c.k}">${c.lib}</label>
            <span class="eq-saisie"><input id="${uid}-${c.k}" data-k="${c.k}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"><span class="eq-marque" aria-hidden="true"></span></span>
            <span class="eq-champ-sol"></span>
          </div>`).join('')}
      </div>
      <div class="eq-actions">
        <button type="button" class="btn primaire" data-verifier>Vérifier</button>
        <button type="button" class="btn-lien" data-solution>Voir la solution</button>
      </div>
      <p class="eq-retour-txt" aria-live="polite"></p>`;

    const rangee = W.eqRangee(racine.querySelector('.eq-rangee-boite'));
    const bRanger = racine.querySelector('[data-ranger]');
    const retour = racine.querySelector('.eq-retour-txt');
    const champs = Object.fromEntries(CHAMPS.map(c => [c.k, racine.querySelector(`input[data-k="${c.k}"]`)]));

    // On écarte les séries trompeuses pour un exercice : quartiles confondus avec les extrêmes, ou
    // moitié centrale réduite à une seule valeur.
    function tirer(k) {
      const r = W.alea(graine + 97 * k);
      const s = SITUATIONS[k % SITUATIONS.length];
      const n = 7 + Math.floor(r() * 6);
      let valeurs;
      let d;
      for (let essai = 0; essai < 50; essai++) {
        valeurs = Array.from({ length: n }, () => Math.round(Math.min(s.max, Math.max(s.min, s.centre + W.gauss(r) * s.et))));
        d = W.dispersion(valeurs);
        if (d.q1 > d.min && d.q3 < d.max && d.iqr > 0) break;
      }
      return { s, n, valeurs, d };
    }

    function afficher() {
      const etat = solution ? { trie: true, mediane: true, quartiles: true, iqr: true, etendue: true } : { trie };
      rangee.maj(serie.valeurs.map((v, i) => ({ id: num * 100 + i, v })), etat);
      bRanger.textContent = trie || solution ? 'Remettre dans le désordre' : 'Ranger dans l’ordre';
      bRanger.setAttribute('aria-pressed', String(trie || solution));
      bRanger.hidden = solution;
    }

    function nouvelle() {
      serie = tirer(num);
      trie = false;
      solution = false;
      racine.querySelector('.eq-cq-num').textContent = `Série ${num + 1}`;
      racine.querySelector('.eq-cq-sit').textContent = serie.s.lib(serie.n);
      racine.querySelector('.eq-cq-champs').classList.remove('eq-montre');
      CHAMPS.forEach(c => {
        const inp = champs[c.k];
        inp.value = '';
        inp.removeAttribute('aria-invalid');
        inp.closest('.eq-champ').classList.remove('ok', 'ko');
        inp.closest('.eq-champ').querySelector('.eq-champ-sol').textContent = '';
      });
      retour.textContent = '';
      retour.className = 'eq-retour-txt';
      afficher();
    }

    const lire = inp => {
      const t = inp.value.replace(/\s/g, '').replace(',', '.');
      if (t === '' || !/^-?\d*\.?\d+$/.test(t)) return null;
      return +t;
    };

    // Le calcul de chaque case, montré avec la solution
    function calculs() {
      const d = serie.d;
      const moitie = d.tri.slice(0, d.h);
      const haute = d.tri.slice(d.n - d.h);
      // Espaces insécables : une ligne trop longue ne se coupe qu'avant le signe « = »
      const nb = '\u00a0';
      const med = t => (t.length % 2 ? `Valeur du milieu, ${fmt(t[(t.length - 1) / 2])}` : `(${fmt(t[t.length / 2 - 1])}${nb}+${nb}${fmt(t[t.length / 2])})${nb}÷${nb}2 =${nb}${fmt((t[t.length / 2 - 1] + t[t.length / 2]) / 2)}`);
      return {
        etendue: `${fmt(d.max)}${nb}−${nb}${fmt(d.min)} =${nb}${fmt(d.etendue)}`,
        q1: med(moitie),
        q3: med(haute),
        iqr: `${fmt(d.q3)}${nb}−${nb}${fmt(d.q1)} =${nb}${fmt(d.iqr)}`
      };
    }

    function indice(k) {
      const d = serie.d;
      const impair = d.n % 2 === 1;
      if (k === 'etendue') return 'L’étendue, c’est la plus grande valeur moins la plus petite.';
      if (k === 'iqr') return 'L’écart interquartile, c’est Q3 − Q1.';
      const cote = k === 'q1' ? 'basses' : 'hautes';
      return impair
        ? `Laissez la médiane de côté, puis prenez la médiane des ${d.h} valeurs les plus ${cote}.`
        : `Prenez la médiane des ${d.h} valeurs les plus ${cote}.`;
    }

    function verifier() {
      const d = serie.d;
      const attendu = { etendue: d.etendue, q1: d.q1, q3: d.q3, iqr: d.iqr };
      let vides = 0;
      let premiere = null;
      CHAMPS.forEach(c => {
        const inp = champs[c.k];
        const v = lire(inp);
        const boite = inp.closest('.eq-champ');
        boite.classList.remove('ok', 'ko');
        inp.removeAttribute('aria-invalid');
        if (v === null) { vides++; return; }
        const juste = Math.abs(v - attendu[c.k]) < 1e-9;
        boite.classList.add(juste ? 'ok' : 'ko');
        if (!juste) {
          inp.setAttribute('aria-invalid', 'true');
          if (!premiere) premiere = c.k;
        }
      });
      if (premiere) {
        const lib = CHAMPS.find(c => c.k === premiere).lib;
        retour.className = 'eq-retour-txt eq-cas-ko';
        retour.textContent = `${lib === 'Étendue' ? 'L’étendue' : lib === 'Écart interquartile' ? 'L’écart interquartile' : lib} n’est pas juste. ${indice(premiere)}`;
      } else if (vides) {
        retour.className = 'eq-retour-txt';
        retour.textContent = vides === 4 ? 'Remplissez les quatre cases, puis vérifiez.' : `Pour l’instant, c’est juste. Il reste ${vides === 1 ? 'une case' : vides + ' cases'} à remplir.`;
      } else {
        retour.className = 'eq-retour-txt eq-cas-ok';
        retour.textContent = `Tout est juste. La moitié centrale des valeurs s’étale sur ${fmt(d.iqr)} ${serie.s.unite}.`;
      }
    }

    function montrerSolution() {
      solution = true;
      const c = calculs();
      racine.querySelector('.eq-cq-champs').classList.add('eq-montre');
      CHAMPS.forEach(ch => {
        racine.querySelector(`.eq-ch-${ch.k} .eq-champ-sol`).textContent = c[ch.k];
      });
      const d = serie.d;
      retour.className = 'eq-retour-txt';
      retour.textContent = d.n % 2
        ? `Avec ${d.n} valeurs, la médiane ${fmt(d.mediane)} n’entre dans aucune moitié. Chaque moitié garde ${d.h} valeurs.`
        : `Avec ${d.n} valeurs, chaque moitié en garde ${d.h}. La médiane vaut ${fmt(d.mediane)}.`;
      afficher();
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-nouvelle')) { num++; nouvelle(); }
      else if (b.hasAttribute('data-ranger')) { trie = !trie; afficher(); }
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
