# Glossaire statistique interactif

Un glossaire de statistiques et de méthodologie pour la licence de psychologie, où chaque notion se manipule : graphiques à déplacer, simulations, défis et questions d'entraînement. Il fonctionne dans un navigateur, sur ordinateur comme sur téléphone, et peut aussi s'enregistrer en un seul fichier HTML qui marche sans connexion.

**Ouvrir le glossaire : https://nathanvitut2-blip.github.io/glossaire-statistique/**

Version actuelle : 0.38.1 alpha. Le contenu est en cours de construction, comme le dit le numéro de version.

## Transparence

Le dépôt montre comment le glossaire est fait et ce qui le justifie.

| Quoi | Où |
|---|---|
| Les sources scientifiques de chaque notion, avec ce qui a été vérifié et ce qui ne l'a pas été | [SOURCES.md](SOURCES.md) |
| L'audit statistique : méthode, résultat, corrections, ce qui reste | [AUDIT.md](AUDIT.md) |
| Tout ce qui a changé, version par version | [JOURNAL-DES-VERSIONS.md](JOURNAL-DES-VERSIONS.md) |
| Les textes de chaque notion et ses questions | [contenu/](contenu/) |
| Le code des pages et des activités | [src/](src/) |

Un doute sur une formule, une formulation ou une source ? Ouvrez une [issue](../../issues) en citant la notion concernée.

## Contenu

Les notions disponibles couvrent la démarche scientifique, les données et les variables, le résumé et la représentation des données, puis l'inférence présentée par la comparaison de modèles (le test comme comparaison entre deux façons de prédire les données) et la régression. Les chapitres suivants (tests vus comme des régressions, taille d'effet, conditions du modèle) sont annoncés « Bientôt » dans le sommaire.

## Mettre à jour le site

Le site se reconstruit seul. Chaque modification de la branche `main` lance [le workflow de publication](.github/workflows/publier.yml), qui exécute `python3 build.py` puis publie le résultat sur GitHub Pages. Il n'y a plus de fichier à téléverser à la main. Le mode d'emploi pour modifier un texte, ajouter une question ou changer la version est dans [docs/modifier-le-site.md](docs/modifier-le-site.md).

Pour reconstruire en local, il suffit de Python 3, sans autre installation : `python3 build.py` produit `dist/glossaire-statistique.html`.

## Licences

Textes, exemples, questions et données d'exemple : [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr). Code (`src/` et `build.py`) : MIT. Le détail est dans [LICENCE.md](LICENCE.md).

## Citer

Vital, N. (2026). *Glossaire statistique interactif* (version 0.38.1 alpha) [Application web]. Laboratoire CLLE.

Auteur : Nathan Vital, ORCID [0009-0007-4361-8504](https://orcid.org/0009-0007-4361-8504).
