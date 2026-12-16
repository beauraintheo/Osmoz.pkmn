# ADR 0002 — Séparer les domaines métier du front

- Statut — Acceptée
- Date — 2026-12-15

## Contexte

Plusieurs écrans pourront consulter les mêmes cartes. Les versions disponibles
dépendent du catalogue, les exemplaires détenus dépendent du joueur et la
progression dépend des règles de collection. Ces données ont des durées de vie différentes.

## Décision

Regrouper le code par responsabilité métier. Chaque feature expose une API publique
limitée. Les routes orchestrent le chargement, les pages assemblent l’interface et
les composants reçoivent leurs données.

Le catalogue reste indépendant du joueur. L’inventaire porte les quantités par compte
et par version. La collection peut combiner les deux sans introduire de dépendance
inverse. Créer chaque domaine au premier usage.

## Alternatives écartées

Un dossier par type technique disperserait les modifications d’un même domaine.
Une feature unique de collection obligerait les autres écrans à dépendre du suivi
personnel pour consulter une illustration. Une feature par endpoint exposerait
le découpage du fournisseur.

## Conséquences

Un changement de compte peut isoler les inventaires tout en conservant les données
publiques en cache. Les frontières imposent de choisir ce que chaque domaine expose
et de maintenir ses imports publics. Les [conventions du dépôt](../../AGENTS.md)
décrivent le rangement des fichiers et les contrôles associés.
