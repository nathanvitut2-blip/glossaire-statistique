# Audit statistique du glossaire

Le glossaire a été audité le 10 décembre 2026 (version 0.38 alpha), puis corrigé le 11 décembre (0.38.1 alpha). Cette page résume la méthode, les résultats et ce qui reste à faire, pour que chacun puisse vérifier. Le détail des sources est dans [SOURCES.md](SOURCES.md), l'historique des changements dans [JOURNAL-DES-VERSIONS.md](JOURNAL-DES-VERSIONS.md).

## Ce qui a été vérifié

- **Textes :** les 21 notions disponibles et leurs 163 questions d'entraînement, lus en entier, en les confrontant aux sources de [SOURCES.md](SOURCES.md) (en particulier Navarro et Foxcroft, Lakens, Greenland et al., Wasserstein et Lazar).
- **Nombres :** tous les chiffres donnés dans les textes et les réponses attendues ont été recalculés à part (droite de régression, écrans au lit, population simulée de 5 000 étudiants, puissance, p-valeurs de la simulation, quartiles, pointures, séries de musique).
- **Activités :** les activités qui reposent sur un calcul statistique (droite, hasard, cent études, verdict, entonnoir, tirages, quartiles) ont été relues dans le code et simulées. Les quelque 70 autres activités n'ont pas encore été exécutées une à une dans un navigateur.

## Résultat

Aucune erreur de calcul et aucune réponse fausse. Les remarques portaient sur des formulations, résolues en 0.38.1 :

| Remarque | Correction |
|---|---|
| Mode d'une série à deux valeurs égales : la page disait « pas de mode clair », le quiz « deux modes ». | Deux valeurs à égalité donnent deux modes. Pas de mode seulement si toutes les valeurs sont différentes. |
| Classes d'histogramme [a ; b[ : convention inverse de celle de R. | Une phrase le dit. |
| Entonnoir : le « 95 % » vaut si le nombre d'étudiants est fixé d'avance. En s'arrêtant quand la zone paraît étroite, la couverture simulée tombe à 92 à 94 %. | Une phrase le dit, et le commentaire du code est corrigé. |
| P-valeur : il manquait les conditions du test ; le mélange Fisher et Neyman-Pearson n'était pas nommé. | Ajouté. |
| Carré des erreurs : l'annulation n'est pas la seule raison. | Précisé (le carré mène à la moyenne). |
| Cause : manipuler et répartir au hasard est nécessaire, pas suffisant. | Précisé. |
| R² : les parts restantes incluent le hasard et l'erreur de mesure. | Précisé. |
| « Le t de Student est une régression » : vrai pour variances égales. | Précisé. |

## Ce qui reste

- Exécuter toutes les activités dans un navigateur et vérifier leurs textes d'aide.
- Confirmer sur jamovi la règle de calcul des quartiles. La règle du glossaire (médiane de chaque moitié) n'est pas celle de jamovi, qui interpole (le livre de Navarro et Foxcroft donne Q1 = 12,75 sur 176 nombres entiers, impossible avec la règle des deux moitiés). Le glossaire prévient déjà que les logiciels peuvent donner d'autres valeurs.
- Relire les passages une fois les sources manquantes obtenues (Lindeløv, Langford 2006, Lakens 2013, Judd et al.).
- Auditer les chapitres 7 et 8 quand ils seront écrits.

## Limites de l'audit

Il a été mené par Claude (modèle d'Anthropic), avec les sources libres fournies. Il ne remplace pas la relecture par une personne spécialiste. Un doute sur une formulation peut être signalé en ouvrant une [issue](../../issues).
