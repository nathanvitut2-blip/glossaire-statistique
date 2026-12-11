# Documentation technique

Ce document décrit l'organisation du projet et la façon de reconstruire le site. Il s'adresse à l'auteur et aux personnes qui souhaitent réutiliser le code ou les textes, dans le respect des licences (voir [LICENCE.md](../LICENCE.md)).

## Le fichier à ouvrir

`dist/glossaire-statistique.html` (produit par `python3 build.py`, ou à télécharger depuis le site publié) : double-cliquez dessus, il s'ouvre dans le navigateur, sans internet. C'est ce fichier unique qu'on donnera aux étudiants.

## Comment c'est rangé

- `contenu/sommaire.json` : la liste des chapitres et des notions (titres, résumés, mots-clés pour la recherche). Chaque chapitre a une couleur (`bleu`, `rose`, `orange`, `violet`, `sarcelle`, `ambre` ; le vert est réservé à l'entraînement).
- `contenu/<notion>.html` : le texte d'une notion. Une notion n'apparaît comme disponible que si son fichier existe. Un lien comme `#loi-normale/s-3` ouvre la notion directement à sa troisième partie.
- `contenu/quiz/<notion>.html` : les questions de l'espace « Testez vos connaissances » pour cette notion. Chaque question a un énoncé, des choix (la bonne réponse porte `data-correct`), une explication, et un rappel avec un exemple de la vie de tous les jours, montré seulement après une erreur.
- `contenu/pages/<page>.html` : les pages À propos, Mentions légales et Contact, listées dans `sommaire.json` (« pages »). Chaque `<section>` devient un panneau, et son `id` permet un lien direct (par exemple `#a-propos/licence`).
- `src/` : la mise en forme (`style.css`), la navigation (`app.js`) et les graphiques interactifs (`widgets/`).
- `build.py` : assemble tout en un seul fichier dans `dist/`.

## Structure d'une notion et modification d'un texte

1. Ouvrez le fichier de la notion dans `contenu/` avec n'importe quel éditeur de texte. Le commentaire en tête du fichier rappelle les règles propres à la notion.
2. Changez le texte entre les balises, par exemple entre `<p>` et `</p>`. Tapez des espaces ordinaires avant « : ; ? ! » et à l'intérieur des guillemets « ». `build.py` les remplace lui-même par des espaces insécables.
3. Les paragraphes placés dans un bloc `<div data-widget="…">`, comme les `<p data-cas="…">`, sont les textes d'une activité. Ils se modifient comme les autres. Gardez tels quels les mots entre accolades, comme `{groupe}` ou `{m}`, que l'activité remplace par des nombres.
4. Les titres, consignes et catégories écrits dans `data-config='{…}'` se modifient aussi. Gardez les guillemets droits `"` autour de chaque texte, et écrivez l'apostrophe avec le signe ’, jamais avec l'apostrophe droite ', qui couperait les réglages et casserait l'activité. Ne changez ni les noms placés avant les deux-points (`"id"`, `"categories"`…), ni le nom qui suit `data-widget=`. Si une apostrophe droite ou un nom d'activité mal tapé s'y glisse, `build.py` s'arrête et indique le fichier et la ligne à corriger.
5. Quelques textes d'activités sont écrits dans `src/widgets/<nom>.js`. Dans un texte entouré d'apostrophes droites, une apostrophe s'écrit `\'`.
6. Lancez `python3 build.py` dans ce dossier. Ouvrez ensuite `dist/glossaire-statistique.html` et refaites les activités de la notion modifiée. `build.py` produit aussi `dist/apercu.html`, la même page au format de l'aperçu en ligne.
7. Pour livrer une nouvelle version, changez le numéro dans `sommaire.json` (ligne `"version"`) et notez les changements dans `JOURNAL-DES-VERSIONS.md`. Dès que la modification est envoyée sur la branche `main` de GitHub, le site se reconstruit et se publie tout seul (onglet Actions du dépôt). Pour garder la version, créez aussi une « Release » nommée comme elle (par exemple `v0.39-alpha`) : GitHub la conserve avec ses fichiers.

Chaque version livrée reste ainsi disponible dans l'historique du dépôt et dans les Releases, on peut donc toujours revenir en arrière.

## Ajouter une question d'entraînement

Ouvrez `contenu/quiz/<notion>.html`, copiez un bloc `<div class="question">…</div>` entier, puis changez son texte. Gardez trois ou quatre choix, et mettez `data-correct` sur la bonne réponse. Les questions sont tirées au hasard, il n'y a pas de numéro à mettre à jour.

Deux questions qui se ressemblent trop, ou dont l'une donne la réponse de l'autre, peuvent porter la même famille : `<div class="question" data-famille="dispersion">`. Un test mélangé ne tire alors qu'une question de cette famille, sauf si l'on demande toutes les questions. Une question peut avoir plusieurs familles, séparées par une espace. Les familles déjà utilisées sont listées en tête de chaque fichier de quiz qui en a.

Les choix d'une question sont mélangés à chaque test. Quand leur ordre a un sens (« Les deux à la fois », les échelles de mesure, des nombres rangés), ajoutez `data-fixe` : `<ol class="choix" data-fixe>`.

## Licence, ORCID et contact

Les réglages sont dans `contenu/sommaire.json` : « auteur » (nom, laboratoire, ORCID), « licence » et « contact ». Le nom, le laboratoire, l'ORCID, les licences et la citation sont aussi écrits en toutes lettres dans `contenu/pages/a-propos.html` et `contenu/pages/mentions-legales.html`, qu'il faut modifier en même temps. Le détail des deux licences est dans `LICENCE.md` (textes et questions sous CC BY-NC-SA 4.0, code sous MIT).

La page Mentions légales est un modèle. Les passages entourés de `<span class="a-completer">` sont à remplir, puis on retire le paragraphe `note-modele` du haut de la page.

## Le formulaire de contact

Tant que le glossaire est un fichier, « Envoyer le message » ouvre la messagerie de l'étudiant avec le message déjà rempli (destinataire, objet, notion concernée, numéro de version). La page n'envoie et ne garde rien elle-même.

Une fois le site en ligne, les messages pourront partir directement. Il suffira de créer un formulaire gratuit chez un service comme Formspree, puis de copier son adresse dans `sommaire.json`, à la ligne `"formulaire": ""`. Le champ « Votre adresse e-mail » apparaît alors tout seul. Pensez à nommer ce service dans la partie « Données personnelles » des mentions légales.

## Index des termes et renvois

`contenu/index.json` liste les termes (notion qui les définit, définition en une phrase, équivalent anglais, `formes` = mots à repérer dans les textes). À la construction, `build.py` fabrique la page « Index des termes » et pose un lien sur la première apparition de chaque terme dans les autres notions. Un terme trop courant (« variable », « mode ») se marque `"auto": false` : il reste dans l'index sans être lié dans les textes. Une forme écrite tout en majuscules (VD, ET) respecte la casse.

## Parties de l'accueil

`contenu/sommaire.json` range les chapitres en `parties` (« bases », « inference ») : chaque chapitre porte `"partie"`. Une notion sans fichier dans `contenu/` s'affiche « Bientôt » : on peut donc annoncer une notion avant de l'écrire.
