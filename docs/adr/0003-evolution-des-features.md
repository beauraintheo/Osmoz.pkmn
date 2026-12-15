# ADR 0003 — Découper les features par responsabilité métier

- Statut : accepté
- Date : 2026-12-15

## Contexte

La [feuille de route](../produit/roadmap.md) commence par la consultation
d’une extension. L’ouverture de boosters et les mini-jeux pourront ensuite
réutiliser les mêmes fiches. Le nom `collection` désignait à la fois les
cartes disponibles et la progression personnelle.

Prenons Tropius 001. Ses versions normale et reverse existent pour tous les
joueurs. Un joueur possède deux reverse. Sa normale reste manquante. Ces
trois informations changent pour des raisons différentes.

## Décision

| Feature      | Responsabilité                                                             | Première utilisation                 |
| ------------ | -------------------------------------------------------------------------- | ------------------------------------ |
| `catalog`    | Décrire les extensions, les cartes et leurs versions disponibles.          | Consultation de Nuit Noire.          |
| `collection` | Présenter les cartes, calculer les manquantes, les paliers et la médaille. | Grille et fiche, puis progression.   |
| `inventory`  | Suivre les quantités détenues par version et par joueur.                   | Premier inventaire de démonstration. |

Seul `catalog` est nécessaire aujourd’hui. Cette décision remplace
l’emplacement `src/features/collection` prévu par l’[ADR 0002](0002-catalogues-tcgdex.md).
Ses règles de validation, de cache et d’identité restent applicables.

### Organisation interne

Commencer à plat. Quand deux ressources ont leurs propres requêtes, validations
et transformations, les regrouper par ressource. Cette organisation complète
l’[ADR 0001](0001-fondations-du-front.md). Elle reste facultative pour les
petites features.

Dans `catalog`, `sets/` charge la liste ordonnée et `cards/` charge une fiche.
Chaque dossier contient ses schémas, ses transformations, ses requêtes et
leurs tests. La racine partage le modèle de l’extension et le résumé de carte
dans `catalog.ts`, les clés dans `queryKeys.ts` et le transport dans
`tcgdexClient.ts`. Un seul `index.ts` expose les deux fabriques de requêtes
et l’extension pilote via `@/features/catalog`.

### Évolutions

- La route précharge l’extension. La page de collection passe cette extension
  validée et l’identifiant sélectionné à la requête de détail.
- Les quantités du joueur restent séparées du cache public. L’inventaire
  référence chaque version par son identité stable. Un changement de compte
  doit isoler les inventaires tout en préservant les fiches communes.
- L’ouverture pourra lire les fiches et actualiser l’inventaire sans importer
  la page de collection. Un mini-jeu qui utilise les illustrations dépendra
  uniquement du catalogue pour ces données.

## Alternatives écartées

Tout placer dans `collection` couplerait les usages du catalogue au suivi
personnel. Créer une feature par endpoint exposerait les détails de TCGdex
aux consommateurs et disperserait les types communs.

## Conséquences

Les consommateurs disposent d’un point d’entrée stable si le fournisseur
change. Le découpage ajoute des fichiers et impose de maintenir les modèles
partagés à la racine. Aucune nouvelle dépendance ni requête réseau n’est
nécessaire pour cette réorganisation.
