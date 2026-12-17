# ADR 0003 — Séparer l’import du catalogue de sa consultation

- Statut — Acceptée
- Date — 2026-12-16
- Complétée par — [ADR 0004](0004-livrables-independants.md)

## Contexte

Jusqu’au 15 décembre 2026, le navigateur interrogeait directement TCGdex.
Le catalogue est commun à tous les visiteurs. Une extension peut agréger
plusieurs listes externes et certaines cartes restent valides sans illustration.
Une panne du fournisseur ou une modification de son format ne doit pas rendre
inaccessible une extension déjà importée.

## Décision

Préparer le catalogue avant sa consultation. Le registre associe chaque extension
à une ou plusieurs sources ordonnées. L’importateur valide les réponses à l’entrée
avec Zod et les convertit dans le [vocabulaire OsmozTCG](../produit/collection.md).
Le navigateur valide à son tour le JSON local avant de le mettre en cache.

Le package privé `@osmoztcg/catalog` partage les schémas entre le client et
l’importateur. Le catalogue français utilise un registre unique. L’identifiant de
l’extension suffit pour retrouver sa fiche. La séparation par langue reste une
[piste à évaluer](../poc/multilingue.md).
Chaque extension possède son propre JSON. L’identifiant de carte sert à rapprocher
les imports successifs. Le numéro local reste une chaîne pour conserver les
zéros initiaux et les valeurs non numériques. La perte d’une carte connue bloque
le remplacement de l’extension. Une illustration absente laisse la fiche consultable.

Les images sont stockées séparément et partagées par empreinte de contenu.
Une correction locale prend le pas sur l’image du fournisseur. Le script écrit
les visuels avant de remplacer le JSON de l’extension par renommage. Le navigateur
accède aux fichiers sur la même origine que l’application.

## Alternatives écartées

- **Interroger le fournisseur à chaque consultation** simplifiait la mise en
  ligne initiale, mais rendait l’affichage dépendant de sa disponibilité.
- **Exposer directement les réponses externes** aurait obligé les écrans à
  connaître le format du fournisseur et le découpage de ses listes.
- **Servir le catalogue depuis une base de données et une API dédiée** ajouterait
  un service à exploiter pour des données identiques pour chaque visiteur.

## Conséquences

La consultation reste possible pendant une panne de TCGdex si les fichiers
locaux sont servis. La fraîcheur des données dépend de la dernière synchronisation.
L’import s’effectue extension par extension. Une interruption peut donc laisser
des extensions à des dates de mise à jour différentes.

L’équipe doit conserver les corrections, préparer les fichiers avant déploiement
et surveiller le volume des images inutilisées. Réévaluer le stockage si le coût
des déploiements devient significatif ou si les mises à jour doivent être publiées
indépendamment du site.

[Guide de synchronisation](../catalogue.md) · [Registre des ADR](README.md)
