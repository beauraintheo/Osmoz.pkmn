# Synchroniser le catalogue

[Documentation](README.md) · [Configuration](../scripts/catalog/expansions.json) · [Décision d’architecture](adr/0003-catalogue-local.md)

Le catalogue français du JCC physique contient un fichier JSON par extension
et un répertoire commun d’illustrations. La synchronisation prépare ces fichiers
sur disque. Le navigateur les lit depuis le site, sans appeler TCGdex.

## Choisir une commande

Exécuter les commandes à la racine du dépôt. Remplacer `<id>` par l’identifiant
Osmoz de l’extension, par exemple `sv03.5`.

| Objectif                                                           | Commande                           |
| ------------------------------------------------------------------ | ---------------------------------- |
| Premier import ou actualisation complète                           | `pnpm catalog:sync`                |
| Importer ou actualiser une seule extension                         | `pnpm catalog:sync <id>`           |
| Importer uniquement les extensions sans JSON local                 | `pnpm catalog:sync --if-missing`   |
| Reconstruire toutes les extensions à partir des instantanés locaux | `pnpm catalog:sync --offline`      |
| Appliquer une correction à une seule extension sans réseau         | `pnpm catalog:sync <id> --offline` |

**Pour récupérer les illustrations manquantes, relancer la synchronisation en ligne.**
L’option `--if-missing` ignore toute extension dont le JSON existe, même si
certaines cartes n’ont pas d’image. Le mode hors ligne exige un instantané
pour chaque extension sélectionnée.

Les extensions sont traitées dans l’ordre du registre. En cas d’erreur bloquante,
les extensions déjà traitées restent à jour et les suivantes attendent la relance.

## Ajouter une extension

1. Ajouter une entrée dans [expansions.json](../scripts/catalog/expansions.json).
2. Lancer `pnpm catalog:sync --if-missing`.
3. Vérifier le total de cartes et les images manquantes dans le terminal.

Exemple de configuration pour une extension déjà enregistrée :

```json
{
  "id": "sv03.5",
  "name": "151",
  "sources": [{ "count": 207, "id": "sv03.5" }]
}
```

| Champ             | Règle                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| `id`              | Identifiant stable de l’extension Osmoz, unique même si la casse change. Il détermine le nom des fichiers. |
| `name`            | Nom français affiché dans l’application.                                                                   |
| `sources`         | Une ou plusieurs listes de cartes TCGdex, dans l’ordre de présentation.                                    |
| `sources[].id`    | Identifiant de la liste chez TCGdex. Une même source ne peut figurer deux fois dans une extension.         |
| `sources[].count` | Nombre minimal de cartes attendu pour cette source, cartes secrètes comprises.                             |

Pour réunir plusieurs listes, ajouter leurs objets dans `sources`. Par exemple,
le 30ᵉ Anniversaire regroupe `30th` puis `30th-c`. Le script conserve l’ordre
de chaque liste et vérifie l’unicité des identifiants de carte dans l’extension.

L’import accepte des cartes supplémentaires si le total annoncé par TCGdex
correspond à la liste reçue. Un total incohérent, un effectif inférieur au minimum
ou la disparition d’une carte connue empêche le remplacement du JSON de l’extension.

**L’import et la navigation sont indépendants.** Ajouter une extension prépare
ses données. L’accueil continue d’afficher l’extension définie par
`featuredExpansionId` dans [queries.ts](../src/features/expansions/queries.ts).

## Lire le bilan

Le tableau du terminal indique, pour chaque extension traitée, le nombre de
cartes dont l’image vient du cache, d’un téléchargement ou d’une correction
locale, puis le nombre de cartes sans image. Ces quatre nombres additionnés
donnent le total de cartes. Plusieurs cartes peuvent partager le même fichier.

Consulter `catalog.local/<id>.report.json` pour identifier les cartes à compléter.
Le champ `summary` reprend les compteurs. Dans `missing`, chaque clé est
l’identifiant de carte à utiliser pour une correction. Un objet vide signifie
que toutes les cartes ont un visuel référencé.

| Motif                           | Action                                                                              |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| Aucune URL TCGdex               | Attendre une contribution ou fournir une correction locale.                         |
| HTTP 404 ou 410                 | Le fichier demandé est indisponible. Réessayer plus tard ou fournir une correction. |
| Erreur réseau ou image invalide | Relancer en ligne et vérifier la source si le problème persiste.                    |
| À réessayer en ligne            | Le dernier passage était hors ligne. La disponibilité distante reste inconnue.      |

Le rapport décrit le dernier passage réussi. Il peut être régénéré sans incidence
sur l’affichage. Une erreur HTTP 403 ou 429 lors du téléchargement interrompt
l’import. Vérifier l’accès ou attendre avant de relancer.

## Corriger une illustration

Déposer **un seul fichier** de bonne qualité dans `catalog.local/overrides/`.
Utiliser l’identifiant complet de la carte, extension comprise. Par exemple,
pour la carte `30th-R`, déposer `30th-R.webp`, puis exécuter :

```bash
pnpm catalog:sync 30th --offline
```

Recharger la page. Pour modifier la correction, remplacer le fichier et relancer
la même commande. Pour l’annuler, le retirer et relancer la commande. L’image
d’origine réapparaît si son fichier est encore en cache. Sinon, une synchronisation
en ligne pourra la récupérer.

L’ordre de priorité est le suivant :

1. **Correction locale** — Le script recherche les suffixes `.webp`, `.jpg`,
   `.jpeg`, puis `.png`. Il conserve le premier fichier trouvé.
2. **Cache** — Si le fichier référencé existe, le script le réutilise.
3. **TCGdex** — En ligne, le script actualise les listes de cartes mais télécharge
   uniquement les images encore absentes pour lesquelles une URL existe.
   Il tente la haute définition puis la basse en cas de réponse 404, 410 ou
   de contenu invalide. Il traite jusqu’à quatre cartes en parallèle.

Une correction change le chemin dans le JSON destiné au navigateur. Elle ne modifie
ni l’instantané du fournisseur ni les pixels du fichier d’origine. Le script ne
génère pas de miniatures.

## Stockage et déploiement

| Chemin                            | Usage                                                                        |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `scripts/catalog/expansions.json` | Registre versionné des extensions à importer.                                |
| `catalog.local/<id>.raw.json`     | Dernières réponses des sources, utilisées pour la reconstruction hors ligne. |
| `catalog.local/<id>.report.json`  | Diagnostic du dernier import réussi.                                         |
| `catalog.local/overrides/`        | Corrections manuelles à sauvegarder séparément.                              |
| `public/catalog/fr/<id>.json`     | Extension lue par le navigateur.                                             |
| `public/catalog/fr/images/`       | Fichiers communs nommés d’après leur empreinte SHA-256.                      |

Git ignore `catalog.local/` et `public/catalog/`. Sur une nouvelle machine,
synchroniser les données ou restaurer ces dossiers avant de lancer Vite.
Un instantané seul ne contient pas les images.

Ni `pnpm dev` ni `pnpm build` ne lancent d’import. Avant de déployer, vérifier
que les fichiers nécessaires figurent dans `dist/catalog/`. Vite copie tout
le contenu de `public/`, y compris les anciennes illustrations sans référence.
Contrôler les fichiers à diffuser et leurs conditions de réutilisation.
