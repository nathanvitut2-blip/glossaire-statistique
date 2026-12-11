/* Typer un tableau de données : l'étude du glossaire sur la musique et la concentration. Chaque
   colonne reçoit son échelle (nominale, ordinale, intervalle, rapport) puis, si elle est quantitative,
   sa nature (discrète ou continue). Une erreur donne un indice, et l'on réessaie.

   Contenu (dans le fichier de la notion) : un simple tableau. Les en-têtes des colonnes à typer portent
     data-echelle   0 nominale, 1 ordinale, 2 intervalle, 3 rapport
     data-nature    "discrete" ou "continue" (colonnes quantitatives seulement)
     data-expl      l'explication, affichée quand la colonne est bien typée
     data-indice    un indice, affiché après une erreur
     <div data-widget="typage" data-config='{"id": "…"}'>
       <table><thead><tr><th>Participant</th><th data-echelle="0" data-expl="…" data-indice="…">Musique</th>…</tr></thead>
       <tbody><tr><td>P1</td><td>aucune</td>…</tr>…</tbody></table>
     </div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const ECHELLES = ['Nominale', 'Ordinale', 'Intervalle', 'Rapport'];
  const NATURES = { discrete: 'Discrète', continue: 'Continue' };
  const INDICE_NATURE = 'Une variable discrète ne prend que des valeurs séparées, le plus souvent parce qu\'elle compte. Une variable continue peut prendre n\'importe quelle valeur entre deux autres.';

  W.typage = function (racine, cfg) {
    const table = racine.querySelector('table');
    if (!table) return;
    const id = cfg.id || 'typage';
    const ths = [...table.querySelectorAll('thead th')];
    const cols = [];
    ths.forEach((th, j) => {
      if (th.dataset.echelle === undefined) return;
      cols.push({
        j,
        html: th.innerHTML,
        nom: th.textContent.trim(),
        echelle: +th.dataset.echelle,
        nature: NATURES[th.dataset.nature] ? th.dataset.nature : '',
        expl: th.dataset.expl || '',
        indice: th.dataset.indice || ''
      });
    });
    const lignes = [...table.querySelectorAll('tbody tr')].map(tr => [...tr.children].map(td => td.innerHTML));
    if (!cols.length) return;
    const n = cols.length;
    let etat;
    let c = 0;
    let erreurs = 0;
    let voirBilan = false; // le bilan ne s'affiche qu'après l'explication de la dernière colonne

    racine.classList.add('w-typage');

    function nouveau() {
      etat = cols.map(() => ({ etape: 'echelle', faux: new Set() }));
      c = 0;
      erreurs = 0;
      voirBilan = false;
    }

    function rendreTable() {
      const colDe = j => cols.findIndex(x => x.j === j);
      racine.innerHTML = `
        <div class="ty-boite">
          <table class="ty-table">
            <thead><tr>${ths.map((th, j) => {
              const k = colDe(j);
              if (k < 0) return `<th scope="col" class="ty-fixe">${th.innerHTML}</th>`;
              return `<th scope="col" data-col="${k}"><button type="button" class="ty-col" data-col="${k}"><span class="ty-nom">${cols[k].html}</span><span class="ty-tag">À typer</span></button></th>`;
            }).join('')}</tr></thead>
            <tbody>${lignes.map(l => `<tr>${l.map((v, j) => {
              const k = colDe(j);
              return k < 0 ? `<th scope="row" class="ty-fixe">${v}</th>` : `<td data-col="${k}">${v}</td>`;
            }).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
        <p class="w-aide ty-glisser">Faites glisser le tableau sur le côté pour voir toutes les colonnes.</p>
        <div class="ty-question"></div>
        <p class="ty-progres" aria-live="polite"></p>`;
    }

    function majTable() {
      const fini = etat.filter(e => e.etape === 'fait').length;
      const actif = !(fini === n && voirBilan);
      racine.querySelectorAll('[data-col]').forEach(el => {
        const k = +el.dataset.col;
        el.classList.toggle('ty-actif', k === c && actif);
        const fait = etat[k].etape === 'fait';
        el.classList.toggle('ty-fait', fait);
        ECHELLES.forEach((_, e) => el.classList.toggle('sc-' + e, fait && cols[k].echelle === e));
      });
      racine.querySelectorAll('button.ty-col').forEach(b => {
        const k = +b.dataset.col;
        const col = cols[k];
        const fait = etat[k].etape === 'fait';
        b.setAttribute('aria-pressed', String(k === c && actif));
        b.querySelector('.ty-tag').textContent = fait ? ECHELLES[col.echelle] + (col.nature ? ' · ' + NATURES[col.nature].toLowerCase() : '') : 'À typer';
        b.setAttribute('aria-label', `Colonne ${col.nom}, ${fait ? 'typée : ' + b.querySelector('.ty-tag').textContent : 'à typer'}`);
      });
      racine.querySelector('.ty-progres').textContent = `Colonnes typées : ${fini} sur ${n}`;
    }

    // La colonne choisie reste visible quand le tableau défile sur le côté (téléphone)
    function montrerColonne() {
      const boite = racine.querySelector('.ty-boite');
      const th = racine.querySelector(`th[data-col="${c}"]`);
      if (!boite || !th || boite.scrollWidth <= boite.clientWidth + 1) return;
      const fixe = racine.querySelector('.ty-fixe');
      const gauche = th.offsetLeft - (fixe ? fixe.offsetWidth : 0);
      const droite = th.offsetLeft + th.offsetWidth - boite.clientWidth;
      if (boite.scrollLeft > gauche) boite.scrollTo({ left: gauche, behavior: 'smooth' });
      else if (boite.scrollLeft < droite) boite.scrollTo({ left: droite + 4, behavior: 'smooth' });
    }

    function boutons(liste, cle, faux, juste) {
      return `<div class="cl-cats ty-choix" role="group" aria-label="Réponses possibles">${liste.map(([v, lib], i) => {
        const classe = juste === v ? 'juste' : faux.has(v) ? 'faux' : '';
        const off = juste !== undefined || faux.has(v);
        return `<button type="button" data-${cle}="${v}" class="${classe}"${off ? ' disabled' : ''}><span class="cl-n">${i + 1}</span>${lib}</button>`;
      }).join('')}</div>`;
    }

    function rendreQuestion(focus) {
      const zone = racine.querySelector('.ty-question');
      const fini = etat.filter(e => e.etape === 'fait').length;
      if (fini === n && voirBilan) {
        zone.innerHTML = `
          <p class="qt-verdict"><strong>${n} colonnes, ${new Set(cols.map(x => x.echelle)).size} échelles différentes, dans une seule petite étude.</strong> Plusieurs types de variables cohabitent souvent dans un même protocole. Chacune demandera sa propre façon d'être décrite et analysée.</p>
          <p class="w-aide">${erreurs ? `${erreurs} erreur${erreurs > 1 ? 's' : ''} en chemin.` : 'Sans une seule erreur, bravo.'}</p>
          <div><button type="button" class="btn secondaire" data-recommencer>Recommencer</button></div>`;
        majTable();
        if (focus) zone.querySelector('[data-recommencer]').focus({ preventScroll: true });
        return;
      }
      const col = cols[c];
      const e = etat[c];
      const echelleOk = e.etape !== 'echelle';
      let html = `
        <p class="ty-col-nom"><span class="ec-k">Colonne</span><strong>${col.html}</strong></p>
        <p class="cl-consigne">Sur quelle échelle est mesurée cette variable ?</p>
        ${boutons(ECHELLES.map((x, i) => [i, x]), 'echelle', e.etape === 'echelle' ? e.faux : new Set(), echelleOk ? col.echelle : undefined)}`;
      if (e.etape === 'echelle' && e.faux.size) {
        html += `<p class="verdict ko">Pas tout à fait. Essayez encore.</p>${col.indice ? `<p class="explication">${col.indice}</p>` : ''}`;
      }
      if (e.etape === 'nature' || (e.etape === 'fait' && col.nature)) {
        html += `
          <p class="cl-consigne">Bien vu, c'est une variable quantitative. Est-elle discrète ou continue ?</p>
          ${boutons(Object.entries(NATURES), 'nature', e.etape === 'nature' ? e.faux : new Set(), e.etape === 'fait' ? col.nature : undefined)}`;
        if (e.etape === 'nature' && e.faux.size) html += `<p class="verdict ko">Pas tout à fait. Essayez encore.</p><p class="explication">${INDICE_NATURE}</p>`;
      }
      if (e.etape === 'fait') {
        const reste = etat.filter(x => x.etape !== 'fait').length;
        html += `
          <p class="verdict ok">Bien vu.</p>
          ${col.expl ? `<p class="explication">${col.expl}</p>` : ''}
          <div><button type="button" class="btn primaire" data-suivante>${reste ? 'Colonne suivante' : 'Voir le bilan'}</button></div>`;
      }
      zone.innerHTML = `<div class="ty-q">${html}</div>`;
      majTable();
      if (focus) {
        const cible = zone.querySelector('[data-suivante]') || zone.querySelector('.ty-choix button:not(:disabled)');
        if (cible) cible.focus({ preventScroll: true });
      }
    }

    function suivante() {
      for (let i = 1; i <= n; i++) {
        const k = (c + i) % n;
        if (etat[k].etape !== 'fait') { c = k; return; }
      }
      c = 0;
    }

    racine.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b || b.disabled) return;
      const col = cols[c];
      const e = etat[c];
      if (b.dataset.echelle !== undefined && e.etape === 'echelle') {
        const v = +b.dataset.echelle;
        if (v === col.echelle) { e.etape = col.echelle >= 2 && col.nature ? 'nature' : 'fait'; e.faux = new Set(); }
        else { e.faux.add(v); erreurs++; }
        rendreQuestion(true);
      } else if (b.dataset.nature !== undefined && e.etape === 'nature') {
        const v = b.dataset.nature;
        if (v === col.nature) { e.etape = 'fait'; e.faux = new Set(); }
        else { e.faux.add(v); erreurs++; }
        rendreQuestion(true);
      } else if (b.hasAttribute('data-suivante')) {
        if (etat.every(x => x.etape === 'fait')) voirBilan = true;
        suivante();
        rendreQuestion(true);
        montrerColonne();
      } else if (b.classList.contains('ty-col')) {
        c = +b.dataset.col;
        voirBilan = false;
        rendreQuestion(false);
        montrerColonne();
      } else if (b.hasAttribute('data-recommencer')) {
        nouveau();
        rendreTable();
        rendreQuestion(true);
        montrerColonne();
      }
    });

    nouveau();
    rendreTable();
    rendreQuestion(false);
  };
})();
