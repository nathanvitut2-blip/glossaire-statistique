/* « effectifs-pourcentages » : deux groupes de tailles très différentes répondent à la même question
   (une variable qualitative). Un diagramme en barres groupées les compare, une paire de barres par
   catégorie. En effectifs, le grand groupe domine partout, simplement parce qu'il compte plus de monde ;
   en pourcentages (l'effectif divisé par la taille du groupe), chaque groupe est ramené à 100 et la
   comparaison devient juste. Une question oblige à choisir avant de basculer. L'axe vertical part de 0.

   Contenu (dans le fichier de la notion) :
     <div data-widget="effectifs-pourcentages" data-config='{"id": "…", "question": "…",
          "categories": ["Non", …], "groupes": ["Psychologie", "Sociologie"], "courts": ["Psycho", "Socio"],
          "effectifs": [[180, 75, 45], [36, 24, 20]], "cible": 2}'>
       <p data-cas="question">La question posée à l'étudiant</p>
       <p data-cas="juste">…</p> <p data-cas="faux">…</p>
       <p data-cas="effectifs">…</p> <p data-cas="pourcentages">…</p>
       <p data-cas="taille">…</p>
     </div>
   "effectifs" donne, pour chaque groupe, l'effectif de chaque catégorie. "cible" est le numéro (à partir
   de 0) de la catégorie sur laquelle porte la question ; la bonne réponse est le groupe où sa proportion
   est la plus grande. Dans les messages : {grand} et {petit} (noms des groupes, le plus nombreux d'abord),
   {nGrand} et {nPetit} (leurs effectifs dans la catégorie), {pGrand} et {pPetit} (leurs pourcentages),
   {tGrand} et {tPetit} (leurs tailles), {rapport} (combien de fois le grand groupe est plus nombreux).
   Après la réponse, le tiroir « Modifier les données » règle le nombre d'étudiants du second groupe (de
   20 à 400, mêmes proportions). Le message « taille » s'affiche alors, avec les mêmes nombres. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W['effectifs-pourcentages'] = function (racine, cfg) {
    const f = W.reFmt;
    const textes = W.reTextes(racine);
    const cats = cfg.categories || [];
    const groupes = cfg.groupes || [];
    const courts = cfg.courts || groupes;
    const eff = (cfg.effectifs || []).map(l => l.map(Number));
    if (groupes.length !== 2 || eff.length !== 2 || eff.some(l => l.length !== cats.length)) return;
    const base = eff.map(l => l.slice());   // les données de départ
    const cible = Math.max(0, Math.min(cats.length - 1, cfg.cible ?? cats.length - 1));
    let tailles, pcts, grand, petit, bonne, valeurs;
    function calcul() {
      tailles = eff.map(l => l.reduce((a, b) => a + b, 0));
      pcts = eff.map((l, g) => l.map(n => W.gqPct(n, tailles[g])));
      grand = tailles[0] >= tailles[1] ? 0 : 1;
      petit = 1 - grand;
      // La bonne réponse : le groupe où la proportion de la catégorie visée est la plus grande (produit en croix, sur des entiers)
      bonne = eff[0][cible] * tailles[1] >= eff[1][cible] * tailles[0] ? 0 : 1;
      const rapport = Math.round((tailles[grand] / tailles[petit]) * 100) / 100;
      const exactRapport = (tailles[grand] * 100) % tailles[petit] === 0;
      valeurs = {
        grand: groupes[grand].toLowerCase(), petit: groupes[petit].toLowerCase(),
        nGrand: f(eff[grand][cible]), nPetit: f(eff[petit][cible]),
        pGrand: pcts[grand][cible].texte, pPetit: pcts[petit][cible].texte,
        tGrand: f(tailles[grand]), tPetit: f(tailles[petit]),
        rapport: (exactRapport ? '' : 'environ ') + f(rapport, 2) + '\u00a0fois'
      };
    }
    calcul();
    // Le second groupe garde ses proportions : n étudiants répartis au plus juste (méthode du plus fort reste)
    function repartir(n) {
      const t = base[1].reduce((a, b) => a + b, 0);
      const parts = base[1].map(x => (x * n) / t);
      const ent = parts.map(Math.floor);
      let reste = n - ent.reduce((a, b) => a + b, 0);
      parts.map((p, i) => [p - ent[i], i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => { if (reste-- > 0) ent[i]++; });
      return ent;
    }
    let mode = 'effectifs';
    let reponse = null;
    const G = {};
    const uid = 'ep-' + Math.random().toString(36).slice(2, 7);

    racine.classList.add('w-effectifs-pourcentages');
    racine.innerHTML = `
      <div class="gq-corps">
        <div class="gq-cadre">
          <p class="gq-cadre-titre">« ${cfg.question || ''} »</p>
          <p class="gq-ep-groupes">${groupes.map((g, i) => `<span class="gq-ep-g gq-g${i + 1}"><i aria-hidden="true"></i>${g}, <span data-taille="${i}">${f(tailles[i])}</span>&nbsp;étudiants</span>`).join('')}</p>
          <div class="gq-ep-graphe" role="img">
            <p class="gq-ep-axe-nom" aria-hidden="true"></p>
            <div class="gq-ep-grads" aria-hidden="true"></div>
            <div class="gq-ep-cols" aria-hidden="true">
              ${cats.map((c, k) => `
                <div class="gq-ep-col${k === cible ? ' gq-ep-cible' : ''}">
                  <div class="gq-ep-paire">
                    ${groupes.map((g, i) => `<div class="gq-ep-barre gq-g${i + 1}" data-g="${i}" data-k="${k}"><span class="gq-ep-val"></span><span class="gq-ep-court">${courts[i]}</span></div>`).join('')}
                  </div>
                </div>`).join('')}
            </div>
            <div class="gq-ep-noms" aria-hidden="true">${cats.map((c, k) => `<span${k === cible ? ' class="gq-ep-cible"' : ''}>${c}</span>`).join('')}</div>
          </div>
        </div>
        <div class="gq-cote">
          <div class="gq-reglage">
            <span class="gq-lib" id="${uid}-mode">Hauteur des barres</span>
            <div class="seg eq-seg gq-seg" role="radiogroup" aria-labelledby="${uid}-mode">
              <button type="button" role="radio" data-valeur="effectifs" aria-checked="true">Effectifs</button>
              <button type="button" role="radio" data-valeur="pourcentages" aria-checked="false">Pourcentages</button>
            </div>
          </div>
          <div class="gq-question">
            <p class="gq-question-txt" id="${uid}-q">${textes.question || ''}</p>
            <div class="gq-choix" role="group" aria-labelledby="${uid}-q">
              ${groupes.map((g, i) => `<button type="button" class="btn secondaire" data-rep="${i}">${g}</button>`).join('')}
            </div>
          </div>
          <p class="gq-msg" aria-live="polite"></p>
        </div>
      </div>`;

    const graphe = racine.querySelector('.gq-ep-graphe');
    const axeNom = racine.querySelector('.gq-ep-axe-nom');
    const boiteGrads = racine.querySelector('.gq-ep-grads');
    const barres = [...racine.querySelectorAll('.gq-ep-barre')];
    const msg = racine.querySelector('.gq-msg');
    const choix = [...racine.querySelectorAll('[data-rep]')];

    function echelle() {
      const vals = mode === 'effectifs' ? eff.flat() : pcts.flat().map(p => p.v);
      const m = Math.max(...vals);
      const pas = W.rePas(m, 5);
      return { pas, max: Math.ceil(m / pas - 1e-9) * pas };
    }

    function dessiner() {
      racine.querySelectorAll('[data-taille]').forEach(x => { x.textContent = f(tailles[+x.dataset.taille]); });
      const e = echelle();
      G.e = e;
      boiteGrads.textContent = '';
      for (let v = 0; v <= e.max + 1e-9; v += e.pas) {
        const d = document.createElement('div');
        d.className = 'gq-grad' + (v === 0 ? ' gq-zero' : '');
        d.style.bottom = ((v / e.max) * 100).toFixed(3) + '%';
        d.innerHTML = `<b>${f(v)}${mode === 'pourcentages' ? '\u00a0%' : ''}</b>`;
        boiteGrads.appendChild(d);
      }
      axeNom.textContent = mode === 'effectifs' ? 'Effectif (nombre d’étudiants)' : 'Pourcentage de la filière';
      barres.forEach(b => {
        const g = +b.dataset.g;
        const k = +b.dataset.k;
        const v = mode === 'effectifs' ? eff[g][k] : pcts[g][k].v;
        b.style.setProperty('--h', ((v / e.max) * 100).toFixed(3) + '%');
        b.querySelector('.gq-ep-val').textContent = mode === 'effectifs' ? f(eff[g][k]) : pcts[g][k].texte;
      });
      const desc = cats.map((c, k) => `${c} : ${groupes.map((g, i) => `${g} ${mode === 'effectifs' ? f(eff[i][k]) : pcts[i][k].texte}`).join(', ')}`).join(' ; ');
      graphe.setAttribute('aria-label', `Diagramme en barres groupées, en ${mode}. ${desc}.`);
      racine.dataset.etat = JSON.stringify({
        mode, reponse, bonne, tailles, max: e.max, pas: e.pas,
        valeurs: barres.map(b => b.querySelector('.gq-ep-val').textContent),
        hauteurs: barres.map(b => +parseFloat(b.style.getPropertyValue('--h')).toFixed(3))
      });
    }

    W.eqSeg(racine.querySelector('.gq-seg'), v => {
      mode = v;
      dessiner();
      if (reponse !== null || mode === 'pourcentages') msg.innerHTML = W.reRemplir(textes[mode] || '', valeurs);
      msg.className = 'gq-msg';
    });

    racine.querySelector('.gq-choix').addEventListener('click', e => {
      const b = e.target.closest('[data-rep]');
      if (!b) return;
      reponse = +b.dataset.rep;
      const juste = reponse === bonne;
      choix.forEach(x => {
        const i = +x.dataset.rep;
        x.classList.toggle('juste', i === bonne);
        x.classList.toggle('faux', i === reponse && !juste);
        x.setAttribute('aria-pressed', String(i === reponse));
      });
      msg.innerHTML = `<strong>${juste ? 'Bien vu.' : 'Pas tout à fait.'}</strong> ${W.reRemplir(textes[juste ? 'juste' : 'faux'] || '', valeurs)}`;
      msg.className = 'gq-msg ' + (juste ? 'gq-ok' : 'gq-ko');
      dessiner();
      tiroir.voir(true);
    });

    // Le tiroir : combien d'étudiants dans le second groupe, entre 20 et 400
    function changer(n) {
      eff[1] = repartir(n);
      calcul();
      dessiner();
      msg.innerHTML = W.reRemplir(textes.taille || '', valeurs);
      msg.className = 'gq-msg';
    }
    const total2 = base[1].reduce((a, b) => a + b, 0);
    const tiroir = W.tiroir(racine, { remettre() { eff[1] = base[1].slice(); calcul(); curseur.poser(total2); dessiner(); msg.innerHTML = ''; } });
    const curseur = W.tiroirCurseur(tiroir.corps, {
      libelle: `Étudiants en ${groupes[1].toLowerCase()}`, min: 20, max: 400, pas: 10, valeur: total2, format: n => f(n), change: changer
    });

    dessiner();
  };
})();
