# ADR 0004 — Servir le catalogue hors du build du front

- Statut — Acceptée
- Date — 2026-12-17
- Complète — [ADR 0003](0003-catalogue-local.md)

## Contexte

Le catalogue local était écrit dans `public/catalog/`. Vite copie tout `public/`
dans le build : le front embarquait donc les fiches et toutes les images, y compris
celles qui ne sont plus référencées. Pour publier le front seul, la configuration
Vite avait un mode `front` qui désactivait cette copie et réémettait une liste
de fichiers écrite en dur. `pnpm build` produisait aussi son propre index du
catalogue, sans les contrôles de l’export.

## Décision

Écrire le catalogue local dans `catalog.local/catalog/`, hors de `public/`.
Un plugin Vite le sert sous `/catalog/` en développement et en prévisualisation,
avec l’index calculé à la volée. `pnpm build` ne produit que le front.
`pnpm build:catalog` reste le seul producteur du catalogue publié et le seul
à en vérifier le contenu.

## Alternatives écartées

- **Garder le catalogue dans `public/` avec un mode de build dédié** : chaque
  nouveau fichier public devait être ajouté à une liste, sous peine de
  disparaître du livrable sans erreur.
- **Copier le catalogue dans le build du front** : un seul déploiement, mais
  impossible de mettre à jour les données sans republier le site, et des images
  orphelines publiées.

## Conséquences

La configuration Vite n’a plus de mode et `public/` ne contient que des fichiers
du front. Les tests de bout en bout s’appuient sur le catalogue servi par
`pnpm preview`. Un hébergement doit toujours servir les deux livrables sous la
même origine. Revoir ce choix si le catalogue part vers un stockage objet
séparé, qui rendrait le plugin de prévisualisation inutile.
