/* « decoupe » : les notes d'un groupe, que l'on range, puis que l'on coupe en deux (la médiane), puis
   en quatre (les quartiles), en cinq étapes. On voit l'étendue, puis l'écart interquartile. Un
   sélecteur retire un étudiant absent, pour voir le cas d'un nombre impair de notes.

   Contenu (dans le fichier de la notion) : une légende par étape.
     <div data-widget="decoupe" data-config='{"id": "decoupe", "valeurs": [14, 9, …], "absent": 1}'>
       <p data-etape="1" data-titre="Les notes" data-bouton="Ranger les notes">Texte de l'étape 1</p>
       …
       <p data-etape="3" data-cas="absent">Variante de l'étape 3 quand l'étudiant absent est retiré</p>
     </div>
   Dans les textes, {n}, {min}, {max}, {etendue}, {mediane}, {moitie}, {q1}, {q3} et {iqr} sont remplacés
   par les valeurs de la série affichée. data-titre est le nom de l'étape, data-bouton le texte du
   bouton qui mène à l'étape suivante.
   Réglages : "valeurs" (dans l'ordre des copies), "absent" (rang de l'étudiant que l'on peut retirer,
   en partant de 0), "nom" et "noms" (« note », « notes »). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const VALEURS = [14, 9, 19, 6, 12, 20, 11, 17, 8, 15, 12, 19];
  // L'état de la rangée à chaque étape
  const ETATS = [
    {},
    { trie: true, etendue: true },
    { trie: true, mediane: true, groupes: 'moities' },
    { trie: true, mediane: true, quartiles: true, groupes: 'quarts' },
    { trie: true, mediane: true, quartiles: true, iqr: true, etendue: true }
  ];
  const TITRES = ['Les notes', 'L’étendue', 'La médiane', 'Les quartiles', 'L’écart interquartile'];
  const BOUTONS = ['Ranger les notes', 'Couper en deux', 'Couper chaque moitié', 'Mesurer la moitié centrale', 'Recommencer'];
  const FLECHE = '<svg class="eq-fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';

  W.decoupe = function (racine, cfg) {
    const valeurs = cfg.valeurs || VALEURS;
    const absent = cfg.absent ?? 1;
    const noms = cfg.noms || 'notes';
    const fmt = W.fmt;

    // Les textes de chaque étape, lus dans le fichier de la notion
    const textes = [1, 2, 3, 4, 5].map(k => {
      const p = racine.querySelector(`:scope > [data-etape="${k}"]:not([data-cas])`);
      const v = racine.querySelector(`:scope > [data-etape="${k}"][data-cas="absent"]`);
      return {
        titre: (p && p.dataset.titre) || TITRES[k - 1],
        bouton: (p && p.dataset.bouton) || BOUTONS[k - 1],
        complet: p ? p.innerHTML : '',
        absent: v ? v.innerHTML : (p ? p.innerHTML : '')
      };
    });

    const tous = valeurs.map((v, i) => ({ id: i, v }));
    let complet = true;
    let k = 0;

    racine.classList.add('w-decoupe');
    racine.innerHTML = `
      <div class="eq-dc-haut">
        <div class="seg eq-seg" role="radiogroup" aria-label="Nombre d'étudiants">
          <button type="button" role="radio" data-valeur="complet" aria-checked="true">${valeurs.length} étudiants</button>
          <button type="button" role="radio" data-valeur="absent" aria-checked="false">${valeurs.length - 1} étudiants</button>
        </div>
        <ol class="eq-etapes" aria-label="Étapes">
          ${textes.map((t, j) => `<li><button type="button" data-aller="${j}" aria-label="Étape ${j + 1}, ${t.titre}">${j + 1}</button></li>`).join('')}
        </ol>
      </div>
      <div class="eq-scene"><div class="eq-rangee-boite"></div></div>
      <div class="eq-legende" aria-live="polite">
        <p class="eq-legende-titre"></p>
        <p class="eq-legende-texte"></p>
      </div>
      <div class="eq-nav">
        <button type="button" class="btn-lien eq-retour" data-pas="-1">‹ Étape précédente</button>
        <button type="button" class="btn primaire eq-suite" data-pas="1"></button>
      </div>`;

    const rangee = W.eqRangee(racine.querySelector('.eq-rangee-boite'), { noms });
    const titre = racine.querySelector('.eq-legende-titre');
    const texte = racine.querySelector('.eq-legende-texte');
    const retour = racine.querySelector('.eq-retour');
    const suite = racine.querySelector('.eq-suite');

    function remplir(modele, d) {
      const v = {
        n: d.n, min: fmt(d.min), max: fmt(d.max), etendue: fmt(d.etendue), mediane: fmt(d.mediane),
        moitie: d.h, q1: fmt(d.q1), q3: fmt(d.q3), iqr: fmt(d.iqr)
      };
      return modele.replace(/\{(\w+)\}/g, (m, cle) => (cle in v ? v[cle] : m));
    }

    function maj(focus) {
      const items = complet ? tous : tous.filter(it => it.id !== absent);
      const d = rangee.maj(items, ETATS[k]);
      const t = textes[k];
      titre.innerHTML = `<span class="eq-num">${k + 1}</span>${t.titre}`;
      texte.innerHTML = remplir(complet ? t.complet : t.absent, d);
      retour.hidden = k === 0;
      suite.innerHTML = `${t.bouton}${k < 4 ? FLECHE : ''}`;
      racine.querySelectorAll('[data-aller]').forEach((b, j) => {
        b.classList.toggle('faite', j < k);
        if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      if (focus) focus.focus({ preventScroll: true });
    }

    W.eqSeg(racine.querySelector('.eq-seg'), v => { complet = v === 'complet'; maj(); });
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
    maj();
  };
})();
