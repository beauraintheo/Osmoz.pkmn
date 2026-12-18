# Synchroniser le catalogue

[Documentation](README.md) · [Configuration](../packages/catalog/registry.json) · [Décision d’architecture](adr/0003-catalogue-local.md)

Le catalogue contient un fichier JSON par extension et un répertoire commun
d’illustrations. La synchronisation prépare ces fichiers dans `catalog.local/`.
Le navigateur les lit sous `/catalog/fr/`, sans appeler TCGdex.

Le catalogue est uniquement français. Les extensions actives sont celles du
[registre](../packages/catalog/registry.json). Le [POC multilingue](poc/multilingue.md)
décrit ce qui changerait avec une deuxième édition.

## Choisir des extensions depuis TCGdex

`pnpm catalog:list` affiche toutes les extensions françaises et leur état local.
Le filtre porte sur le nom et l’identifiant, sans tenir compte de la casse ni
des accents. La colonne `registre` indique l’extension qui utilise la source.
Une source regroupée indique son extension de rattachement.

```bash
pnpm catalog:list 151
```

Respecter la casse de l’identifiant affiché. Pour en ajouter plusieurs, les
séparer par des espaces. La commande lit les fiches TCGdex, récupère le nom,
le total et le code officiel quand il existe, puis importe les cartes et leurs
visuels, logo et symbole compris. Les nouvelles entrées sont
placées en tête du registre dans l’ordre demandé une fois les imports réussis.
Une source déjà configurée est ignorée. Pour la mettre à jour, utiliser
`pnpm catalog:sync` avec l’identifiant de la colonne `registre`.

Avec `--register-only`, la commande écrit seulement la sélection. Lancer ensuite
`pnpm catalog:sync --if-missing` pour importer les extensions manquantes.
Versionner le registre modifié. `pnpm dev` et `pnpm preview` servent le catalogue
local et rechargent la page lorsque le registre ou une fiche change. Pour publier,
voir le [guide de publication](publication.md).

## Choisir une commande

Exécuter les commandes à la racine du dépôt. Remplacer `<id>` par l’identifiant
OsmozTCG de l’extension, par exemple `sv03.5`.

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

## Associer les fiches détaillées

