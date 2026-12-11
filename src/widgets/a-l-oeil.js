/* « a-l-oeil » : une petite expérience sur soi-même. Huit graphiques s'affichent l'un après l'autre,
   en alternant camembert et barres. À chaque fois, l'étudiant touche la plus grande part, le plus vite
   possible. Chaque série (des pourcentages inventés qui font 100) passe une fois en secteurs et une fois
   en barres, jamais deux fois de suite, avec ses parts dans un ordre tiré au hasard où les deux plus
   grandes ne se touchent pas. À la fin, le score et le temps moyen de réponse en secteurs et en barres.
   Le camembert part de midi, dans le sens des aiguilles d'une montre ; les barres ont un axe gradué
   qui part de 0. Au clavier, le graphique a le focus : les flèches désignent une part, Entrée la choisit.

   Contenu (dans le fichier de la notion) :
     <div data-widget="a-l-oeil" data-config='{"id": "…", "series": [[27, 24, 20, 17, 12], …]}'>
       <p data-cas="consigne">…</p> <p data-cas="juste">…</p> <p data-cas="faux">…</p>
       <p data-cas="fin-secteurs">…</p> <p data-cas="fin-lent">…</p> <p data-cas="fin-oeil">…</p>
     </div>
   Chaque série doit faire 100 et n'avoir qu'une seule plus grande part. Dans « juste » et « faux »,
   {lettre} et {v} désignent la plus grande part, {lettre2} et {v2} la deuxième. */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});
  const LETTRES = 'ABCDEFGH';

  W['a-l-oeil'] = function (racine, cfg) {
    const el = W.svg;
    const f = W.reFmt;
    const textes = W.reTextes(racine);
    const series = (cfg.series || []).filter(s => s.length >= 3 && s.length <= 8);
    if (!series.length) return;
    let essais = [];
    let k = 0;
    let choisi = null;
    let vise = -1;
    let t0 = 0;
    const resultats = [];
    const G = {};

    racine.classList.add('w-a-l-oeil');
    racine.innerHTML = `
      <div class="gq-ao-haut">
        <p class="gq-ao-pos"></p>
        <ol class="gq-ao-points" aria-hidden="true"></ol>
      </div>
      <div class="gq-cadre gq-ao-cadre">
        <p class="gq-cadre-titre gq-ao-consigne">${textes.consigne || 'Touchez la plus grande part.'}</p>
        <svg class="re-svg gq-svg gq-ao-svg" tabindex="0" role="group"></svg>
        <div class="gq-ao-bilan" hidden></div>
      </div>
      <p class="gq-msg" aria-live="polite"></p>
      <div class="gq-actions"><button type="button" class="btn primaire" data-suite hidden>Graphique suivant</button></div>`;

    const cadre = racine.querySelector('.gq-ao-cadre');
    const svg = racine.querySelector('svg');
    const pos = racine.querySelector('.gq-ao-pos');
    const points = racine.querySelector('.gq-ao-points');
    const bilan = racine.querySelector('.gq-ao-bilan');
    const msg = racine.querySelector('.gq-msg');
    const suite = racine.querySelector('[data-suite]');
    const consigne = racine.querySelector('.gq-ao-consigne');

    // L'ordre des parts : au hasard, mais les deux plus grandes ne sont pas voisines (sur le cercle non plus)
    function ordreParts(s) {
      const tri = [...s.keys()].sort((a, b) => s[b] - s[a]);
      for (let essai = 0; essai < 200; essai++) {
        const o = W.gqMelanger([...s.keys()]);
        const a = o.indexOf(tri[0]);
        const b = o.indexOf(tri[1]);
        const d = Math.abs(a - b);
        if (d > 1 && d < o.length - 1) return o;
      }
      return [...s.keys()];
    }

    function preparer() {
      const n = series.length;
      const p = W.gqMelanger([...Array(n).keys()]);
      const decal = n > 2 ? 2 : 1;
      essais = [];
      for (let j = 0; j < n; j++) {
        essais.push({ type: 'secteurs', s: p[j] });
        essais.push({ type: 'barres', s: p[(j + decal) % n] });
      }
      essais.forEach(e => {
        const o = ordreParts(series[e.s]);
        e.valeurs = o.map(i => series[e.s][i]);
        const tri = [...e.valeurs.keys()].sort((a, b) => e.valeurs[b] - e.valeurs[a]);
        e.bonne = tri[0];
        e.deuxieme = tri[1];
      });
      resultats.length = 0;
      k = 0;
    }

    function geometrie() {
      const w = Math.max(240, Math.round(cadre.clientWidth || 500) - 2);
      G.w = w;
      G.h = w < 420 ? 260 : 290;
      svg.setAttribute('viewBox', `0 0 ${w} ${G.h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', G.h);
    }

    function dessiner() {
      const e = essais[k];
      svg.textContent = '';
      const n = e.valeurs.length;
      G.parts = [];
      if (e.type === 'secteurs') {
        const r = Math.min(G.h / 2 - 14, 125);
        const cx = G.w / 2;
        const cy = G.h / 2;
        let cumul = 0;
        e.valeurs.forEach((v, i) => {
          const a0 = -Math.PI / 2 + (cumul / 100) * 2 * Math.PI;
          const a1 = -Math.PI / 2 + ((cumul + v) / 100) * 2 * Math.PI;
          cumul += v;
          const g = el('g', { class: 'gq-ao-part', 'data-i': i }, svg);
          el('path', { class: 'gq-part gq-c' + (i + 1), d: W.gqSecteur(cx, cy, 0, r, a0, a1) }, g);
          const am = (a0 + a1) / 2;
          const lx = cx + r * 0.66 * Math.cos(am);
          const ly = cy + r * 0.66 * Math.sin(am);
          el('text', { class: 'gq-ao-lettre', x: lx, y: ly - 1 }, g).textContent = LETTRES[i];
          el('text', { class: 'gq-ao-val', x: lx, y: ly + 15 }, g).textContent = f(v) + '\u00a0%';
          G.parts.push(g);
        });
        G.geo = { type: 'secteurs', cx, cy, r };
      } else {
        const axL = 40;
        const top = 30;
        const bas = 34;
        const ph = G.h - top - bas;
        const amax = Math.ceil(Math.max(...series.flat()) / 10) * 10;
        const slot = (G.w - axL - 8) / n;
        const bw = Math.min(70, slot * 0.62);
        for (let v = 0; v <= amax; v += 10) {
          const y = top + ph - (v / amax) * ph;
          el('line', { class: v ? 'gq-ligne' : 're-axe-ligne', x1: axL, x2: G.w - 8, y1: y, y2: y }, svg);
          el('text', { class: 'gq-ao-grad', x: axL - 7, y: y + 4 }, svg).textContent = f(v) + '\u00a0%';
        }
        e.valeurs.forEach((v, i) => {
          const g = el('g', { class: 'gq-ao-part', 'data-i': i }, svg);
          const x = axL + 4 + i * slot + (slot - bw) / 2;
          const h = (v / amax) * ph;
          el('rect', { class: 'gq-ao-zone', x: axL + 4 + i * slot, y: top - 6, width: slot, height: ph + bas + 6 }, g);
          el('rect', { class: 'gq-part gq-c' + (i + 1), x, y: top + ph - h, width: bw, height: h, rx: 4 }, g);
          el('text', { class: 'gq-ao-lettre gq-ao-sous', x: x + bw / 2, y: top + ph + 22 }, g).textContent = LETTRES[i];
          el('text', { class: 'gq-ao-val gq-ao-dessus', x: x + bw / 2, y: top + ph - h - 8 }, g).textContent = f(v) + '\u00a0%';
          G.parts.push(g);
        });
        G.geo = { type: 'barres', axL, top, ph, amax, slot, bw };
      }
      svg.setAttribute('aria-label', `${e.type === 'secteurs' ? 'Diagramme en secteurs' : 'Diagramme en barres'}, parts ${LETTRES.slice(0, n).split('').join(', ')}. Flèches pour désigner une part, Entrée pour la choisir.`);
      marquer();
    }

    function marquer() {
      const e = essais[k];
      G.parts.forEach((g, i) => {
        g.classList.toggle('gq-vise', i === vise && choisi === null);
        g.classList.toggle('gq-bonne', choisi !== null && i === e.bonne);
        g.classList.toggle('gq-ratee', choisi !== null && i === choisi && choisi !== e.bonne);
      });
      svg.classList.toggle('gq-ao-repondu', choisi !== null);
      // Les contours (part désignée, bonne réponse, réponse ratée) sont redessinés par-dessus toutes les parts,
      // pour qu'aucune part voisine n'en cache un bord
      if (G.dessus) G.dessus.remove();
      G.dessus = el('g', { class: 'gq-ao-contours', 'aria-hidden': 'true' }, svg);
      G.parts.forEach(g => {
        const cl = ['gq-vise', 'gq-bonne', 'gq-ratee'].find(c => g.classList.contains(c));
        if (!cl) return;
        const copie = g.querySelector('.gq-part').cloneNode(false);
        copie.setAttribute('class', 'gq-contour ' + cl);
        G.dessus.appendChild(copie);
      });
    }

    function etat() {
      const e = essais[k] || {};
      racine.dataset.etat = JSON.stringify({
        k, total: essais.length, type: e.type, valeurs: e.valeurs, bonne: e.bonne, choisi, fini: k >= essais.length,
        resultats: resultats.map(r => ({ type: r.type, juste: r.juste, ms: Math.round(r.ms) }))
      });
    }

    function montrer() {
      choisi = null;
      vise = -1;
      bilan.hidden = true;
      svg.style.display = '';
      consigne.hidden = false;
      suite.hidden = true;
      msg.innerHTML = '';
      msg.className = 'gq-msg';
      pos.innerHTML = `Graphique <strong>${k + 1}</strong> sur ${essais.length} · ${essais[k].type === 'secteurs' ? 'secteurs' : 'barres'}`;
      points.innerHTML = essais.map((e, j) => `<li class="${j < resultats.length ? (resultats[j].juste ? 'ok' : 'ko') : j === k ? 'actuel' : ''}"></li>`).join('');
      geometrie();
      dessiner();
      etat();
      t0 = performance.now();
    }

    function choisir(i) {
      if (choisi !== null || k >= essais.length) return;
      const e = essais[k];
      choisi = i;
      const juste = i === e.bonne;
      resultats.push({ type: e.type, juste, ms: performance.now() - t0 });
      marquer();
      const v = { lettre: LETTRES[e.bonne], v: f(e.valeurs[e.bonne]) + '\u00a0%', lettre2: LETTRES[e.deuxieme], v2: f(e.valeurs[e.deuxieme]) + '\u00a0%' };
      msg.innerHTML = W.reRemplir(textes[juste ? 'juste' : 'faux'] || '', v);
      msg.className = 'gq-msg ' + (juste ? 'gq-ok' : 'gq-ko');
      points.innerHTML = essais.map((x, j) => `<li class="${j < resultats.length ? (resultats[j].juste ? 'ok' : 'ko') : ''}"></li>`).join('');
      suite.textContent = k === essais.length - 1 ? 'Voir le bilan' : 'Graphique suivant';
      suite.hidden = false;
      etat();
      suite.focus({ preventScroll: true });
    }

    function finir() {
      k = essais.length;
      const parType = type => {
        const l = resultats.filter(r => r.type === type);
        return { n: l.length, justes: l.filter(r => r.juste).length, ms: l.reduce((s, r) => s + r.ms, 0) / Math.max(1, l.length) };
      };
      const S = parType('secteurs');
      const B = parType('barres');
      const sec = ms => f(Math.round(ms / 100) / 10, 1) + '\u00a0s';
      svg.style.display = 'none';
      consigne.hidden = true;
      bilan.hidden = false;
      bilan.innerHTML = [['Secteurs', S], ['Barres', B]].map(([nom, r]) => `
        <div class="gq-ao-carte"><p class="gq-ao-lib">${nom}</p><p class="gq-ao-score">${r.justes} <small>sur ${r.n}</small></p><p class="gq-ao-temps">${sec(r.ms)} en moyenne</p></div>`).join('');
      const cas = S.justes < B.justes ? 'fin-secteurs' : S.justes === B.justes && S.ms > B.ms ? 'fin-lent' : 'fin-oeil';
      msg.innerHTML = textes[cas] || '';
      msg.className = 'gq-msg';
      pos.innerHTML = 'Bilan';
      suite.textContent = 'Recommencer avec d’autres graphiques';
      suite.hidden = false;
      racine.dataset.etat = JSON.stringify({ fini: true, cas, secteurs: { justes: S.justes, n: S.n, ms: Math.round(S.ms) }, barres: { justes: B.justes, n: B.n, ms: Math.round(B.ms) }, affiche: [...bilan.querySelectorAll('.gq-ao-carte')].map(c => [...c.children].map(x => x.textContent).join(' ').replace(/\s+/g, ' ').trim()) });
    }

    // Toucher : la part sous le doigt (sur les barres, toute la colonne compte)
    svg.addEventListener('click', ev => {
      const g = ev.target.closest('.gq-ao-part');
      if (g) choisir(+g.dataset.i);
    });
    svg.addEventListener('keydown', ev => {
      if (choisi !== null || k >= essais.length) return;
      const n = G.parts.length;
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (d) {
        ev.preventDefault();
        vise = vise < 0 ? (d > 0 ? 0 : n - 1) : (vise + d + n) % n;
        marquer();
        msg.textContent = `Part ${LETTRES[vise]} désignée. Entrée pour la choisir.`;
      } else if ((ev.key === 'Enter' || ev.key === ' ') && vise >= 0) {
        ev.preventDefault();
        choisir(vise);
      }
    });
    // Au clavier (un clic sans pointeur), le focus passe au graphique suivant ; au doigt ou à la souris, il ne bouge pas
    suite.addEventListener('click', ev => {
      const clavier = ev.detail === 0;
      if (k >= essais.length) { preparer(); montrer(); if (clavier) svg.focus({ preventScroll: true }); return; }
      k++;
      if (k >= essais.length) finir();
      else { montrer(); if (clavier) svg.focus({ preventScroll: true }); }
    });

    preparer();
    montrer();
    W.veSuivreLargeur(cadre, () => { if (k < essais.length) { geometrie(); dessiner(); } });
  };
})();
