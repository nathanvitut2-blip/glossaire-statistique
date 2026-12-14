/* « memes-chiffres » : deux captures de jamovi (par défaut t de Student et régression linéaire ; « titres » les renomme
   pour l'ANOVA et la corrélation) sur les mêmes données. Pour
   chaque défi, un nombre du t de Student est entouré sur la première capture ; on clique sur la case de la
   régression qui le contient aussi. Rectangles en pixels des images : [x, y, largeur, hauteur].

   Contenu : <div data-widget="memes-chiffres" data-config='{"id": "...", "a": [l, h], "b": [l, h],
     "cases": [{"id": "t", "r": [x,y,w,h], "nom": "t de ecran"}],
     "defis": [{"q": "…", "src": [x,y,w,h], "ok": ["t"], "oui": "…", "non": {"p": "…"}}]}'>
     <img alt="…" src="…"> (capture A)  <img alt="…" src="…"> (capture B)</div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W['memes-chiffres'] = function (racine, cfg) {
    const [a, b] = racine.querySelectorAll('img');
    const { defis, cases } = cfg;
    const pc = (r, [l, h]) => `left:${100 * r[0] / l}%;top:${100 * r[1] / h}%;width:${100 * r[2] / l}%;height:${100 * r[3] / h}%`;
    let k = 0, bons = 0, fait = false;
    racine.classList.add('w-memes');
    racine.innerHTML = `
      <p class="mc-q" aria-live="polite"></p>
      <div class="mc-captures">
        <figure><figcaption>${(cfg.titres || [])[0] || 'Test t pour échantillons indépendants'}</figcaption><div class="mc-img" style="max-width:${cfg.a[0]}px">${a.outerHTML}<i class="mc-src"></i></div></figure>
        <figure><figcaption>${(cfg.titres || [])[1] || 'Régression linéaire'}</figcaption><div class="mc-img" style="max-width:${cfg.b[0]}px">${b.outerHTML}${cases.map(c =>
          `<button type="button" class="mc-case" data-c="${c.id}" aria-label="${c.nom}" style="${pc(c.r, cfg.b)}"></button>`).join('')}</div></figure>
      </div>
      <p class="qt-verdict" aria-live="polite"></p>
      <button type="button" class="btn primaire mc-suite" hidden>Nombre suivant</button>`;
    const q = racine.querySelector('.mc-q'), src = racine.querySelector('.mc-src'), verdict = racine.querySelector('.qt-verdict'), suite = racine.querySelector('.mc-suite');
    const boutons = [...racine.querySelectorAll('.mc-case')];

    function montrer() {
      const d = defis[k];
      q.innerHTML = `<span class="mc-n">${k + 1} / ${defis.length}</span> ${d.q}`;
      src.style.cssText = pc(d.src, cfg.a);
      verdict.textContent = '';
      verdict.className = 'qt-verdict';
      suite.hidden = true;
      fait = false;
      boutons.forEach(x => x.className = 'mc-case');
    }
    racine.addEventListener('click', ev => {
      const c = ev.target.closest('.mc-case');
      if (c && !fait) {
        const d = defis[k], ok = d.ok.includes(c.dataset.c);
        c.classList.add(ok ? 'juste' : 'faux');
        verdict.className = 'qt-verdict ' + (ok ? 'ok' : 'ko');
        verdict.innerHTML = ok ? d.oui : (d.non && d.non[c.dataset.c]) || 'Ce n’est pas le même nombre. Regardez bien le nom de la colonne et de la ligne.';
        if (ok) { fait = true; bons++; suite.hidden = false; suite.textContent = k + 1 < defis.length ? 'Nombre suivant' : 'Terminer'; }
      } else if (ev.target === suite) {
        if (++k < defis.length) montrer();
        else { q.innerHTML = cfg.fin; src.style.cssText = 'display:none'; verdict.textContent = ''; suite.hidden = true; boutons.forEach(x => x.disabled = true); }
      }
    });
    montrer();
  };
})();
