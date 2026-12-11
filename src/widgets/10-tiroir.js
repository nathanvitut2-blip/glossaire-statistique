/* Le tiroir « Modifier les données », commun aux graphiques de « Représenter les données » et de
   « Comparer des conditions ». Il se range sous une activité, fermé, et n'apparaît qu'après le parcours
   guidé, pour ne pas souffler la réponse. Il ne contient qu'une commande, et toujours un lien
   « Remettre les données ».

   W.tiroir(racine, { remettre })      crée le tiroir (caché) à la fin de racine.
                                       Renvoie { corps, voir(oui) } : corps reçoit la commande,
                                       voir(true) montre le tiroir (fermé), voir(true, true) le montre ouvert la première fois,
                                       voir(false) le cache.
   W.tiroirCurseur(corps, o)           un curseur : { id, libelle, min, max, pas, valeur, format, change }.
                                       Renvoie { poser(v) } pour remettre une valeur sans appeler change.
   W.tiroirComptes(corps, o)           une ligne par catégorie avec − et + : { noms, valeurs, min, max,
                                       unite, change(valeurs) }. Renvoie { poser(valeurs) }. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W.tiroir = function (racine, o) {
    const d = document.createElement('details');
    d.className = 're-tiroir';
    d.hidden = true;
    d.innerHTML = `<summary>Modifier les données</summary>
      <div class="re-tiroir-corps"></div>
      <button type="button" class="btn-lien re-tiroir-remettre">Remettre les données</button>`;
    racine.appendChild(d);
    d.querySelector('.re-tiroir-remettre').addEventListener('click', () => o.remettre());
    return {
      corps: d.querySelector('.re-tiroir-corps'),
      voir(oui, ouvrir) { if (oui && d.hidden && ouvrir) d.open = true; d.hidden = !oui; if (!oui) d.open = false; }
    };
  };

  W.tiroirCurseur = function (corps, o) {
    const id = 'tc-' + Math.random().toString(36).slice(2, 7);
    corps.insertAdjacentHTML('beforeend', `
      <div class="gx-curseur">
        <div class="gx-curseur-tete"><label for="${id}">${o.libelle}</label><output for="${id}"></output></div>
        <input type="range" id="${id}" min="${o.min}" max="${o.max}" step="${o.pas}">
      </div>`);
    const champ = corps.querySelector('#' + id);
    const sortie = corps.querySelector('output[for="' + id + '"]');
    const poser = v => {
      champ.value = v;
      sortie.textContent = o.format(+champ.value);
      champ.setAttribute('aria-valuetext', sortie.textContent);
    };
    champ.addEventListener('input', () => { poser(champ.value); o.change(+champ.value); });
    poser(o.valeur);
    return { poser };
  };

  W.tiroirComptes = function (corps, o) {
    let v = o.valeurs.slice();
    const lignes = o.noms.map((nom, i) => {
      const l = document.createElement('div');
      l.className = 're-tr-ligne';
      l.innerHTML = `<span class="re-tr-nom">${nom}</span>
        <button type="button" class="re-tr-bouton" aria-label="Retirer un ${o.unite} : ${nom.replace(/<[^>]*>/g, '')}">−</button>
        <output class="re-tr-val"></output>
        <button type="button" class="re-tr-bouton" aria-label="Ajouter un ${o.unite} : ${nom.replace(/<[^>]*>/g, '')}">+</button>`;
      const [moins, plus] = l.querySelectorAll('button');
      const pas = d => { v[i] = Math.max(o.min, Math.min(o.max, v[i] + d)); majLigne(i); o.change(v.slice()); };
      moins.addEventListener('click', () => pas(-1));
      plus.addEventListener('click', () => pas(1));
      corps.appendChild(l);
      return { l, moins, plus, val: l.querySelector('output') };
    });
    function majLigne(i) {
      const x = lignes[i];
      x.val.textContent = W.reFmt(v[i], 0);
      x.moins.disabled = v[i] <= o.min;
      x.plus.disabled = v[i] >= o.max;
    }
    const tout = () => lignes.forEach((_, i) => majLigne(i));
    tout();
    return { poser(nouvelles) { v = nouvelles.slice(); tout(); } };
  };
})();
