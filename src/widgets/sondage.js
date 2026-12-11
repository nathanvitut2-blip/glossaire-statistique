/* Dans la vie de tous les jours : un questionnaire en ligne et le tableur où arrivent les réponses.
   Le logiciel de sondage enregistre chaque réponse par son numéro dans la liste. Pour la satisfaction,
   ces numéros sont des rangs, et l'ordre a un sens. Pour le moyen de transport, ce sont des étiquettes,
   et la « moyenne du transport » calculée par le tableur ne veut rien dire : elle bouge selon la place
   de votre réponse dans la liste. « Codage corrigé » remplace la colonne par une indicatrice par moyen
   de transport, dont la moyenne est une proportion. Réponses des neuf autres étudiants imaginées.

   Contenu (dans le fichier de la notion) :
     <div data-widget="sondage" data-config='{"id": "sondage"}'></div> */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const TRANSPORTS = ['Bus ou tram', 'Vélo', 'Voiture', 'À pied'];
  const COURTS = ['Bus', 'Vélo', 'Voit.', 'Pied'];
  const VIENT = ['en bus ou en tram', 'à vélo', 'en voiture', 'à pied'];
  const SATISF = ['Pas du tout', 'Plutôt pas', 'Plutôt oui', 'Tout à fait'];
  const RANGS = ['première', 'deuxième', 'troisième', 'quatrième', 'cinquième'];
  // Les neuf autres répondants (numéro de la réponse dans chaque liste, en partant de 0)
  const AUTRES_T = [0, 0, 2, 1, 0, 3, 0, 2, 1];
  const AUTRES_S = [2, 1, 3, 2, 0, 2, 1, 3, 2];
  const LETTRES = 'ABCDEFGH';
  const LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.2V3h6v1.2M8.5 10h7M8.5 13.5h7M8.5 17h4"/></svg>';
  const pct = p => `${Math.round(p * 100)} %`;

  W.sondage = function (racine, cfg) {
    const id = cfg.id || 'sondage';
    const kT = TRANSPORTS.length;
    let t = -1; // votre réponse, -1 tant que vous n'avez pas répondu
    let s = -1;
    let vue = 'brut';
    let col = 0; // colonne d'indicatrice dont la formule est affichée
    const lignes = () => {
      const l = AUTRES_T.map((x, i) => ({ nom: 'R' + (i + 1), t: x, s: AUTRES_S[i] }));
      l.push({ nom: 'Vous', t, s, vous: true });
      return l;
    };
    const repondu = l => l.filter(x => x.t >= 0);
    const moyT = l => { const r = repondu(l); return r.reduce((a, x) => a + x.t + 1, 0) / r.length; };
    const part = (l, j) => { const r = repondu(l); return r.filter(x => x.t === j).length / r.length; };
    const radios = (nom, liste) => liste.map((x, j) => `
      <label class="cd-opt"><input type="radio" name="${id}-${nom}" value="${j}"><span class="cd-radio" aria-hidden="true"></span><span>${x}</span></label>`).join('');

    racine.classList.add('w-sondage');
    racine.innerHTML = `
      <div class="cd-sd">
        <div class="cd-form" role="group" aria-labelledby="${id}-titre">
          <div class="cd-form-tete">
            <span class="cd-form-logo">${LOGO}</span>
            <div><strong id="${id}-titre">Vie étudiante</strong><small>Questionnaire anonyme · 2 questions</small></div>
          </div>
          <fieldset class="cd-q">
            <legend><span class="cd-q-num">1</span><span>Comment venez-vous à la fac, le plus souvent ?</span></legend>
            ${radios('t', TRANSPORTS)}
          </fieldset>
          <fieldset class="cd-q">
            <legend><span class="cd-q-num">2</span><span>Le restaurant universitaire vous <span style="white-space: nowrap">plaît-il ?</span></span></legend>
            ${radios('s', SATISF)}
          </fieldset>
          <p class="cd-form-pied">Vos réponses arrivent aussitôt dans le tableur.</p>
        </div>
        <div class="cd-tableur">
          <div class="cd-tb-outils">
            <span class="cd-tb-nom">reponses-enquete</span>
            <div class="seg" role="radiogroup" aria-label="Codage du moyen de transport">
              <button type="button" role="radio" data-vue="brut">Codes du logiciel</button>
              <button type="button" role="radio" data-vue="corrige">Codage corrigé</button>
            </div>
          </div>
          <div class="cd-fx"><span class="cd-fx-ref"></span><span class="cd-fx-f">fx</span><code></code><span class="cd-fx-res"></span></div>
          <div class="cd-feuille-boite"><table class="cd-feuille"></table></div>
          <p class="cd-tb-legende"></p>
        </div>
      </div>
      <div class="qt-verdict cd-verdict" aria-live="polite"></div>`;

    const feuille = racine.querySelector('.cd-feuille');
    const verdict = racine.querySelector('.cd-verdict');
    const legende = racine.querySelector('.cd-tb-legende');
    const fx = racine.querySelector('.cd-fx');

    function dessiner(neuf) {
      const L = lignes();
      const n = L.length;
      const derniere = n + 1; // ligne du tableur de la dernière réponse (la ligne 1 porte les titres)
      const corrige = vue === 'corrige';
      const cols = corrige
        ? [...TRANSPORTS.map((x, j) => ({ long: x, court: COURTS[j], t: j })), { long: 'Satisfaction', court: 'Satisf.', s: true }]
        : [{ long: 'Transport', court: 'Transp.', brut: true }, { long: 'Satisfaction', court: 'Satisf.', s: true }];
      const val = (c, x) => {
        if (c.s) return x.s >= 0 ? x.s + 1 : '';
        if (x.t < 0) return '';
        return c.brut ? x.t + 1 : (x.t === c.t ? 1 : 0);
      };
      const m = moyT(L);
      const ligneMoy = cols.map((c, j) => {
        const L1 = LETTRES[j + 1];
        if (c.brut) return `<td class="cd-n cd-calc cd-faux-calc cd-sel" data-ref="${L1}">${W.fmt(m)}</td>`;
        if (c.t === undefined) return '<td></td>';
        return `<td class="cd-n cd-calc${c.t === col ? ' cd-sel' : ''}"><button type="button" data-col="${c.t}" aria-pressed="${c.t === col}" aria-label="Moyenne de la colonne ${c.long} : ${pct(part(L, c.t))}">${pct(part(L, c.t))}</button></td>`;
      }).join('');
      feuille.className = `cd-feuille ${corrige ? 'cd-corrige' : 'cd-brut'}`;
      feuille.innerHTML = `
        <caption class="sr-only">Réponses au questionnaire, telles qu'elles arrivent dans le tableur</caption>
        <thead><tr><th class="cd-coin"></th>${['', ...cols].map((_, j) => `<th scope="col">${LETTRES[j]}</th>`).join('')}</tr></thead>
        <tbody>
          <tr class="cd-titres"><th scope="row">1</th><td><span class="cd-long">Répondant</span><span class="cd-court">Rép.</span></td>${cols.map(c => `<td class="cd-n${c.t !== undefined ? ' cd-it' : ''}"><span class="cd-long">${c.long}</span><span class="cd-court">${c.court}</span></td>`).join('')}</tr>
          ${L.map((x, i) => `<tr class="${x.vous ? 'cd-vous' : ''}"><th scope="row">${i + 2}</th><td>${x.nom}</td>${cols.map(c => {
            const v = val(c, x);
            const un = c.t !== undefined && v === 1;
            const flash = x.vous && neuf && ((neuf === 't' && !c.s) || (neuf === 's' && c.s));
            return `<td class="cd-n${un ? ' un' : ''}${v === '' ? ' cd-attente' : ''}${flash ? ' neuf' : ''}">${v === '' ? '<span aria-label="en attente">·</span>' : v}</td>`;
          }).join('')}</tr>`).join('')}
          <tr class="cd-ligne-moy"><th scope="row">${derniere + 1}</th><td><span class="cd-long">Moyenne</span><span class="cd-court">Moy.</span></td>${ligneMoy}</tr>
        </tbody>`;

      // Barre de formule
      const L1 = corrige ? LETTRES[col + 1] : 'B';
      fx.querySelector('.cd-fx-ref').textContent = `${L1}${derniere + 1}`;
      fx.querySelector('code').textContent = `=MOYENNE(${L1}2:${L1}${derniere})`;
      fx.querySelector('.cd-fx-res').textContent = corrige ? `${W.fmt(part(L, col))}, soit ${pct(part(L, col))}` : W.fmt(m);
      fx.classList.toggle('cd-alerte', !corrige);

      legende.innerHTML = corrige
        ? `<strong>Codes.</strong> Colonnes B à ${LETTRES[kT]}, 1 si c'est le moyen de transport du répondant, 0 sinon. Satisfaction, de 1 (pas du tout) à 4 (tout à fait).`
        : `<strong>Codes du logiciel.</strong> Transport, ${TRANSPORTS.map((x, j) => `${j + 1} = ${x.toLowerCase()}`).join(', ')}. Satisfaction, de 1 (pas du tout) à 4 (tout à fait).`;

      // Ce qu'il faut en penser
      const m0 = moyT(lignes().map(x => (x.vous ? Object.assign({}, x, { t: -1 }) : x)));
      if (corrige) {
        const parts = TRANSPORTS.map((_, j) => pct(part(L, j)));
        verdict.innerHTML = `<strong>Une colonne par moyen de transport, et chaque moyenne devient une proportion.</strong> ${parts[0]} des répondants viennent ${VIENT[0]}, ${parts.slice(1, -1).map((p, j) => `${p} ${VIENT[j + 1]}`).join(', ')} et ${parts[kT - 1]} ${VIENT[kT - 1]}. La satisfaction garde ses rangs de 1 à 4.`;
        verdict.classList.add('cd-bien');
      } else {
        const proche = Math.min(kT, Math.max(1, Math.round(m))) - 1;
        let html;
        if (t < 0) {
          html = `<strong>Le tableur calcule sans broncher une « moyenne du transport » de ${W.fmt(m)}.</strong> L'étudiant moyen viendrait-il ${VIENT[proche]} ? Répondez à votre tour pour voir.`;
        } else if (Math.abs(m - m0) < 1e-9) {
          html = `<strong>Avec votre réponse, la « moyenne du transport » reste à ${W.fmt(m)}.</strong> « ${TRANSPORTS[t]} » porte justement le numéro ${t + 1}. Avec un autre ordre des réponses, elle serait tout autre.`;
        } else {
          html = `<strong>Avec votre réponse, la « moyenne du transport » passe de ${W.fmt(m0)} à ${W.fmt(m)}.</strong> Elle ${m > m0 ? 'monte' : 'baisse'} simplement parce que « ${TRANSPORTS[t]} » est la ${RANGS[t]} réponse de la liste. Ce nombre décrit l'ordre du questionnaire, pas les étudiants.`;
        }
        verdict.innerHTML = `${html} <button type="button" class="btn-lien" data-vue="corrige">Voir le codage corrigé</button>`;
        verdict.classList.remove('cd-bien');
      }
      racine.querySelectorAll('.cd-tb-outils [data-vue]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.vue === vue)));
    }

    racine.addEventListener('change', e => {
      const r = e.target;
      if (r.name === `${id}-t`) { t = +r.value; dessiner('t'); }
      else if (r.name === `${id}-s`) { s = +r.value; dessiner('s'); }
    });
    racine.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.vue && b.dataset.vue !== vue) {
        const deVerdict = !!b.closest('.cd-verdict');
        vue = b.dataset.vue;
        dessiner();
        if (deVerdict) racine.querySelector(`.cd-tb-outils [data-vue="${vue}"]`).focus({ preventScroll: true });
      } else if (b.dataset.col !== undefined) {
        col = +b.dataset.col;
        dessiner();
        const x = feuille.querySelector(`[data-col="${col}"]`);
        if (x) x.focus({ preventScroll: true });
      }
    });

    dessiner();
  };
})();
