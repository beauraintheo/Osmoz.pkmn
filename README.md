# Osmoz — front

Le front React affiche les cartes de Pokémon 151 depuis TCGdex. Le prototype fonctionne sans serveur applicatif Osmoz.

[Documentation](docs/README.md) · [Feuille de route](docs/roadmap.md) · [Carnet d’idées](docs/ideas.md)

## Stack

React 19 · Vite · TypeScript strict · pnpm · TanStack Router (file-based) · TanStack Query ·
Tailwind CSS 4 · shadcn/ui · Zod · Biome · Vitest + Testing Library · Lefthook · GitHub Actions

## Démarrer

Prérequis : Node 24 (`.nvmrc`), pnpm 12 (`corepack enable`).

```bash
pnpm install
pnpm dev
```

`pnpm install` installe aussi le hook pre-commit (Lefthook).

## Scripts

| Script               | Rôle                                                        |
| -------------------- | ----------------------------------------------------------- |
| `pnpm dev`           | Serveur de dev, http://localhost:3000                       |
| `pnpm build`         | Build de production                                         |
| `pnpm typecheck`     | Vérification TypeScript                                     |
| `pnpm check`         | Lint, format, tri des imports (Biome) et présence des tests |
| `pnpm check:fix`     | Corrections automatiques Biome                              |
| `pnpm test`          | Tests (Vitest)                                              |
| `pnpm test:coverage` | Tests avec couverture                                       |
| `pnpm test:e2e`      | Tests E2E (Playwright + axe)                                |
| `pnpm size`          | Budget de taille du bundle                                  |

La CI lance `check`, `typecheck`, `test:coverage`, `build`, `size` et les tests E2E sur chaque
PR.

Premier lancement des E2E en local : `pnpm exec playwright install chromium`.

## Architecture

```
src/
├── routes/              # Routes fines : loader + component
├── features/<feature>/  # components/, XPage.tsx, queries.ts, schemas.ts, index.ts
├── pages/              # Pages hors feature (404, erreur, chargement)
├── components/         # Briques transverses
│   └── ui/             # shadcn/ui
└── lib/                 # Utilitaires transverses
```

Une feature n'importe une autre feature que via son `index.ts`. Aucun autre barrel.

Voir les [conventions de développement](AGENTS.md) et les [décisions d’architecture](docs/adr/README.md).

## Éditeur

VS Code : installer les extensions recommandées (Biome, Tailwind). Le format, le lint et le tri
des imports s'appliquent à l'enregistrement ; les tests sont regroupés sous leur fichier
source dans l'explorateur.
