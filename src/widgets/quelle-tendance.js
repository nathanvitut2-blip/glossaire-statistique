/* « quelle-tendance » : un nuage de points à la fois, et trois réponses possibles : le nuage monte, il
   descend, ou aucun lien ne se voit. Après chaque réponse, une courte explication. Même déroulé que le
   jeu de tri « classer » (mêmes classes cl- de style.css), avec un nuage à la place du texte.

   Les nuages sont inventés et tirés au hasard, toujours les mêmes (un générateur à graine par nuage) :
   40 points ; pour « monte » et « descend », une corrélation entre 0,65 et 0,88 (en valeur absolue) ;
   pour « pas de lien visible », une corrélation nulle (on retire aux points toute tendance en ligne
   droite). Les axes ne portent que le nom des deux variables : seule la forme du nuage compte.

   Contenu (dans le fichier de la notion) :
     <div data-widget="quelle-tendance" data-config='{"id": "…", "categories": ["…", "…", "…"], "consigne": "…", "fin": {…}}'>
       <p class="item" data-cat="0" data-x="Nom de l'axe horizontal" data-y="Nom de l'axe vertical" data-expl="…">Titre du nuage</p> …
     </div>
   data-cat : 0 le nuage monte, 1 il descend, 2 pas de lien visible (dans l'ordre de "categories").
   "fin" donne les messages de fin : {"parfait": "…", "bien": "…", "revoir": "…"}. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const N = 40;

  function correlation(xs, ys) {
    const n = xs.length;
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    for (let i = 0; i < n; i++) {
      sxy += (xs[i] - mx) * (ys[i] - my);
      sxx += (xs[i] - mx) ** 2;
      syy += (ys[i] - my) ** 2;
    }
    return sxy / Math.sqrt(sxx * syy);
  }

  // Les points d'un nuage, ramenés entre 0 et 1 sur chaque axe
  function nuage(cat, graine) {
    for (let essai = 0; essai < 200; essai++) {
      const r = W.alea(graine * 977 + essai);
      const xs = [];
      let ys = [];
      for (let i = 0; i < N; i++) {
        const x = W.gauss(r);
        xs.push(x);
        ys.push(cat === 2 ? W.gauss(r) : (cat === 0 ? 1 : -1) * 0.8 * x + 0.6 * W.gauss(r));
      }
      if (cat === 2) {
        // Aucune tendance en ligne droite : on retire la pente
        const mx = xs.reduce((a, b) => a + b, 0) / N;
        const my = ys.reduce((a, b) => a + b, 0) / N;
        const b = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
        ys = ys.map((y, i) => y - b * (xs[i] - mx));
      }
      const rr = correlation(xs, ys);
      const ok = cat === 2 ? Math.abs(rr) < 1e-9 : (cat === 0 ? rr : -rr) >= 0.65 && (cat === 0 ? rr : -rr) <= 0.88;
      if (!ok) continue;
      const norm = l => { const a = Math.min(...l); const b = Math.max(...l); return l.map(v => (v - a) / (b - a)); };
      const X = norm(xs);
      const Y = norm(ys);
      return { points: X.map((x, i) => [x, Y[i]]), r: cat === 2 ? 0 : rr };
    }
    return { points: [], r: 0 };
  }

  W['quelle-tendance'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const cats = cfg.categories || ['Le nuage monte', 'Le nuage descend', 'Pas de lien visible'];
    const items = [...racine.querySelectorAll(':scope > .item')].map((p, j) => Object.assign({
      texte: p.innerHTML.trim(),
      cat: +p.dataset.cat,
      nx: p.dataset.x || '',
      ny: p.dataset.y || '',
      expl: p.dataset.expl || ''
    }, nuage(+p.dataset.cat, j + 1)));
    if (!items.length) return;
    racine.textContent = '';
    const messages = Object.assign({
      parfait: 'Parfait, aucune erreur.',
      bien: 'Très bien. Relisez les explications des nuages ratés.',
      revoir: 'Regardez où va le nuage de gauche à droite, puis retentez votre chance.'
    }, cfg.fin || {});
    let ordre = [];
    let k = 0;
    let score = 0;
    let repondu = false;

    racine.classList.add('w-classer', 'w-quelle-tendance');

    function melanger() { ordre = W.gqMelanger([...items.keys()]); }
    const bonnes = s => `${s} bonne${s > 1 ? 's' : ''} réponse${s > 1 ? 's' : ''}`;

    // Le nuage, dans un cadre de 320 × 230 ; les axes ne portent que leur nom
    function dessiner(svg, it) {
      const w = 320;
      const h = 236;
      const x0 = 18;
      const y0 = h - 34;
      const x1 = w - 12;
      const y1 = 26;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      el('path', { class: 'gx-qt-axe', d: `M${x0} ${y1 - 6}V${y0}H${x1 + 4}` }, svg);
      el('path', { class: 'gx-qt-fleche', d: `M${x0 - 4.5} ${y1 - 1}l4.5 -6.5l4.5 6.5M${x1 - 1} ${y0 - 4.5}l6.5 4.5l-6.5 4.5` }, svg);
      const ty = el('text', { class: 'gx-qt-nom', x: x0 - 4, y: 13 }, svg);
      ty.textContent = it.ny;
      const tx = el('text', { class: 'gx-qt-nom gx-qt-nom-x', x: x1 + 4, y: h - 10 }, svg);
      tx.textContent = it.nx;
      const g = el('g', { class: 'gx-qt-pts' }, svg);
      it.points.forEach(([px, py]) => el('circle', { class: 'gx-qt-pt', cx: (x0 + 14 + px * (x1 - x0 - 26)).toFixed(1), cy: (y0 - 12 - py * (y0 - y1 - 20)).toFixed(1), r: 4.2 }, g));
      // Pour les lecteurs d'écran : les valeurs de l'axe vertical, de la plus petite à la plus grande valeur
      // de l'axe horizontal, sur une échelle de 0 à 10
      const tries = [...it.points].sort((a, b) => a[0] - b[0]).map(p => f(Math.round(p[1] * 10)));
      svg.setAttribute('aria-label', `Nuage de ${it.points.length} points. Horizontalement ${it.nx}, verticalement ${it.ny}. En allant de la plus petite à la plus grande valeur horizontale, les valeurs verticales, de 0 à 10 : ${tries.join(', ')}.`);
    }

    function question() {
      const it = items[ordre[k]];
      repondu = false;
      racine.innerHTML = `
        <div class="cl-tete"><span>Nuage ${k + 1} sur ${items.length}</span><span>${bonnes(score)}</span></div>
        <div class="cl-jauge" aria-hidden="true"><span style="width:${(k / items.length) * 100}%"></span></div>
        <div class="gx-qt-corps">
          <figure class="gx-qt-figure">
            <figcaption class="gx-qt-titre">${it.texte}</figcaption>
            <svg class="re-svg gx-svg gx-qt-svg" role="img"></svg>
          </figure>
          <div class="gx-qt-cote">
            <p class="cl-consigne">${cfg.consigne || 'Quelle tendance montre ce nuage ?'}</p>
            <div class="cl-cats" role="group" aria-label="Réponses possibles">
              ${cats.map((c, j) => `<button type="button" data-cat="${j}"><span class="cl-n">${j + 1}</span>${c}</button>`).join('')}
            </div>
            <div class="cl-retour" aria-live="polite"></div>
          </div>
        </div>`;
      dessiner(racine.querySelector('svg'), it);
      exposer();
    }

    function repondre(j) {
      if (repondu) return;
      repondu = true;
      const it = items[ordre[k]];
      const juste = j === it.cat;
      if (juste) score++;
      racine.querySelectorAll('.cl-cats button').forEach(b => {
        const c = +b.dataset.cat;
        b.disabled = true;
        if (c === it.cat) b.classList.add('juste');
        else if (c === j) b.classList.add('faux');
      });
      const dernier = k === items.length - 1;
      racine.querySelector('.cl-retour').innerHTML = `
        <p class="verdict ${juste ? 'ok' : 'ko'}">${juste ? 'Bien vu.' : `Pas tout à fait. C'était « ${cats[it.cat]} ».`}</p>
        ${it.expl ? `<p class="explication">${it.expl}</p>` : ''}
        <button type="button" class="btn primaire" data-suivante>${dernier ? 'Voir mon score' : 'Nuage suivant'}</button>`;
      racine.querySelector('.cl-jauge span').style.width = `${((k + 1) / items.length) * 100}%`;
      racine.querySelector('.cl-tete span:last-child').textContent = bonnes(score);
      racine.querySelector('[data-suivante]').focus({ preventScroll: true });
      exposer(j);
    }

    function fin() {
      const n = items.length;
      const msg = score === n ? messages.parfait : score >= n * 0.7 ? messages.bien : messages.revoir;
      racine.innerHTML = `
        <div class="cl-jauge" aria-hidden="true"><span style="width:100%"></span></div>
        <div class="cl-fin" aria-live="polite">
          <p class="cl-score">${score} <small>sur ${n}</small></p>
          <p>${msg}</p>
          <button type="button" class="btn primaire" data-recommencer>Recommencer, dans un autre ordre</button>
        </div>`;
      racine.dataset.etat = JSON.stringify({ fin: true, score, n });
    }

    function exposer(reponse) {
      const it = items[ordre[k]];
      racine.dataset.etat = JSON.stringify({ k, n: items.length, score, cat: it.cat, r: it.r, points: it.points, reponse: reponse === undefined ? null : reponse });
    }

    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.cat !== undefined) repondre(+b.dataset.cat);
      else if (b.hasAttribute('data-suivante')) {
        k++;
        if (k < items.length) { question(); racine.querySelector('.cl-cats button').focus({ preventScroll: true }); } else { fin(); racine.querySelector('[data-recommencer]').focus({ preventScroll: true }); }
      } else if (b.hasAttribute('data-recommencer')) {
        melanger();
        k = 0;
        score = 0;
        question();
        racine.querySelector('.cl-cats button').focus({ preventScroll: true });
      }
    });

    melanger();
    question();
  };
})();
