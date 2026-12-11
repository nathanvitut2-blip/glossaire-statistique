/* « barres-ordre » : les niveaux d'une variable ordinale arrivent dans l'ordre alphabétique, comme le
   ferait un logiciel qui ne connaît pas leur sens. L'étudiant remet les barres dans l'ordre en les
   faisant glisser (souris ou doigt), ou au clavier : une barre a le focus, les flèches gauche et droite
   la déplacent. Les deux sens sont acceptés (de « faible » à « très élevée », ou l'inverse). Une fois
   l'ordre retrouvé, les barres prennent une couleur de plus en plus soutenue, du niveau le plus bas au
   plus haut, et l'on peut comparer avec un second groupe, dessiné à la même échelle et dans le même
   sens. Les deux groupes ont le même effectif total : on compare donc directement les effectifs.
   L'axe vertical part de 0.

   Contenu (dans le fichier de la notion) :
     <div data-widget="barres-ordre" data-config='{"id": "…", "niveaux": ["faible", …, "très élevée"],
          "groupe": "Musique classique", "effectifs": [1, 3, 6, 9, 11], "unite": "participants",
          "comparaison": {"groupe": "Musique rock", "bouton": "Comparer avec la musique rock",
          "effectifs": [8, 10, 7, 4, 1]}}'>
       <p data-cas="depart">…</p> <p data-cas="ordre">…</p> <p data-cas="inverse">…</p>
       <p data-cas="comparer">…</p> <p data-cas="deplace">…</p>
     </div>
   "niveaux" est dans le bon ordre, du plus bas au plus haut ; les effectifs suivent cet ordre.
   Dans « deplace » (annoncé aux lecteurs d'écran), {niveau}, {position} et {k} sont remplacés. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W['barres-ordre'] = function (racine, cfg) {
    const f = W.reFmt;
    const textes = W.reTextes(racine);
    const niveaux = cfg.niveaux || [];
    const eff = (cfg.effectifs || []).map(Number);
    const K = niveaux.length;
    if (K < 2 || eff.length !== K) return;
    const comp = cfg.comparaison && cfg.comparaison.effectifs && cfg.comparaison.effectifs.length === K ? cfg.comparaison : null;
    const unite = cfg.unite || 'participants';
    const total = eff.reduce((a, b) => a + b, 0);
    const alpha = [...niveaux.keys()].sort((a, b) => niveaux[a].localeCompare(niveaux[b], 'fr'));
    let ordre = [...alpha];
    let compare = false;
    let reussi = null;        // null, 'ordre' ou 'inverse'
    const G = {};
    const uid = 'bo-' + Math.random().toString(36).slice(2, 7);

    const panneau = (g, nom, n, mobile) => `
      <div class="gq-cadre gq-bo-panneau" data-panneau="${g}"${g ? ' hidden' : ''}>
        <p class="gq-cadre-titre">${nom} · ${f(n)}&nbsp;${unite}</p>
        <div class="gq-bo-graphe">
          <p class="gq-bo-axe-nom" aria-hidden="true">Effectif</p>
          <div class="gq-bo-grads" aria-hidden="true"></div>
          <ul class="gq-bo-piste${mobile ? ' gq-bo-mobile' : ''}" ${mobile ? `aria-label="Barres de ${nom.toLowerCase()}, de gauche à droite" aria-describedby="${uid}-aide"` : 'aria-hidden="true"'}></ul>
        </div>
        <p class="gq-bo-fleche" aria-hidden="true"><span></span><i></i><span></span></p>
      </div>`;

    racine.classList.add('w-barres-ordre');
    racine.innerHTML = `
      <div class="gq-bo-panneaux">
        ${panneau(0, cfg.groupe || 'Groupe', total, true)}
        ${comp ? panneau(1, comp.groupe || 'Second groupe', comp.effectifs.reduce((a, b) => a + b, 0), false) : ''}
      </div>
      <div class="gq-actions">
        ${comp ? `<button type="button" class="btn secondaire" data-comparer hidden>${comp.bouton || 'Comparer avec : ' + comp.groupe.toLowerCase()}</button>` : ''}
        <button type="button" class="btn-lien gq-recommencer" data-alpha hidden>Revenir à l’ordre alphabétique</button>
      </div>
      <p class="gq-msg" aria-live="polite" id="${uid}-aide"></p>
      <p class="sr-only" aria-live="assertive" data-annonce></p>`;

    const panneaux = [...racine.querySelectorAll('.gq-bo-panneau')];
    const pistes = panneaux.map(p => p.querySelector('.gq-bo-piste'));
    const msg = racine.querySelector('.gq-msg');
    const annonce = racine.querySelector('[data-annonce]');
    const boutonComparer = racine.querySelector('[data-comparer]');
    const boutonAlpha = racine.querySelector('[data-alpha]');
    const series = comp ? [eff, comp.effectifs.map(Number)] : [eff];
    const max = Math.max(...series.flat());

    // Une colonne par niveau : la valeur, la barre, le nom
    const colonnes = pistes.map((piste, g) => niveaux.map((nom, i) => {
      const li = document.createElement('li');
      li.className = 'gq-bo-col';
      li.dataset.niveau = i;
      const interieur = `<span class="gq-bo-val">${f(series[g][i])}</span><span class="gq-bo-barre"></span><span class="gq-bo-nom">${nom}</span>`;
      if (g === 0) li.innerHTML = `<button type="button" class="gq-bo-poignee" data-niveau="${i}">${interieur}</button>`;
      else li.innerHTML = `<div class="gq-bo-poignee">${interieur}</div>`;
      piste.appendChild(li);
      return li;
    }));
    const boutons = colonnes[0].map(li => li.querySelector('button'));

    function geometrie() {
      const w = Math.max(220, Math.round(panneaux[0].querySelector('.gq-bo-graphe').clientWidth || 500));
      const etroit = w < 420;
      G.w = w;
      G.etroit = etroit;
      G.axL = etroit ? 26 : 38;
      // Sur un écran étroit, les noms passent sur deux rangées décalées et gardent un peu de marge à droite
      G.axR = etroit ? 16 : 0;
      G.haut = 34;
      G.nomH = 46;
      G.h = etroit ? 250 : 270;
      G.ph = G.h - G.haut - G.nomH;
      G.pas = W.rePas(max, 6);
      G.M = Math.ceil((max + 0.5) / G.pas) * G.pas;
      G.slot = (w - G.axL - G.axR) / K;
    }

    function graduations() {
      panneaux.forEach(p => {
        const boite = p.querySelector('.gq-bo-grads');
        boite.textContent = '';
        for (let v = 0; v <= G.M + 1e-9; v += G.pas) {
          const d = document.createElement('div');
          d.className = 'gq-grad' + (v === 0 ? ' gq-zero' : '');
          d.style.top = (G.haut + G.ph - (v / G.M) * G.ph).toFixed(2) + 'px';
          d.style.left = G.axL + 'px';
          d.style.right = '0px';
          d.innerHTML = `<b>${f(v)}</b>`;
          boite.appendChild(d);
        }
        p.querySelector('.gq-bo-graphe').style.height = G.h + 'px';
      });
    }

    function placer(g, iTenu, xTenu) {
      colonnes[g].forEach((li, i) => {
        const pos = ordre.indexOf(i);
        const x = i === iTenu ? xTenu : G.axL + pos * G.slot;
        li.style.width = G.slot.toFixed(2) + 'px';
        li.style.height = G.h + 'px';
        li.style.transform = `translateX(${x.toFixed(2)}px)`;
        li.style.setProperty('--h', ((series[g][i] / G.M) * G.ph).toFixed(2) + 'px');
        li.style.setProperty('--haut', G.haut + 'px');
        li.style.setProperty('--nom', G.nomH + 'px');
        li.style.setProperty('--ph', G.ph + 'px');
        li.dataset.rang = reussi ? String(i) : '';
        li.classList.toggle('gq-bo-decale', G.etroit && pos % 2 === 1);
      });
    }

    function etatOrdre() {
      const monte = ordre.every((v, i) => v === i);
      const descend = ordre.every((v, i) => v === K - 1 - i);
      return monte ? 'ordre' : descend ? 'inverse' : null;
    }

    function afficher(cas) {
      reussi = etatOrdre();
      panneaux.forEach(p => {
        p.classList.toggle('gq-bo-ordonne', !!reussi);
        const fl = p.querySelector('.gq-bo-fleche');
        const bouts = fl.querySelectorAll('span');
        bouts[0].textContent = niveaux[ordre[0]];
        bouts[1].textContent = niveaux[ordre[K - 1]];
      });
      if (!reussi) compare = false;
      if (panneaux[1]) panneaux[1].hidden = !compare;
      if (boutonComparer) boutonComparer.hidden = !reussi || compare;
      boutonAlpha.hidden = ordre.every((v, i) => v === alpha[i]);
      racine.classList.toggle('gq-bo-compare', compare);
      colonnes.forEach((c, g) => placer(g));
      boutons.forEach(b => {
        const i = +b.dataset.niveau;
        b.setAttribute('aria-label', `${niveaux[i]}, ${f(eff[i])} ${unite}, position ${ordre.indexOf(i) + 1} sur ${K}`);
      });
      if (cas) msg.innerHTML = textes[cas] || '';
      racine.dataset.etat = JSON.stringify({
        ordre: ordre.map(i => niveaux[i]), effectifs: ordre.map(i => eff[i]), reussi, compare,
        comparaison: comp ? ordre.map(i => series[1][i]) : null, max: G.M, pas: G.pas
      });
    }

    function verifier() {
      const avant = reussi;
      const r = etatOrdre();
      if (r && r !== avant) afficher(r);
      else if (!r && avant) afficher('depart');
      else afficher(null);
    }

    function annoncer(i) {
      annonce.innerHTML = W.reRemplir(textes.deplace || '« {niveau} » en position {position} sur {k}.', { niveau: niveaux[i], position: ordre.indexOf(i) + 1, k: K });
    }

    // ---------- Glisser une barre (souris ou doigt) ----------
    let prise = null;
    pistes[0].addEventListener('pointerdown', e => {
      const b = e.target.closest('.gq-bo-poignee');
      if (!b || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const i = +b.dataset.niveau;
      prise = { i, id: e.pointerId, x0: e.clientX, depart: G.axL + ordre.indexOf(i) * G.slot, glisse: false, li: colonnes[0][i], kx: 1 };
      const R = pistes[0].getBoundingClientRect();
      prise.kx = R.width ? (G.w / R.width) : 1;
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
    });
    pistes[0].addEventListener('pointermove', e => {
      if (!prise || e.pointerId !== prise.id) return;
      const dx = (e.clientX - prise.x0) * prise.kx;
      if (!prise.glisse && Math.abs(dx) < 6) return;
      if (!prise.glisse) { prise.glisse = true; prise.li.classList.add('gq-tenu'); }
      e.preventDefault();
      const x = Math.max(G.axL - G.slot * 0.4, Math.min(G.axL + (K - 0.6) * G.slot, prise.depart + dx));
      const cible = Math.max(0, Math.min(K - 1, Math.round((x - G.axL) / G.slot)));
      const pos = ordre.indexOf(prise.i);
      if (cible !== pos) {
        ordre.splice(pos, 1);
        ordre.splice(cible, 0, prise.i);
      }
      placer(0, prise.i, x);
    });
    function lacher(e) {
      if (!prise || e.pointerId !== prise.id) return;
      const p = prise;
      prise = null;
      p.li.classList.remove('gq-tenu');
      if (p.glisse) { annoncer(p.i); verifier(); }
      else placer(0);
    }
    pistes[0].addEventListener('pointerup', lacher);
    pistes[0].addEventListener('pointercancel', lacher);

    // ---------- Au clavier : les flèches déplacent la barre qui a le focus ----------
    pistes[0].addEventListener('keydown', e => {
      const b = e.target.closest('.gq-bo-poignee');
      if (!b) return;
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      const i = +b.dataset.niveau;
      const pos = ordre.indexOf(i);
      let cible = pos;
      if (d) cible = pos + d;
      else if (e.key === 'Home') cible = 0;
      else if (e.key === 'End') cible = K - 1;
      else return;
      e.preventDefault();
      if (cible < 0 || cible >= K || cible === pos) return;
      ordre.splice(pos, 1);
      ordre.splice(cible, 0, i);
      annoncer(i);
      verifier();
      b.focus({ preventScroll: true });
    });

    if (boutonComparer) boutonComparer.addEventListener('click', () => {
      compare = true;
      afficher('comparer');
      boutonAlpha.focus({ preventScroll: true });
    });
    boutonAlpha.addEventListener('click', () => {
      ordre = [...alpha];
      compare = false;
      afficher('depart');
      boutons[ordre[0]].focus({ preventScroll: true });
    });

    function tout() {
      geometrie();
      racine.classList.toggle('gq-bo-etroit', G.etroit);
      graduations();
      afficher(null);
    }
    racine.classList.add('gq-sans-transition');
    tout();
    afficher('depart');
    void racine.offsetWidth;
    racine.classList.remove('gq-sans-transition');
    W.veSuivreLargeur(panneaux[0], () => {
      racine.classList.add('gq-sans-transition');
      tout();
      void racine.offsetWidth;
      racine.classList.remove('gq-sans-transition');
    });
  };
})();
