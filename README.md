# OsmozTCG

OsmozTCG est une application web de collection de cartes Pokémon.
L’état du prototype est décrit dans le [bilan](docs/bilan.md).

[Documentation](docs/README.md) · [Bilan](docs/bilan.md) · [Guide du catalogue](docs/catalogue.md) · [Décisions d’architecture](docs/adr/README.md)

## Démarrer

Utiliser Node.js 24 et pnpm 12. Les versions du projet figurent dans
[.nvmrc](.nvmrc) et [package.json](package.json).

```bash
cp -n .env.example .env
pnpm install
pnpm catalog:sync
pnpm dev
```

La copie initialise `.env` sans écraser un fichier existant. Les surcharges locales vont
dans `.env.local`. Git ignore ces deux fichiers. Seul `.env.example` est versionné.
Les variables préfixées par `VITE_` sont publiques.

Ouvrir [localhost:3000](http://localhost:3000). Le premier import nécessite
un accès à TCGdex. Ensuite, `pnpm dev` suffit. Le serveur de développement
et le build utilisent les fichiers locaux sans déclencher de synchronisation.

## Catalogue

Le [registre](packages/catalog/registry.json) liste les extensions françaises.
Le [guide du catalogue](docs/catalogue.md) explique comment ajouter une extension,
corriger un visuel et lire le rapport. Le [guide de publication](docs/publication.md)
décrit les deux livrables.

## Scripts

| Commande                | Usage                                                                        |
| ----------------------- | ---------------------------------------------------------------------------- |
| `pnpm package:release`  | Construire les deux ZIP dans `release.local/` avec `zip` sous macOS ou Linux |
| `pnpm build:release`    | Construire le catalogue (`dist-catalog/`) puis le front (`dist/`)            |
| `pnpm catalog:list`     | Lister les extensions TCGdex et leur état local, avec un filtre facultatif   |
| `pnpm catalog:add <id>` | Importer et inscrire une sélection dans le registre français                 |
| `pnpm catalog:sync`     | Mettre à jour toutes les extensions configurées                              |
| `pnpm dev`              | Démarrer Vite                                                                |
| `pnpm check`            | Vérifier le format, le lint et la présence des tests                         |
| `pnpm check:fix`        | Appliquer les corrections Biome et les espacements                           |
| `pnpm typecheck`        | Générer les routes et vérifier les types                                     |
| `pnpm test`             | Exécuter les tests unitaires                                                 |
| `pnpm test:coverage`    | Mesurer la couverture                                                        |
| `pnpm build`            | Compiler le front seul dans `dist/`                                          |
| `pnpm size`             | Contrôler le budget des bundles après compilation                            |
| `pnpm test:e2e`         | Tester les parcours et l’accessibilité avec Playwright et axe                |

Avant le premier test de bout en bout, installer Chromium avec
`pnpm exec playwright install chromium`. Lefthook installe le contrôle
avant commit lors de `pnpm install`.

### Mise en forme

Biome et [spacing.ts](scripts/spacing.ts) fixent le format. `pnpm check` vérifie
sans écrire. `pnpm check:fix` applique les corrections, comme le pré-commit.

## Architecture

| Emplacement                                     | Responsabilité                                                                         |
| ----------------------------------------------- | -------------------------------------------------------------------------------------- |
| [packages/catalog/src](packages/catalog/src/)   | Charger et valider les catalogues statiques                                            |
| [packages/catalog/node](packages/catalog/node/) | Synchroniser les sources, préparer les visuels, les rapports et les fichiers à publier |
| [scripts/vite](scripts/vite/)                   | Servir le catalogue local en développement et en prévisualisation                      |
| [src/routes](src/routes/)                       | Définir les routes, les métadonnées et le préchargement                                |
| [src/features](src/features/)                   | Regrouper les modèles, les requêtes et les écrans par domaine                          |
| [src/components](src/components/)               | Partager les composants d’interface                                                    |
| [src/lib](src/lib/)                             | Centraliser les utilitaires et la configuration                                        |
| [e2e](e2e/)                                     | Vérifier les parcours dans le navigateur                                               |

React rend les pages dans le navigateur. TanStack Router et TanStack Query
partagent les données entre les routes et les écrans. Zod valide les données
externes. Voir les [conventions de développement](AGENTS.md).

## Éditeur

VS Code : installer les extensions recommandées (Biome, Tailwind). Le format, le lint et le tri
des imports s'appliquent à l'enregistrement ; les tests sont regroupés sous leur fichier
source dans l'explorateur.
