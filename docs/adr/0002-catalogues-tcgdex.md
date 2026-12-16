# ADR 0002 — Lire le catalogue directement depuis TCGdex

- Statut — Acceptée
- Date — 2026-12-15

## Contexte

Pour afficher une extension française, le navigateur a besoin du nom, de la liste
ordonnée des cartes et de leurs illustrations. TCGdex fournit ces références
dans une seule réponse. La liste ne suffit pas à certifier les versions de chaque carte.

## Décision

Interroger directement l’API REST v2 de TCGdex en français, sans SDK. Précharger
l’extension avec le routeur et partager le résultat via TanStack Query. La clé de
cache distingue la langue, la ressource et l’identifiant. La grille s’appuie sur la
liste de l’extension et charge les images séparément.

## Alternatives écartées

- Répliquer le catalogue côté serveur imposerait de gérer le stockage et la synchronisation.
- Charger toutes les fiches à l’ouverture multiplierait les appels pour des informations
  inutiles à la grille.
- Ajouter PokéAPI fournirait des données sur les espèces sans résoudre le besoin de catalogue.

## Conséquences

Une requête de données suffit à la grille. La disponibilité du fournisseur conditionne
le premier affichage. Les extraits locaux servent aux tests hors ligne.
Une erreur réseau ou serveur peut justifier une nouvelle tentative automatique.
Une réponse invalide ou une erreur client doit être signalée sans relance automatique.

Réexaminer un import serveur si les filtres nécessitent les détails de toutes les
cartes dès l’ouverture ou si la disponibilité du fournisseur devient insuffisante.
La [conversion des réponses](0004-extensions-jcc-physique.md) isole les écrans du format externe.
