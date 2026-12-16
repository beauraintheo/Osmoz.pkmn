# ADR 0004 — Traduire les réponses TCGdex en modèles Osmoz

- Statut — Acceptée
- Date — 2026-12-16

## Contexte

TCGdex appelle une extension `set`. Dans Osmoz, le mot « set » désigne aussi
un objectif de collection. Le fournisseur peut renvoyer un total positif avec
une liste vide, ou une carte sans image. Les écrans doivent interpréter ces cas
de manière cohérente.

## Décision

Valider la réponse avec Zod à la frontière du catalogue, puis la convertir dans
le vocabulaire du [domaine](../produit/collection.md). Les composants manipulent
une extension et des cartes. Les noms et les conventions de l’API restent dans
la couche d’accès aux données.

Vérifier l’identité de l’extension et l’unicité des identifiants de carte.
Conserver l’ordre reçu et les numéros imprimés sous forme de chaînes pour
préserver les zéros initiaux. Distinguer une liste indisponible d’une extension
vide. Une image absente reste compatible avec une carte valide.

## Alternatives écartées

Transmettre les réponses brutes aux composants réduirait le code de conversion,
mais chaque écran devrait connaître les particularités du fournisseur.
Une simple assertion TypeScript laisserait passer les réponses invalides à l’exécution.

## Conséquences

Les règles de validation et de conversion se testent hors ligne. Une évolution
du format externe demande de maintenir les schémas, les transformations et les
exemples de test. L’interface peut distinguer une erreur de chargement, une liste
indisponible et une illustration manquante.
