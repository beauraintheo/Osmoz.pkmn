# ADR 0002 — Charger les catalogues du JCC physique et de Pocket avec TCGdex

- Statut : accepté
- Date : 2026-12-15

## Contexte

Le prototype doit afficher une extension française, puis indiquer les versions
manquantes. Les relevés du 15 décembre 2026 montrent deux cas distincts.

- [Nuit Noire, JCC physique](https://api.tcgdex.net/v2/fr/sets/me05) contient 120 numéros.
  Une reverse et sa version de référence partagent le même numéro. Le total
  holo annoncé diffère du décompte des fiches (58 contre 57).
- [Puissance Génétique, Pocket](https://api.tcgdex.net/v2/fr/sets/A1) contient 286 numéros.
  Deux illustrations de Bulbizarre ont chacune leur numéro. Mew 283 appartient
  à l’extension sans figurer dans un booster. Certaines autres extensions
  renvoient une liste vide malgré un total positif.

Les numéros ont été recoupés avec [PokéCardex](https://www.pokecardex.com/series/PBL)
et [Poképédia](https://www.pokepedia.fr/A1). Ces listes ne permettent pas de
certifier toutes les finitions physiques.

La liste d’une extension suffit pour afficher la grille. Les raretés, finitions
et boosters par carte demandent des fiches détaillées. Les charger au démarrage
ajouterait 120 requêtes pour Nuit Noire et 286 pour Puissance Génétique.

## Décision

Utiliser l’API REST v2 de TCGdex en français, sans SDK. Commencer par
`me05` pour le premier prototype. Garder `A1` comme référence pour Pocket, sans ajouter
une deuxième extension au périmètre du premier prototype.

### Accès aux données

Dans `src/features/collection`, définir les schémas Zod dans `schemas.ts`
et les requêtes TanStack Query dans `queries.ts`. Valider les réponses
avant de les convertir en données Osmoz. Exposer les requêtes nécessaires
aux routes via l’API publique de la feature.

| Usage  | Chemin sous `https://api.tcgdex.net/v2/fr` | Déclenchement                                            |
| ------ | ------------------------------------------ | -------------------------------------------------------- |
| Grille | `/sets/{setId}`                            | Le loader précharge l’extension et sa liste ordonnée.    |
| Fiche  | `/cards/{cardId}`                          | À l’ouverture, avec l’identifiant retourné par la liste. |

Inclure la langue, le catalogue, l’extension et le type de ressource dans
la clé de cache, puis l’identifiant de carte pour une fiche. Appliquer `staleTime: "static"`
au préchargement du loader selon l’ADR 0001. Pour les consultations, garder
la durée de fraîcheur par défaut du projet (une minute) pendant le prototype.

Exiger des identifiants uniques, un numéro imprimé conservé comme chaîne et un
nom. Si le total annoncé est positif et la liste vide, signaler un catalogue
indisponible. Une image absente autorise un visuel de remplacement.
Une fiche invalide laisse la grille consultable.

### Identité et complétion

- Identifier une carte par le catalogue, l’extension et l’identifiant de carte.
  Pour le physique, rattacher chaque finition à cette carte. Un même
  `variantId` apparaît sur plusieurs cartes. Conserver les quantités détenues
  séparément des données fournisseur.
- Pour Pocket A1, compter chaque numéro une fois. La liste des boosters
  décrit les sources d’obtention connues. Une liste vide et un champ absent
  ont des sens différents.
- Pour la complétion, préparer une liste de référence versionnée par extension et
  par objectif. Calculer le dénominateur à partir des entrées vérifiées.
  Laisser en attente les seuls paliers dont les variantes restent inconnues.
  Ne jamais déduire une reverse de la rareté ou de l’illustration.

### Mise en œuvre

- `tcgdexClient.ts` lit l’URL de base dans `VITE_TCGDEX_API_URL` et lève
  `TcgdexError` avec le statut HTTP. Une erreur 4xx ou une réponse invalide
  n’est pas relancée. Une erreur réseau ou 5xx l’est une fois.
- `schemas.ts` convertit les réponses en `CardSet` et `Card`. `Card` est
  discriminée par `catalog` : `versions` pour le physique, `boosters` pour Pocket.
  `null` signifie « inconnu », une liste vide « aucun ».
- Une version physique a pour clé la carte, la finition, puis ses estampilles
  et son type de foil. Le `variantId` reste une donnée fournisseur.
- Un total positif avec une liste vide donne `availability: "unavailable"`
  plutôt qu’une erreur : relancer la requête ne changerait rien.
- La liste garde l’ordre renvoyé par l’API, sans tri sur le numéro.
- `cardSetQueryOptions` et `cardQueryOptions` sont des fabriques paramétrées.
  Leur retour est annoté, comme le prévoit l’ADR 0001.

## Alternatives écartées

- **Charger toutes les fiches dans le navigateur** augmenterait le délai
  d’affichage et ferait dépendre la grille de chaque réponse individuelle.
- **Copier tout le catalogue sur un serveur dès le prototype** imposerait un
  stockage et une synchronisation avant d’avoir mesuré le besoin.
- **Interroger PokéAPI en complément** apporterait des données d’espèce,
  inutiles pour parcourir les cartes et distinguer leurs versions.

## Conséquences

La grille nécessite une seule requête de données. Le premier accès à une
fiche dépend du réseau. Les tests de contrat utilisent les
[extraits TCGdex](../../src/test/fixtures/tcgdex/) hors ligne, relevés le 15 décembre 2026
(liste `me05`, fiches `me05` et `A1`).
Le cas sans image est simulé. Couvrir aussi les champs absents, les doublons d’identifiants et les listes vides.

Avant de certifier la complétion physique, vérifier les 74 reverse et choisir
la référence des cinq numéros disponibles en Normal et Holo. Réexaminer un
import côté serveur si la grille doit filtrer par rareté dès son ouverture
ou si la disponibilité du fournisseur devient insuffisante.
