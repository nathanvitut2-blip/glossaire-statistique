# Glossaire statistique interactif

Un glossaire de statistiques et de méthodologie pour la licence de psychologie, où chaque notion se manipule : graphiques à déplacer, simulations, défis et questions d'entraînement. Il fonctionne dans un navigateur, sur ordinateur comme sur téléphone, et peut aussi s'enregistrer en un seul fichier HTML qui marche sans connexion.

**Ouvrir le glossaire : https://nathanvitut2-blip.github.io/glossaire-statistique/**

Version actuelle : 0.38.2 alpha. Le glossaire est en cours de construction, comme l'indique le numéro de version.

## Transparence

Le dépôt montre comment le glossaire est fait et ce qui le justifie.

| Quoi | Où |
|---|---|
| Les sources scientifiques de chaque notion, avec ce qui a été vérifié et ce qui ne l'a pas été | [SOURCES.md](SOURCES.md) |
| L'audit statistique : méthode, résultat, corrections, ce qui reste | [AUDIT.md](AUDIT.md) |
| Tout ce qui a changé, version par version | [JOURNAL-DES-VERSIONS.md](JOURNAL-DES-VERSIONS.md) |
| Les textes de chaque notion et ses questions | [contenu/](contenu/) |
| Le code des pages et des activités | [src/](src/) |

## Contenu

Le glossaire suit une progression : décrire les données, puis comprendre ce que permet de conclure un échantillon, puis modéliser. La partie inférentielle adopte l'approche par comparaison de modèles (Judd, McClelland et Ryan) : un test revient à se demander si un modèle plus complexe prédit mieux les données qu'un modèle plus simple.

**Disponible (version 0.38.2 alpha, 21 notions)**

1. La démarche scientifique : les cinq étapes d'une recherche ; faire parler les données.
2. Les données et les variables : population et échantillon ; la qualité d'une mesure ; variables dépendantes et indépendantes ; types de variables et échelles de mesure ; coder une variable qualitative.
3. Résumer les données : moyenne, médiane et mode ; étendue, quartiles et écart interquartile ; variance et écart-type ; la loi normale.
4. Représenter les données : pourquoi représenter ; graphiques pour les variables qualitatives ; graphiques pour les variables quantitatives ; comparer plusieurs conditions.
5. Comprendre l'inférence : à quoi sert l'inférence ; que fait un test ; un test compare deux modèles.
6. Le modèle de régression : une droite qui prédit ; mesurer l'erreur ; coder un groupe en 0 et 1.

Chaque notion comporte une explication, des activités à manipuler, des exemples de la vie courante, un résumé et des questions d'entraînement.

**En préparation**

7. Tous ces tests sont des régressions : les mêmes chiffres partout ; plus de deux groupes, plus d'une variable.
8. Comparer des modèles : comparer deux modèles ; la taille de l'effet ; les conditions du modèle.

**Envisagé ensuite** : une version anglaise complète, une banque de questions élargie, puis un test auprès d'étudiants avant la version 1.0.

## Reproductibilité

Le site publié est construit automatiquement à partir des fichiers de ce dépôt, par le [workflow de publication](.github/workflows/publier.yml) : ce qui est en ligne correspond donc toujours au code et aux textes visibles ici. Pour reconstruire le fichier en local, il suffit de Python 3 sans autre installation : `python3 build.py` produit `dist/glossaire-statistique.html`. La structure du projet est décrite dans la [documentation technique](docs/documentation-technique.md).

Les modifications du site sont faites par l'auteur. Pour signaler une erreur, une formulation ambiguë ou une source manquante, ouvrez une [issue](../../issues) en indiquant la notion concernée.

## Licences

Textes, exemples, questions et données d'exemple : [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr). Code (`src/` et `build.py`) : MIT. Le détail est dans [LICENCE.md](LICENCE.md).

## Citer

Vital, N. (2026). *Glossaire statistique interactif* (version 0.38.2 alpha) [Application web]. Laboratoire CLLE.

Auteur : Nathan Vital, ORCID [0009-0007-4361-8504](https://orcid.org/0009-0007-4361-8504).
