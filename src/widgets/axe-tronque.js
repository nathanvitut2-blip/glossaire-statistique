/* « axe-tronque » : un diagramme en barres comme on en voit à la télé ou sur les réseaux (chiffres
   inventés), qui compare deux prix. Un curseur règle le point de départ de l'axe vertical. Quand l'axe
   ne part plus de 0, les barres ne mesurent plus que ce qui dépasse ce point de départ, et une petite
   hausse paraît énorme. Deux rapports s'affichent, calculés exactement en centimes (des nombres
   entiers) : celui que l'œil voit (rapport des hauteurs des barres, (b − départ) ÷ (a − départ)) et le
   vrai (rapport des valeurs, b ÷ a). Quand un rapport n'est pas un nombre à deux décimales, il est
   arrondi et précédé de « environ ».

   Contenu (dans le fichier de la notion) :
     <div data-widget="axe-tronque" data-config='{"id": "cafe", "valeurs": [0.80, 0.84], "depart": 0.78}'>
       <p data-cas="titre">Le titre « à la télé »</p>
       <p data-cas="oeil">Phrase du rapport vu par l'œil ({oeil} est remplacé par le rapport)</p>
       <p data-cas="vrai">Phrase du vrai rapport ({vrai} : le rapport, {hausse} : la hausse en %)</p>
     </div>
   Après un premier réglage de l'axe, le tiroir « Modifier les données » laisse choisir le second prix
   (de 1 à 40 centimes de plus que le premier).
   Réglages facultatifs : "valeurs" (les deux prix, en euros, au centime près), "etiquettes" (le nom de
   chaque barre), "depart" (le point de départ de l'axe à l'ouverture), "axe" (le nom de l'axe vertical). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const DEFAUT = {
    valeurs: [0.80, 0.84],
    etiquettes: ['Rentrée 2025', 'Rentrée 2026'],
    depart: 0.78,
    axe: 'Prix d’un café (€)'
  };
  const TEXTES = {
    titre: 'Le prix du café s’envole !',
    oeil: 'La barre de droite paraît {oeil} fois plus haute que celle de gauche.',
    vrai: 'Le prix a été multiplié par {vrai}, une hausse de {hausse}.'
  };

  // Rapport de deux entiers, écrit avec deux décimales au plus, et « environ » s'il a fallu arrondir
  function rapport(num, den) {
    const exact = (num * 100) % den === 0;
    const v = Math.round(num * 100 / den) / 100;
    return { v, exact, texte: (exact ? '' : 'environ ') + W.reFmt(v, 2) };
  }

  W['axe-tronque'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const D = Object.assign({}, DEFAUT, cfg);
    const textes = Object.assign({}, TEXTES, W.reTextes(racine));
    const cents = D.valeurs.map(v => Math.round(v * 100));
    const ca = cents[0];
    let cb = cents[1];
    const cb0 = cb;
    const cMin = Math.min(ca, cb);
    // Les prix s'écrivent toujours avec deux décimales (0,80 €), à partir des centimes
    const nf2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const eur = c => nf2.format(c / 100);
    const prix = c => `${eur(c)}\u00a0€`;
    let depart = Math.max(0, Math.min(cMin - 1, Math.round((D.depart ?? 0) * 100)));
    const uid = 'at-' + Math.random().toString(36).slice(2, 7);

    racine.classList.add('w-axe-tronque');
    racine.innerHTML = `
      <div class="re-at-ecran">
        <p class="re-at-titre"><span class="re-at-direct">Info</span>${textes.titre}</p>
        <div class="re-at-graphe"><svg class="re-svg" role="img"></svg></div>
        <p class="re-at-source">Chiffres inventés pour l’exemple</p>
      </div>
      <div class="re-at-bas">
        <div class="re-at-reglage">
          <div class="reglage-tete"><label for="${uid}">Début de l’axe vertical</label><output for="${uid}"></output></div>
          <input type="range" id="${uid}" min="0" max="${cMin - 1}" step="1" value="${depart}">
        </div>
        <div class="re-at-rapports">
          <div class="re-at-carte re-at-oeil"><p class="re-at-lib">Ce que l’œil voit</p><p class="re-at-nb"></p><p class="re-at-phrase"></p><p class="re-at-calc"></p></div>
          <div class="re-at-carte re-at-vrai"><p class="re-at-lib">La réalité</p><p class="re-at-nb"></p><p class="re-at-phrase"></p><p class="re-at-calc"></p></div>
        </div>
      </div>
      <p class="sr-only" aria-live="polite"></p>`;

    const boite = racine.querySelector('.re-at-graphe');
    const svg = boite.querySelector('svg');
    const curseur = racine.querySelector('input');
    const sortie = racine.querySelector('output');
    const annonce = racine.querySelector('[aria-live]');
    const cartes = ['.re-at-oeil', '.re-at-vrai'].map(s => racine.querySelector(s));
    let attente = null;

    function dessiner() {
      svg.textContent = '';
      const w = Math.max(260, Math.round(boite.clientWidth || 600));
      const etroit = w < 460;
      const px = etroit ? 12 : 22;
      const xL = px + (etroit ? 40 : 48);
      const xR = w - px;
      const yP = 46;
      const hP = etroit ? 170 : 200;
      const yB = yP + hP;
      const h = yB + 38;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      const cMax = Math.max(ca, cb);
      const haut = depart + (cMax - depart) / 0.84;   // la plus haute barre occupe 84 % du cadre
      const Y = c => yB - (c - depart) / (haut - depart) * hP;

      el('text', { class: 're-at-axe-nom', x: px, y: 20 }, svg).textContent = D.axe;
      const pas = W.rePas(haut - depart, 5);
      const g = el('g', { class: 're-at-grille' }, svg);
      const ticks = [depart];
      for (let c = Math.ceil(depart / pas + 1e-9) * pas; c <= haut + 1e-9; c += pas) {
        if (Y(depart) - Y(c) >= 16) ticks.push(c);
      }
      ticks.forEach(c => {
        if (c !== depart) el('line', { class: 're-at-ligne', x1: xL, x2: xR, y1: Y(c), y2: Y(c) }, g);
        el('text', { class: 're-at-grad' + (c === depart ? ' re-at-depart' : ''), x: xL - 8, y: Y(c) + 4 }, g).textContent = eur(c);
      });
      el('line', { class: 're-axe-ligne', x1: xL, x2: xR, y1: yB, y2: yB }, svg);
      el('line', { class: 're-axe-ligne', x1: xL, x2: xL, y1: yP - 8, y2: yB }, svg);
      const slot = (xR - xL) / 2;
      const lb = Math.min(slot * 0.5, 120);
      [ca, cb].forEach((c, i) => {
        const xc = xL + slot * (i + 0.5);
        el('rect', { class: 're-at-barre re-at-b' + (i + 1), x: xc - lb / 2, y: Y(c), width: lb, height: Math.max(0, yB - Y(c)), rx: 6 }, svg);
        el('text', { class: 're-at-val', x: xc, y: Y(c) - 9 }, svg).textContent = prix(c);
        el('text', { class: 're-at-nom', x: xc, y: yB + 22 }, svg).textContent = D.etiquettes[i];
      });

      const oeil = rapport(cb - depart, ca - depart);
      const vrai = rapport(cb, ca);
      const hausse = rapport((cb - ca) * 100, ca);
      sortie.textContent = prix(depart);
      curseur.setAttribute('aria-valuetext', `L’axe part de ${prix(depart)}`);
      // (les phrases viennent du fichier de la notion, où build.py a pu placer des espaces insécables : innerHTML)
      cartes[0].querySelector('.re-at-nb').textContent = `×\u00a0${f(oeil.v, 2)}`;
      cartes[0].querySelector('.re-at-phrase').innerHTML = W.reRemplir(textes.oeil, { oeil: oeil.texte });
      cartes[0].querySelector('.re-at-calc').textContent = `(${eur(cb)} − ${eur(depart)}) ÷ (${eur(ca)} − ${eur(depart)})`;
      cartes[1].querySelector('.re-at-nb').textContent = `×\u00a0${f(vrai.v, 2)}`;
      cartes[1].querySelector('.re-at-phrase').innerHTML = W.reRemplir(textes.vrai, { vrai: vrai.texte, hausse: `${hausse.exact ? '' : 'environ '}${f(hausse.v, 2)}\u00a0%` });
      cartes[1].querySelector('.re-at-calc').textContent = `${eur(cb)} ÷ ${eur(ca)}`;
      cartes[0].classList.toggle('re-at-trompe', depart > 0);
      const phrase = `${D.etiquettes[0]} : ${prix(ca)}, ${D.etiquettes[1]} : ${prix(cb)}. L’axe vertical part de ${prix(depart)}. À l’œil, la seconde barre est ${oeil.texte} fois plus haute ; en vrai, le prix est multiplié par ${vrai.texte}.`;
      svg.setAttribute('aria-label', `Diagramme en barres. ${phrase}`);
      racine.dataset.etat = JSON.stringify({ depart, valeurs: [ca, cb], oeil: oeil.v, oeilExact: oeil.exact, vrai: vrai.v, hausse: hausse.v, hauteurs: [yB - Y(ca), yB - Y(cb)], ticks });
      return phrase;
    }

    function annoncer() {
      const phrase = dessiner();
      clearTimeout(attente);
      attente = setTimeout(() => { annonce.textContent = phrase; }, 400);
    }
    // Le tiroir : le nouveau prix se règle en centimes, après un premier réglage de l'axe
    const tiroir = W.tiroir(racine, { remettre() { cb = cb0; prix2.poser(cb); annoncer(); } });
    const prix2 = W.tiroirCurseur(tiroir.corps, {
      libelle: 'Prix de la seconde barre', min: ca + 1, max: ca + 40, pas: 1, valeur: cb, format: prix,
      change(v) { cb = v; annoncer(); }
    });
    curseur.addEventListener('input', () => { depart = +curseur.value; tiroir.voir(true); annoncer(); });
    dessiner();
    W.veSuivreLargeur(boite, dessiner);
  };
})();
