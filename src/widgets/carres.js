/* « carres » : la variance et l'écart-type d'une petite série, en cinq étapes. À gauche (au-dessus sur
   téléphone), une valeur par ligne sur un axe gradué : la moyenne, puis les écarts à la moyenne en
   flèches, puis la bande « moyenne ± écart-type ». À droite (en dessous sur téléphone), chaque écart
   devient le côté d'un vrai carré, quadrillé en carrés d'une unité : son aire est l'écart au carré.
   La variance est l'aire moyenne de ces carrés, et l'écart-type le côté de ce carré moyen. Une ligne
   de calcul suit chaque étape.

   Contenu (dans le fichier de la notion) : une légende par étape.
     <div data-widget="carres" data-config='{"id": "carres", "valeurs": [4, 6, 6, 7, 9, 10], "unite": "h"}'>
       <p data-etape="1" data-titre="La moyenne" data-bouton="Mesurer les écarts">Texte de l'étape 1</p>
       …
     </div>
   Dans les textes, {n}, {valeurs}, {min}, {max}, {somme}, {moyenne}, {variance}, {ecartType}, {bas}
   et {haut} (moyenne − écart-type et moyenne + écart-type), {dedans} (nombre de valeurs dans cette
   bande), {ecartMax} (l'écart le plus grand, avec son signe) et {carreMax} (son carré) sont remplacés
   par les valeurs de la série. data-titre est le nom de l'étape, data-bouton le texte du bouton qui
   mène à l'étape suivante.
 À la dernière étape, le tiroir « Modifier les données » apparaît : chaque nuit se fait glisser sur
   sa ligne (au clavier, flèches), et tout se recalcule.
   Réglages : "valeurs" (de préférence rangées, avec une moyenne entière), "unite" (abréviation, « h »),
   "min" et "max" (bornes de l'axe), "titre" (au-dessus du graphique). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const VALEURS = [4, 6, 6, 7, 9, 10];
  const TITRES = ['La moyenne', 'Les écarts', 'Les carrés', 'La variance', 'L’écart-type'];
  const BOUTONS = ['Mesurer les écarts', 'Mettre au carré', 'Faire la moyenne des carrés', 'Prendre le côté', 'Recommencer'];
  const CALCULS = ['Moyenne', 'Somme des écarts', 'Somme des carrés', 'Variance', 'Écart-type'];
  const FLECHE = '<svg class="eq-fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';

  W.carres = function (racine, cfg) {
    const el = W.svg;
    const fmt = W.fmt;
    const base = (cfg.valeurs || VALEURS).slice();   // les données de départ
    let valeurs = base.slice();
    const u = cfg.unite || 'h';
    const n = base.length;
    const amin = cfg.min ?? Math.floor(Math.min(...base)) - 2;
    const amax = cfg.max ?? Math.ceil(Math.max(...base)) + 2;
    const signe = e => (e > 0 ? '+' : e < 0 ? '−' : '') + fmt(Math.abs(e));
    const nb = '\u00a0';

    // Les textes de chaque étape, lus dans le fichier de la notion
    const textes = [1, 2, 3, 4, 5].map(k => {
      const p = racine.querySelector(`:scope > [data-etape="${k}"]`);
      return { titre: (p && p.dataset.titre) || TITRES[k - 1], bouton: (p && p.dataset.bouton) || BOUTONS[k - 1], html: p ? p.innerHTML : '' };
    });
    // Tout ce qui se calcule à partir des valeurs : refait quand une nuit est déplacée
    let d, bas, haut, dedans, V, LIGNES, LIBS;
    const remplir = m => m.replace(/\{(\w+)\}/g, (x, cle) => (cle in V ? V[cle] : x));
    function calcul() {
      d = W.ecartType(valeurs);
      bas = d.moyenne - d.et;
      haut = d.moyenne + d.et;
      dedans = valeurs.filter(v => v >= bas - 1e-9 && v <= haut + 1e-9).length;
      const iMax = d.ecarts.reduce((k, e, i) => (Math.abs(e) > Math.abs(d.ecarts[k]) ? i : k), 0);
      V = {
        n, valeurs: W.listeFr(valeurs.map(fmt)), min: fmt(Math.min(...valeurs)), max: fmt(Math.max(...valeurs)), somme: fmt(d.somme), moyenne: fmt(d.moyenne),
        variance: fmt(d.variance), ecartType: fmt(d.et), bas: fmt(bas), haut: fmt(haut), dedans,
        ecartMax: signe(d.ecarts[iMax]).replace('+', ''), carreMax: fmt(d.carres[iMax])
      };
      // Les lignes de calcul (espaces insécables : on ne coupe qu'avant « = »)
      const termes = d.ecarts.map((e, i) => (i === 0 ? signe(e).replace('+', '') : (e < 0 ? '−' : '+') + nb + fmt(Math.abs(e))));
      LIGNES = [
        `(${valeurs.map(fmt).join(nb + '+ ')})${nb}÷${nb}${n} = ${fmt(d.moyenne)}${nb}${u}`,
        `${termes.join(' ')} = 0`,
        `${d.carres.map(fmt).join(nb + '+ ')} = ${fmt(d.sommeCarres)}`,
        `${fmt(d.sommeCarres)}${nb}÷${nb}${n} = ${fmt(d.variance)}${nb}${u}²`,
        `√${fmt(d.variance)} = ${fmt(d.et)}${nb}${u}`
      ];
      // Ce qu'on lit sous chaque carré, étape par étape
      LIBS = [
        i => `${fmt(valeurs[i])}${nb}${u}`,
        i => signe(d.ecarts[i]),
        i => fmt(d.carres[i]),
        () => fmt(d.variance),
        () => `${fmt(d.et)}${nb}${u}`
      ];
    }
    calcul();

    let k = 0;
    racine.classList.add('w-carres');
    racine.innerHTML = `
      <div class="ve-cr-haut">
        <p class="ve-cr-titre">${cfg.titre || `Heures de sommeil de ${n}${nb}étudiants`}</p>
        <ol class="eq-etapes" aria-label="Étapes">
          ${textes.map((t, j) => `<li><button type="button" data-aller="${j}" aria-label="Étape ${j + 1}, ${t.titre}">${j + 1}</button></li>`).join('')}
        </ol>
      </div>
      <div class="ve-scene">
        <div class="ve-cr-axe"><svg class="ve-svg" role="img"></svg></div>
        <div class="ve-cr-zone">
          <p class="ve-calc"><span class="ve-calc-lib"></span><span class="ve-calc-eq"></span></p>
          <svg class="ve-svg ve-cr-carres" aria-hidden="true"></svg>
        </div>
      </div>
      <div class="eq-legende" aria-live="polite">
        <p class="eq-legende-titre"></p>
        <p class="eq-legende-texte"></p>
      </div>
      <div class="eq-nav">
        <button type="button" class="btn-lien eq-retour" data-pas="-1">‹ Étape précédente</button>
        <button type="button" class="btn primaire eq-suite" data-pas="1"></button>
      </div>`;

    const boiteAxe = racine.querySelector('.ve-cr-axe');
    const svgAxe = boiteAxe.querySelector('svg');
    const boiteZone = racine.querySelector('.ve-cr-zone');
    const svgCarres = boiteZone.querySelector('svg');
    const calcLib = racine.querySelector('.ve-calc-lib');
    const calcEq = racine.querySelector('.ve-calc-eq');
    const titre = racine.querySelector('.eq-legende-titre');
    const texte = racine.querySelector('.eq-legende-texte');
    const retour = racine.querySelector('.eq-retour');
    const suite = racine.querySelector('.eq-suite');
    let libsCarres = [];
    const geo = { px: 0, w: 1 };

    // ---------- L'axe : une valeur par ligne ----------
    function dessinerAxe() {
      svgAxe.textContent = '';
      const w = Math.max(240, Math.round(boiteAxe.clientWidth || 600));
      const etroit = w < 420;
      const px = etroit ? 18 : 28;
      const LH = etroit ? 30 : 34;
      const r = etroit ? 7 : 8;
      const X = v => px + ((v - amin) / (amax - amin)) * (w - 2 * px);
      const yL = 60;
      const yA = yL + n * LH + 6;
      const h = yA + 30;
      svgAxe.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svgAxe.setAttribute('width', w);
      svgAxe.setAttribute('height', h);
      const yLigne = i => yL + LH / 2 + i * LH;

      // Bande « moyenne ± écart-type » (dernière étape)
      const gB = el('g', { class: 've-cr-bande' }, svgAxe);
      el('rect', { x: X(bas), y: yL - 4, width: X(haut) - X(bas), height: yA - yL + 4, rx: 6 }, gB);
      el('line', { class: 've-bord', x1: X(bas), x2: X(bas), y1: yL - 4, y2: yA }, gB);
      el('line', { class: 've-bord', x1: X(haut), x2: X(haut), y1: yL - 4, y2: yA }, gB);

      // Lignes de guidage, axe et graduations
      for (let i = 0; i < n; i++) el('line', { class: 've-cr-guide', x1: px, x2: w - px, y1: yLigne(i), y2: yLigne(i) }, svgAxe);
      el('line', { class: 've-axe-ligne', x1: px - 8, x2: w - px + 8, y1: yA, y2: yA }, svgAxe);
      const pasLib = (w - 2 * px) / (amax - amin) >= 26 ? 1 : 2;
      for (let v = Math.ceil(amin); v <= amax; v++) {
        const majeur = v % pasLib === 0;
        el('line', { class: 've-tick', x1: X(v), x2: X(v), y1: yA, y2: yA + (majeur ? 6 : 3) }, svgAxe);
        if (majeur) el('text', { class: 've-axe-lib', x: X(v), y: yA + 20 }, svgAxe).textContent = fmt(v);
      }

      // Moyenne
      el('line', { class: 've-l-moy', x1: X(d.moyenne), x2: X(d.moyenne), y1: 24, y2: yA }, svgAxe);

      // Écarts : une flèche de la moyenne vers chaque valeur
      const gF = el('g', { class: 've-cr-fleches' }, svgAxe);
      valeurs.forEach((v, i) => {
        const e = d.ecarts[i];
        const y = yLigne(i);
        const g = el('g', { class: 've-cr-fleche' }, gF);
        if (Math.abs(e) * (w - 2 * px) / (amax - amin) > r + 8) {
          const sens = e > 0 ? 1 : -1;
          const xb = X(v) - sens * (r + 2);
          el('line', { x1: X(d.moyenne), x2: xb - sens * 6, y1: y, y2: y }, g);
          el('path', { d: `M${xb} ${y}L${xb - sens * 8} ${y - 4.5}L${xb - sens * 8} ${y + 4.5}Z` }, g);
        }
        const xt = e === 0 ? X(v) + r + 12 : (X(d.moyenne) + X(v)) / 2;
        el('text', { x: xt, y: e === 0 ? y + 4 : y - 7 }, g).textContent = signe(e);
      });

      // Les valeurs
      valeurs.forEach((v, i) => el('circle', { class: 've-cr-pt', cx: X(v), cy: yLigne(i), r }, svgAxe));
      // À la dernière étape, chaque nuit se fait glisser sur sa ligne (poignée plus large que le point, pour le doigt)
      geo.px = px;
      geo.w = w;
      valeurs.forEach((v, i) => el('circle', {
        class: 've-cr-prise', cx: X(v), cy: yLigne(i), r: 17, 'data-i': i, tabindex: 0, role: 'slider',
        'aria-label': `Nuit ${i + 1}`, 'aria-valuemin': amin, 'aria-valuemax': amax, 'aria-valuenow': v, 'aria-valuetext': `${fmt(v)} ${u}`
      }, svgAxe));

      // Étiquettes : la moyenne, puis la bande
      const pastille = (x, y, txt, classe) => {
        const g = el('g', { class: 've-pastille ' + classe }, svgAxe);
        const rect = el('rect', { y, height: 21, rx: 10.5 }, g);
        const t = el('text', { y: y + 15 }, g);
        t.textContent = txt;
        const lw = (t.getComputedTextLength() || txt.length * 6.6) + 18;
        const x0 = Math.min(w - 3 - lw, Math.max(3, x - lw / 2));
        rect.setAttribute('x', x0);
        rect.setAttribute('width', lw);
        t.setAttribute('x', x0 + lw / 2);
        return g;
      };
      pastille(X(d.moyenne), 4, `Moyenne ${fmt(d.moyenne)}${nb}${u}`, 've-p-moy');
      pastille(X(d.moyenne), 31, `${fmt(d.moyenne)} ± ${fmt(d.et)}${nb}${u}`, 've-p-et ve-cr-p-bande');
    }

    // ---------- Les carrés ----------
    function dessinerCarres() {
      svgCarres.textContent = '';
      const w = Math.max(220, Math.round(boiteZone.clientWidth || 400));
      const etroit = w < 420;
      const gap = etroit ? 7 : 14;
      const minPx = etroit ? 28 : 34;
      const cotes = d.ecarts.map(Math.abs);
      const slots = cotes.map(c => Math.max(c, d.et, 0.0001));
      const dispo = w - 8 - (n - 1) * gap;
      // Taille de l'unité : tout tient sur une ligne, sans case plus étroite que son étiquette
      let unite = dispo / slots.reduce((a, b) => a + b, 0);
      for (let t = 0; t < 4; t++) {
        const fixes = slots.filter(s => s * unite < minPx);
        const reste = slots.filter(s => s * unite >= minPx).reduce((a, b) => a + b, 0);
        if (!fixes.length || !reste) break;
        unite = (dispo - fixes.length * minPx) / reste;
      }
      unite = Math.min(etroit ? 30 : 44, unite);
      const larg = slots.map(s => Math.max(s * unite, minPx));
      const total = larg.reduce((a, b) => a + b, 0) + (n - 1) * gap;
      const grand = Math.max(...cotes, d.et);
      const yB = 6 + grand * unite;
      const h = yB + 28;
      svgCarres.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svgCarres.setAttribute('width', w);
      svgCarres.setAttribute('height', h);

      // Un carré quadrillé : chaque petite case vaut une unité au carré
      const carre = (g, x, cote, classe) => {
        const s = cote * unite;
        const gg = el('g', { class: classe }, g);
        el('rect', { x, y: yB - s, width: s, height: s, rx: 2 }, gg);
        const grille = [];
        for (let j = 1; j < cote - 1e-9; j++) {
          grille.push(`M${x + j * unite} ${yB - s}V${yB}`, `M${x} ${yB - j * unite}H${x + s}`);
        }
        if (grille.length) el('path', { class: 've-grille', d: grille.join('') }, gg);
        return gg;
      };

      let x = (w - total) / 2;
      libsCarres = [];
      valeurs.forEach((v, i) => {
        const g = el('g', { class: 've-cr-case' }, svgCarres);
        const c = cotes[i];
        // L'écart, couché sur la ligne de base (étape 2), puis son carré (étape 3)
        if (c > 0) {
          el('line', { class: 've-cr-seg', x1: x, x2: x + c * unite, y1: yB, y2: yB }, g);
          carre(g, x, c, 've-cr-carre');
        } else {
          el('circle', { class: 've-cr-zero', cx: x + 3, cy: yB, r: 3 }, g);
        }
        // Le carré moyen (étapes 4 et 5) et son côté (étape 5)
        carre(g, x, d.et, 've-cr-moyen');
        el('line', { class: 've-cr-cote', x1: x, x2: x + d.et * unite, y1: yB, y2: yB }, g);
        const t = el('text', { class: 've-cr-lib', x: x + larg[i] / 2, y: yB + 20 }, g);
        libsCarres.push(t);
        x += larg[i] + gap;
      });
      majLibs();
    }

    function majLibs() {
      libsCarres.forEach((t, i) => { t.textContent = LIBS[k](i); });
    }

    function decrire() {
      const intro = `${n} valeurs sur un axe de ${fmt(amin)} à ${fmt(amax)} ${u} : ${W.listeFr(valeurs.map(fmt))}. Moyenne ${fmt(d.moyenne)} ${u}.`;
      if (k === 0) return intro;
      if (k < 4) return `${intro} Écarts à la moyenne : ${W.listeFr(d.ecarts.map(signe))}.`;
      return `${intro} Bande de ${fmt(bas)} à ${fmt(haut)} ${u}, qui contient ${dedans} valeurs sur ${n}.`;
    }

    function maj(focus) {
      racine.dataset.etape = k + 1;
      const t = textes[k];
      titre.innerHTML = `<span class="eq-num">${k + 1}</span>${t.titre}`;
      texte.innerHTML = remplir(t.html);
      tiroir.voir(k === 4, true);
      calcLib.textContent = CALCULS[k];
      calcEq.textContent = LIGNES[k];
      svgAxe.setAttribute('aria-label', decrire());
      majLibs();
      retour.hidden = k === 0;
      suite.innerHTML = `${t.bouton}${k < 4 ? FLECHE : ''}`;
      racine.querySelectorAll('[data-aller]').forEach((b, j) => {
        b.classList.toggle('faite', j < k);
        if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      if (focus) focus.focus({ preventScroll: true });
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.pas) {
        const avant = k;
        k = +b.dataset.pas > 0 ? (k === 4 ? 0 : k + 1) : Math.max(0, k - 1);
        // Le focus reste sur un bouton visible
        maj(avant > 0 && k === 0 && b === retour ? suite : null);
      } else if (b.dataset.aller) {
        k = +b.dataset.aller;
        maj();
      }
    });

    // Le tiroir : à la dernière étape, on fait glisser une nuit (ou on la choisit et on utilise les flèches)
    let prise = -1;
    function deplacer(i, v) {
      v = Math.max(amin, Math.min(amax, Math.round(v)));
      if (v === valeurs[i]) return false;
      valeurs[i] = v;
      calcul();
      dessinerAxe();
      dessinerCarres();
      calcEq.textContent = LIGNES[k];
      return true;
    }
    const tiroir = W.tiroir(racine, { remettre() { valeurs = base.slice(); calcul(); dessinerAxe(); dessinerCarres(); maj(); } });
    tiroir.corps.innerHTML = '<p class="re-tiroir-aide">Faites glisser une nuit sur sa ligne, ou choisissez-la au clavier et utilisez les flèches. Les carrés et l’écart-type se recalculent.</p>';
    svgAxe.addEventListener('pointerdown', e => {
      const c = e.target.closest('.ve-cr-prise');
      if (!c) return;
      prise = +c.dataset.i;
      e.preventDefault();
    });
    window.addEventListener('pointermove', e => {
      if (prise < 0) return;
      const R = svgAxe.getBoundingClientRect();
      const x = (e.clientX - R.left) * (geo.w / R.width);
      deplacer(prise, amin + ((x - geo.px) / (geo.w - 2 * geo.px)) * (amax - amin));
    });
    window.addEventListener('pointerup', () => { if (prise >= 0) { prise = -1; maj(); } });
    svgAxe.addEventListener('keydown', e => {
      const c = e.target.closest('.ve-cr-prise');
      const dv = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!c || !dv) return;
      e.preventDefault();
      const i = +c.dataset.i;
      deplacer(i, valeurs[i] + dv);
      maj();
      svgAxe.querySelector(`.ve-cr-prise[data-i="${i}"]`).focus();
    });

    dessinerAxe();
    dessinerCarres();
    maj();
    // Au redimensionnement, on redessine sans animation
    const sansTransition = f => () => {
      racine.classList.add('ve-sans-transition');
      f();
      requestAnimationFrame(() => requestAnimationFrame(() => racine.classList.remove('ve-sans-transition')));
    };
    W.veSuivreLargeur(boiteAxe, sansTransition(dessinerAxe));
    W.veSuivreLargeur(boiteZone, sansTransition(dessinerCarres));
  };
})();
