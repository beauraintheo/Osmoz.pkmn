# Osmoz

Osmoz est une application web de collection de cartes Pokémon. Le prototype
affiche les cartes d’une extension du JCC physique en français. Le catalogue
peut contenir plusieurs extensions, chacune importée indépendamment.

[Documentation](docs/README.md) · [Bilan](docs/bilan.md) · [Guide du catalogue](docs/catalogue.md) · [Décisions d’architecture](docs/adr/README.md)

## Démarrer

Utiliser Node.js 24 et pnpm 12. Les versions du projet figurent dans
[.nvmrc](.nvmrc) et [package.json](package.json).

```bash
pnpm install
pnpm catalog:sync
pnpm dev
```

Ouvrir [localhost:3000](http://localhost:3000). Le premier import nécessite
un accès à TCGdex. Ensuite, `pnpm dev` suffit. Le serveur de développement
et le build utilisent les fichiers locaux sans déclencher de synchronisation.

## Catalogue

Les extensions se déclarent dans [expansions.json](scripts/catalog/expansions.json).
Le [guide du catalogue](docs/catalogue.md) explique comment ajouter une extension,
corriger un visuel, lire le rapport et préparer un déploiement.

## Scripts

| Commande             | Usage                                                         |
| -------------------- | ------------------------------------------------------------- |
| `pnpm build:release` | Préparer le front et le catalogue séparément sans publication |
| `pnpm catalog:sync`  | Mettre à jour toutes les extensions configurées               |
| `pnpm dev`           | Démarrer Vite                                                 |
| `pnpm check`         | Vérifier le format, le lint et la présence des tests          |
| `pnpm check:fix`     | Appliquer les corrections Biome et les espacements            |
| `pnpm typecheck`     | Générer les routes et vérifier les types                      |
| `pnpm test`          | Exécuter les tests unitaires                                  |
| `pnpm test:coverage` | Mesurer la couverture                                         |
| `pnpm build`         | Compiler le site dans `dist/`                                 |
| `pnpm size`          | Contrôler le budget des bundles après compilation             |
| `pnpm test:e2e`      | Tester les parcours et l’accessibilité avec Playwright et axe |

Avant le premier test de bout en bout, installer Chromium avec
`pnpm exec playwright install chromium`. Lefthook installe le contrôle
avant commit lors de `pnpm install`.

### Mise en forme

Biome ajoute les accolades aux conditions et aux boucles, et signale les
ternaires imbriqués. En TypeScript, [spacing.ts](scripts/spacing.ts) ajoute
une ligne vide autour des `if`, avant un `return` et entre les déclarations et
les expressions. Les déclarations avec `await` forment un groupe séparé.
Une ligne vide sépare les groupes de types et interfaces des variables,
même quand les déclarations sont exportées. En JSX, une ligne vide sépare les éléments frères déjà placés
sur des lignes distinctes.

`pnpm check` vérifie sans écrire. `pnpm check:fix` applique
les corrections automatiques, comme le pré-commit sur les fichiers indexés.

## Architecture

| Emplacement                         | Responsabilité                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| [scripts/catalog](scripts/catalog/) | Importer et valider les données externes, préparer les visuels et les rapports |
| [src/routes](src/routes/)           | Définir les routes, les métadonnées et le préchargement                        |
| [src/features](src/features/)       | Regrouper les modèles, les requêtes et les écrans par domaine                  |
| [src/components](src/components/)   | Partager les composants d’interface                                            |
| [src/lib](src/lib/)                 | Centraliser les utilitaires et la configuration                                |
| [e2e](e2e/)                         | Vérifier les parcours dans le navigateur                                       |

React rend les pages dans le navigateur. TanStack Router et TanStack Query
partagent les données entre les routes et les écrans. Zod valide les données
externes. Voir les [conventions de développement](AGENTS.md).

## Éditeur

VS Code : installer les extensions recommandées (Biome, Tailwind). Le format, le lint et le tri
des imports s'appliquent à l'enregistrement ; les tests sont regroupés sous leur fichier
source dans l'explorateur.
