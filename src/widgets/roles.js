/* Une question, des rôles. Les mêmes variables changent de place selon la question de recherche
   choisie : VI d'un côté, VD de l'autre, et celles dont la question ne parle pas, à part. Une même
   variable peut ainsi être VI dans une étude et VD dans une autre.

   Contenu (dans le fichier de la notion) :
     <div data-widget="roles" data-config='{"id": "roles"}'>
       <ul class="vars"><li data-v="heures">Le nombre d'heures d'étude</li> …</ul>
       <div class="cas" data-vd="note" data-vi="heures pedago nse">
         <p class="intitule">Qu'est-ce qui influence la note finale ?</p>
         <p class="bilan">Une seule VD et trois VI…</p>
       </div> …
     </div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  W.roles = function (racine, cfg) {
    const vars = [...racine.querySelectorAll(':scope > .vars > li[data-v]')].map(li => ({ v: li.dataset.v, html: li.innerHTML }));
    const cas = [...racine.querySelectorAll(':scope > .cas')].map(c => ({
      vd: c.dataset.vd,
      vi: (c.dataset.vi || '').split(/\s+/).filter(Boolean),
      intitule: c.querySelector('.intitule') ? c.querySelector('.intitule').innerHTML : '',
      bilan: c.querySelector('.bilan') ? c.querySelector('.bilan').innerHTML : ''
    }));
    if (!vars.length || !cas.length) return;
    const id = cfg.id || 'roles';
    let q = 0;

    racine.classList.add('w-roles');
    racine.innerHTML = `
      <div class="rl-questions" role="radiogroup" aria-label="Question de recherche">${cas.map((c, j) => `
        <button type="button" role="radio" data-q="${j}" aria-checked="${j === q}"><span class="rl-num">${j + 1}</span><span>${c.intitule}</span></button>`).join('')}
      </div>
      <div class="vv-schema rl-schema">
        <div class="vv-bloc rl-zone vi">
          <span class="vv-role"><span class="vv-tag vi">VI</span>Ce qui pourrait l'influencer</span>
          <ul class="rl-liste" data-zone="vi"></ul>
        </div>
        <div class="vv-fleche" aria-hidden="true"><span></span></div>
        <div class="vv-bloc rl-zone vd">
          <span class="vv-role"><span class="vv-tag vd">VD</span>Ce que l'on cherche à expliquer</span>
          <ul class="rl-liste" data-zone="vd"></ul>
        </div>
      </div>
      <div class="rl-hors">
        <span class="ec-k">Pas dans cette question</span>
        <ul class="rl-liste" data-zone="hors"></ul>
      </div>
      <p class="qt-verdict" id="${id}-bilan" aria-live="polite"></p>`;

    const zones = {};
    racine.querySelectorAll('[data-zone]').forEach(z => { zones[z.dataset.zone] = z; });
    const hors = racine.querySelector('.rl-hors');
    const bilan = racine.querySelector('.qt-verdict');
    const puces = {};
    vars.forEach(x => {
      const li = document.createElement('li');
      li.className = 'rl-var';
      li.innerHTML = x.html;
      puces[x.v] = li;
    });
    let roles = {};

    function placer(anime) {
      const c = cas[q];
      const avant = {};
      if (anime) vars.forEach(x => { avant[x.v] = puces[x.v].getBoundingClientRect(); });
      const nouveaux = {};
      vars.forEach(x => {
        const r = x.v === c.vd ? 'vd' : c.vi.includes(x.v) ? 'vi' : 'hors';
        nouveaux[x.v] = r;
        zones[r].appendChild(puces[x.v]);
        puces[x.v].dataset.role = r;
      });
      hors.hidden = !zones.hors.children.length;
      // Les variables qui viennent de changer de rôle glissent jusqu'à leur nouvelle place
      vars.forEach(x => {
        const li = puces[x.v];
        const change = anime && roles[x.v] && roles[x.v] !== nouveaux[x.v];
        li.classList.toggle('change', !!change && nouveaux[x.v] !== 'hors');
        if (!anime) return;
        const a = avant[x.v];
        const b = li.getBoundingClientRect();
        const dx = a.left - b.left;
        const dy = a.top - b.top;
        if (Math.abs(dx) + Math.abs(dy) < 2 || !a.width) return;
        li.style.transition = 'none';
        li.style.transform = `translate(${dx}px, ${dy}px)`;
        void li.offsetWidth;
        li.style.transition = '';
        li.style.transform = '';
      });
      roles = nouveaux;
      bilan.innerHTML = c.bilan;
    }

    racine.querySelector('.rl-questions').addEventListener('click', ev => {
      const b = ev.target.closest('[data-q]');
      if (!b) return;
      const j = +b.dataset.q;
      if (j === q) return;
      q = j;
      racine.querySelectorAll('[data-q]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
      placer(true);
    });
    placer(false);
  };
})();