`pnpm catalog:sync sv03.5 --details` lit les [fiches détaillées TCGdex](https://tcgdex.dev/reference/card)
par lots de quatre. Prévoir une requête supplémentaire par carte, soit 207 pour 151.
L’import vérifie l’identifiant complet de chaque réponse. Deux illustrations du même
Pokémon peuvent porter des raretés différentes.

Chaque carte reçoit sa rareté, sa catégorie, son stade, son type de dresseur et ses
versions (`normal`, `holo`, `reverse`). L’aperçu en déduit l’effet holographique
([ADR 0005](adr/0005-effets-holographiques.md)) et propose de changer de version
quand il en existe plusieurs.

Le fichier local `catalog.local/sv03.5.details.json` conserve ces valeurs. Les
synchronisations suivantes le réutilisent, même hors ligne. Un champ absent d’une
fiche conserve la valeur connue. Sur une installation neuve, lancer la commande
avec `--details` avant l’export pour inclure ces valeurs dans le catalogue publié.
Sans fiche détaillée, l’aperçu n’affiche que l’effet déduit de la rareté.

## Configurer une extension manuellement

1. Ajouter une entrée dans le [registre français](../packages/catalog/registry.json).
2. Lancer `pnpm catalog:sync --if-missing`.
3. Vérifier le total de cartes et les images manquantes dans le terminal.

Exemple de configuration pour une extension déjà enregistrée :

```json
{
  "code": "MEW",
  "id": "sv03.5",
  "name": "151",
  "sources": [{ "count": 207, "id": "sv03.5" }]
}
```

| Champ             | Règle                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| `code`            | Abréviation imprimée sur les cartes. Omettre ce champ pour utiliser un symbole.                               |
| `id`              | Identifiant stable de l’extension OsmozTCG, unique même si la casse change. Il détermine le nom des fichiers. |
| `name`            | Nom localisé affiché dans l’application.                                                                      |
| `sources`         | Une ou plusieurs listes de cartes TCGdex, dans l’ordre de présentation.                                       |
| `sources[].id`    | Identifiant de la liste chez TCGdex. Une même source ne peut figurer deux fois dans une extension.            |
| `sources[].count` | Nombre minimal de cartes attendu pour cette source, cartes secrètes comprises.                                |

Pour réunir plusieurs listes, ajouter leurs objets dans `sources`. Par exemple,
le test du 30ᵉ Anniversaire regroupe `30th` puis `30th-c`. Le script conserve l’ordre
de chaque liste et vérifie l’unicité des identifiants de carte dans l’extension.

L’import accepte des cartes supplémentaires si le total annoncé par TCGdex
correspond à la liste reçue. Un total incohérent, un effectif inférieur au minimum
ou la disparition d’une carte connue empêche le remplacement du JSON de l’extension.

## Afficher le logo et le repère d’une extension

L’accueil suit l’ordre du registre. Pour chaque visuel, l’import retient
la première source TCGdex qui indique une URL. Le logo occupe le centre de la
tuile. Quand il manque, le nom prend sa place et le terminal indique le chemin
de correction. En haut à gauche, l’écran affiche le code du registre, ou à défaut
le symbole importé. Sans code ni symbole, le coin reste vide.

Les URL de l’instantané brut ne suffisent pas à afficher les images. Relancer
`pnpm catalog:sync <id>` pour les télécharger. Quand aucune source ne donne
d’URL, déposer une correction locale. Les compteurs du bilan concernent les cartes.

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

Le script crée un dossier par extension dans `catalog.local/overrides/`.
Les fichiers déposés directement à la racine de ce répertoire sont ignorés.
Pour une carte, conserver son identifiant complet, même pour une sous-extension.

| Visuel                            | Exemple de chemin relatif à `catalog.local/overrides/` |
| --------------------------------- | ------------------------------------------------------ |
| Logo de 151                       | `sv03.5/logo.png`                                      |
| Carte Bulbizarre                  | `sv03.5/cards/sv03.5-001.webp`                         |
| Symbole d’une extension sans code | `<id>/symbol.webp`                                     |

Déposer un seul fichier par visuel. Après modification, utiliser l’instantané
existant pour appliquer les corrections et reconstruire le livrable du catalogue.

```bash
pnpm catalog:sync sv03.5 --offline
pnpm build:catalog
```

Recharger la page. Pour modifier la correction, remplacer le fichier et relancer
la même commande. Pour l’annuler, le retirer et relancer la commande. L’image
d’origine réapparaît si son fichier est encore en cache. Sinon, une synchronisation
en ligne pourra la récupérer.

Le script applique les sources dans cet ordre.

1. **Correction locale** — Le script recherche les suffixes `.webp`, `.jpg`,
   `.jpeg`, puis `.png`. Il conserve le premier fichier trouvé.
2. **Cache** — Si le fichier référencé existe, le script le réutilise.
3. **TCGdex** — En ligne, le script actualise les listes de cartes mais télécharge
   uniquement les images encore absentes pour lesquelles une URL existe.
   Il tente la haute définition puis la basse en cas de réponse 404, 410 ou
   de contenu invalide. Il traite jusqu’à quatre cartes en parallèle.

Une correction change le chemin dans le JSON de l’extension. Le fichier local garde
aussi l’image d’origine (`originalImage`, `originalLogo`, `originalSymbol`) pour
revenir en arrière. L’export retire ces champs du livrable.

## Stockage local

| Chemin                               | Usage                                                                        |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| `packages/catalog/registry.json`     | Registre versionné des extensions à importer.                                |
| `catalog.local/<id>.raw.json`        | Dernières réponses des sources, utilisées pour la reconstruction hors ligne. |
| `catalog.local/<id>.report.json`     | Diagnostic du dernier import réussi.                                         |
| `catalog.local/overrides/`           | Corrections manuelles à sauvegarder séparément.                              |
| `catalog.local/catalog/fr/<id>.json` | Extension servie au navigateur en local.                                     |
| `catalog.local/catalog/fr/images/`   | Fichiers communs nommés d’après leur empreinte SHA-256.                      |

Git ignore `catalog.local/`. Sur une nouvelle machine, synchroniser les données
ou restaurer ce dossier. Un instantané seul ne contient pas les images. Aucune
commande Vite ne lance d’import, et `public/` ne contient que les fichiers du front.
