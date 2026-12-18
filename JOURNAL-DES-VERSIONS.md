# Journal des versions

## Comment on numérote

- **alpha** : on construit, tout peut encore changer.
- **bêta** : tout le contenu est là, on le fait tester par quelques étudiants.
- **1.0** : la première version officielle, donnée aux étudiants.

Le deuxième chiffre avance à chaque jalon livré (0.1, 0.2, 0.3…). Un troisième chiffre sert aux petites corrections (0.2.1). Après 0.9 vient 0.10 : on compte les versions, ce ne sont pas des nombres à virgule. Le numéro est affiché en bas de chaque page, et chaque version livrée est copiée dans `versions/`.

## 0.49 alpha · 18 décembre 2026

- Nouvelle notion « Le F, un gain par paramètre » : le F comme gain par paramètre ajouté divisé par l'erreur qui reste par degré de liberté, la loi F et la p-valeur, F = t² quand un seul paramètre est ajouté, et l'effet du nombre de personnes à PRE égale. Activité qui construit le F de quatre études déjà rencontrées (écran au lit F(1, 38) = 5,98, p = 0,019 ; musique F(2, 87) = 5,57, p = 0,005 ; sommeil et note ; pointure et note), avec la courbe de la loi F et la possibilité de doubler ou de diviser par deux le nombre de personnes. Vocabulaire des sorties (ddl1, ddl2, carré moyen, sortie de R), tri « Compact ou augmenté ? » et quatre questions d'entraînement.

## 0.48 alpha · 18 décembre 2026

- Nouvelle notion « Paramètres et degrés de liberté » : ce qu'un modèle emprunte aux données, degrés de liberté de l'erreur (n − PA) et du gain (PA − PC), lien avec les « ddl » des sorties de jamovi, et la raison de la division par n − 1 promise dans « Variance et écart-type ». Activité où l'on tire des échantillons de 2 à 30 étudiants sans aucun lien entre pointure et note, pour voir la PRE gonfler quand il reste peu de degrés de liberté (en moyenne 1 / (n − 1)). Tri « Combien de degrés de liberté ? » et quatre questions d'entraînement.

## 0.47 alpha · 18 décembre 2026

- Nouvelle notion « Combien d'erreur en moins ? », dans « Comparer des modèles » : la réduction proportionnelle de l'erreur (PRE), égale au R² quand le modèle compact est le modèle nul, reliée au ΔR², à l'η² partiel et à la sortie de R. Activité où l'on estime à l'œil la PRE de trois études (sommeil et note 44 %, écran au lit 14 %, pointure et note 2 %) avant de vérifier. Tri « PRE juste ou fausse ? » et quatre questions d'entraînement.

## 0.46 alpha · 16 décembre 2026

- Nouvelle notion « Lire une p-valeur » : la lecture graduée de Fisher (compatibilité des données avec H₀), la règle de décision de Neyman et Pearson (α et puissance fixés d'avance, taux d'erreur garanti à long terme), le mélange des articles (« hybride imparfait » selon Lakens, 2021) et les six principes de l'ASA (Wasserstein et Lazar, 2016). Activité où cinq équipes obtiennent cinq p-valeurs, lues des deux façons, avec un seuil α à fixer avant et une mise en garde si on le change après coup. Tri « Fisher ou Neyman et Pearson ? » et quatre questions d'entraînement.
- « Que fait un test ? » renvoie désormais à « Lire une p-valeur » pour les deux écoles.

## 0.45 alpha · 16 décembre 2026

- Rappels « Ce qu'il faut avoir compris avant » en tête de chaque notion qui s'appuie sur une autre : une à trois idées essentielles, chacune avec un lien vers la notion où elle est expliquée.
- Nouvelle notion « Deux façons de raisonner » : les deux sens du mot probabilité (fréquence ou degré de confiance), a priori et a posteriori, intervalle de confiance et intervalle de crédibilité, facteur de Bayes. Le glossaire suit l'approche fréquentiste. Tri « Fréquentiste ou bayésien ? » et quatre questions d'entraînement.

## 0.44 alpha · 14 décembre 2026

