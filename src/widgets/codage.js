/* Coder une variable nominale : la couleur des yeux de dix participants. Deux façons de faire.
     - En numéros : on choisit soi-même le numéro de chaque couleur. Les participants se placent sur
       un axe selon leur code, et la « moyenne » bouge dès que l'on change les numéros. Six
       numérotations possibles, six moyennes différentes, et aucune n'a de sens.
     - En indicatrices : une colonne de 0 et de 1 par couleur. La moyenne de chaque colonne est la
       proportion de la couleur, et changer l'ordre des colonnes n'y change rien.
   Ce fichier contient aussi W.cleCodes, le petit tableau « catégorie = numéro » repris par le widget
   « rang » (satisfaction codée par rang).

   Contenu (dans le fichier de la notion) :
     <div data-widget="codage" data-config='{"id": "yeux"}'></div>
   Les textes qui changent avec les numéros choisis sont écrits ici. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const NOMS = ['bleu', 'vert', 'marron'];
  // Couleur des yeux de P1 à P10 (numéro de la couleur dans NOMS) : 4 bleus, 1 vert, 5 marron
  const VALEURS = [2, 0, 2, 0, 1, 2, 0, 2, 2, 0];
  const MOTS = ['aucun', 'un seul', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
  const MOTS_F = ['aucune', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
  const OEIL = '<svg class="cd-oeil" viewBox="0 0 24 16" aria-hidden="true"><path d="M1.6 8C4.6 3.3 8 1.3 12 1.3S19.4 3.3 22.4 8C19.4 12.7 16 14.7 12 14.7S4.6 12.7 1.6 8z"/><circle cx="12" cy="8" r="4.7"/></svg>';
  const MELANGE = '<svg class="cd-icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2.9 4.4 2.6l2.2 3.3c1.2 1.7 2.4 2.6 4.4 2.6H21M3 17h3.5c1.3 0 2.3-.4 3.1-1.2M14.4 8.2c.8-.8 1.8-1.2 3.1-1.2H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';

  const maj1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pct = p => `${Math.round(p * 100)} %`;
  // Accord de la couleur avec « les yeux » : bleus, verts, mais marron
  const yeux = nom => (/marron|noisette/.test(nom) ? nom : nom + 's');

  // ---------- Le tableau de codage, partagé avec le widget « rang » ----------
  // Une ligne par catégorie, et pour chacune le choix de son numéro (1 à k). Donner à une catégorie le
  // numéro d'une autre échange leurs deux numéros : chaque numéro reste utilisé une seule fois.
  // o : { id, noms, codes (modifié sur place), classe(c), icone(c), aide (texte facultatif), change(c, autre) }
  W.cleCodes = function (boite, o) {
    const k = o.noms.length;
    boite.classList.add('cd-cle');
    boite.innerHTML = o.noms.map((nom, c) => `
      <div class="cd-cle-ligne ${o.classe ? o.classe(c) : ''}" data-c="${c}">
        <span class="cd-cle-nom" id="${o.id}-cat-${c}">${o.icone ? o.icone(c) : ''}<span>${nom}</span></span>
        <span class="cd-cle-egal" aria-hidden="true">=</span>
        <div class="seg cd-seg" role="radiogroup" aria-labelledby="${o.id}-cat-${c}" data-c="${c}">${Array.from({ length: k }, (_, j) =>
          `<button type="button" role="radio" data-n="${j + 1}" aria-checked="false">${j + 1}</button>`).join('')}</div>
      </div>`).join('') + (o.aide ? `<p class="w-aide cd-cle-aide">${o.aide}</p>` : '');

    function maj() {
      boite.querySelectorAll('.cd-seg').forEach(g => {
        const c = +g.dataset.c;
        // Un seul arrêt de tabulation par ligne : le numéro choisi (les flèches font le reste)
        g.querySelectorAll('button').forEach(b => {
          const choisi = +b.dataset.n === o.codes[c];
          b.setAttribute('aria-checked', String(choisi));
          b.tabIndex = choisi ? 0 : -1;
        });
      });
    }
    function eclairer(c) {
      const l = boite.querySelector(`.cd-cle-ligne[data-c="${c}"]`);
      if (!l) return;
      l.classList.remove('cd-echange');
      void l.offsetWidth;
      l.classList.add('cd-echange');
    }
    function choisir(c, nv) {
      const ancien = o.codes[c];
      if (ancien === nv) return;
      const autre = o.codes.indexOf(nv);
      o.codes[c] = nv;
      if (autre >= 0) o.codes[autre] = ancien;
      maj();
      if (autre >= 0) eclairer(autre);
      o.change(c, autre);
    }
    boite.addEventListener('click', e => {
      const b = e.target.closest('.cd-seg button');
      if (b) choisir(+b.closest('.cd-seg').dataset.c, +b.dataset.n);
    });
    // Au clavier, les flèches font aussi changer le numéro de la ligne
    boite.addEventListener('keydown', e => {
      const b = e.target.closest('.cd-seg button');
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!b || !d) return;
      e.preventDefault();
      const g = b.closest('.cd-seg');
      const c = +g.dataset.c;
      const nv = Math.min(k, Math.max(1, o.codes[c] + d));
      choisir(c, nv);
      g.querySelector(`[data-n="${nv}"]`).focus();
    });
    maj();
  };

  // ---------- La couleur des yeux ----------
  W.codage = function (racine, cfg) {
    const id = cfg.id || 'codage';
    const noms = cfg.categories || NOMS;
    const vals = cfg.valeurs || VALEURS;
    const k = noms.length;
    const n = vals.length;
    const eff = noms.map((_, c) => vals.filter(v => v === c).length);
    const nbNumerotations = [1, 1, 2, 6, 24, 120][k] || 1;
    const codes = noms.map((_, c) => c + 1);
    const vues = new Map(); // numérotation essayée (« 213 ») → moyenne obtenue
    let mode = 'num';
    let ordre = noms.map((_, c) => c); // ordre des colonnes d'indicatrices
    let sel = -1; // colonne d'indicatrice mise en avant
    let melanges = 0;

    const moyenne = () => vals.reduce((s, v) => s + codes[v], 0) / n;
    const pos = code => 14 + ((code - 1) / Math.max(1, k - 1)) * 72; // abscisse sur l'axe, en %
    const nb = (x, f) => (x <= 10 ? (f ? MOTS_F : MOTS)[x] : String(x));

    racine.classList.add('w-codage');
    racine.innerHTML = `
      <div class="seg cd-modes" role="radiogroup" aria-label="Façon de coder la couleur des yeux">
        <button type="button" role="radio" data-mode="num">En numéros</button>
        <button type="button" role="radio" data-mode="ind">En indicatrices</button>
      </div>
      <div class="cd-corps">
        <div class="cd-table-boite"><table class="cd-table"></table></div>
        <div class="cd-cote"></div>
      </div>
      <div class="qt-verdict cd-verdict" aria-live="polite"></div>`;
    const table = racine.querySelector('.cd-table');
    const cote = racine.querySelector('.cd-cote');
    const verdict = racine.querySelector('.cd-verdict');

    const PARTICIPANT = '<th scope="col"><span class="cd-long">Participant</span><span class="cd-court"><span class="sr-only">Participant</span></span></th>';
    const celluleYeux = v => `<td class="cd-yeux cd-c${v}">${OEIL}<span>${noms[v]}</span></td>`;

    // ---------- En numéros ----------
    function dessinerNum() {
      // En numéros, le tableau se couche : une colonne par participant, pour rester court.
      table.className = 'cd-table cd-t-num';
      table.innerHTML = `
        <caption class="sr-only">Couleur des yeux et code de chaque participant</caption>
        <thead><tr><th scope="col"><span class="sr-only">Participant</span></th>${vals.map((v, i) => `<th scope="col" class="cd-n">P${i + 1}</th>`).join('')}<th scope="col" class="cd-n cd-moy-tete">Moyenne</th></tr></thead>
        <tbody>
          <tr><th scope="row">Yeux</th>${vals.map(v => `<td class="cd-n cd-c${v}" title="${noms[v]}">${OEIL}<span class="sr-only">${noms[v]}</span></td>`).join('')}<td class="cd-moy-tete"></td></tr>
          <tr><th scope="row">Code</th>${vals.map(v => `<td class="cd-n cd-code cd-c${v}"><b>${codes[v]}</b></td>`).join('')}<td class="cd-n cd-moy-cell cd-moy-tete"></td></tr>
        </tbody>`;
      cote.innerHTML = `
        <div class="cd-bloc">
          <p class="ec-k">Votre codage</p>
          <div class="cd-cle-boite"></div>
        </div>
        <div class="cd-bloc">
          <p class="ec-k">Les ${nb(n)} participants, placés selon leur code</p>
          <div class="cd-plot" aria-hidden="true">
            <div class="cd-moy"><span></span></div>
            ${noms.map((nom, c) => `
              <div class="cd-pile cd-c${c}" data-c="${c}">
                <span class="cd-eff">${eff[c]}</span>
                <span class="cd-points">${'<i></i>'.repeat(eff[c])}</span>
                <span class="cd-pile-nom"><b></b>${nom}</span>
              </div>`).join('')}
            <span class="cd-axe"></span>
          </div>
          <p class="cd-essais"></p>
        </div>`;
      W.cleCodes(cote.querySelector('.cd-cle-boite'), {
        id, noms, codes,
        classe: c => 'cd-c' + c,
        icone: () => OEIL,
        aide: 'Touchez un numéro pour le donner à une couleur. La couleur qui l’avait prend l’ancien numéro.',
        change: () => majNum()
      });
      majNum();
    }

    function majNum() {
      const m = moyenne();
      const cle = codes.join('');
      if (!vues.has(cle)) vues.set(cle, m);
      table.querySelectorAll('.cd-code b').forEach((b, i) => {
        const v = String(codes[vals[i]]);
        if (b.textContent === v) return;
        b.textContent = v;
        b.classList.remove('neuf');
        void b.offsetWidth;
        b.classList.add('neuf');
      });
      table.querySelector('.cd-moy-cell').textContent = W.fmt(m);
      cote.querySelectorAll('.cd-pile').forEach(p => {
        const c = +p.dataset.c;
        p.style.left = pos(codes[c]) + '%';
        p.querySelector('.cd-pile-nom b').textContent = codes[c];
      });
      const pin = cote.querySelector('.cd-moy');
      pin.style.left = pos(m) + '%';
      pin.querySelector('span').textContent = `moyenne ${W.fmt(m)}`;
      cote.querySelector('.cd-essais').innerHTML = `
        <span class="ec-k">Moyennes obtenues</span>
        <span class="cd-puces">${[...vues].map(([c, x]) => `<b class="${c === cle ? 'actuelle' : ''}">${W.fmt(x)}</b>`).join('')}</span>
        <small>${vues.size} numérotation${vues.size > 1 ? 's' : ''} sur ${nbNumerotations}</small>`;

      // Le code le plus proche de la moyenne, et la couleur qui le porte
      const proche = Math.min(k, Math.max(1, Math.round(m)));
      const cProche = codes.indexOf(proche);
      const pres = Math.abs(m - proche) <= 0.15;
      const e = eff[cProche];
      const quiProche = e === 0 ? `Aucun participant n'a les yeux ${yeux(noms[cProche])}.`
        : e === 1 ? `Un seul participant sur ${nb(n)} a les yeux ${yeux(noms[cProche])}.`
          : `${maj1(nb(e))} participants sur ${nb(n)} ont les yeux ${yeux(noms[cProche])}.`;
      const lo = Math.floor(m);
      const hi = Math.ceil(m);
      const entre = `Elle tombe entre le code du ${noms[codes.indexOf(lo)]} et celui du ${noms[codes.indexOf(hi)]}, et ne correspond à aucune couleur.`;
      let html;
      if (vues.size === 1) {
        html = `<strong>La « couleur des yeux moyenne » vaut ${W.fmt(m)}${pres ? `, presque le code du ${noms[cProche]}` : ''}.</strong> `
          + (pres ? `${quiProche} ` : `${entre} `)
          + 'Changez les numéros pour voir.';
      } else if (vues.size < nbNumerotations) {
        html = `<strong>Mêmes participants, autres numéros, et la moyenne vaut maintenant ${W.fmt(m)}.</strong> `
          + 'Ce nombre décrit vos numéros, pas les participants.';
      } else {
        const tout = [...vues.values()];
        html = `<strong>${maj1(nb(nbNumerotations, true))} numérotations possibles, ${nb(nbNumerotations, true)} « moyennes » différentes, de ${W.fmt(Math.min(...tout))} à ${W.fmt(Math.max(...tout))}.</strong> `
          + 'Aucune n\'a de sens, car les numéros d\'une variable nominale sont de simples étiquettes.';
      }
      if (vues.size > 1) html += ' <button type="button" class="btn-lien cd-vers-ind" data-vers="ind">Essayer les indicatrices</button>';
      verdict.innerHTML = html;
      verdict.classList.remove('cd-bien');
    }

    // ---------- En indicatrices ----------
    function dessinerInd() {
      table.className = 'cd-table cd-t-ind';
      cote.innerHTML = `
        <div class="cd-bloc">
          <p class="ec-k">La moyenne de chaque colonne</p>
          <div class="cd-barres"></div>
          <p class="cd-calcul" aria-live="polite"></p>
          <div><button type="button" class="btn secondaire cd-melanger" data-melanger>${MELANGE}Mélanger les colonnes</button></div>
        </div>`;
      majInd();
    }

    function majInd(avant) {
      const s = c => (sel === c ? ' cd-sel' : '');
      table.innerHTML = `
        <caption class="sr-only">Couleur des yeux de chaque participant, codée en indicatrices</caption>
        <thead><tr>${PARTICIPANT}<th scope="col">Yeux</th>${ordre.map(c => `<th scope="col" class="cd-n cd-c${c}${s(c)}">${maj1(noms[c])}</th>`).join('')}</tr></thead>
        <tbody>${vals.map((v, i) => `<tr><th scope="row">P${i + 1}</th>${celluleYeux(v)}${ordre.map(c => `<td class="cd-n cd-ind cd-c${c}${v === c ? ' un' : ''}${s(c)}">${v === c ? 1 : 0}</td>`).join('')}</tr>`).join('')}</tbody>
        <tfoot><tr><th scope="row" colspan="2">Moyenne</th>${ordre.map(c => `<td class="cd-n cd-c${c}${s(c)}">${W.fmt(eff[c] / n)}</td>`).join('')}</tr></tfoot>`;
      const barres = cote.querySelector('.cd-barres');
      barres.innerHTML = ordre.map(c => {
        const p = eff[c] / n;
        return `<button type="button" class="cd-barre cd-c${c}" data-c="${c}" aria-pressed="${sel === c}">
          <span class="cd-barre-nom">${OEIL}${maj1(noms[c])}</span>
          <span class="cd-piste" aria-hidden="true"><i style="width:${p * 100}%"></i></span>
          <span class="cd-barre-val">${W.fmt(p)}<small>soit ${pct(p)}</small></span>
        </button>`;
      }).join('');
      // Les barres glissent jusqu'à leur nouvelle place quand on change l'ordre des colonnes
      if (avant) {
        barres.querySelectorAll('.cd-barre').forEach(b => {
          const a = avant.get(b.dataset.c);
          if (!a) return;
          const dy = a - b.getBoundingClientRect().top;
          if (Math.abs(dy) < 2) return;
          b.style.transition = 'none';
          b.style.transform = `translateY(${dy}px)`;
          void b.offsetWidth;
          b.style.transition = '';
          b.style.transform = '';
        });
      }
      const calcul = cote.querySelector('.cd-calcul');
      if (sel >= 0) {
        const e = eff[sel];
        calcul.innerHTML = `La colonne ${maj1(noms[sel])} contient ${e} fois le chiffre 1 sur ${n} lignes. ${e} ÷ ${n} = ${W.fmt(e / n)}, soit ${pct(e / n)} des participants.`;
      } else {
        calcul.textContent = 'Touchez une couleur pour voir d\'où vient sa moyenne.';
      }
      const p0 = eff[0] / n;
      verdict.innerHTML = melanges
        ? '<strong>Nouvel ordre des colonnes, et les moyennes n\'ont pas bougé.</strong> Plus de numéro à choisir, donc plus d\'ordre inventé.'
        : `<strong>Une colonne par couleur, avec 1 si le participant a cette couleur d'yeux, et 0 sinon.</strong> La moyenne d'une colonne est la part des 1. Avec ${W.fmt(p0)} dans la colonne ${maj1(noms[0])}, ${pct(p0)} des participants ont les yeux ${yeux(noms[0])}.`;
      verdict.classList.add('cd-bien');
    }

    // ---------- Commandes ----------
    function choisirMode(m, focus) {
      mode = m;
      racine.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.mode === mode)));
      racine.classList.toggle('cd-mode-ind', mode === 'ind');
      if (mode === 'num') dessinerNum(); else dessinerInd();
      if (focus) racine.querySelector(`[data-mode="${mode}"]`).focus({ preventScroll: true });
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.mode && b.dataset.mode !== mode) choisirMode(b.dataset.mode);
      else if (b.dataset.vers) {
        choisirMode(b.dataset.vers, true);
        const r = racine.getBoundingClientRect();
        if (r.top < 0) racine.scrollIntoView({ block: 'start', behavior: 'smooth' });
      } else if (b.classList.contains('cd-barre')) {
        const c = +b.dataset.c;
        sel = sel === c ? -1 : c;
        majInd();
        cote.querySelector(`.cd-barre[data-c="${c}"]`).focus({ preventScroll: true });
      } else if (b.hasAttribute('data-melanger')) {
        const avant = new Map([...cote.querySelectorAll('.cd-barre')].map(x => [x.dataset.c, x.getBoundingClientRect().top]));
        const ancien = ordre.join();
        do {
          for (let i = ordre.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
          }
        } while (ordre.join() === ancien && k > 1);
        melanges++;
        majInd(avant);
      }
    });

    choisirMode('num');
  };
})();
