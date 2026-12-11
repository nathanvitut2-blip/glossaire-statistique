/* Une année en musique : 365 jours d'écoute simulés, vus de trois façons (calendrier, jour après jour,
   répartition des jours), puis un récapitulatif qui fait parler cette année (décompter, résumer,
   dispersion, valeur la plus fréquente). Toucher une carte du récapitulatif met en évidence les jours
   qu'elle résume, dans la vue choisie.

   Contenu (dans le fichier de la notion) :
     <div data-widget="recap" data-config='{"id": "recap-musique"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const ANNEE = 2025;
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const MOIS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const STYLES = ['pop', 'rap', 'électro', 'rock', 'jazz', 'classique'];
  const DU = { pop: 'de la pop', rap: 'du rap', 'électro': 'de l\'électro', rock: 'du rock', jazz: 'du jazz', classique: 'du classique' };
  const LE = { pop: 'la pop', rap: 'le rap', 'électro': 'l\'électro', rock: 'le rock', jazz: 'le jazz', classique: 'le classique' };

  function duree(min) {
    min = Math.round(min);
    // Espaces insécables : « 1 h 37 » ne doit pas être coupé en fin de ligne.
    if (min < 60) return `${min}\u00a0min`;
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m ? `${h}\u00a0h\u00a0${String(m).padStart(2, '0')}` : `${h}\u00a0h`;
  }
  const niveau = min => (min === 0 ? 0 : min < 30 ? 1 : min < 60 ? 2 : min < 120 ? 3 : 4);
  const majuscule = s => s.charAt(0).toUpperCase() + s.slice(1);

  function creerAnnee(graine) {
    const r = W.alea(graine);
    const base = 45 + r() * 50;
    const poids = STYLES.map(() => r() * r());
    poids[Math.floor(r() * STYLES.length)] += 0.7; // un style domine un peu
    const total = poids.reduce((a, b) => a + b, 0);
    const jours = [];
    for (let k = 0; k < 365; k++) {
      const date = new Date(ANNEE, 0, 1 + k);
      const js = date.getDay();
      const mois = date.getMonth();
      let min = base * (js === 0 || js === 6 ? 1.35 : 1) * (mois === 6 || mois === 7 ? 1.25 : 1) * Math.exp(0.5 * W.gauss(r));
      if (r() < 0.07) min = 0;
      else if (r() < 0.025) min *= 2.4; // un concert, un long trajet…
      min = Math.round(Math.min(min, 480));
      let style = null;
      if (min > 0) {
        let u = r() * total;
        style = STYLES.find((s, i) => (u -= poids[i]) < 0) || STYLES[0];
      }
      jours.push({ k, mois, jour: date.getDate(), js, min, style });
    }
    return jours;
  }

  function bilan(jours) {
    const v = jours.map(j => j.min);
    const n = v.length;
    const somme = v.reduce((a, b) => a + b, 0);
    const m = somme / n;
    const s = Math.sqrt(v.reduce((a, x) => a + (x - m) * (x - m), 0) / n); // en divisant par n, comme dans tout le glossaire
    const freq = new Map();
    jours.forEach(j => { if (j.style) freq.set(j.style, (freq.get(j.style) || 0) + 1); });
    const [mode, nMode] = [...freq].sort((a, b) => b[1] - a[1])[0];
    return {
      n, m, s, somme, mode, nMode,
      ecoute: v.filter(x => x > 0).length,
      dessus: v.filter(x => x > m).length,
      dedans: v.filter(x => Math.abs(x - m) <= s).length,
      // Bornes arrondies vers l'intérieur, à la minute. Les jours compris entre ces deux durées affichées
      // sont alors exactement ceux qui restent à moins d'un écart-type de la moyenne.
      bas: Math.max(0, Math.ceil(m - s)),
      haut: Math.floor(m + s)
    };
  }

  const CARTES = [
    {
      cle: 'compter', verbe: 'Décompter',
      val: b => `${b.ecoute} jours`,
      texte: b => `avec de la musique, sur 365.`,
      surligne: b => `Les ${b.n - b.ecoute} jours en rouge sont des jours sans musique.`,
      classe: (j) => (j.min === 0 ? 'cercle' : '')
    },
    {
      cle: 'resumer', verbe: 'Résumer',
      val: b => duree(b.m),
      texte: b => `par jour en moyenne, soit ${Math.round(b.somme / 60)} heures dans l'année.`,
      surligne: b => `Les ${b.dessus} jours restés en couleur dépassent la moyenne de ${duree(b.m)}. Les autres sont en dessous.`,
      classe: (j, b) => (j.min > b.m ? '' : 'pale')
    },
    {
      cle: 'dispersion', verbe: 'Dispersion',
      val: b => duree(b.s),
      texte: b => `d'écart-type. ${b.dedans} jours sur 365 sont entre ${duree(b.bas)} et ${duree(b.haut)}.`,
      surligne: b => `Les ${b.dedans} jours restés en couleur sont à moins d'un écart-type de la moyenne, entre ${duree(b.bas)} et ${duree(b.haut)}.`,
      classe: (j, b) => (Math.abs(j.min - b.m) <= b.s ? '' : 'pale')
    },
    {
      cle: 'mode', verbe: 'Résumer autrement',
      val: b => majuscule(LE[b.mode]),
      texte: b => `est le style principal de ${b.nMode} jours. C'est le mode.`,
      surligne: b => `Les ${b.nMode} jours en violet sont ceux où le style principal était ${LE[b.mode]}.`,
      classe: (j, b) => (j.style === b.mode ? 'modal' : 'pale')
    }
  ];

  const VUES = [
    { cle: 'cal', nom: 'Calendrier', aide: 'Chaque case est un jour. Touchez un jour, ou glissez le doigt le long d\'un mois, pour voir le détail.' },
    { cle: 'fil', nom: 'Jour après jour', aide: 'Chaque barre est un jour, de janvier à décembre. La ligne orange est la moyenne.' },
    { cle: 'rep', nom: 'Répartition', aide: 'Chaque point est un jour, placé selon son temps d\'écoute. Les jours qui se ressemblent s\'empilent.' }
  ];

  W.recap = function (racine, cfg) {
    let graine = cfg.graine || 7;
    let jours = [];
    let b = null;
    let choix = null; // carte du récapitulatif touchée
    let jourSel = -1;
    let devoile = false;
    let vue = 'cal';
    let geo = null; // positions des jours dans la vue dessinée (hors calendrier)

    racine.classList.add('w-recap');
    racine.innerHTML = `
      <div class="rc-tete">
        <p class="rc-titre">Une année d'écoute <span>données simulées</span></p>
        <button type="button" class="btn-lien" data-autre>Une autre année</button>
      </div>
      <div class="seg rc-vues" role="tablist" aria-label="Façon de voir l'année">
        ${VUES.map(v => `<button type="button" role="tab" data-vue="${v.cle}" aria-selected="${v.cle === vue}">${v.nom}</button>`).join('')}
      </div>
      <div class="rc-vue" tabindex="0" role="group" aria-label="Les jours de l'année. Utilisez les flèches pour passer d'un jour à l'autre."></div>
      <div class="rc-legende" aria-hidden="true"><span>0 min</span><i class="rc-j n0"></i><i class="rc-j n1"></i><i class="rc-j n2"></i><i class="rc-j n3"></i><i class="rc-j n4"></i><span>2 h et plus</span></div>
      <p class="rc-detail" aria-live="polite"></p>
      <div class="rc-recap"></div>`;
    const zoneVue = racine.querySelector('.rc-vue');
    const detail = racine.querySelector('.rc-detail');
    const zone = racine.querySelector('.rc-recap');
    const S = W.svg;

    function aideVue() {
      detail.innerHTML = `<span class="w-aide">${VUES.find(v => v.cle === vue).aide}</span>`;
    }

    function generer() {
      jours = creerAnnee(graine);
      b = bilan(jours);
      choix = null;
      jourSel = -1;
      dessinerVue();
      aideVue();
      if (devoile) afficherCartes(); else zone.innerHTML = '<button type="button" class="btn primaire" data-recap>Faire parler cette année</button>';
    }

    // ---------- Les trois vues ----------
    function dessinerVue() {
      geo = null;
      if (vue === 'cal') {
        let h = '<div class="rc-cal">';
        for (let mo = 0; mo < 12; mo++) {
          h += `<span class="rc-mois">${MOIS[mo]}</span>`;
          for (let d = 1; d <= 31; d++) {
            const j = jours.find(x => x.mois === mo && x.jour === d);
            h += j ? `<span class="rc-j" data-k="${j.k}"></span>` : '<span class="rc-j vide"></span>';
          }
        }
        zoneVue.innerHTML = h + '</div>';
      } else {
        const w = zoneVue.clientWidth;
        if (!w) return;
        zoneVue.innerHTML = '';
        if (vue === 'fil') dessinerFil(w); else dessinerRepartition(w);
      }
      appliquer();
    }

    function axeTexte(svg, x, y, txt, cls, ancre) {
      const t = S('text', { x, y, class: cls || 'lib', style: `text-anchor: ${ancre || 'middle'}` }, svg);
      t.textContent = txt;
      return t;
    }

    function dessinerFil(w) {
      const h = w < 520 ? 210 : 250;
      const g = { haut: 26, bas: 26, gauche: 34, droite: 8 };
      const svg = S('svg', { class: 'rc-svg', width: w, height: h, viewBox: `0 0 ${w} ${h}` }, zoneVue);
      const maxH = Math.max(2, Math.ceil(Math.max(...jours.map(j => j.min)) / 60));
      const pasH = maxH > 4 ? 2 : 1;
      const y = min => h - g.bas - (min / (maxH * 60)) * (h - g.haut - g.bas);
      const bw = (w - g.gauche - g.droite) / 365;
      const x = k => g.gauche + k * bw;
      for (let hh = 0; hh <= maxH; hh += pasH) {
        S('line', { x1: g.gauche, x2: w - g.droite, y1: y(hh * 60), y2: y(hh * 60), class: hh ? 'grille' : 'axe' }, svg);
        if (hh) axeTexte(svg, g.gauche - 6, y(hh * 60) + 4, `${hh} h`, 'lib', 'end');
      }
      const initiales = (w - g.gauche) / 12 < 36;
      for (let mo = 0; mo < 12; mo++) {
        const k0 = jours.findIndex(j => j.mois === mo);
        S('line', { x1: x(k0), x2: x(k0), y1: h - g.bas, y2: h - g.bas + 4, class: 'axe' }, svg);
        axeTexte(svg, x(k0) + (initiales ? 30.4 * bw / 2 : 3), h - 8, initiales ? MOIS_LONG[mo][0].toUpperCase() : MOIS[mo], 'lib', initiales ? 'middle' : 'start');
      }
      S('rect', { class: 'bande', x: g.gauche, width: w - g.gauche - g.droite, y: y(b.haut), height: y(b.bas) - y(b.haut) }, svg);
      const larg = Math.max(0.6, bw - (bw > 2 ? 0.6 : 0));
      jours.forEach(j => {
        const hauteur = j.min ? Math.max(1.5, y(0) - y(j.min)) : 3;
        S('rect', { x: x(j.k), y: y(0) - hauteur, width: larg, height: hauteur, 'data-k': j.k, class: 'j' }, svg);
      });
      S('line', { x1: g.gauche, x2: w - g.droite, y1: y(b.m), y2: y(b.m), class: 'moy' }, svg);
      axeTexte(svg, w - g.droite, y(b.m) - 6, `Moyenne ${duree(b.m)}`, 'moy-lib', 'end');
      S('line', { class: 'curseur', y1: g.haut - 8, y2: h - g.bas, x1: -10, x2: -10 }, svg);
      geo = { type: 'fil', svg, x, bw, gauche: g.gauche };
    }

    function dessinerRepartition(w) {
      const h = w < 520 ? 240 : 280;
      const g = { haut: 34, bas: 40, cote: 12 };
      const svg = S('svg', { class: 'rc-svg', width: w, height: h, viewBox: `0 0 ${w} ${h}` }, zoneVue);
      const PAS = 15; // minutes par colonne
      const nb = Math.ceil((Math.max(...jours.map(j => j.min)) + 1) / PAS);
      const bw = (w - 2 * g.cote) / nb;
      const xv = min => g.cote + (min / PAS) * bw;
      const piles = Array.from({ length: nb }, () => []);
      jours.forEach(j => piles[Math.floor(j.min / PAS)].push(j));
      piles.forEach(p => p.sort((a, c) => a.min - c.min));
      const mmax = Math.max(...piles.map(p => p.length));
      const zoneH = h - g.haut - g.bas;
      let d = 0;
      let kk = 1;
      for (let k = 1; k <= 5; k++) {
        const t = Math.min((bw * 0.94) / k, zoneH / Math.ceil(mmax / k));
        if (t > d) { d = t; kk = k; }
      }
      d = Math.min(d, 13);
      const base = h - g.bas;
      const bande = S('rect', { class: 'bande', x: xv(b.bas), width: xv(b.haut) - xv(b.bas), y: g.haut - 10, height: base - g.haut + 10 }, svg);
      bande.setAttribute('data-bande', '');
      S('line', { x1: g.cote, x2: w - g.cote, y1: base + 2, y2: base + 2, class: 'axe' }, svg);
      for (let hh = 0; hh * 60 <= nb * PAS; hh++) {
        const xx = xv(hh * 60);
        S('line', { x1: xx, x2: xx, y1: base + 2, y2: base + 6, class: 'axe' }, svg);
        axeTexte(svg, xx, base + 18, hh ? `${hh} h` : '0', 'lib');
      }
      axeTexte(svg, w / 2, h - 4, 'Temps d\'écoute dans la journée', 'titre-axe');
      const pos = [];
      piles.forEach((p, c) => p.forEach((j, i) => {
        const cx = g.cote + (c + 0.5) * bw + ((i % kk) - (kk - 1) / 2) * d;
        const cy = base - (Math.floor(i / kk) + 0.5) * d;
        S('circle', { cx, cy, r: d * 0.42, 'data-k': j.k, class: 'j' }, svg);
        pos[j.k] = [cx, cy];
      }));
      S('line', { x1: xv(b.m), x2: xv(b.m), y1: base, y2: g.haut - 14, class: 'moy' }, svg);
      axeTexte(svg, Math.min(w - 60, Math.max(60, xv(b.m))), g.haut - 20, `Moyenne ${duree(b.m)}`, 'moy-lib');
      geo = { type: 'rep', svg, pos, d };
    }

    // Couleur de chaque jour, mise en évidence demandée par une carte, jour choisi
    function appliquer() {
      const c = CARTES.find(x => x.cle === choix);
      zoneVue.querySelectorAll('[data-k]').forEach(el => {
        const j = jours[+el.dataset.k];
        const cl = c ? c.classe(j, b) : '';
        el.setAttribute('class', `${el.tagName === 'SPAN' ? 'rc-j' : 'j'} n${niveau(j.min)}${cl ? ' ' + cl : ''}${j.k === jourSel ? ' sel' : ''}`);
      });
      zoneVue.classList.toggle('avec-bande', choix === 'dispersion');
      if (geo && geo.type === 'fil') {
        const cur = geo.svg.querySelector('.curseur');
        const xx = jourSel >= 0 ? geo.x(jourSel) + geo.bw / 2 : -10;
        cur.setAttribute('x1', xx);
        cur.setAttribute('x2', xx);
      }
    }

    function afficherCartes() {
      zone.innerHTML = `
        <div class="rc-cartes">${CARTES.map((c, i) => `
          <button type="button" class="rc-carte" data-cle="${c.cle}" aria-pressed="false" style="--i:${i}">
            <span class="rc-verbe">${c.verbe}</span>
            <span class="rc-val">${c.val(b)}</span>
            <span class="rc-texte">${c.texte(b)}</span>
          </button>`).join('')}
        </div>
        <p class="rc-surligne w-aide" aria-live="polite">Touchez une carte pour voir les jours qu'elle résume.</p>`;
    }

    function surligner(cle) {
      choix = choix === cle ? null : cle;
      const c = CARTES.find(x => x.cle === choix);
      appliquer();
      zone.querySelectorAll('.rc-carte').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.cle === choix)));
      zone.querySelector('.rc-surligne').textContent = c ? c.surligne(b) : 'Touchez une carte pour voir les jours qu\'elle résume.';
    }

    function montrerJour(k) {
      if (k < 0 || k >= jours.length) return;
      jourSel = k;
      appliquer();
      const j = jours[k];
      detail.innerHTML = `<strong>${JOURS[j.js]} ${j.jour === 1 ? '1er' : j.jour} ${MOIS_LONG[j.mois]}</strong>, ${j.min ? `${duree(j.min)} d'écoute, surtout ${DU[j.style]}.` : 'aucune musique ce jour-là.'}`;
    }

    // Quel jour se trouve sous le doigt ou la souris ?
    function jourEn(ev) {
      if (vue === 'cal') {
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        const c = el && el.closest && el.closest('[data-k]');
        return c && zoneVue.contains(c) ? +c.dataset.k : -1;
      }
      if (!geo) return -1;
      const r = geo.svg.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      if (geo.type === 'fil') {
        const k = Math.floor((x - geo.gauche) / geo.bw);
        return k >= 0 && k < 365 ? k : -1;
      }
      let best = -1;
      let bd = Infinity;
      geo.pos.forEach(([px, py], k) => {
        const dd = (px - x) * (px - x) + (py - y) * (py - y);
        if (dd < bd) { bd = dd; best = k; }
      });
      return Math.sqrt(bd) <= Math.max(10, geo.d) ? best : -1;
    }
    let appui = false;
    function sousLeDoigt(ev) {
      const k = jourEn(ev);
      if (k >= 0 && k !== jourSel) montrerJour(k);
    }
    zoneVue.addEventListener('pointerdown', ev => { appui = true; sousLeDoigt(ev); });
    zoneVue.addEventListener('pointermove', ev => { if (appui || ev.pointerType === 'mouse') sousLeDoigt(ev); });
    window.addEventListener('pointerup', () => { appui = false; });
    window.addEventListener('pointercancel', () => { appui = false; });
    zoneVue.addEventListener('keydown', ev => {
      let k = jourSel < 0 ? 0 : jourSel;
      const j = jours[k];
      if (ev.key === 'ArrowRight') k++;
      else if (ev.key === 'ArrowLeft') k--;
      else if (vue === 'cal' && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
        const mo = Math.min(11, Math.max(0, j.mois + (ev.key === 'ArrowDown' ? 1 : -1)));
        const der = new Date(ANNEE, mo + 1, 0).getDate();
        k = jours.findIndex(x => x.mois === mo && x.jour === Math.min(j.jour, der));
      } else return;
      ev.preventDefault();
      montrerJour(Math.min(364, Math.max(0, k)));
    });

    function changerVue(v) {
      if (v === vue) return;
      vue = v;
      racine.querySelectorAll('[data-vue]').forEach(bt => bt.setAttribute('aria-selected', String(bt.dataset.vue === vue)));
      dessinerVue();
      if (jourSel >= 0) montrerJour(jourSel); else aideVue();
    }

    racine.addEventListener('click', ev => {
      const t = ev.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-recap')) { devoile = true; afficherCartes(); zone.querySelector('.rc-carte').focus({ preventScroll: true }); }
      else if (t.hasAttribute('data-autre')) { graine = Math.floor(Math.random() * 1e9); generer(); }
      else if (t.dataset.vue) changerVue(t.dataset.vue);
      else if (t.classList.contains('rc-carte')) surligner(t.dataset.cle);
    });

    // Les vues dessinées en SVG suivent la largeur disponible
    let largeur = 0;
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        const w = zoneVue.clientWidth;
        if (w && Math.abs(w - largeur) > 1) { largeur = w; if (vue !== 'cal') dessinerVue(); }
      }).observe(zoneVue);
    }

    generer();
  };
})();
