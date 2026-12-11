/* L'escalier des échelles : quatre marches (nominale, ordinale, intervalle, rapport). Chaque marche
   ajoute une question que l'on peut poser aux données, et la pile de questions forme l'escalier.
   On touche une marche pour la voir en action avec un petit exemple manipulable :
     1. mélanger les groupes sanguins sans rien perdre ;
     2. étirer les écarts entre faible, modérée et sévère sans changer l'ordre (et voir ce qu'un mélange détruit) ;
     3. déplacer le zéro des degrés : l'écart ne bouge pas, le rapport change tout le temps ;
     4. comparer deux temps de réaction à partir d'un zéro qui, lui, ne bouge pas.

   Contenu (dans le fichier de la notion), quatre marches dans l'ordre :
     <div data-widget="escalier" data-config='{"id": "escalier"}'>
       <div class="marche" data-nom="Nominale" data-famille="Qualitative" data-question="Est-ce pareil ?">
         <p>Définition courte (un ou deux paragraphes, liens permis).</p>
         <ul><li>Exemple</li><li>Exemple</li></ul>
       </div> …
     </div>
   Les textes et les exemples se modifient librement dans le fichier de la notion. Les petits exemples
   manipulables sont dessinés ici, dans l'ordre des marches. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  // Intl écrit le signe moins avec un trait d'union : on le remplace par le vrai signe « − »
  const nf = d => { const f = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d }); return { format: v => f.format(v).replace('-', '−') }; };
  const f0 = nf(0);
  const f2 = nf(2);

  const SYMBOLES = ['=', '>', '−', '×'];
  const FAMILLES = [['Qualitatives', 'des catégories'], ['Quantitatives', 'des mesures numériques']];
  const PERSO = '<svg class="es-p" viewBox="0 0 12 14" aria-hidden="true"><circle cx="6" cy="3.5" r="2.8"/><path d="M.8 13.6c0-3.1 2.3-5.2 5.2-5.2s5.2 2.1 5.2 5.2z"/></svg>';
  const GRIMPEUR = '<svg viewBox="0 0 24 30" aria-hidden="true"><circle cx="12" cy="5.5" r="4.2"/><path d="M12 10.5v9M12 19.5l-4.5 8.5M12 19.5l4.5 8.5M12 13l-6 4M12 13l6-3.5"/></svg>';
  const CADENAS = '<svg class="es-cadenas" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';

  // Groupes sanguins de dix participants (à peu près la répartition française)
  const GROUPES = [['A', 4], ['B', 1], ['AB', 1], ['O', 4]];
  const NIVEAUX = ['faible', 'modérée', 'sévère'];

  W.escalier = function (racine, cfg) {
    const id = cfg.id || 'escalier';
    const marches = [...racine.querySelectorAll(':scope > .marche')].slice(0, 4).map(m => ({
      nom: m.dataset.nom || '',
      famille: m.dataset.famille || '',
      question: m.dataset.question || '',
      texte: [...m.children].filter(e => e.tagName !== 'UL').map(e => e.outerHTML).join(''),
      exemples: [...m.querySelectorAll(':scope > ul > li')].map(li => li.innerHTML)
    }));
    if (marches.length < 4) return;
    let sel = 0;
    let arreter = null; // nettoyage de l'exemple en cours

    racine.classList.add('w-escalier');
    racine.innerHTML = `
      <div class="es-scene">
        <div class="es-marches" role="tablist" aria-label="Les quatre échelles de mesure">
          ${marches.map((m, k) => `
            <button type="button" role="tab" class="es-marche sc-${k}" id="${id}-onglet-${k}" aria-controls="${id}-panneau" aria-selected="false" tabindex="-1">
              <span class="es-grimpeur" aria-hidden="true">${GRIMPEUR}</span>
              <span class="es-pile" aria-hidden="true">${marches.slice(0, k + 1).map((q, j) => `
                <span class="es-bloc sc-${j}${j === k ? ' neuf' : ''}"><b>${SYMBOLES[j]}</b><span class="es-q">${q.question.replace(/-/g, '\u2011')}</span></span>`).join('')}
              </span>
              <span class="es-nom">${m.nom}</span>
              <span class="sr-only">. Variable ${m.famille.toLowerCase()}. ${k + 1} question${k ? 's' : ''} possible${k ? 's' : ''}.</span>
            </button>`).join('')}
        </div>
        <div class="es-familles" aria-hidden="true">
          ${FAMILLES.map((f, j) => `<span class="es-fam f${j}"><strong>${f[0]}</strong><small>${f[1]}</small></span>`).join('')}
        </div>
      </div>
      <div class="es-panneau" id="${id}-panneau" role="tabpanel" tabindex="-1"></div>`;

    const onglets = [...racine.querySelectorAll('.es-marche')];
    const panneau = racine.querySelector('.es-panneau');

    function choisir(k, focus) {
      sel = k;
      onglets.forEach((o, j) => {
        o.setAttribute('aria-selected', String(j === k));
        o.tabIndex = j === k ? 0 : -1;
        o.classList.toggle('vue', o.classList.contains('vue') || j === k);
      });
      panneau.setAttribute('aria-labelledby', onglets[k].id);
      if (focus) onglets[k].focus();
      dessinerPanneau();
    }

    function dessinerPanneau() {
      if (arreter) { arreter(); arreter = null; }
      const m = marches[sel];
      panneau.className = `es-panneau sc-${sel}`;
      panneau.innerHTML = `
        <div class="es-tete">
          <span class="es-tag sc-${sel}">${m.nom}</span>
          <span class="es-famtag">Variable ${m.famille.toLowerCase()}</span>
          <span class="es-nouvelle"><span class="es-lib">${sel ? 'La question en plus' : 'La question de cette marche'}</span><b class="es-sym">${SYMBOLES[sel]}</b><strong>${m.question}</strong></span>
        </div>
        <div class="es-corps">
          <div class="es-texte">
            ${m.texte}
            ${m.exemples.length ? `<div class="es-exemples"><span class="ec-k">Exemples</span><ul class="es-ex">${m.exemples.map(e => `<li>${e}</li>`).join('')}</ul></div>` : ''}
          </div>
          <div class="es-demo"></div>
        </div>
        <p class="qt-verdict es-verdict" aria-live="polite"></p>
        <div class="es-nav">
          ${sel < 3 ? `<button type="button" class="btn primaire" data-aller="${sel + 1}">Monter d'une marche<svg class="es-fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></button>` : ''}
          ${sel > 0 ? `<button type="button" class="btn-lien" data-aller="${sel === 3 ? 0 : sel - 1}">${sel === 3 ? 'Revenir à la première marche' : 'Redescendre d\'une marche'}</button>` : ''}
        </div>`;
      const demo = panneau.querySelector('.es-demo');
      const verdict = panneau.querySelector('.es-verdict');
      arreter = [demoGroupes, demoDouleur, demoZero, demoTemps][sel](demo, verdict) || null;
    }

    // ---------- 1. Nominale : mélanger les groupes sanguins ----------
    function demoGroupes(demo, verdict) {
      demo.innerHTML = `
        <span class="ec-k">Le groupe sanguin de dix participants</span>
        <div class="es-boites">${GROUPES.map(([g, n]) => `
          <div class="es-boite" data-g="${g}">
            <strong>${g}</strong>
            <span class="es-gens" aria-hidden="true">${PERSO.repeat(n)}</span>
            <small>${n} personne${n > 1 ? 's' : ''}</small>
          </div>`).join('')}
        </div>
        <div class="es-actions"><button type="button" class="btn secondaire" data-melanger>${ICONE_MELANGE}Mélanger l'ordre</button></div>`;
      const boites = demo.querySelector('.es-boites');
      let fois = 0;
      const dire = ordre => {
        verdict.innerHTML = fois
          ? `<strong>Nouvel ordre (${ordre}), et rien n'est perdu.</strong> Chaque personne reste dans son groupe, et l'on peut toujours dire si deux personnes ont le même. Il n'y avait aucun ordre à respecter.`
          : '<strong>Quatre groupes, rangés ici dans un ordre quelconque.</strong> Mélangez-les pour voir ce que l\'on perd.';
      };
      demo.querySelector('[data-melanger]').addEventListener('click', () => {
        const avant = [...boites.children];
        const pos = new Map(avant.map(b => [b, b.getBoundingClientRect()]));
        let ordre;
        do { ordre = melange(avant); } while (ordre.every((b, i) => b === avant[i]));
        ordre.forEach(b => boites.appendChild(b));
        // Animation « FLIP » : chaque boîte part de son ancienne place et glisse vers la nouvelle
        ordre.forEach(b => {
          const a = pos.get(b);
          const n = b.getBoundingClientRect();
          b.style.transition = 'none';
          b.style.transform = `translate(${a.left - n.left}px, ${a.top - n.top}px)`;
        });
        void boites.offsetWidth;
        ordre.forEach(b => { b.style.transition = ''; b.style.transform = ''; });
        fois++;
        dire(ordre.map(b => b.dataset.g).join(', '));
      });
      dire();
    }

    // ---------- 2. Ordinale : étirer les écarts sans changer l'ordre ----------
    function demoDouleur(demo, verdict) {
      const uid = `${id}-douleur`;
      demo.innerHTML = `
        <span class="ec-k">La douleur décrite par un patient</span>
        <div class="es-piste" aria-hidden="true">
          <span class="es-rail"></span>
          <span class="es-ecart g"><i>?</i></span>
          <span class="es-ecart d"><i>?</i></span>
          ${NIVEAUX.map((n, j) => `<span class="es-niv n${j}"><i></i><b></b></span>`).join('')}
        </div>
        <div class="reglage">
          <div class="reglage-tete"><label for="${uid}">Placer « modérée »</label></div>
          <input type="range" id="${uid}" min="8" max="92" step="1" value="50">
        </div>
        <div class="es-actions"><button type="button" class="btn secondaire" data-melanger>${ICONE_MELANGE}Mélanger l'ordre</button></div>`;
      const piste = demo.querySelector('.es-piste');
      const curseur = demo.querySelector('input');
      const bouton = demo.querySelector('[data-melanger]');
      const niv = [...demo.querySelectorAll('.es-niv')];
      let p = 50;
      let ordre = [0, 1, 2];
      let bouge = false;

      function maj() {
        const melange_ = ordre.some((v, i) => v !== i);
        const places = [0, p, 100];
        niv.forEach((el, j) => {
          el.style.left = places[j] + '%';
          el.querySelector('b').textContent = NIVEAUX[ordre[j]];
        });
        piste.style.setProperty('--p', p + '%');
        piste.classList.toggle('faux', melange_);
        curseur.disabled = melange_;
        bouton.innerHTML = melange_ ? 'Rétablir l\'ordre' : `${ICONE_MELANGE}Mélanger l'ordre`;
        verdict.classList.toggle('es-ko', melange_);
        if (melange_) {
          // La première paire inversée, de gauche à droite
          const [i, j] = [[0, 1], [0, 2], [1, 2]].find(([a, b]) => ordre[a] > ordre[b]);
          verdict.innerHTML = `<strong>Cette fois, on a perdu quelque chose.</strong> Une douleur ${NIVEAUX[ordre[i]]} passe maintenant avant une douleur ${NIVEAUX[ordre[j]]}, et les données ne disent plus la vérité. Pour une variable ordinale, l'ordre fait partie de l'information.`;
          return;
        }
        if (!bouge) {
          verdict.innerHTML = '<strong>« Modérée » est-elle pile au milieu ?</strong> Personne ne peut le dire. Faites glisser le curseur pour étirer les écarts.';
          return;
        }
        const ou = p < 25 ? 'est collée à « faible »' : p < 42 ? 'est plus près de « faible »' : p <= 58 ? 'est à peu près au milieu' : p <= 75 ? 'est plus près de « sévère »' : 'est collée à « sévère »';
        verdict.innerHTML = `<strong>Ici, « modérée » ${ou}. Pourquoi pas ?</strong> L'ordre est toujours respecté, et les données disent la même chose. L'écart entre deux niveaux, lui, n'est pas mesurable.`;
      }
      curseur.addEventListener('input', () => { p = +curseur.value; bouge = true; maj(); });
      bouton.addEventListener('click', () => {
        if (ordre.some((v, i) => v !== i)) ordre = [0, 1, 2];
        else do { ordre = melange([0, 1, 2]); } while (ordre[0] === 0 && ordre[2] === 2);
        maj();
      });
      maj();
    }

    // ---------- 3. Intervalle : déplacer le zéro ----------
    function demoZero(demo, verdict) {
      const uid = `${id}-zero`;
      const BAS = -25;
      const HAUT = 35;
      const MATIN = 10;
      const APREM = 20;
      const pos = c => ((c - BAS) / (HAUT - BAS)) * 100;
      demo.innerHTML = `
        <span class="ec-k">Deux températures de la même journée</span>
        <div class="es-regle" aria-hidden="true">
          <span class="es-moment m" style="left:${pos(MATIN)}%"><b></b><small>Matin</small></span>
          <span class="es-moment a" style="left:${pos(APREM)}%"><b></b><small>Après-midi</small></span>
          <span class="es-entre" style="left:${pos(MATIN)}%;width:${pos(APREM) - pos(MATIN)}%"></span>
          <div class="es-graduation"></div>
        </div>
        <div class="reglage">
          <div class="reglage-tete"><label for="${uid}">Déplacer le zéro</label><output for="${uid}"></output></div>
          <input type="range" id="${uid}" min="-20" max="8" step="1" value="0">
        </div>
        <div class="es-chiffres">
          <div class="stat"><span class="lib">Écart</span><span class="val" data-ecart></span><small class="es-ok">ne bouge jamais</small></div>
          <div class="stat"><span class="lib">Rapport</span><span class="val" data-rapport></span><small class="es-bof">dépend du zéro</small></div>
        </div>`;
      const grad = demo.querySelector('.es-graduation');
      const curseur = demo.querySelector('input');
      const sortie = demo.querySelector('output');
      const [bM, bA] = demo.querySelectorAll('.es-moment b');
      function maj() {
        const z = +curseur.value;
        const v = c => c - z; // la valeur lue sur l'échelle dont le zéro est en z
        let ticks = '';
        for (let c = BAS; c <= HAUT; c++) {
          const val = v(c);
          if (val % 5) continue;
          const zero = val === 0;
          const bord = zero ? (pos(c) < 20 ? ' g' : pos(c) > 80 ? ' d' : '') : '';
          ticks += `<span class="es-tick${zero ? ' zero' : ''}${bord}${val % 10 ? ' mineur' : ''}" style="left:${pos(c)}%">${val % 10 && !zero ? '' : `<b>${f0.format(val)}</b>`}${zero ? `<small>${z === 0 ? 'l\'eau gèle' : 'nouveau zéro'}</small>` : ''}</span>`;
        }
        grad.innerHTML = ticks;
        bM.textContent = `${f0.format(v(MATIN))}°`;
        bA.textContent = `${f0.format(v(APREM))}°`;
        sortie.textContent = z === 0 ? 'zéro des degrés Celsius' : `${f0.format(Math.abs(z))}° plus ${z < 0 ? 'bas' : 'haut'}`;
        const r = v(APREM) / v(MATIN);
        demo.querySelector('[data-ecart]').textContent = '10°';
        demo.querySelector('[data-rapport]').textContent = f2.format(r);
        verdict.innerHTML = z === 0
          ? '<strong>Voici le zéro des degrés Celsius, la température où l\'eau gèle.</strong> C\'est un repère pratique, pas une absence de chaleur. Avec lui, l\'après-midi a l\'air deux fois plus chaud que le matin. Déplacez ce zéro pour voir.'
          : `<strong>Avec ce zéro, l'après-midi a l'air ${f2.format(r)} fois plus chaud que le matin.</strong> Le rapport change dès que l'on déplace le zéro, il ne veut donc rien dire. L'écart, lui, reste de 10\u00a0degrés.`;
      }
      curseur.addEventListener('input', maj);
      maj();
    }

    // ---------- 4. Rapport : un zéro qui ne bouge pas ----------
    function demoTemps(demo, verdict) {
      const uid = `${id}-temps`;
      const LEA = 200;
      const MAX = 800;
      const pc = v => (v / MAX) * 100;
      demo.innerHTML = `
        <span class="ec-k">Deux temps de réaction</span>
        <div class="es-temps">
          <div class="es-tr"><span class="es-qui">Léa</span><span class="es-piste-tr"><i class="lea" style="width:${pc(LEA)}%"></i></span><span class="es-ms">${LEA}\u00a0ms</span></div>
          <div class="es-tr"><span class="es-qui">Tom</span><span class="es-piste-tr"><i class="tom"></i></span><span class="es-ms" data-tom></span></div>
          <div class="es-tr es-axe-tr" aria-hidden="true"><span class="es-qui"></span><span class="es-graduation-tr">${[0, 200, 400, 600, 800].map(v => `<span style="left:${pc(v)}%">${v ? f0.format(v) : CADENAS + '0'}</span>`).join('')}</span><span class="es-ms"></span></div>
        </div>
        <div class="reglage">
          <div class="reglage-tete"><label for="${uid}">Temps de Tom</label><output for="${uid}"></output></div>
          <input type="range" id="${uid}" min="100" max="${MAX}" step="10" value="400">
        </div>
        <div class="es-chiffres">
          <div class="stat"><span class="lib">Écart</span><span class="val" data-ecart></span></div>
          <div class="stat"><span class="lib">Rapport</span><span class="val" data-rapport></span></div>
        </div>`;
      const curseur = demo.querySelector('input');
      const tom = demo.querySelector('.tom');
      function maj() {
        const t = +curseur.value;
        const r = t / LEA;
        tom.style.width = pc(t) + '%';
        // Une petite marque à chaque fois que le temps de Léa « rentre » dans celui de Tom
        tom.style.setProperty('--u', `${(LEA / t) * 100}%`);
        demo.querySelector('[data-tom]').textContent = `${f0.format(t)}\u00a0ms`;
        demo.querySelector('output').textContent = `${f0.format(t)}\u00a0ms`;
        demo.querySelector('[data-ecart]').textContent = `${f0.format(Math.abs(t - LEA))}\u00a0ms`;
        demo.querySelector('[data-rapport]').textContent = f2.format(r);
        const qui = t === LEA ? '<strong>Tom et Léa ont exactement le même temps.</strong>'
          : t > LEA ? `<strong>Tom met ${f2.format(r)} fois plus de temps que Léa.</strong>`
            : `<strong>Léa met ${f2.format(1 / r)} fois plus de temps que Tom.</strong>`;
        verdict.innerHTML = `${qui} Cette fois, le rapport a un sens. 0\u00a0ms veut vraiment dire « aucun temps », et personne ne peut déplacer ce zéro.`;
      }
      curseur.addEventListener('input', maj);
      maj();
    }

    // ---------- Commandes ----------
    racine.addEventListener('click', e => {
      const o = e.target.closest('.es-marche');
      if (o) { const k = onglets.indexOf(o); if (k !== sel) choisir(k); return; }
      const a = e.target.closest('[data-aller]');
      if (a) {
        choisir(+a.dataset.aller);
        onglets[sel].focus({ preventScroll: true });
        // Sur petit écran, on remonte voir l'escalier
        const r = racine.getBoundingClientRect();
        if (r.top < 0) racine.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    });
    racine.querySelector('.es-marches').addEventListener('keydown', e => {
      const k = { ArrowRight: sel + 1, ArrowDown: sel + 1, ArrowLeft: sel - 1, ArrowUp: sel - 1, Home: 0, End: 3 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      choisir((k + 4) % 4, true);
    });

    choisir(0);
  };

  const ICONE_MELANGE = '<svg class="es-icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2.9 4.4 2.6l2.2 3.3c1.2 1.7 2.4 2.6 4.4 2.6H21M3 17h3.5c1.3 0 2.3-.4 3.1-1.2M14.4 8.2c.8-.8 1.8-1.2 3.1-1.2H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';

  function melange(liste) {
    const t = [...liste];
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }
})();
