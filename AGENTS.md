# AGENTS.md

Conventions du front OsmozTCG, pour les humains comme pour les agents. Ce fichier ne garde que
les règles qui guident une décision. Ce que Biome et `scripts/spacing.ts` corrigent seuls (format,
tri des imports et des clés, espacements) n'est pas répété ici. Voir aussi le
[guide de documentation](docs/README.md).

## Commandes

| Commande         | Rôle                                                   |
| ---------------- | ------------------------------------------------------ |
| `pnpm dev`       | Serveur de dev sur http://localhost:3000               |
| `pnpm check`     | Biome, espacements et présence des tests               |
| `pnpm check:fix` | Applique les corrections automatiques                  |
| `pnpm typecheck` | Régénère l'arbre des routes puis lance `tsc`           |
| `pnpm test`      | Vitest (couverture : `pnpm test:coverage`, seuil 80 %) |
| `pnpm build`     | Build du front dans `dist/`                            |
| `pnpm test:e2e`  | Playwright et axe sur le build prévisualisé            |

Avant de rendre la main : `pnpm check && pnpm typecheck && pnpm test && pnpm build`. Si l'interface
change, `pnpm test:e2e` aussi. Ne jamais désactiver une règle pour faire passer un fichier : corriger
le code ou proposer une évolution argumentée de la règle.

## Architecture

```
src/
├── routes/                 # Routes fines : head, loader, component
├── features/<feature>/     # Un domaine métier
│   ├── components/         # Briques, données reçues en props
│   ├── XPage.tsx           # Page : lit ses données et assemble les briques
│   ├── queries.ts          # queryOptions TanStack Query
│   └── index.ts            # API publique, seul barrel autorisé
├── pages/                  # Pages hors feature (404, erreur, chargement)
├── components/             # Composants transverses sans logique métier (ui/ : shadcn)
├── hooks/  lib/            # Hooks et utilitaires transverses
└── test/                   # Setup Vitest et helpers
packages/catalog/           # @osmoztcg/catalog : schémas, client navigateur, outillage Node
scripts/vite/               # Plugin qui sert le catalogue local
e2e/                        # Parcours Playwright
```

### Frontières

- Une feature importe une autre feature uniquement via `@/features/<nom>`. Dans une feature,
  imports relatifs. `components/`, `hooks/` et `lib/` n'importent ni feature ni page.
- Aucun barrel hors `index.ts` de feature, jamais d'`export *`.
- Un composant qui rend un `<main>` est une page (`XPage`). Le reste est une brique : elle reçoit
  ses données en props et ne lance pas de requête.
- Une route ne contient ni JSX, ni hook, ni calcul :

  ```tsx
  export const Route = createFileRoute("/x")({
    component: XPage,
    loader: ({ context }) => context.queryClient.query({ ...xQueryOptions, staleTime: "static" }),
  });
  ```

  `ensureQueryData`, `fetchQuery` et `prefetchQuery` sont dépréciés.
- Code partagé sans logique métier → `components/`, `hooks/`, `lib/`. Avec logique métier → l'API
  de la feature qui le porte, ou une nouvelle feature.
- Commencer une feature à plat, regrouper par ressource quand elle grossit
  ([ADR 0002](docs/adr/0002-evolution-des-features.md)).
- Catalogue : `@osmoztcg/catalog` pour lire, `@osmoztcg/catalog/schemas` pour les types,
  `@osmoztcg/catalog/node` pour l'outillage. Ce qui ne sert qu'à la synchronisation reste dans
  `node/`, jamais dans le schéma publié.
- Vocabulaire : bloc (`Series`), extension (`Expansion`), carte (`Card`), version (`Variant`).
  « Set » ne nomme que les données brutes de TCGdex.

## Code

- Toute donnée asynchrone passe par un `queryOptions`. Jamais de `fetch` dans un composant.
- Toute donnée externe est validée par un schéma Zod. Pas de `any`, pas de `as` (sauf
  `as const`), pas de `!` : réduire le type ou valider.
- Types de retour et props typés. `import type` pour les types.
- Arrow functions, `const`, aucune mutation. `map`/`filter`/`reduce` plutôt que des boucles.
- React Compiler est actif : pas de `memo`, `useMemo`, `useCallback` sans problème mesuré.
  Pas de `useEffect` pour dériver un état.
- Variables d'environnement front uniquement via `src/lib/env.ts`. Seules les `VITE_*`
  arrivent au client, elles sont publiques.
- Composants en PascalCase, modules en camelCase, test à côté du fichier (`X.test.tsx`).
  Un composant avec des fichiers auxiliaires (CSS Module…) a son dossier.

## Interface

- Tailwind par défaut. CSS Module voisin pour les interactions ou animations complexes.
  `src/styles.css` ne porte que le thème et la base.
- Couleurs : uniquement les variables sémantiques. Une nouvelle couleur se déclare dans `:root`
  et `.dark`. Tout écran se vérifie dans les deux thèmes.
- Le script inline d'`index.html` duplique la résolution du thème de `src/lib/theme.ts` : les
  modifier ensemble.
- Accessibilité WCAG 2.1 AA : HTML sémantique, tout au clavier avec focus visible, un nom
  accessible par contrôle, un `h1` par page, contraste 4,5:1.
- Chaque route déclare un `head` avec un titre `Page · Nom de l'app`.
- Mesurer avant d'optimiser. Pas de nouvelle dépendance sans justification : `pnpm size` bloque
  les dérives.
- Textes en français dans les composants. Pas d'i18n tant que le multilingue n'est pas décidé.

## Tests

- Un test par fichier source, obligatoire pour les `.ts` (vérifié par `pnpm check`). Un test vérifie
  un comportement, pas un chiffre de couverture.
- Testing Library : requêtes par rôle et par texte. Chaque test crée son `QueryClient`. Un composant
  qui dépend du router passe par `renderWithRouter` et des requêtes `findBy…`.
- E2E : parcours critiques uniquement, chacun avec un contrôle axe.

## Façon de travailler

- Sur une demande non triviale : reformuler, signaler ce qui manque ou coûtera cher, recommander,
  poser seulement les questions qui changent le travail, puis coder.
- Challenger la demande, le code ou ce fichier quand une solution plus simple existe.
- Réponses concises. Distinguer le vérifié du supposé.
- Le moins de commentaires possible. Un choix structurant va dans une ADR
  ([registre](docs/adr/README.md)), une règle produit dans les [fiches](docs/produit/README.md),
  une piste dans les [idées](docs/ideas.md).
