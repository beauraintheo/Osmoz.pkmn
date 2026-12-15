# Osmoz · Catalogue et sauvegarde

[Brouillons et ordre de relecture](README.md) · Proposition à discuter

## Sources à éprouver dès le premier prototype

- [TCGdex](https://tcgdex.dev/fr/tcg-pocket) documente le JCC et Pocket.
  Pour Pocket, examiner la [liste Pocket en français](https://api.tcgdex.net/v2/fr/series/tcgp)
  et [l’extension A1](https://api.tcgdex.net/v2/fr/sets/A1). Vérifier sur les
  fiches les identifiants, les raretés, les boosters et les images françaises.
  Les [images](https://tcgdex.dev/fr/assets) ne suffisent pas à établir les
  effets holographiques disponibles. Prototyper le reflet séparément.
- [PokéAPI](https://pokeapi.co/how-tos/pokemon) complète les données d’espèce.
  Utiliser un identifiant Pokédex lorsqu’il est disponible. Prévoir les cartes
  Dresseur sans espèce et les cartes associées à plusieurs Pokémon.
- Valider les réponses avec Zod dans les requêtes TanStack Query. Garder des
  identifiants stables par catalogue, extension et carte. Distinguer les
  données du catalogue, les règles de tirage Osmoz et les exemplaires acquis.
  Prévoir une image absente et une indisponibilité du fournisseur.

La documentation a été consultée. Les réponses réelles et la couverture des
images restent à tester. Vérifier les conditions de réutilisation des visuels
avant diffusion publique.

## Livrable du premier prototype

Pour les [tickets du prototype](tickets-collection.md), importer une extension réelle et comparer son contenu à une liste de référence.
ME5 est une candidate à vérifier. Produire un relevé des écarts pour les numéros,
les secrètes, les finitions reverse, les promotions, les images et les identifiants d’espèces disponibles. Différer les appels à PokéAPI.
Une finition inconnue ne doit pas être interprétée comme inexistante.

Distinguer le numéro de carte, la finition et la quantité détenue. Conserver
la version du catalogue utilisée pour les compteurs. Une carte ne devient pas
un doublon recyclable parce qu’on possède déjà une autre finition.

## Données pour les objectifs et succès futurs

Conserver séparément extension, numéro, version et quantité. Identifier les
exclusivités et estampilles même si leur numéro et leur finition coïncident.
Relier explicitement les promos et trophées à leurs extensions.
Vérifier la disponibilité des crédits d’artiste, des blocs, des générations
et des listes régionales avant de proposer les objectifs correspondants.

Pour chaque objectif, conserver sa liste de référence et les critères de
validation. Enregistrer les succès datés par compte et objectif. Une ouverture
peut en valider plusieurs. Son rejeu ne doit jamais dupliquer les récompenses.

## Sauvegarde liée au compte

La connexion précède toute partie. Le serveur rattache au compte les scores,
défis, boosters, exemplaires, succès et préférences synchronisées. La gestion
d’un profil invité et la fusion de sauvegardes sortent du périmètre.

Pour une ouverture, vérifier le solde, enregistrer le débit et les cartes
ensemble, puis retourner le résultat conservé en cas de nouvelle tentative.
Tester une coupure, deux appareils utilisant le dernier booster et un changement
de compte sur le même navigateur. Vérifier la reprise sur un second appareil.

Si les monnaies et objets sont retenus, conserver les mouvements de chaque
solde, la version des règles de tirage et les effets actifs lors de l’ouverture.
Le recyclage doit retirer les exemplaires et créditer la poussière ensemble.

Le fournisseur d’authentification, le stockage et la stratégie de mise à jour
du catalogue restent à choisir dans les [ADR](../adr/README.md).
