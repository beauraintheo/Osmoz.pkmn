# Osmoz · Catalogue et sauvegarde

[Fiches produit](README.md) · Catalogue actuel et règles de sauvegarde envisagées

## Catalogue du prototype

Le JCC physique en français est le seul catalogue actif. L’écran de Pokémon 151
utilise le nom, le nombre de cartes et les illustrations fournis par TCGdex.
Une liste annoncée mais indisponible ne signifie pas que le joueur n’a aucune carte.

Voir le [choix du fournisseur](../adr/0002-catalogues-tcgdex.md) et le
[traitement des données manquantes](../adr/0004-extensions-jcc-physique.md).

Vérifier les conditions de réutilisation des visuels avant diffusion publique.
Les images seules ne décrivent pas les effets holographiques.

## Règles de possession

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

Les [questions techniques ouvertes](../ideas.md#catalogue-et-technique) restent à instruire.