- Nouvelle notion « Paramètres et estimations », dans « De l'échantillon à la population » : le paramètre (β, fixe et inconnu) et son estimation (b, qui change d'un échantillon à l'autre), l'erreur standard, l'intervalle de confiance de la pente des 30 étudiants (0,83 à 2,12). Activité où l'on tire des échantillons de 10, 30 ou 100 étudiants et où leurs pentes s'empilent autour de la vraie pente, que l'on peut afficher ou cacher. Vocabulaire des logiciels (coefficients, colonnes Estimate et SE ou Std. Error, β standardisé des articles), tri « Paramètre ou estimation ? », quatre questions d'entraînement.
- Correction (retour de l'auteur) : dans « Coder un groupe en 0 et 1 », les traits d'erreur s'arrêtaient à la hauteur prédite pour le groupe, alors que les points sont légèrement décalés autour de 0 et de 1 et que la droite penche. Ils s'arrêtent maintenant sur la droite, juste au-dessus ou au-dessous de chaque point. Le graphique a un peu de marge en haut et en bas pour que la droite reste entière.

## 0.43 alpha · 14 décembre 2026

- Nouvelle notion « Qu'est-ce qu'un modèle ? », qui ouvre la rubrique « Modéliser les données » : données = modèle + erreur, erreur totale (somme des carrés), modèle nul. Activité où l'on cherche la prédiction unique qui se trompe le moins, avec la courbe de l'erreur totale, dont le fond est la moyenne. Lien avec la variance, vocabulaire des logiciels (résidu, modèle nul, `lm(note ~ 1)`), quatre questions d'entraînement.
- Correction (retour de l'auteur) : dans les activités où l'on déplace une droite, ses bouts étaient ramenés au bord du graphique, si bien qu'elle ne passait plus par les poignées et que les erreurs semblaient la traverser. La droite s'arrête maintenant au bord du graphique en gardant sa pente (« Une droite qui prédit », « Mesurer l'erreur », « Coder un groupe en 0 et 1 », « Poser la droite d'une règle »).
- Accueil : quatre rubriques numérotées, et l'entraînement à part, sous « Et à tout moment, entraînez-vous ».
- Rappel « Ce qu'il faut avoir compris avant » aussi en tête de « Modéliser les données ».

## 0.42 alpha · 14 décembre 2026

Nouveau fil rouge après les notions de base, pour qu'aucune notion ne s'appuie sur une notion placée plus loin.

- Cinq rubriques : « Les notions de base », « Modéliser les données » (le modèle, la droite, l'erreur, les groupes codés en 0 et 1, sans inférence), « De l'échantillon à la population » (estimer, puis tester), « Comparer des modèles » et l'entraînement.
- Annoncées, à écrire : « Qu'est-ce qu'un modèle ? », « Paramètres et estimations », « Deux façons de raisonner » (approches fréquentiste et bayésienne), « Lire une p-valeur » (Fisher, Neyman-Pearson et leur mélange), puis la suite de « Comparer des modèles ».
- Introductions et renvois réécrits selon le nouvel ordre ; les rappels « Ce qu'il faut avoir compris avant » ne font un lien que vers les notions déjà disponibles.
- Notation : β pour un paramètre de la population, b pour son estimation (« Écrire les deux modèles »).

## 0.41 alpha · 14 décembre 2026

La rubrique « Inférence » est coupée en deux.

- « Comprendre l'inférence » garde les huit notions existantes (pourquoi l'inférence, test, régression, tests = régressions).
- « Comparer des modèles » devient une rubrique à part, avec un rappel « Ce qu'il faut avoir compris avant » en tête. Ses notions arrivent une à une.
- L'accueil passe à quatre rubriques numérotées.
- Première notion de la nouvelle rubrique, « Écrire les deux modèles » : paramètres, modèle compact obtenu en fixant un paramètre du modèle augmenté, modèles emboîtés, PA et PC, avec la correspondance du vocabulaire dans jamovi et R. Le chapitre prévoit sept notions.

## 0.40.2 alpha · 14 décembre 2026

Retour de l'auteur : dans les activités sur les captures de jamovi, les deux sorties étaient petites dans un grand encadré presque vide.

- Les deux captures sont maintenant côte à côte sur un écran large, à la même échelle, et remplissent l'encadré. Sur téléphone et petite fenêtre, elles s'empilent.
- Titres des captures plus grands.

## 0.40.1 alpha · 14 décembre 2026

Page de garde retravaillée (DA inchangée).

- Titre « Les statistiques, à manipuler », phrase d'accroche, deux boutons (« Commencer par les bases », « Tester mes connaissances ») et une ligne sur ce qu'on a déjà vu.
- Trois atouts (vous manipulez, vous comprenez, vous vérifiez), puis « Trois rubriques, dans cet ordre » avec des cartes numérotées.

## 0.40 alpha · 14 décembre 2026

Notion « Trois groupes, ou une corrélation » (chapitre « Tous ces tests sont des régressions »).

- ANOVA à trois groupes (étude sur la musique, 90 participants) et corrélation sommeil-note (30 étudiants) saisies dans jamovi 2.7, chacune face à la régression correspondante. Captures de vraies sorties.
- L'activité « memes-chiffres » sert deux fois : sept défis pour l'ANOVA, quatre pour la corrélation. Elle accepte maintenant des titres de captures différents.
- Précisions : deux indicatrices pour trois groupes, même F, p de l'ANOVA contre p d'une ligne, r² = R², test de r = test de la pente. 5 questions d'entraînement et un « Juste ou fausse ? ».
- Le titre de la notion devient « Trois groupes, ou une corrélation » (« plus d'une variable » annonçait la régression multiple, qui n'est pas traitée).

## 0.39 alpha · 14 décembre 2026

Notion « Les mêmes chiffres partout » (chapitre « Tous ces tests sont des régressions »).

- Mêmes données que « Coder un groupe en 0 et 1 » (20 + 20 étudiants), saisies dans jamovi 2.7 : un test t de Student et une régression linéaire sur l'indicatrice. Captures de vraies sorties, recadrées et intégrées au fichier.
- Nouvelle activité « memes-chiffres » : un nombre du t de Student est entouré, on clique sur la case de la régression qui le contient (t, ddl, différence moyenne, erreur standard, p, moyenne du groupe codé 0).
- Précisions : le signe du t change selon le groupe de départ, F = t², R² = baisse d'erreur de 59,6 à 51,5, variances égales dans les deux analyses. 5 questions d'entraînement.
- Version anglaise : à faire avec le reste.

## 0.38.3 alpha · 11 décembre 2026

Relecture complète de la clarté des 21 notions, des 163 questions d'entraînement et des messages des activités. Le but est que chaque phrase se comprenne seule, y compris quand une question arrive dans un test qui mélange plusieurs notions.

- Renvois imprécis remplacés par le nom de la notion visée : « la notion précédente », « le chapitre 3 », « le petit test de Variables dépendantes », « la suite du chapitre ».
- « Vous verrez plus tard » remplacé par l'endroit où la notion est traitée (partie « L'inférence statistique », notion « Coder un groupe en 0 et 1 », chapitre « Comparer des modèles »), ou par l'information elle-même (erreur-type et intervalle de confiance pour les autres barres d'erreur).
- Études présentées dès leur première mention : l'étude sur la musique et la concentration (90 participants, sans musique, classique ou rock), l'université imaginaire de 5 000 étudiants, l'étude sur les écrans au lit (dans les questions d'entraînement, qui peuvent être tirées seules).
- Questions d'entraînement : une explication renvoyait à « la dernière réponse », alors que l'ordre des réponses est mélangé à chaque test. Elle cite maintenant la réponse visée. Les modèles 1 et 2 sont redéfinis dans l'énoncé.
- Précisions : méthode des quotas, analogie de la soupe, phrase sur l'attribution d'un effet à la VI, pointures (44 clientes sur 1 000), conditions des tests (« certaines quantités, comme les écarts à la moyenne de chaque groupe »), approches de Fisher et de Neyman-Pearson datées et nommées, conditions d'une conclusion causale, valeur absolue et carré des erreurs, part du R² non expliquée.
- Quelques phrases à deux-points découpées en phrases simples (activités sur la marge d'erreur et sur la droite, questions de régression).

## 0.38.2 alpha · 11 décembre 2026

Retours de l'auteur sur la lisibilité des textes et sur une activité.

- « La soupe » (Population et échantillon) : l'animation est refaite. Le sel tourne maintenant le long des parois de la casserole, plus vite au centre, avec une vitesse propre à chaque grain, puis se répartit. Avant, les grains rejoignaient leur place sans mouvement d'ensemble et le résultat d'un essai à l'autre se voyait peu. Les grains sont un peu plus gros, la cuillère en bois se réduit pendant qu'on remue, et la surface de la soupe est éclaircie.
- « Trop peu de climatosceptiques » : la dernière phrase du second recrutement est explicitée. Les 100 participants ne reflètent plus la population (environ 15 climatosceptiques sur 100), la moyenne de tous donnerait trop de poids à ce groupe, et il faudrait compter chaque groupe à sa vraie part (15 % et 85 %) pour décrire toute la population.
- Les renvois à « l'exemple du glossaire », au « tableau du glossaire » ou à « l'étude du glossaire » sont retirés des notions, activités et questions : les étudiants n'ont pas forcément connaissance du document d'origine. Chaque phrase se comprend maintenant sans lui.
- Documentation du dépôt : le journal ne cite plus de nom, le plan du contenu distingue ce qui est disponible de ce qui est prévu, les sources et l'audit sont reformulés de façon impersonnelle.

## 0.38.1 alpha · 11 décembre 2026

Corrections issues de l'audit statistique de la 0.38 (voir AUDIT.md). Aucune erreur de calcul n'avait été trouvée : ce sont des précisions de formulation.

- Mode : une série n'a plus « pas de mode clair » quand deux valeurs sont à égalité. Elle a deux modes (bimodale), comme le disait déjà le quiz des restaurants. Il n'y a pas de mode seulement si toutes les valeurs sont différentes (page, activité et message de l'activité alignés).
- Histogramme : une phrase dit que la règle des bornes [a ; b[ est celle du glossaire et que R fait l'inverse par défaut.
- Entonnoir : le « 19 fois sur 20 » vaut si le nombre d'étudiants est fixé d'avance ; s'arrêter quand la zone paraît assez étroite donne 92 à 94 fois sur 100 (simulé). Commentaire du code corrigé (formule du t exacte à 0,01 près dès 6 degrés de liberté, pas dès 4).
- P-valeur : « si H₀ est vraie et si les conditions du test sont respectées ». Le mélange Fisher (p-valeur) et Neyman-Pearson (seuil α) est nommé.
- Carré des erreurs : il n'est plus présenté comme le seul moyen d'éviter l'annulation ; il mène à la moyenne et aux moindres carrés.
- Cause : manipuler et répartir au hasard est nécessaire, mais ne suffit pas à lui seul.
- R² : les 56 % restants incluent aussi le hasard et les erreurs de mesure (page et quiz).
- t de Student et régression : la phrase précise « celui qui suppose des variances égales ».

## 0.38 alpha · 18 novembre 2026

Nouvelle DA « Pastel joyeux », choisie par l'auteur le 18 novembre pour un site plus ludique, plus coloré et moins austère. L'ancien style en verre dépoli est archivé dans la 0.37.

- Fond crème avec des taches pastel (pêche, menthe, lavande) et un motif de petits points. Thème sombre en violet nuit, avec les mêmes couleurs vives.
- Arrondis plus gros, cartes blanches à contour de 2 px et ombre pleine décalée au lieu du flou. Boutons principaux en relief, qui s'enfoncent au clic.
- Chaque partie d'une notion (L'essentiel, À vous de manipuler, Dans la vie de tous les jours, À retenir, Vérifiez) a son fond pastel et son contour dans sa couleur. Les cartes de chapitre prennent la leur.
- Titres plus gras, bleu d'accent un peu plus vif (contraste 6,1 sur blanc), texte secondaire à plus de 5 : 1 sur le fond crème comme sur le violet.
- Technique : un bloc « DA Pastel joyeux » en fin de `style.css`, qui redéfinit les jetons (couleurs, ombres, arrondis). Les activités le suivent sans être modifiées. Vérifié sur les 21 notions à 390 et 1300 px, en clair et en sombre : pas d'erreur, pas de débordement.

## 0.37 alpha · 18 novembre 2026

Passe de DA (décisions 10 et 11 du document de relecture générale, acceptées le 15 octobre) : une seule famille d'activités, sans cartes dans des cartes.

- Les 50 activités qui étaient posées dans une grande carte (histogramme, escalier, quartiles, comparer, codage, échantillon, réflexe, batterie…) n'ont plus ce cadre. Elles se présentent comme celles de l'inférence : leurs cartes de chiffres, graphiques et défis restent, posés directement sur la page. Avant, certaines avaient quatre ou cinq niveaux de cadres, il n'en reste que deux au maximum.
- Cartes de l'intérieur aplaties : la démonstration de l'escalier, la liste de mots de « pouvoir » (VI provoquée), les lignes de « La montre » et la zone de saisie du codage.
- Les repères des petites vignettes d'« Associez histogrammes et boîtes » restent à 12 px à l'écran, ou disparaissent sur téléphone, où ils tombaient à 7 px.
- Sur téléphone, les textes des secteurs, des cinq façons de mesurer l'anxiété (rythme cardiaque), des thermomètres et du cycle des cinq étapes ne passent plus sous 12 px.
- Vérifié sur les 21 notions, à 390 et 1300 px, en clair et en sombre : aucune erreur dans la console, aucun débordement de la page.
- Pas fait : refaire les dessins de « Viser la cible », « La soupe » et de la galerie « Pourquoi représenter » (ils n'ont pas de texte, ils se réduisent sans perte de lisibilité) ; les six graphiques manipulables au clavier (lecteurs d'écran) restent à reprendre.
- Technique : deux blocs « Passe de DA 0.37 » en fin de `style.css`.

## 0.36 alpha · 18 novembre 2026

Le tiroir « Modifier les données » et les réglages F1 à F7 du document de relecture générale (décision 2, acceptée le 15 octobre).

- Un tiroir commun, fermé, sous l'activité : il n'apparaît qu'après le parcours guidé, pour ne pas donner la réponse. Il ne contient qu'une commande et toujours le lien « Remettre les données ».
- F1 · Le prix du café : après un premier réglage de l'axe, un second curseur choisit le prix de la seconde barre (de 1 à 40 centimes de plus). Plus la hausse est petite, plus l'axe tronqué l'exagère.
- F2 · Effectifs ou pourcentages ? : après la réponse, on règle le nombre d'étudiants en sociologie (de 20 à 400, mêmes proportions). Les effectifs bougent, les pourcentages restent à peu près les mêmes, et le texte le dit.
- F3 · Comment venez-vous à la fac ? : avec les barres, des boutons − et + ajoutent ou retirent des étudiants dans chaque catégorie. Un pourcentage dépend du total.
- F4 · Histogramme : le tiroir change de série (les 100 temps, 1 000 temps, ou deux groupes de participants mélangés). Chaque largeur de classe a son message pour chaque série : avec deux groupes, les deux bosses se voient à 25 et 50 ms, et la forme se perd avec des classes très larges.
- F5 · Boîte à moustaches : une septième étape, « À vous de jouer ». Chaque temps se fait glisser sur l'axe (doigt, souris ou flèches du clavier), la boîte, les moustaches et les valeurs atypiques se recalculent, et trois défis sont proposés.
- F6 · Petit-déjeuner : à la dernière étape, on règle l'écart entre les deux moyennes (de 0 à 4 points). Le message compte l'écart en écarts-types. En revenant aux étapes 1 et 2, les données de départ reviennent, car leurs textes en dépendent.
- F7 · Les carrés : à la dernière étape, on fait glisser une nuit sur sa ligne (ou on la choisit et on utilise les flèches). Les carrés, la variance et l'écart-type se recalculent.
- Technique : `src/widgets/10-tiroir.js` (le tiroir, un curseur, des lignes − et +), bloc « Tiroir » en fin de `style.css`. Les nouveaux textes sont dans les fichiers des notions (`data-cas` « taille », « total », « regle », variantes de l'histogramme, étape 7 de la boîte).

## 0.35 alpha · 10 novembre 2026

Toutes les corrections et propositions de l'audit de la 0.34 (rapport d'audit de la 0.34), acceptées par l'auteur le 10 novembre.

Justesse
- « Combien d'étudiants faut-il interroger ? » : la zone violette n'est plus présentée comme l'endroit où « se trouve sans doute » la vraie moyenne. Elle est construite pour la contenir dans environ 19 cas sur 20. Nouveau paragraphe qui nomme l'intervalle de confiance à 95 % et dit ce que le « 95 % » veut dire, nouveau terme dans l'index, une question d'entraînement.
- « Le sommeil explique 44 % » : encadré sur le sens statistique d'« expliquer » (prédire, pas causer), formulations prudentes dans l'activité, le texte, les jeux de tri, les questions et l'index (R²). Loyers : le 80 € est un écart moyen, pas le prix d'un balcon.
- « Une droite qui prédit » : 12 h donne 16,7 (et non « plus de 20 ») ; Léa vaut 7,8 partout (texte, quiz, « Mesurer l'erreur ») ; « d'environ 4,5 h à 9,5 h ».
- Variance : Excel (ECARTYPE, VAR) et jamovi divisent par n − 1, toujours. ECARTYPE.PEARSON retrouve le calcul de l'appli. La raison viendra dans « Comparer deux modèles ». Quartiles : une phrase rassure si Excel ou jamovi ne donnent pas les mêmes valeurs.
- « Un test compare deux modèles » : encadré « Données = modèle + erreur », modèle compact et modèle augmenté (deux termes dans l'index). La phrase « avec peu d'étudiants, le hasard donne de grandes baisses » était fausse (la baisse due au hasard ne dépend pas de la taille des groupes, seulement de la variabilité) : corrigée.
- Que fait un test ? : pour parler de cause, il faut manipuler la VI puis répartir au hasard ; la convention des 80 % de puissance ; H₀ écrit partout de la même façon.
- Petits points : « nettement » (tram et bus), quiz sur une seule indicatrice et trois groupes, « 6,85 h » arrondi à 6,9, item ambigu de « Moyenne, médiane et mode », doublon « indicatrice » de l'index, deux définitions raccourcies.

Plan de l'inférence
- « Juger ce que l'on trouve » devient deux notions à venir : « La taille de l'effet » (d de Cohen, R², η², intervalle de confiance, puissance) et « Les conditions du modèle ». « Comparer deux modèles » expliquera aussi n − 1.

Pédagogie : moins de jeux de tri, plus de manipulation
- « Quel modèle retenir ? » : quatre études (Hugo, Inès, Malik, Camille). Pour chacune, les baisses d'erreur du hasard seul et la baisse observée sur un graphique, puis un verdict. Hugo et Camille ont la même baisse mais pas le même verdict.
- « Le signe de l'erreur » : on place soi-même la note de Léa, Samir et Inès sur le graphique, et le trait orange montre l'erreur avec son signe.
- « Poser la droite d'une règle » (Une droite qui prédit) et « Poser la droite d'une agence » (Coder un groupe) : on pose la droite d'une règle donnée en attrapant deux poignées, ce qui fait lire l'ordonnée à l'origine et la pente.
- « Cent études » : au départ un seul bouton, les trois réglages apparaissent après 500 études.
- « Hasard seul » et « deux modèles » : une phrase explique le second graphique avant qu'il apparaisse.
- La cloche (loi normale) et « Estimez l'écart-type » : plus de curseurs, on attrape la courbe ou la bande sur le graphique.
- Quiz : deux distracteurs absurdes remplacés par de vraies erreurs d'étudiants, une question en double remplacée par une question de transfert.

Technique et accessibilité
- Plus aucun texte sous 12 px. Gris clair (--faint), bleu d'accent, couleurs de chapitre et gris du thème sombre foncés ou éclaircis pour atteindre 4,5:1.
- Graduations verticales des graphiques de la régression passées à droite (« Tom » cachait le 10 sur téléphone).
- La recherche trouve une notion par les termes de l'index qui y renvoient (« R² », « pente »…), et par jamovi, Excel, n − 1, intervalle de confiance.
- Vérifié : le tableau du codage, coupé sur téléphone, est volontairement masqué en mode « En numéros » (il reste lisible par les lecteurs d'écran).

## 0.34 alpha · 29 octobre 2026

Nouvelle notion « Coder un groupe en 0 et 1 » (fin du chapitre « Le modèle de régression »). Texte rédigé avec l'aide d'un assistant d'IA (Claude), en cours de relecture par l'auteur.
- Retour à l'étude des écrans au lit (7,3 h contre 6,4 h). Le groupe reçoit un code, l'indicatrice, et chaque étudiant est un point placé au-dessus du code de son groupe.
- Activité « indicatrice » : on attrape la droite par deux poignées, une par groupe, comme dans « Une droite qui prédit ». La meilleure droite passe par les deux moyennes : pente −0,9 (l'écart entre les groupes), ordonnée à l'origine 7,3 (la moyenne du groupe codé 0), erreur totale 51,5, celle du modèle 2 de « Un test compare deux modèles ». La droite plate (59,6) est le modèle 1.
- Trois codages à essayer (0 et 1, 1 et 0, 1 et 2) : la pente change de signe ou l'ordonnée à l'origine ne correspond plus à aucun groupe, mais les prédictions et l'erreur ne bougent pas. Trois défis.
- Deux jeux de tri (« Pente ou ordonnée à l'origine ? », « Juste ou fausse ? »), un exemple de loyers avec ou sans balcon, six questions d'entraînement, le terme « indicatrice » dans l'index (rattaché à « Coder une variable qualitative », où il apparaît d'abord).
- Code : les poignées à attraper sont maintenant partagées par les trois activités de la régression (W.drPoignee, W.drEcouter dans droite.js).

## 0.33 alpha · 26 octobre 2026

Nouvelle notion « Mesurer l'erreur » (chapitre « Le modèle de régression »). Texte rédigé avec l'aide d'un assistant d'IA (Claude), en cours de relecture par l'auteur.
- Mêmes 30 étudiants, mêmes poignées à attraper et mêmes personnages que « Une droite qui prédit ». L'erreur de chaque étudiant se voit en trait orange, ou en carré dont l'aire est l'erreur au carré.
- Trois cartes : erreur totale de la droite plate (339,4), de votre droite, et part d'erreur supprimée (le R²). Avec le bouton « Droite au plus près » : 190,3, soit 44 % supprimés, « le sommeil explique 44 % de la variabilité des notes ». Une droite posée à la main peut faire pire que la droite plate, et le texte le dit.
- Trois défis : supprimer au moins 40 % de l'erreur, trouver une droite qui fait pire que la droite plate, descendre à 200 ou moins.
- Deux jeux de tri (« Le signe de l'erreur », « Juste ou fausse ? »), un exemple de deux applications météo pour montrer ce que fait le carré, six questions d'entraînement, trois termes dans l'index (erreur totale, R², moindres carrés).
- 339,4 divisé par 30 redonne la variance du chapitre 3 (11,3). Les données de l'activité viennent de droite.js (W.droiteDonnees).
- Pas de F ni de PRE : ils viennent avec « Comparer deux modèles ».

## 0.32 alpha · 26 octobre 2026

Retour de l'auteur sur « Une droite qui prédit » : l'activité était interactive mais peu compréhensible (« note prédite pour 5 h », « heures à lire » ne voulaient rien dire, et la pente changeait trop vite).
- Les trois curseurs disparaissent. On attrape directement la droite sur le graphique, par deux poignées violettes (souris, doigt ou flèches du clavier), aux extrémités des données (4,5 h et 9,5 h).
- Le contexte est posé : 30 étudiants déjà notés, puis quatre nouveaux étudiants nommés (Tom 3 h, Léa 6 h, Samir 7,5 h, Inès 9 h) dont on veut deviner la note. Leur note prédite se lit sur le graphique et dans une carte à côté. Tom dort moins que tous les étudiants de l'étude : la droite extrapole, et c'est signalé.
- Défis : une droite plate (la moyenne), une droite posée à la main au plus près des points, une droite qui donne moins à Inès qu'à Léa (pente négative).
- Texte d'introduction réécrit (exemple de Léa : 7,9 avec la droite au plus près).
- Correction d'un défaut de style introduit en 0.30 : les graduations et l'étiquette « Population » de « Combien d'étudiants faut-il interroger ? » étaient mal alignées.

## 0.31 alpha · 26 octobre 2026

Nouvelle notion « Une droite qui prédit » (début du chapitre « Le modèle de régression »).
- On part de « Un test compare deux modèles » : la moyenne de tous est une droite plate, et une droite inclinée tient compte d'un nombre, ici les heures de sommeil, au lieu d'un groupe. Texte rédigé avec l'aide d'un assistant d'IA (Claude), en cours de relecture par l'auteur.
- Activité « droite » : 30 étudiants inventés (sommeil et note sur 20). Deux curseurs règlent la note prédite pour 5 h et pour 9 h, ce qui donne la pente et l'équation. Un troisième curseur lit la prédiction pour n'importe quelle durée, avec un avertissement hors de 4,5-9,5 h (extrapolation). Boutons « Droite plate » (la moyenne) et « Droite au plus près » (pente 1,48, note = −1,03 + 1,48 × heures). Trois défis.
- L'ordonnée à l'origine est négative exprès, pour montrer qu'elle n'a pas toujours un sens.
- Deux jeux de tri (« Lire une droite », « Peut-on se fier à la prédiction ? »), un exemple de taxi, six questions d'entraînement, quatre termes dans l'index (droite de régression, pente, ordonnée à l'origine, extrapolation).
- Pas d'erreur totale, de R² ni de PRE : ils viennent avec « Mesurer l'erreur ».

## 0.30 alpha · 26 octobre 2026

Chantier 2 de la relecture générale (décision 12) : l'inférence se manipule davantage.
- « À quoi sert l'inférence ? » : nouvelle activité « Combien d'étudiants faut-il interroger ? » en tête de « À vous de manipuler ». On interroge les étudiants un par un, par dizaines ou par cinquantaines (300 au plus). Le graphique montre un point par étudiant, la moyenne qui se stabilise (orange) et un entonnoir violet, la zone où se trouve sans doute la vraie moyenne. On choisit quand s'arrêter, puis « Révéler la vraie moyenne » dit si elle était dans la zone. La carte « Vos révélations » garde les dernières (environ 19 sur 20 dedans), et trois défis.
- Marge calculée avec la valeur du t de Student plutôt que 1,96, pour que la zone reste juste à 95 % même avec 5 ou 10 étudiants (valeur approchée, écart de moins de 0,01).
- « Cent études » (« Que fait un test ? ») : le nuage de points est remplacé par une grille de 100 cases, une par étude. Orange quand l'étude conclut à une différence, cerclée de rouge quand elle se trompe. Elle ne ressemble donc plus au graphique du « Hasard seul ».
- « Cent études » : nouveau réglage « Étudiants par groupe » (20, 50 ou 100), pour voir la puissance monter avec la taille. Le troisième défi demande maintenant de détecter une différence de 0,5 h plus de 3 fois sur 4.
- Les trois jeux de tri de « À quoi sert l'inférence ? » restent dans la galerie.
- À faire plus tard : questions d'entraînement sur l'entonnoir, si l'auteur le souhaite.

## 0.29 alpha · 26 octobre 2026

Nouvelle notion de « Comprendre l'inférence » : « Un test compare deux modèles ».
- L'étude des écrans au lit est reprise avec des prédictions. Le modèle 1 prédit la moyenne de tous, le modèle 2 la moyenne du groupe. Chaque étudiant a un trait orange, son erreur, et l'erreur totale additionne les carrés de ces erreurs.
- Retour de l'auteur le jour même : texte et graphique jugés trop austères. Le texte part maintenant de la devinette « combien a dormi cet étudiant ? », avec deux cartes. Les traits d'erreur sont masqués par défaut (case à cocher), et deux barres d'erreur totale montrent tout de suite la baisse.
- Activité « deux-modeles » : on répond la même chose pour tous ou la moyenne du groupe, on change l'écart observé (0,3, 0,9 ou 1,2 h), puis on simule des études sans aucune différence pour voir quelles baisses d'erreur le hasard produit. p-valeur estimée et trois défis.
- Idée centrale : le modèle avec les groupes baisse toujours l'erreur un peu, même sans vraie différence. Avec deux groupes de 20, la baisse vaut 10 fois le carré de l'écart, donc la p-valeur est celle de la notion précédente.
- Deux activités de tri (« Quel modèle retenir ? », « Juste ou fausse ? »), six questions d'entraînement, deux termes dans l'index (erreur de prédiction, modèle statistique).
- Pas de droite, de PRE ni de F : ils viennent plus loin. L'étude des écrans (données des deux groupes) est maintenant partagée entre les deux activités par W.infEtude, dans 09-inference.js.

## 0.28 alpha · 15 octobre 2026

Les décisions de la relecture générale acceptées par l'auteur, première partie (le contenu).
- Nouveau plan de l'inférence : « Un test compare deux modèles » rejoint « Comprendre l'inférence » (bientôt), « Coder un groupe en 0 et 1 » passe dans « Le modèle de régression », et le chapitre 7 devient « Tous ces tests sont des régressions ».
- Démarche scientifique : l'hypothèse devient une hypothèse de lien (« Les étudiants qui dorment plus sont moins stressés avant un examen »), dans le cycle, la mini-recherche, le quiz et « Où est la VD ? ».
- Une activité dans « L'essentiel » de « Faire parler les données » (les 600 élèves) et de « Population et échantillon » (Tirer un échantillon).
- Qualité de la mesure : « Viser la cible » passe dans « L'essentiel », et les cinq façons de mesurer l'anxiété deviennent une activité de la galerie.
- Faire parler les données : les deux classes A et B deviennent deux écoles.
- Échelles : les notes de 0 à 10 et les scores de questionnaire se traitent en général comme quantitatifs, par convention.
- Quartiles : la règle du lycée (Q1 = 9 et Q3 = 17 sur les 12 notes) et celle d'Excel (10,5 et 17,5).
- Polygone de fréquences : d'où vient son nom.

## 0.27 alpha · 15 octobre 2026

Relecture générale de toute l'appli. Les choix qui changent le contenu attendent la décision de l'auteur (section « À trancher » du document).
- Chapitres 1 à 4 : près de soixante corrections de texte (formulations trop fortes ou fausses, idées qui manquaient, quiz où la bonne réponse était souvent la plus longue, typographie).
- Inférence : textes de « À quoi sert l'inférence ? » et de « Que fait un test ? » relus (p-valeur, seuil α, erreurs de type I et II).
- Index : treize définitions resserrées, six termes ajoutés (test statistique, t de Student, répartition au hasard, polygone de fréquences, bruit, classe).
- « Cent études » : la vraie différence en violet, pour ne plus la confondre avec « aucune différence », et trois défis.
- Cycle des cinq étapes : textes lisibles sur téléphone, « Observer » n'est plus coupé, contour visible au clavier.
- Graphiques d'inférence sur téléphone : une carte de chiffres par ligne, avec sa précision (« sur 100 », « type II »). Le texte d'attente n'est plus barré par les lignes.
- Défauts d'affichage corrigés : étiquette « 88 % » de « Tirer un échantillon », thermomètres, tableau de « Réparez le graphique », graphique du rythme cardiaque sur téléphone.
- Mode : une série où toutes les valeurs reviennent aussi souvent (10, 10, 12, 12) n'est plus dite « bimodale ».
- Contrastes relevés pour les petits textes pâles (couleurs ambre et rose, étapes à venir, précisions des cartes de chiffres, « à compléter »).

## 0.26 alpha · 7 octobre 2026

Nouvelle notion « Que fait un test ? », deuxième notion de « L'inférence statistique ».
- Le test en trois étapes (supposer l'hypothèse nulle, voir ce que le hasard produit, situer l'écart observé), sur une étude inventée : le sommeil d'étudiants avec ou sans écran au lit.
- Nouveau graphique « hasard » : les deux groupes de l'étude, puis l'écart de centaines d'études simulées où seul le hasard joue. La p-valeur s'estime en comptant les points orange. Trois écarts observés au choix (0,3, 0,9 et 1,2 h) et trois défis.
- Ce que dit la p-valeur, et ce qu'elle ne dit pas. Seuil α, résultat significatif, tableau des quatre cas (erreurs de type I et II), puissance, t de Student.
- Activités : « Cent études » (nouveau graphique : on choisit la vérité dans la population et le seuil α, puis on compte les erreurs), « Quelle erreur ? » (9 situations) et « Que dit la p-valeur ? » (8 phrases).
- « Dans la vie de tous les jours » : le procès, du tribunal au test.
- 9 questions d'entraînement, 7 termes ajoutés à l'index.
- Les graphiques d'inférence partagent maintenant les mêmes outils de dessin (src/widgets/09-inference.js).

## 0.25 alpha · 7 octobre 2026

Notion « À quoi sert l'inférence ? » reprise en entier, au niveau des premières notions.
- Graphique « tirages » refait sur le modèle de « Moyenne, médiane et mode » : dessiné à la taille réelle de l'écran (textes et points de taille normale), cartes de chiffres, un point par étudiant, puis un point par échantillon, étiquettes arrondies. Zone des 95 % en violet. Nouvelles cartes « Vos résultats » (largeur de la zone pour 10, 40 et 160 étudiants) et « Défis » (trois défis).
- Les quatre sortes de questions (estimer, comparer, relier, prédire) en cartes illustrées, avec des exemples sur le sommeil.
- Nouvelle activité « Quelle étude est la plus fiable ? » : six paires d'études (taille, recrutement, mesure).
- « Dans la vie de tous les jours » : nouveau graphique « marge » (sondage à 52 %, 100 à 4 000 personnes, la zone passe-t-elle sous 50 % ?). Sens de la marge d'erreur précisé (95 % des sondages).
- Quiz : deux rappels mis à jour pour le nouveau graphique.

## 0.24 alpha · 7 octobre 2026

- Accueil : les trois grandes cartes sont espacées.
- Graphique « tirages » refait dans le style des premières notions : trois cartes de chiffres (population, cet échantillon, nombre d'échantillons), un premier graphique avec un point par étudiant devant la population en gris, un second graphique avec les moyennes de tous les échantillons et la zone des 95 %. Étiquettes arrondies sur les lignes de moyenne.

## 0.23 alpha · 7 octobre 2026

- Accueil en trois grandes rubriques : « Les notions de base », « L'inférence statistique » et « Testez vos connaissances ». Chaque rubrique d'apprentissage ouvre sa propre page avec ses chapitres.
- Notion « À quoi sert l'inférence ? » : texte réécrit et graphique « tirages » refait. Un seul dessin : la population en haut (5 000 étudiants), l'échantillon en points, et en bas les moyennes de tous les échantillons déjà tirés. Trois étapes numérotées : choisir le nombre d'étudiants, interroger un échantillon, refaire 100 fois.

## 0.22 alpha · 7 octobre 2026

Début de la partie inférentielle.

- L'accueil et le menu « Chapitres » se découpent en deux parties : « Les notions de base » (chapitres 1 à 4, tout ce qui existait) et « L'inférence statistique » (chapitres 5 à 8). Les notions pas encore écrites sont annoncées « Bientôt », ce qui montre le parcours à venir : comprendre l'inférence, le modèle de régression, un test c'est un modèle, comparer des modèles.
- Nouvelle notion « À quoi sert l'inférence ? » : décrire ou inférer, la variabilité d'échantillonnage vue en refaisant l'étude avec des échantillons de 10, 40 ou 160 étudiants, les quatre grandes questions (estimer, comparer, relier, prédire), deux jeux de tri, la marge d'erreur d'un sondage, « À retenir » et 8 questions d'entraînement (16 notions, 128 questions en tout).
- Trois termes de plus dans l'index : statistiques inférentielles, variabilité d'échantillonnage, marge d'erreur.

## 0.21 alpha · 7 octobre 2026

Les notions se lisent mieux seules, grâce aux renvois et à l'index des termes.

- Renvois cliquables : la première fois qu'un terme défini dans une autre notion apparaît dans une notion, il devient un lien discret (souligné en pointillés) vers la notion qui l'explique. La pose est automatique à la construction. Les titres, les mots en gras, les activités et les liens existants ne sont jamais touchés.
- Page « Index des termes », de A à Z : 50 termes, chacun avec sa définition en une phrase, son équivalent anglais et un lien vers sa notion. On y accède depuis le menu « Chapitres », le pied de page et la recherche.
- Les termes se règlent dans contenu/index.json (notion, définition, formes à repérer). La construction s'arrête si une notion n'existe pas.

## 0.20 alpha · 7 octobre 2026

Version qui applique les 15 réponses de l'auteur au document de relecture (toutes « D'accord » avec les recommandations). Les points 11, 12, 13 et 15 concernent la version anglaise et seront faits avec la mécanique bilingue.

- Population et échantillon : le mode « Par quotas » devient « Groupes de même taille », avec la phrase sur les proportions de la population qui ne sont plus reproduites (point 4). Les climatosceptiques restent décrits par « repose sur peu de personnes » (point 1).
- Pourquoi représenter : les quatre groupes de « L'essentiel » deviennent des scores à un test d'attention, en points, ce qui retire la contradiction avec les temps de réaction étirés ailleurs (point 3). Le tableau de l'étude sur la musique écrit « n » pour chaque groupe (point 14).
- VD et VI : question 3 du quiz, le chercheur peut tirer au sort la condition (point 2). « L'essentiel » est plus court : la paire d'exemples sur l'âge et le paragraphe de conclusion sont retirés (point 6).
- La qualité d'une mesure : le passage sur les échelles tient en une phrase avec un lien vers la notion (point 6).
- Moyenne, médiane et mode : l'activité « Quelques notes » passe dans « L'essentiel », et un nouveau jeu « Quel indice choisir ? » (six situations) rejoint « À vous de manipuler » (point 5).
- Codage : dans « Quel codage ? », la latéralité, la mention au bac et l'âge remplacent trois variables déjà vues dans « Quelle échelle ? » (point 7).
- Termes anglais affichés une fois dans la notion : boxplot, scatterplot, outliers (point 8).
- Espace d'entraînement : les choix sont mélangés à chaque test, sauf dans 19 questions où leur ordre a un sens (`data-fixe`), et le test repris après un rechargement garde le même ordre. Une vingtaine de questions dont la bonne réponse se repérait à sa longueur ont été retouchées, surtout dans Population et échantillon et Pourquoi représenter (point 9).
- Licence : LICENCE.md place les données d'exemple écrites dans le code des activités sous CC BY-NC-SA (point 10).

## 0.19 alpha · 6 octobre 2026

Version de corrections, sans nouvelle notion. Elle applique les constats de la relecture globale de la 0.18 qui ne dépendaient pas d'une décision de l'auteur. Les 15 points « À trancher » du document de relecture attendent sa réponse et ne sont pas appliqués.

- Ce qui était faux :
  - l'écart-type divise par n dans « Faire parler les données », comme dans le reste du glossaire, et les bornes du récapitulatif musical correspondent exactement aux jours en couleur ;
  - « Mesurer deux fois » compte bien un écart d'exactement 1 point ;
  - le thermomètre n'accepte plus un « double » approximatif, et l'on voit qu'il reste 0,15 K à −273 °C (deux décimales sous 10 K) ;
  - le premier quartile de 50 temps est le 13e temps, la règle des 68 / 95 / 99,7 % est dite « sous une loi normale », et le mode n'est le seul indice possible que pour une variable nominale ;
  - le mot « modèle » a disparu au sens statistique.
- Ce qui ne marchait pas :
  - les défis de « Quelques notes » ne se cochent plus avec une série toute prête ;
  - le graphique des temps de réaction n'a plus de faux pic à 1 500 ms (les temps plus longs restent dans les calculs et sont signalés), et son bilan ne parle de temps lents que s'il y en a ;
  - un test commencé n'est plus effacé sans prévenir et reprend après un rechargement ; le bouton Retour ramène à la position de lecture ; une adresse comme `#loi-normale/s-3` ouvre la bonne partie ;
  - la recherche trouve « l'écart-type », les pluriels et les petites fautes de frappe ;
  - sur téléphone, le menu des parties se ferme au défilement, et le tableau du thermomètre tient à 390 px.
- Espace « Testez vos connaissances » : un test arrêté ou de moins de 5 questions ne donne plus de note sur 20 ; la reprise des questions ratées compte les questions rattrapées ; l'écran de choix rappelle le dernier test. Les questions trop proches portent une famille (sommeil, lien et cause, dispersion, valeur extrême, règle des 68 %), et un test mélangé n'en tire qu'une par famille. Trois questions nouvelles ou réécrites (deux dans « Faire parler les données », une dans « La loi normale »).
- Accessibilité : clavier et lecteurs d'écran dans la recherche, le menu et la galerie ; bouton « Aller au contenu » ; cibles tactiles d'au moins 40 px ; titres de « Coder une variable qualitative » remis au bon niveau.
- L'activité « Comparer les trois conditions » de « Graphiques pour les variables quantitatives » s'appelle maintenant « Trois groupes, trois graphiques », pour ne plus se confondre avec la notion « Comparer plusieurs conditions ».
- Construction : `build.py` refuse un `data-config` mal formé ou une activité inconnue. La documentation technique explique les familles de questions et les liens vers une partie.
- Remis à plus tard : l'uniformisation des apostrophes dans les fichiers sources.

## 0.18 alpha · 5 octobre 2026

- Nouvelle notion « Comparer plusieurs conditions » (chapitre 4), qui termine le jalon 4 :
  - « L'essentiel » se manipule. Les trois groupes de l'étude sur la musique deviennent des barres de moyennes. On ajoute les barres d'erreur (± 1 écart-type), puis un point par participant : les groupes se chevauchent largement, et 7 participants du rock ont été plus rapides que la moyenne du classique. Ensuite, un temps retapé avec un zéro de trop (5 230 ms au lieu de 523) fait grimper la moyenne et l'écart-type, et les points montrent tout de suite d'où vient le problème ;
  - « Erreur ou valeur atypique ? » : cinq valeurs surprenantes à corriger ou à garder ;
  - « Avant les tests » : forme en cloche et dispersions comparables dans chaque groupe, avec la dispersion du rock que l'on resserre ou que l'on étale ;
  - « Dans la vie de tous les jours » : un titre de presse sur le petit-déjeuner et les notes. Les deux groupes se chevauchent largement, et le texte rappelle qu'une différence de moyennes ne prouve pas une cause ;
  - 8 questions dans l'espace « Testez vos connaissances » (120 en tout).
- Précisions par rapport au glossaire : les barres d'erreur montrent ici l'écart-type seul (l'erreur standard viendra avec les tests) ; on distingue l'erreur de saisie, que l'on corrige, de la valeur atypique, que l'on garde et que l'on signale ; les conditions des tests sont dites simplement (forme en cloche dans chaque groupe, dispersions comparables).

## 0.17 alpha · 4 octobre 2026

- Nouvelle notion « Graphiques pour les variables quantitatives » (chapitre 4) :
  - « L'essentiel » se manipule. Les temps de réaction de 100 participants tombent dans leurs classes et deviennent un histogramme. Un curseur règle la largeur des classes (trop étroites, le graphique est hérissé ; trop larges, la forme disparaît), et une bascule ajoute le polygone de fréquences. Ensuite, on construit une boîte à moustaches en six étapes, de la médiane jusqu'à la valeur atypique, avec l'histogramme de la même série au-dessus ;
  - « Associez histogrammes et boîtes » : quatre séries de notes à apparier avec leur boîte ;
  - « Comparer les trois conditions » : l'étude sur la musique, avec les moyennes et écarts-types du tableau du glossaire, vue en histogrammes superposés, en polygones puis en boîtes côte à côte ;
  - « Quelle tendance ? » : six nuages de points à classer (il monte, il descend, pas de lien visible) ;
  - « Dans la vie de tous les jours » : un nuage téléphone le soir et sommeil, où l'on place son propre point. Le texte rappelle qu'une corrélation n'est pas une cause ;
  - 8 questions dans l'espace « Testez vos connaissances » (112 en tout).
- Précisions par rapport au glossaire : les classes sont de la forme [a ; b[, le polygone relie le milieu du haut des barres et se ferme à 0, et les moustaches suivent la règle de 1,5 écart interquartile (la variante minimum-maximum est signalée).

## 0.16 alpha · 4 octobre 2026

- Nouvelle notion « Graphiques pour les variables qualitatives » (chapitre 4) :
  - « L'essentiel » se manipule. Les 30 réponses d'un TD à « Comment venez-vous à la fac ? » arrivent en vrac, se rangent en piles puis deviennent des barres. On passe des effectifs aux pourcentages et l'on trie les barres. Ensuite, les réponses de toute la promo passent des barres au camembert : le tram et le bus, presque à égalité, se départagent sans peine sur les barres et difficilement sur les secteurs. On règle aussi le nombre de parts, et toucher une part montre son angle (proportion × 360°) ;
  - « Remettez les barres dans l'ordre » : les niveaux de concentration de l'étude sur la musique arrivent par ordre alphabétique, et on les remet dans l'ordre pour voir la progression, puis on compare avec le groupe rock ;
  - « Effectifs ou pourcentages ? » : deux filières de 300 et 80 étudiants, où les effectifs trompent et les pourcentages rétablissent la comparaison ;
  - « À l'œil » : trouver le plus vite possible la plus grande part, tantôt sur des secteurs, tantôt sur des barres ;
  - « Dans la vie de tous les jours » : un sondage à plusieurs réponses possibles sur les réseaux sociaux. Mis en camembert, il faudrait 2,27 tours de cercle ;
  - 8 questions dans l'espace « Testez vos connaissances » (104 en tout).
- Tous les effectifs de la notion sont inventés et signalés comme tels.

## 0.15 alpha · 4 octobre 2026

- Nouvelle notion « Pourquoi représenter les données » (chapitre 4), qui ouvre le jalon 4 :
  - « L'essentiel » se manipule. Quatre groupes de 40 temps de réaction ont exactement la même moyenne (500 ms) et le même écart-type (80 ms), mais des formes très différentes : en cloche, en deux paquets, étirée, plate. On passe d'un groupe à l'autre et les points glissent pendant que les indices ne bougent pas. Ensuite, le tableau de l'étude sur la musique se transforme en graphique, et deux questions font sentir ce que chacun montre ou perd ;
  - « Une phrase, un tableau ou un graphique ? » : un jeu de tri de huit situations ;
  - « Réparez le graphique » : on touche les défauts d'un graphique mal fait et l'on nomme le critère qu'il ne respecte pas (clair, pertinent, sans redondance) ;
  - « Quel graphique choisir ? » : un petit assistant qui conseille un graphique selon le type de variable et ce que l'on veut montrer ;
  - « Dans la vie de tous les jours » : un graphique trompeur sur le prix du café, dont on règle le début de l'axe. L'œil voit « × 3 » quand le prix n'a pris que 5 % ;
  - 8 questions dans l'espace « Testez vos connaissances » (96 en tout).
- Règle suivie désormais : quand le glossaire simplifie, l'appli prend la version mathématiquement juste et l'écart est signalé.

## 0.14 alpha · 3 octobre 2026

- Nouvelle notion « La loi normale » (chapitre 3), qui termine le jalon 3 :
  - « L'essentiel » se manipule. On lâche des billes sur une planche de Galton, une à une ou par cent, pour voir la cloche se former et la courbe suivre les piles. Ensuite, une cloche réglable (QI, taille ou sommeil) : la moyenne la déplace, l'écart-type l'étale, et l'on affiche la bande à 1, 2 ou 3 écarts-types (68, 95 et 99,7 %) ;
  - « En cloche ou pas ? » : six histogrammes à juger (tailles, temps de réaction, QI, notes d'un examen trop facile, trajets à pied ou en bus, sommeil) ;
  - « Délimitez la zone » : on fait glisser deux bornes sous la cloche des QI et l'on lit la part comprise entre elles, avec cinq défis ;
  - « Dans la vie de tous les jours » : un magasin choisit les pointures à commander pour servir 68, 95 ou 99,7 % de ses clientes ;
  - 8 questions dans l'espace « Testez vos connaissances » (88 en tout).
- Les pourcentages lus sous la cloche s'affichent avec une décimale en dessous de 10 % (2,3 % au-dessus d'un QI de 130).

## 0.13 alpha · 3 octobre 2026

- Nouvelle notion « Variance et écart-type » (chapitre 3) :
  - « L'essentiel » se manipule. Sur les heures de sommeil de 6 étudiants, on suit cinq étapes : la moyenne, les écarts (dont la somme fait 0), les écarts mis au carré et dessinés comme de vrais carrés, la variance comme carré moyen, puis l'écart-type comme côté de ce carré. On fait ensuite glisser les notes de la notion précédente pour voir l'écart-type grimper quand une note devient extrême, alors que l'écart interquartile ne bouge pas ;
  - « Calculez vous-même » : de petites séries à calculer, avec des indices qui reconnaissent les erreurs courantes ;
  - « Estimez l'écart-type » : régler à l'œil une bande sur quatre séries, puis découvrir la vraie valeur ;
  - « Dans la vie de tous les jours » : un 14 dans deux amphis de même moyenne (11), mais d'écart-type 1,5 et 4. On voit combien d'étudiants ont fait mieux ;
  - 8 questions dans l'espace « Testez vos connaissances » (80 en tout).
- Comme dans le glossaire, la variance divise par le nombre de valeurs. Une phrase signale que les logiciels divisent souvent par ce nombre moins un.

## 0.12 alpha · 3 octobre 2026

- Nouvelle notion « Étendue, quartiles et écart interquartile » (chapitre 3) :
  - « L'essentiel » se manipule. Les notes de 12 étudiants sont rangées puis coupées en cinq étapes (étendue, médiane, quartiles, écart interquartile), avec un bouton pour passer à 11 étudiants. Ensuite, on fait glisser une note jusqu'à 0 et l'on voit lequel des deux indices bouge ;
  - « Calculez vous-même » : de petites séries à calculer à la main, avec un indice à la première erreur et la solution détaillée ;
  - « Quel indice bouge ? » : un jeu de tri de huit situations ;
  - « Dans la vie de tous les jours » : le bus et le vélo ont le même temps médian, mais pas la même dispersion. On règle l'heure de départ et l'on compte les retards ;
  - 8 questions dans l'espace « Testez vos connaissances » (72 en tout).
- « Coder une variable qualitative » allégée, sans rien retirer des notions : textes plus courts, messages des activités en une ou deux phrases, « À retenir » en quatre points, tableau des numéros à l'horizontale.
- Le contenu prend plus de place en largeur sur tout le site (page jusqu'à 1 600 px, lignes de texte plus longues, menu latéral plus étroit).
- Licence : textes et questions sous CC BY-NC-SA 4.0, code sous MIT (fichier `LICENCE.md`). L'ORCID de l'auteur apparaît dans le pied de page.
- Nouvelles pages, accessibles depuis le pied de page et la recherche :
  - « À propos » : le projet, l'auteur, les deux licences, et comment citer le glossaire ;
  - « Mentions légales et confidentialité » : un modèle à compléter et à faire relire, avec la liste de ce que le glossaire garde sur l'appareil et un bouton pour tout effacer ;
  - « Contact » : un formulaire qui ouvre la messagerie de l'étudiant avec le message prêt (objet, notion concernée, version). Un lien « Écrire à l'auteur » en bas de chaque notion y mène, la notion déjà choisie.
- Sur téléphone, le menu des parties, une fois ouvert, ne laisse plus transparaître le texte en dessous.

## 0.11 alpha · 3 octobre 2026

- Nouvel espace « Testez vos connaissances », à part des notions :
  - on choisit ses notions et le nombre de questions (5, 10, 20 ou toutes), et les questions sont tirées à tour de rôle dans chaque notion ;
  - 64 questions, 8 par notion. Les 3 questions de chaque ancienne section « Vérifiez votre compréhension » y sont reprises, et 5 nouvelles s'y ajoutent ;
  - après chaque réponse, une explication. En cas d'erreur, un petit rappel de la notion et un exemple de la vie de tous les jours, avec un lien pour revoir la notion ;
  - à la fin, une note sur 20, le détail notion par notion, les questions ratées à rouvrir, et un bouton pour refaire seulement celles-là ;
  - on y accède par le bouton « S'entraîner » de la barre, le menu des chapitres, la recherche, le sommaire, et une carte « Testez-vous sur cette notion » à la fin de chaque notion.
- La section « Vérifiez votre compréhension » disparaît des notions.
- Le sommaire est rangé en rubriques (« Les notions », « S'entraîner »), pour accueillir d'autres modules plus tard. Chaque chapitre a sa couleur, reprise dans le menu et en tête de ses notions. L'entraînement est en vert.
- Thème clair adouci : fond et panneaux gris bleuté au lieu de blanc, textes secondaires un peu plus foncés.
- Nouvelle notion « Coder une variable qualitative » (chapitre 2), qui termine le chapitre :
  - « L'essentiel » se manipule. On numérote la couleur des yeux de dix participants et l'on voit la « moyenne » changer à chaque numérotation, puis on passe aux indicatrices, dont la moyenne est une proportion. On corrige ensuite le codage par ordre alphabétique d'une satisfaction faible, moyenne ou élevée ;
  - « Codez vous-même » : un petit tableur à remplir, par rang pour le niveau d'anglais et en indicatrices pour la filière ;
  - « Quel codage ? » : un jeu de tri de dix variables ;
  - « Dans la vie de tous les jours » : un questionnaire en ligne dont le tableur calcule une « moyenne du transport » qui ne veut rien dire, puis le même tableur bien codé ;
  - « À retenir », avec trois fiches (nominale, ordinale, quantitative).
- « Types de variables et échelles de mesure » : l'explication sur l'année de naissance ne parle plus d'« an 0 » (notre calendrier n'en a pas).

## 0.10.1 alpha · 3 octobre 2026

- « Types de variables et échelles de mesure » : dans le tableau récapitulatif, « Discrète » n'est plus une ligne sous l'échelle de rapport. Une courte note sous le tableau en fait une question à part (le nombre d'erreurs est discret, le temps de réaction continu, et les deux sont sur une échelle de rapport). Choix de l'auteur.

## 0.10 alpha · 3 octobre 2026

- Nouvelle notion « Types de variables et échelles de mesure » (chapitre 2), à partir du texte du glossaire :
  - « L'essentiel » se manipule. L'escalier des quatre échelles (nominale, ordinale, intervalle, rapport) ajoute une question à chaque marche, et chaque marche se montre en action : mélanger les groupes sanguins, placer « modérée » entre faible et sévère, déplacer le zéro sous deux températures, comparer deux temps de réaction. Un compteur d'erreurs face au temps qui s'écoule montre la différence entre discrète et continue ;
  - « Celsius ou Kelvin ? » : deux thermomètres et quatre défis, dont « deux fois plus chaud que 10 °C » (il faut monter à 293 °C) ;
  - « Quelle échelle ? » : un jeu de tri de dix variables ;
  - « Musique et concentration » : on donne son type à chaque colonne du tableau de l'étude décrite dans le glossaire ;
  - « Dans la vie de tous les jours » : la fiche d'un restaurant dans une appli de livraison, où chaque information a son échelle, avec des « lunettes de statisticien » pour tout voir d'un coup ;
  - « À retenir » avec le tableau récapitulatif, et trois questions de compréhension.
- « Variables dépendantes et indépendantes » :
  - « L'essentiel » devient interactif : une flèche à retourner pour voir ce qui dépend de quoi (quatre exemples), les variables de la réussite à l'université qui changent de rôle selon la question posée, et deux cartes à essayer (choisir la condition d'un participant, tenter de changer son âge) ;
  - « Faites l'expérience » : des formes vertes se glissent parmi les distracteurs. Seul le rond vert du milieu compte, et les résultats disent combien de fois on a touché trop tôt dans chaque condition ;
  - un point de plus dans « À retenir » : le rôle d'une variable dépend de la question posée.

## 0.9 alpha · 2 octobre 2026

- Nouvelle notion « Variables dépendantes et indépendantes » (chapitre 2), à partir du texte du glossaire :
  - la VD et la VI, un schéma sur la réussite à l'université (heures d'étude, pédagogie, niveau socio-économique, puis la note finale), et la différence entre VI provoquée et VI invoquée, avec la prudence qu'impose une VI invoquée ;
  - « Faites l'expérience » : l'étudiant passe lui-même un petit test de temps de réaction, avec et sans formes qui clignotent autour du rond, puis voit ses deux moyennes. La distraction est la VI, son temps de réaction la VD ;
  - « Où est la VD ? » : six hypothèses de recherche, il faut toucher la variable que l'on cherche à expliquer ;
  - « Quel rôle pour cette variable ? » : un jeu de tri en VD, VI provoquée ou VI invoquée (neuf variables) ;
  - « La batterie du téléphone » : on règle la luminosité (VI provoquée) et l'on voit l'autonomie (VD) changer, puis on compare avec le téléphone neuf de Léa, à luminosité égale, pour voir pourquoi l'âge (VI invoquée) demande une conclusion prudente ;
  - « À retenir » et trois questions de compréhension.

## 0.8.1 alpha · 2 octobre 2026

- Toutes les pages sont plus aérées : plus d'espace entre les parties, entre les paragraphes et les blocs, et à l'intérieur des graphiques interactifs. C'est la mise en page retenue pour la suite.
- « La qualité d'une mesure » : les cinq familles de données s'ouvrent quand on les touche, avec un exemple pour mesurer l'anxiété (le questionnaire GAD-7 rempli par une participante imaginaire, un Stroop émotionnel, une grille d'observation, une grille d'entretien avec un extrait catégorisé, le rythme cardiaque pendant un discours).
- « Trop peu de climatosceptiques » : un bouton « Remettre à zéro » efface les études accumulées.
- « Goûter la soupe » : on peut maintenant « Remuer un peu ». Le sel reste surtout en bas à gauche, et le goût dépend de l'endroit où l'on plonge la cuillère.

## 0.8 alpha · 2 octobre 2026

- Nouvelle notion « La qualité d'une mesure » (chapitre 2), à partir du texte du glossaire :
  - l'opérationnalisation, avec la chaîne « le concept, l'outil de mesure, les données » (l'anxiété mesurée par un questionnaire de 20 questions), les cinq grandes familles de données en psychologie, puis les deux qualités d'une mesure, la validité et la fidélité ;
  - « Viser la cible » : on règle la validité et la fidélité d'un outil, on mesure dix fois la même personne et l'on voit où tombent les mesures, avec un exemple concret pour chacun des quatre cas ;
  - « Mesurer deux fois » : vingt participants (simulés) passent la même mesure d'anxiété deux lundis de suite. Avec le questionnaire, les lignes restent à plat. Avec une seule question, elles partent dans tous les sens ;
  - un jeu de tri « Validité ou fidélité ? » (huit situations) ;
  - « La montre qui compte les pas » : on compose sa journée et l'on compare le nombre de pas avec l'activité physique réelle. La montre est fidèle, mais elle ignore le vélo et compte des pas pendant un concert ;
  - l'exemple de la double correction des copies, « À retenir » et trois questions de compréhension.

## 0.7.1 alpha · 2 octobre 2026

- « Population et échantillon » : les cartes « Échantillon représentatif » et « Échantillon biaisé » ont maintenant une coche verte et un panneau attention, pour ne plus ressembler aux points colorés des exemples.
- « Tirer un échantillon » : un bouton « Remettre à zéro » efface les tirages accumulés sur la bande.

## 0.7 alpha · 2 octobre 2026

- Nouvelle notion « Population et échantillon » (chapitre 2), à partir du texte du glossaire :
  - les trois mots à connaître (unité statistique, population, échantillon) avec l'exemple de l'application mobile, un schéma « on tire un échantillon, on généralise les résultats », et la différence entre un échantillon représentatif et un échantillon biaisé ;
  - « Tirer un échantillon » : 1 000 utilisateurs d'une appli (simulés), en trois tranches d'âge. On recrute 10, 50 ou 200 personnes au hasard, dans un amphi ou au téléphone fixe, et l'on voit les personnes choisies rejoindre l'échantillon. Sa composition et son temps moyen sur l'appli sont comparés à ceux de la population, et chaque tirage s'ajoute sur une bande ;
  - « Trop peu de climatosceptiques » : l'exemple des 85 %. On compare un recrutement « tout venant » (environ 15 climatosceptiques sur 100) à un recrutement par quotas (50 et 50), et l'on refait l'étude pour voir la moyenne du petit groupe bouger ;
  - un jeu de tri « Représentatif ou biaisé ? » (huit façons de recruter) ;
  - « Goûter la soupe » : le sel est au fond de la casserole, on goûte une cuillère où l'on veut, puis on remue et l'on goûte à nouveau ;
  - « À retenir » et trois questions de compréhension.

## 0.6 alpha · 2 octobre 2026

- Page encore plus large sur ordinateur (1400 pixels au lieu de 1240), avec un menu latéral un peu plus large lui aussi.
- En faisant défiler, le contenu s'efface sous la barre du haut au lieu de passer derrière elle. Sur téléphone, il s'efface sous le menu de la notion.
- « Une année d'écoute » se regarde maintenant de trois façons. Le calendrier, une vue « jour après jour » (une barre par jour, avec la ligne de la moyenne) et une vue « répartition » (un point par jour, empilés selon le temps d'écoute). Les cartes du récapitulatif mettent en évidence les jours concernés dans chacune des trois vues, et la bande d'un écart-type apparaît avec la carte « Dispersion ».

## 0.5 alpha · 2 octobre 2026

- Page plus large sur ordinateur : la zone de contenu passe de 1040 à 1240 pixels, et le texte des paragraphes reste sur des lignes faciles à lire.
- Défilement fluide : le fond ne s'anime plus en continu, et l'effet de verre flouté est réservé au bandeau, à la recherche et au menu replié du téléphone. La page tient maintenant 60 images par seconde au lieu d'une vingtaine.
- Nouvelle notion « Faire parler les données » (chapitre 1) :
  - les cinq usages des statistiques du glossaire (décompter, résumer, décrire la dispersion, tester, modéliser), présentés en escalier, les deux derniers marqués « plus tard » ;
  - « Faire parler 600 élèves » : 600 scores de fluence verbale (simulés) qui se réorganisent à chaque usage. Un mur de nombres, puis les élèves comptés par classe, puis empilés selon leur score avec la moyenne, puis la bande d'un écart-type. Chaque point ouvre la fiche de l'élève (ses dix mesures), et les phrases que l'on peut tirer des données s'ajoutent au fil des étapes ;
  - un jeu de tri : dix questions de recherche à rattacher au bon usage des statistiques ;
  - « Une année d'écoute » : le calendrier de 365 jours d'écoute de musique (simulés), et un récapitulatif façon appli de musique (jours d'écoute, moyenne, écart-type, style le plus fréquent) qui met en évidence les jours concernés ;
  - « À retenir » et trois questions de compréhension.
- Le jeu de tri accepte maintenant ses propres messages de fin et le mot « Question » au lieu de « Situation ».

## 0.4 alpha · 2 octobre 2026

- « Les cinq étapes d'une recherche » : le schéma en boucle et le texte de l'étape choisie forment maintenant une seule carte, sans espace vide sous le schéma. Le titre et la définition de l'étape s'affichent à côté du schéma, l'exemple et le rôle des statistiques en dessous.
- Chaque type de partie a son icône et sa couleur, dans le titre et dans le menu latéral : L'essentiel (livre, bleu), À vous de manipuler (curseurs, rose), Dans la vie de tous les jours (tasse, ambre), À retenir (marque-page, violet), Vérifiez votre compréhension (coche, vert). Sur téléphone, la pastille du menu replié prend la couleur de la partie en cours.
- Textes réécrits dans un français plus naturel, dans les deux notions et dans les activités, avec moins de phrases construites autour de deux-points.

## 0.3 alpha · 2 octobre 2026

- Bandeau : bouton pour passer du thème clair au thème sombre (et inversement). Le choix est retenu d'une visite à l'autre.
- « À vous de manipuler » : le bouton « Essayer un autre graphique » devient un menu déroulant « Choisir un graphique » (ou « Choisir une activité ») qui liste tous les exemples disponibles.
- Nouvelle notion « Les cinq étapes d'une recherche » (chapitre 1) :
  - un schéma en boucle des cinq étapes, à toucher, avec l'exemple sommeil et stress du glossaire et le rôle des statistiques à chaque étape ;
  - une mini-recherche guidée : écouter des étudiants, choisir la bonne question, recueillir des données (10, 40 ou 150 étudiants, simulées), les analyser en deux graphiques, puis choisir une conclusion prudente ;
  - un jeu pour remettre dans l'ordre les étapes de trois recherches (sommeil et stress, musique et concentration, réseaux sociaux et humeur), en faisant glisser des cartes ;
  - un jeu de tri : dix situations de la vie courante à rattacher à la bonne étape ;
  - « À retenir » et trois questions de compréhension.
- Typographie : plus de retour à la ligne avant « : ; ? ! » ni juste après un guillemet ouvrant.

## 0.2 alpha · 2 octobre 2026

- Accueil simplifié : un titre court puis les cartes des chapitres. Le bloc du haut (recherche, bouton « Continuer », petit graphique) est retiré.
- Bandeau : nouveau menu déroulant « Chapitres » avec toutes les notions.
- Page d'une notion : un menu sur le côté suit la lecture et indique la partie en cours. Sur téléphone, il devient une ligne en haut qui se déplie.
- « À vous de manipuler » : bouton « Essayer un autre graphique ». Le deuxième graphique montre une grande série de temps de réaction (50, 500 ou 5 000 participants) en histogramme, avec un curseur d'asymétrie, des participants très lents à ajouter, et trois défis.
- Le premier graphique accepte maintenant jusqu'à 60 notes (au lieu de 30).
- Numéro de version affiché en bas de page.

## 0.1 alpha · 2 octobre 2026

- Prototype : accueil, recherche, et la notion « Moyenne, médiane et mode » (l'essentiel, graphique à points déplaçables, exemple des salaires, à retenir, quiz).
