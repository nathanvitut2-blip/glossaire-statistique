/* Codez vous-même : cinq participants à coder comme dans un tableur, en deux parties.
     1. Une variable ordinale (le niveau d'anglais), à coder par rang. Chaque case de code change quand
        on la touche (1, 2, 3, puis 1…), ou au clavier en tapant le chiffre.
     2. Une variable nominale (la filière), à coder en indicatrices. Chaque case vaut 0 ou 1.
   « Vérifier » repère les cases à corriger et dit ce qui ne va pas. Une fois la filière bien codée, la
   ligne « Moyenne » montre la part de chaque filière.

   Contenu (dans le fichier de la notion) :
     <div data-widget="coder" data-config='{"id": "coder"}'>
       <div class="partie" data-codage="rang">
         <h3>Titre</h3><p class="consigne">Consigne</p><p class="bravo">Message de réussite</p>
       </div>
       <div class="partie" data-codage="indicatrices"> … même chose … </div>
     </div>
   Les participants et leurs réponses sont réglés ici. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const ANGLAIS = { titre: 'Anglais', niveaux: ['débutant', 'intermédiaire', 'avancé'], valeurs: [2, 0, 1, 2, 0] };
  const FILIERE = { titre: 'Filière', categories: ['psychologie', 'droit', 'sport'], abreges: ['psycho', 'droit', 'sport'], courts: ['Psycho', 'Droit', 'Sport'], valeurs: [0, 1, 0, 2, 1] };
  const pct = p => `${Math.round(p * 100)} %`;

  W.coder = function (racine, cfg) {
    const id = cfg.id || 'coder';
    const A = cfg.rang || ANGLAIS;
    const B = cfg.indicatrices || FILIERE;
    const n = A.valeurs.length;
    const kA = A.niveaux.length;
    const kB = B.categories.length;
    const texte = (codage, sel) => {
      const e = racine.querySelector(`:scope > .partie[data-codage="${codage}"] ${sel}`);
      return e ? e.innerHTML : '';
    };
    const T = {
      rang: { titre: texte('rang', 'h3'), consigne: texte('rang', '.consigne'), bravo: texte('rang', '.bravo') },
      ind: { titre: texte('indicatrices', 'h3'), consigne: texte('indicatrices', '.consigne'), bravo: texte('indicatrices', '.bravo') }
    };
    const codesA = new Array(n).fill(0); // 0 : case vide
    const cases = Array.from({ length: n }, () => new Array(kB).fill(0));
    const reussi = { rang: false, ind: false };
    const PARTICIPANT = '<th scope="col"><span class="cd-long">Participant</span><span class="cd-court"><span class="sr-only">Participant</span></span></th>';

    racine.classList.add('w-coder');
    racine.innerHTML = `
      <div class="cd-parties">
        <div class="cd-partie" data-p="rang">
          <div class="cd-partie-tete"><span class="cd-num-partie">1</span><h3>${T.rang.titre}</h3><span class="cd-type cd-ord">Ordinale</span></div>
          <p class="cd-consigne">${T.rang.consigne}</p>
          <div class="cd-saisie-boite">
            <table class="cd-table cd-saisie">
              <caption class="sr-only">${A.titre} de chaque participant, à coder par rang</caption>
              <thead><tr>${PARTICIPANT}<th scope="col">${A.titre}</th><th scope="col" class="cd-n">Code</th></tr></thead>
              <tbody>${A.valeurs.map((v, i) => `<tr><th scope="row">P${i + 1}</th><td class="cd-niveau cd-v${v}">${A.niveaux[v]}</td><td class="cd-n"><button type="button" class="cd-case" data-i="${i}"></button></td></tr>`).join('')}</tbody>
            </table>
          </div>
          <div class="cd-actions"><button type="button" class="btn primaire" data-verifier="rang">Vérifier</button><button type="button" class="btn-lien" data-effacer="rang">Tout effacer</button></div>
          <div class="cd-retour" aria-live="polite"></div>
        </div>
        <div class="cd-partie" data-p="ind">
          <div class="cd-partie-tete"><span class="cd-num-partie">2</span><h3>${T.ind.titre}</h3><span class="cd-type cd-nom">Nominale</span></div>
          <p class="cd-consigne">${T.ind.consigne}</p>
          <div class="cd-saisie-boite">
            <table class="cd-table cd-saisie">
              <caption class="sr-only">${B.titre} de chaque participant, à coder en indicatrices</caption>
              <thead><tr>${PARTICIPANT}<th scope="col">${B.titre}</th>${B.courts.map((c, j) => `<th scope="col" class="cd-n cd-c${j}">${c}</th>`).join('')}</tr></thead>
              <tbody>${B.valeurs.map((v, i) => `<tr><th scope="row">P${i + 1}</th><td class="cd-filiere cd-c${v}"><span class="cd-long">${B.categories[v]}</span><span class="cd-court">${(B.abreges || B.categories)[v]}</span></td>${B.categories.map((_, j) => `<td class="cd-n cd-c${j}"><button type="button" class="cd-case cd-bin" data-i="${i}" data-j="${j}"></button></td>`).join('')}</tr>`).join('')}</tbody>
              <tfoot hidden><tr><th scope="row" colspan="2">Moyenne</th>${B.categories.map((_, j) => `<td class="cd-n cd-c${j}"></td>`).join('')}</tr></tfoot>
            </table>
          </div>
          <div class="cd-actions"><button type="button" class="btn primaire" data-verifier="ind">Vérifier</button><button type="button" class="btn-lien" data-effacer="ind">Tout effacer</button></div>
          <div class="cd-retour" aria-live="polite"></div>
        </div>
      </div>
      <p class="qt-verdict cd-verdict cd-coder-bilan" hidden></p>`;

    const partie = p => racine.querySelector(`.cd-partie[data-p="${p}"]`);
    const bilan = racine.querySelector('.cd-coder-bilan');

    function majCases() {
      partie('rang').querySelectorAll('.cd-case').forEach(b => {
        const i = +b.dataset.i;
        const v = codesA[i];
        b.textContent = v || '';
        b.classList.toggle('vide', !v);
        b.setAttribute('aria-label', `Code de P${i + 1}, niveau ${A.niveaux[A.valeurs[i]]} : ${v || 'vide'}`);
      });
      partie('ind').querySelectorAll('.cd-case').forEach(b => {
        const i = +b.dataset.i;
        const j = +b.dataset.j;
        const v = cases[i][j];
        b.textContent = v;
        b.classList.toggle('un', v === 1);
        b.setAttribute('aria-label', `P${i + 1}, colonne ${B.courts[j]} : ${v}`);
      });
    }

    // Une case modifiée efface le verdict de sa partie
    function modifie(p, b) {
      b.classList.remove('faux');
      b.classList.remove('neuf');
      void b.offsetWidth;
      b.classList.add('neuf');
      if (reussi[p] || partie(p).querySelector('.cd-retour').innerHTML) {
        reussi[p] = false;
        partie(p).classList.remove('reussie');
        partie(p).querySelector('.cd-retour').innerHTML = '';
        if (p === 'ind') partie('ind').querySelector('tfoot').hidden = true;
        majBilan();
      }
    }

    function retour(p, classe, html, faux) {
      const P = partie(p);
      P.querySelectorAll('.cd-case').forEach(b => b.classList.remove('faux'));
      (faux || []).forEach(b => b.classList.add('faux'));
      P.querySelector('.cd-retour').innerHTML = `<p class="verdict ${classe}">${classe === 'ok' ? 'Bien vu.' : classe === 'ambre' ? 'Presque.' : 'Pas tout à fait.'}</p><p class="cd-explication">${html}</p>`;
    }

    function verifierRang() {
      const P = partie('rang');
      const boutons = [...P.querySelectorAll('.cd-case')];
      const vides = codesA.filter(v => !v).length;
      reussi.rang = false;
      if (vides) {
        retour('rang', 'ko', `Il reste ${vides}\u00a0case${vides > 1 ? 's' : ''} vide${vides > 1 ? 's' : ''}. Donnez un code à chaque participant.`, boutons.filter((_, i) => !codesA[i]));
        return;
      }
      const juste = A.valeurs.map(v => v + 1);
      const faux = boutons.filter((_, i) => codesA[i] !== juste[i]);
      if (!faux.length) {
        reussi.rang = true;
        retour('rang', 'ok', T.rang.bravo);
        return;
      }
      // Le code donné à chaque niveau (un ensemble, s'il y en a plusieurs)
      const parNiveau = A.niveaux.map((_, c) => new Set(A.valeurs.map((v, i) => (v === c ? codesA[i] : 0)).filter(Boolean)));
      if (parNiveau.some(s => s.size > 1)) {
        const c = parNiveau.findIndex(s => s.size > 1);
        retour('rang', 'ko', `Deux participants de niveau « ${A.niveaux[c]} » ont reçu des codes différents. Un même niveau doit toujours avoir le même code.`, faux);
        return;
      }
      const code = parNiveau.map(s => [...s][0]);
      if (new Set(code).size < code.length) {
        retour('rang', 'ko', 'Deux niveaux différents ont reçu le même code. On ne pourrait plus les distinguer.', faux);
        return;
      }
      if (code.every((x, c) => x === kA - c)) {
        retour('rang', 'ambre', `L'ordre est gardé, mais à l'envers. Un code plus grand voudrait dire un niveau plus faible. On donne d'habitude le code 1 au niveau le plus faible, ici « ${A.niveaux[0]} ».`);
        return;
      }
      // Deux niveaux dont les codes sont dans le mauvais ordre
      let a = 0;
      let b = 1;
      cherche: for (let x = 0; x < kA; x++) for (let y = x + 1; y < kA; y++) if (code[x] > code[y]) { a = x; b = y; break cherche; }
      retour('rang', 'ko', `Chaque niveau a son code, mais les codes ne suivent pas l'ordre des niveaux. Ici, « ${A.niveaux[a]} » reçoit un code plus grand ${/^[aeiouyéèêàâîôû]/i.test(A.niveaux[b]) ? 'qu\'' : 'que '}« ${A.niveaux[b]} », alors qu'il est en dessous.`, faux);
    }

    function verifierInd() {
      const P = partie('ind');
      const faux = [];
      let message = '';
      B.valeurs.forEach((v, i) => {
        const uns = cases[i].map((x, j) => (x ? j : -1)).filter(j => j >= 0);
        cases[i].forEach((x, j) => { if (x !== (j === v ? 1 : 0)) faux.push(P.querySelector(`.cd-case[data-i="${i}"][data-j="${j}"]`)); });
        if (message) return;
        if (!uns.length) message = `P${i + 1} n'a de 1 dans aucune colonne. Chaque participant appartient pourtant à une filière.`;
        else if (uns.length > 1) message = `P${i + 1} a un 1 dans plusieurs colonnes. Un participant ne suit pourtant qu'une seule filière.`;
        else if (uns[0] !== v) message = `Le 1 de P${i + 1} n'est pas dans la colonne de sa filière, ${B.categories[v]}.`;
      });
      reussi.ind = !faux.length;
      const pied = P.querySelector('tfoot');
      if (reussi.ind) {
        pied.querySelectorAll('td').forEach((td, j) => {
          const p = B.valeurs.filter(v => v === j).length / n;
          td.innerHTML = `${W.fmt(p)}<small>${pct(p)}</small>`;
        });
        pied.hidden = false;
        retour('ind', 'ok', T.ind.bravo);
      } else {
        retour('ind', 'ko', `${message} ${faux.length}\u00a0case${faux.length > 1 ? 's' : ''} à corriger.`, faux);
      }
    }

    function majBilan() {
      partie('rang').classList.toggle('reussie', reussi.rang);
      partie('ind').classList.toggle('reussie', reussi.ind);
      bilan.hidden = !(reussi.rang && reussi.ind);
      bilan.innerHTML = '<strong>Votre tableau est prêt pour l\'analyse.</strong> Le niveau d\'anglais garde son ordre grâce au rang, et la filière n\'a reçu aucun ordre inventé grâce aux indicatrices.';
    }

    function changerCase(b, valeur) {
      const p = b.closest('.cd-partie').dataset.p;
      const i = +b.dataset.i;
      if (p === 'rang') codesA[i] = valeur === undefined ? (codesA[i] % kA) + 1 : valeur;
      else {
        const j = +b.dataset.j;
        cases[i][j] = valeur === undefined ? 1 - cases[i][j] : valeur;
      }
      majCases();
      modifie(p, b);
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('cd-case')) changerCase(b);
      else if (b.dataset.verifier) {
        if (b.dataset.verifier === 'rang') verifierRang(); else verifierInd();
        majBilan();
      } else if (b.dataset.effacer) {
        const p = b.dataset.effacer;
        if (p === 'rang') codesA.fill(0); else cases.forEach(l => l.fill(0));
        reussi[p] = false;
        partie(p).querySelectorAll('.cd-case').forEach(x => x.classList.remove('faux'));
        partie(p).querySelector('.cd-retour').innerHTML = '';
        if (p === 'ind') partie('ind').querySelector('tfoot').hidden = true;
        majCases();
        majBilan();
      }
    });
    // Au clavier, comme dans un tableur : taper le chiffre, ou l'effacer
    racine.addEventListener('keydown', e => {
      const b = e.target.closest('.cd-case');
      if (!b) return;
      const rang = b.closest('.cd-partie').dataset.p === 'rang';
      const max = rang ? kA : 1;
      if (/^[0-9]$/.test(e.key) && +e.key <= max && (rang ? +e.key >= 1 : true)) { e.preventDefault(); changerCase(b, +e.key); }
      else if ((e.key === 'Backspace' || e.key === 'Delete') && rang) { e.preventDefault(); changerCase(b, 0); }
    });

    majCases();
    majBilan();
  };
})();
