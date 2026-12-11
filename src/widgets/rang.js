/* Coder une variable ordinale par rang : le niveau de satisfaction de dix participants. Le logiciel a
   d'abord numéroté les niveaux par ordre alphabétique (élevé = 1, faible = 2, moyen = 3) ; on choisit
   soi-même le code de chaque niveau. Les participants sont rangés par code, du plus petit au plus grand,
   chacun sur la ligne de son niveau. Si les codes suivent l'ordre des niveaux, la ligne qui les relie
   monte en escalier ; sinon, elle fait des zigzags.

   Contenu (dans le fichier de la notion) :
     <div data-widget="rang" data-config='{"id": "satisfaction"}'>
       <p data-cas="faux">Quand les codes ne suivent pas l'ordre des niveaux</p>
       <p data-cas="envers">Quand l'ordre est gardé, mais à l'envers</p>
       <p data-cas="rang">Quand le codage par rang est juste</p>
     </div>
   Réglages facultatifs : "niveaux" (du plus faible au plus élevé) et "valeurs" (le niveau de chaque
   participant, en partant de 0). Le tableau de codage vient de codage.js (W.cleCodes). */
(function () {
  'use strict';
  const W = (window.Widgets = window.Widgets || {});

  const NIVEAUX = ['faible', 'moyen', 'élevé'];
  const VALEURS = [1, 0, 2, 1, 1, 0, 2, 1, 0, 2]; // 3 faibles, 4 moyens, 3 élevés
  const OK = '<svg class="etat-icone ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M7 12.4l3.3 3.3L17 9"/></svg>';
  const KO = '<svg class="etat-icone ko" viewBox="0 0 24 24" aria-hidden="true"><path class="fond" d="M12 2.8 22.6 20.8H1.4Z"/><path d="M12 9.2v5.2"/><circle cx="12" cy="17.6" r="1.25"/></svg>';

  // Un visage, du plus triste (t = 0) au plus content (t = 1)
  const visage = (t, j) => {
    const y = 15.6 + 4.6 * (2 * t - 1);
    return `<svg class="cd-visage cd-v${j}" viewBox="0 0 24 24" aria-hidden="true"><circle class="fond" cx="12" cy="12" r="11"/><circle class="trait-plein" cx="8.4" cy="9.6" r="1.45"/><circle class="trait-plein" cx="15.6" cy="9.6" r="1.45"/><path class="trait" d="M7.6 ${(15.6 - (y - 15.6) * 0.25).toFixed(1)}Q12 ${y.toFixed(1)} 16.4 ${(15.6 - (y - 15.6) * 0.25).toFixed(1)}"/></svg>`;
  };

  W.rang = function (racine, cfg) {
    const id = cfg.id || 'rang';
    const niveaux = cfg.niveaux || NIVEAUX;
    const vals = cfg.valeurs || VALEURS;
    const k = niveaux.length;
    const n = vals.length;
    const textes = {};
    racine.querySelectorAll(':scope > [data-cas]').forEach(p => { textes[p.dataset.cas] = p.innerHTML; });
    const face = j => visage(k > 1 ? j / (k - 1) : 1, j);

    // Codes de départ : l'ordre alphabétique des niveaux, comme le ferait un logiciel
    const alpha = [...niveaux].sort((a, b) => a.localeCompare(b, 'fr'));
    const codes = niveaux.map(nv => alpha.indexOf(nv) + 1);
    if (codes.every((c, j) => c === j + 1)) codes.reverse();

    const HAUT_VOIE = 52;
    const H = k * HAUT_VOIE;
    let attente = null;

    racine.classList.add('w-rang');
    racine.innerHTML = `
      <div class="cd-rg-haut">
        <div class="cd-bloc">
          <p class="ec-k">Le codage du logiciel</p>
          <div class="cd-cle-boite"></div>
          <p class="cd-rg-ordre"></p>
        </div>
        <div class="cd-bloc cd-rg-scene">
          <p class="ec-k">Les ${n} participants, rangés par code</p>
          <div class="cd-rg-plot" style="--h:${H}px" aria-hidden="true">
            ${niveaux.map((nv, j) => `<div class="cd-voie" style="top:${(k - 1 - j) * HAUT_VOIE}px"><span>${nv}</span></div>`).join('')}
            <div class="cd-rg-zone">
              <svg class="cd-rg-ligne" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><polyline points=""/></svg>
              ${vals.map((v, i) => `<div class="cd-pers" data-i="${i}">${face(v).replace('<svg ', `<svg style="top:${(k - 1 - v) * HAUT_VOIE + HAUT_VOIE - 20.5}px" `)}<b></b></div>`).join('')}
            </div>
          </div>
          <p class="cd-rg-sens"><span>Code</span><span class="cd-rg-fleche">du plus petit au plus grand</span></p>
        </div>
      </div>
      <div class="qt-verdict cd-verdict" aria-live="polite"></div>`;

    const pers = [...racine.querySelectorAll('.cd-pers')];
    const ligne = racine.querySelector('.cd-rg-ligne');
    const poly = ligne.querySelector('polyline');
    const verdict = racine.querySelector('.cd-verdict');
    const ordreTxt = racine.querySelector('.cd-rg-ordre');
    const reduit = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function maj(anime) {
      // Les participants rangés par code (à code égal, dans l'ordre du tableau)
      const tri = vals.map((v, i) => i).sort((a, b) => codes[vals[a]] - codes[vals[b]] || a - b);
      const x = new Array(n);
      tri.forEach((i, j) => { x[i] = ((j + 0.5) / n) * 100; });
      pers.forEach((p, i) => {
        p.style.left = x[i] + '%';
        p.querySelector('b').textContent = codes[vals[i]];
      });
      const points = tri.map(i => `${x[i].toFixed(2)},${(k - 1 - vals[i]) * HAUT_VOIE + HAUT_VOIE - 20.5}`).join(' ');
      const monte = codes.every((c, j) => !j || c > codes[j - 1]);
      const descend = codes.every((c, j) => !j || c < codes[j - 1]);
      const cas = monte ? 'rang' : descend ? 'envers' : 'faux';
      // La ligne s'efface pendant que les participants glissent, puis se redessine
      clearTimeout(attente);
      const dessiner = () => {
        poly.setAttribute('points', points);
        ligne.setAttribute('class', `cd-rg-ligne ${cas}`);
      };
      if (anime && !reduit) {
        ligne.classList.add('cache');
        attente = setTimeout(dessiner, 480);
      } else dessiner();

      const parCode = niveaux.map((_, j) => j).sort((a, b) => codes[a] - codes[b]);
      ordreTxt.innerHTML = `${cas === 'faux' ? KO : OK}<span><span class="cd-rg-lib">Ordre des codes</span>${parCode.map(j => `<b class="cd-v${j}">${codes[j]} ${niveaux[j]}</b>`).join('<i aria-hidden="true">›</i>')}</span>`;
      verdict.className = `qt-verdict cd-verdict cd-${cas}`;
      verdict.innerHTML = textes[cas] || '';
    }

    W.cleCodes(racine.querySelector('.cd-cle-boite'), {
      id, noms: niveaux, codes,
      classe: j => 'cd-v' + j,
      icone: j => face(j),
      aide: 'Touchez un numéro pour le donner à un niveau. Le niveau qui l’avait prend l’ancien numéro.',
      change: () => maj(true)
    });
    maj(false);
  };
})();
