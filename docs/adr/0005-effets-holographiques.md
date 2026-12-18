# ADR 0005 — Reprendre les effets holographiques de pokemon-cards-css

- Statut — Acceptée
- Date — 2026-12-18

## Contexte

L’aperçu d’une carte doit réagir au pointeur avec un reflet propre à sa rareté.
[pokemon-cards-css](https://github.com/simeydotme/pokemon-cards-css) en propose
vingt-trois, éprouvés sur de nombreux navigateurs. Ce code est publié sous
GPL-3.0 et ses sélecteurs suivent le vocabulaire de pokemontcg.io (`rare holo v`,
`rare secret`…), pensé pour l’ère Épée et Bouclier. Le catalogue lit TCGdex en
français, dont les raretés couvrent toutes les ères et TCG Pocket.

## Décision

- Le front passe sous **GPL-3.0**. Le CSS et les textures sont copiés tels quels
  dans `src/features/expansions/components/HoloCard/effects/`, avec la licence
  d’origine. Seuls les chemins d’images changent. Biome ignore ce dossier pour
  qu’une mise à jour reste un simple remplacement de fichiers.
- `holoEffect.ts` traduit les champs TCGdex (rareté, catégorie, stade, type de
  dresseur, version) en attributs attendus par ce CSS. C’est le seul endroit
  qui associe une rareté à un effet.
- La synchronisation détaillée (`--details`) stocke `category`, `stage`,
  `trainerType` et `variants` en plus de la rareté.
- Le composant et son CSS sont chargés à l’ouverture de l’aperçu. Leur budget
  de taille est séparé de celui de la page.

## Correspondance

Seules les communes sont associées pour l’instant. Les autres raretés n’ont
aucun effet (`none`) en attendant de choisir leur correspondance.

| Rareté TCGdex        | Version | Effet        |
| -------------------- | ------- | ------------ |
| Commune, Peu commune | Normale | Aucun        |
| Commune, Peu commune | Reverse | Reverse holo |
| Commune, Peu commune | Holo    | Holo         |
| Toute autre rareté   | Toutes  | Aucun        |

## Alternatives écartées

- **Réécrire les effets sans reprendre le code** : garde la licence libre de
  choix, mais demande de reconstruire vingt-trois effets pour un rendu moins fidèle.
- **Garder le reflet maison** : un seul effet décliné en sept teintes, loin du
  rendu des cartes physiques.

## Conséquences

- Le projet reste privé pour l’instant : tant que le site n’est pas publié, la GPL
  n’impose rien.
- Quiconque reçoit le site peut exiger son code source sous GPL-3.0. Un passage
  en propriétaire imposerait de retirer ces effets.
- Les découpes du reverse et du holo suivent la mise en page Épée et Bouclier :
  sur Écarlate et Violet, la fenêtre de l’illustration est approchée.
- Sans masque par carte, les effets couvrent toute la carte au lieu des seules
  zones brillantes. Des masques dédiés seraient l’amélioration suivante.
- Une nouvelle rareté TCGdex s’ajoute dans `holoEffect.ts` et son test.
