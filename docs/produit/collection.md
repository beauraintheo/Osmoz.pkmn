# OsmozTCG · Collection et complétion

[Fiches produit](README.md) · Règle de comptage corrigée le 15 décembre 2026

## Vocabulaire du catalogue

Le catalogue décrit les cartes et leurs versions. La collection personnelle
indique quels exemplaires le joueur détient. Une extension peut regrouper
plusieurs listes provenant du fournisseur.

| Terme     | Sens dans OsmozTCG                                    | Code        | TCGdex     |
| --------- | ----------------------------------------------------- | ----------- | ---------- |
| Bloc      | Ensemble d’extensions, par exemple Écarlate et Violet | `Series`    | `serie`    |
| Extension | Ensemble de cartes numérotées, par exemple 151        | `Expansion` | `set`      |
| Carte     | Entrée identifiée au sein d’une extension             | `Card`      | `card`     |
| Version   | Édition précise d’une carte, par exemple sa reverse   | `Variant`   | `variants` |

Ce tableau fixe les termes à employer, y compris pour les concepts futurs.
« Set » désigne un objectif de collection dans l’interface. Les catalogues
physique et Pocket peuvent proposer des versions différentes.

## Cinq paliers pour une extension

Les noms des paliers sont provisoires. Chaque palier a son propre 100 %.
Dans OsmozTCG, la reverse est une catégorie de tirage distincte. Elle remplit
uniquement sa case reverse. La version normale ne remplit que sa propre case.
La rareté de tirage et la version détenue doivent pouvoir être distinguées.

Exemple fictif avec 198 numéros standard, 27 secrètes, 120 reverse existantes,
8 promotions ou exclusivités et 2 cartes de compétition supplémentaires.

| Palier                              | Condition cumulative                                                                                         | Objectif de l’exemple |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------- |
| Set                                 | Version de référence de chaque numéro de 1/198 à 198/198.                                                    | 198 numéros           |
| Full set                            | Ajouter les versions de référence des secrètes jusqu’à 225/198.                                              | 225 numéros           |
| Complete set                        | Réunir les 225 versions de référence et chaque reverse effectivement produite.                               | 345 versions          |
| Master set                          | Ajouter les promos et exclusivités liées à l’extension, dont les variantes holo et exclusivités de decks.    | 353 versions          |
| True Master set ou Grand Master set | Ajouter les cartes trophées et de compétition associées, y compris les estampilles de classement distinctes. | 355 versions          |

True et Grand désignent le même palier. Chaque version n’est comptée qu’une
fois par objectif, même si elle est à la fois promotionnelle et exclusive.

## Grille de vérification

Les lignes sont cumulatives. Au départ, le joueur possède toutes les versions
de référence et reverse du Complete set sauf les deux versions du numéro 42.

| État après le tirage         | Set     | Full set | Complete set | Master set | Grand Master set |
| ---------------------------- | ------- | -------- | ------------ | ---------- | ---------------- |
| Avant le tirage              | 197/198 | 224/225  | 343/345      | 343/353    | 343/355          |
| 42 reverse                   | 197/198 | 224/225  | 344/345      | 344/353    | 344/355          |
| Deuxième 42 reverse          | 197/198 | 224/225  | 344/345      | 344/353    | 344/355          |
| 42 de référence              | 198/198 | 225/225  | 345/345      | 345/353    | 345/355          |
| Les 8 promos et exclusivités | 198/198 | 225/225  | 345/345      | 353/353    | 353/355          |
| Les 2 trophées               | 198/198 | 225/225  | 345/345      | 353/353    | 355/355          |

Le 42 reverse complète les 120 reverse. Le 42 de référence reste manquant.
Sa découverte ultérieure termine ici les trois premiers paliers en même temps.
Seule la deuxième copie d’une version identique est un doublon.

## Autres termes du glossaire

| Terme        | Sens retenu                                                                                                     | Usage envisagé                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Play set     | Réunir le maximum d’exemplaires jouables, avec quatre copies par carte dans l’exemple.                          | Facultatif. Définir les règles du format et les copies protégées avant d’activer cet objectif. |
| Gradable set | Collection physique dont toutes les cartes sont aptes à la notation, avec une moyenne attendue supérieure à 8.  | Vocabulaire de référence, sans compteur numérique prévu.                                       |
| Binder set   | Collection physique dont les cartes présentent bien en classeur, indépendamment de leur aptitude à la notation. | Vocabulaire de référence, sans compteur numérique prévu.                                       |
| Pokédex Set  | Une carte par espèce pour une liste donnée, toutes extensions confondues ou premières apparitions uniquement.   | Commencer par une génération, par exemple les numéros 1 à 151.                                 |

## Objectifs de collection

Les [collections transversales](../ideas.md#collections-transversales) restent à étudier.

Pour chaque objectif publié, figer la liste, indiquer comment obtenir chaque
élément gratuitement et préserver les succès acquis. Une nouvelle promo peut
alimenter une nouvelle édition du défi sans retirer un 100 % déjà obtenu.
Une liste inconnue ou vide ne déclenche aucun succès.

## Médaille d’extension

Inspirée des badges de profil Steam, une médaille résume le dernier palier
atteint sur chaque extension. Exemple fictif après le 42 de référence dans la grille
ci-dessus — « Complete set obtenu · Master set 345/353 ». Avant le premier
palier, afficher le compteur seul. Au dernier, afficher la médaille et le total.

La médaille reflète l’inventaire. Aucun succès ni gain n’est nécessaire à son
affichage. Les noms et les visuels restent ouverts. Les essais sur inventaires simulés figurent
dans la [feuille de route](../roadmap.md).
