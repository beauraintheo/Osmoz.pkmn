# Carnet d’idées

[Documentation](README.md) · [Feuille de route](roadmap.md)

Déposer ici les idées, questions et démarches à essayer, même incomplètes.
Une ligne suffit. Pour préparer un essai, préciser ce qu’on veut apprendre et
comment le vérifier. Quand une piste est retenue, déplacer le travail dans la
feuille de route et la règle décidée dans la fiche concernée.

## POC en attente

- [Langues des cartes](poc/multilingue.md) — Vérifier comment suivre une collection dans plusieurs éditions avant de réintroduire le choix de langue.
- [Administration après connexion](poc/catalogue.md) — Choisir les blocs et extensions à importer, contrôler les données puis gérer leur disponibilité.
- [Ozzy et la Ball](poc/identite.md) — Comparer ces pistes au symbole des deux cartes avant toute réintégration.

## Navigation à tester avec les comptes

- **Visiteur** — Réserver l’en-tête à la marque, à la connexion et à la création de compte.
  Les aperçus du jeu restent dans la présentation publique.
- **Joueur** — Tester Accueil, Jeux, Boosters et Collection. Ouvrir le profil,
  les succès, les réglages et la déconnexion depuis l’avatar en haut à droite.
  Comparer le thème en accès direct et dans les réglages.
- **Pied de page** — Regrouper aide, crédits, mentions légales et confidentialité
  quand ces pages existent.

## Catalogue des extensions

- **Recherche et filtres** — Chercher par nom ou code sans tenir compte des
  accents ni de la casse. Tester une recherche qui reste visible pendant
  le défilement. Étudier les filtres avancés ensuite.
- **Affichage** — Permettre de choisir entre liste et grille, mémoriser le choix
  et tester deux colonnes sur mobile. Essayer de replier les blocs.
- **Navigation** — Retrouver sa position et le focus au retour au catalogue.
- **Changement rapide d’extension** — Réutiliser le catalogue depuis la grille
  de cartes dans une fenêtre sur ordinateur et en plein écran sur mobile.
  Marquer l’extension active et distinguer le survol et le focus.
- **Progression** — Ajouter les compteurs et barres par extension et par bloc
  une fois les règles de possession validées.

## Extension et collection

- **Filtres** — Déterminer les critères utiles, leur emplacement et la façon de
  combiner plusieurs sélections sur mobile et ordinateur.
- **Présentation de l’extension** — Revoir la couverture, les badges, la progression
  et la place qu’ils laissent aux cartes.
- **Animation** — Tester l’apparition des cartes et les transitions de la page,
  avec une version adaptée à la réduction des mouvements.
- **Informations sur la carte** — Choisir où afficher le numéro, la rareté et son
  symbole selon l’extension. Étudier la visibilité des cartes manquantes, le plein
  écran et ses effets visuels.
- **Ajout à la collection** — Distinguer les versions disponibles (normale,
  holo, reverse…) de la rareté. Tester l’ajout et le retrait par version.
- Comparer les filtres rapides et un panneau latéral à la manière de Pokécardex.
  Mesurer le nombre d’actions pour retrouver une reverse manquante sur mobile.
- Tester des badges discrets avec une progression lisible sans clic.

## Identité et navigation

- **Structure du site** — Définir les rubriques, la navigation, l’en-tête et le
  pied de page à l’échelle de l’application.
- Revoir le nom et le logo. Comparer un univers sobre et des touches de pixel art
  sur la même grille, en gardant les illustrations au premier plan.

## Autonomie du catalogue français

Le [guide du catalogue](catalogue.md) décrit le fonctionnement actuel.
Les pistes suivantes restent à évaluer.

### Fiabilité et publication

- **Contrôler le cache** — L’export vérifie l’empreinte des images publiées,
  pas la synchronisation. Tester la réparation d’un fichier corrompu en local.
- **Tester la restauration** — Versionner les instantanés et les corrections.
  Vérifier la reprise après interruption entre l’écriture des fichiers d’une extension.

### Enrichissement

- Étendre l’audit aux blocs, dates, logos, symboles et versions des cartes.
  Mesurer le stockage et la bande passante avant de générer des miniatures.
- Comparer les sources autorisées, conserver la provenance des corrections et
  signaler les lacunes à TCGdex. Étudier une correspondance entre identifiants
  OsmozTCG et fournisseurs en cas de deuxième source.
- Étudier la synchronisation planifiée, les corrections de visuels existants
  et le traitement des suppressions signalées par l’import.

### Hébergement et rendu à évaluer

- **Prototype sans abonnement** — Servir les JSON et visuels depuis le disque
  local. Tester un hébergement statique gratuit pour le front et les JSON.
  Comparer le nombre de fichiers, le stockage et les lectures aux quotas avant
  d’envisager du stockage objet avec CDN (par exemple Cloudflare R2).
- **Données privées** — Garder les collections et les versions possédées hors
  des fichiers publics. Évaluer PostgreSQL et Drizzle pour les comptes, les
  inventaires et les tirages lorsque la sauvegarde partagée devient nécessaire.
  Le catalogue public peut rester statique.
- **Rendu** — Mesurer le besoin de référencement et de partage. Étudier dans
  une ADR le pré-rendu des pages publiques avec TanStack Start, le rendu serveur
  des pages personnalisées et les interactions côté navigateur pour les jeux
  et les ouvertures de boosters. Le choix du rendu est indépendant de l’import.

## Catalogue et technique

- **Pocket** — Réintroduire le catalogue Pocket à côté du JCC physique. Le code
  qui distinguait les deux catalogues a été retiré le 16 décembre 2026 pour ne
  garder que le JCC physique.
- Avant de proposer plusieurs catalogues, vérifier qu’un même identifiant ne
  mélange pas leurs caches. Une version physique et un booster Pocket décrivent
  des informations différentes.
- Vérifier les variantes sur les fiches détaillées. Sur Nuit Noire, les relevés
  du 15 décembre signalent 74 reverse à vérifier et cinq numéros disponibles
  en normale et en holo. Déterminer leur version de référence avant de compter.
- Choisir le mode d’authentification, le stockage et la mise à jour du catalogue
  lorsque les besoins de [sauvegarde](produit/donnees.md) seront précisés.
- Si le multilingue devient nécessaire, comparer les solutions d’internationalisation.

## Défi mémoire

**Défi mémoire — retrouver tous les Pokémon.** En complément des mini-jeux
courts, proposer un quiz long où le joueur saisit de mémoire les noms de
toutes les espèces d’une liste. Essayer une génération avant le Pokédex entier.
Afficher les noms trouvés et le nombre restant. Tester la reprise de partie
sur mobile, les accents et les variantes de saisie.

Une liste entièrement retrouvée peut débloquer un succès de jeu indépendant
du Pokédex de collection. Connaître le nom d’une espèce et posséder sa carte
sont deux accomplissements différents.

## Collections transversales

Une même carte peut contribuer à plusieurs objectifs sans être consommée.

- Artiste — réunir les cartes créditées à une personne sur un catalogue donné.
- Bloc — terminer les extensions d’un même bloc au palier choisi.
- Région — réunir les espèces d’un Pokédex régional précis.
- Génération — réunir les espèces introduites dans cette génération.
- Collections thématiques, secrètes ou débloquées par succès — prévoir un
  compteur indépendant, éventuellement révélé au premier indice.

## Tirage exceptionnel

Idée conservée — rendre « Passer » indisponible pendant un tirage exceptionnel
pour que le joueur devine qu’il se prépare quelque chose.

Risque à tester — le bouton révèle le résultat avant la carte et peut sembler
en panne. Essayer d’abord un reflet inhabituel sur la tranche de la pile, avec
« Passer » toujours actif. Proposer en option « Arrêter le défilement sur les
ultra-rares ». Le joueur peut alors révéler immédiatement la carte ou savourer
la pause. Le mode « Tout révéler » reste immédiat.

## Objets de succès

Hors du premier prototype — un Charme Chroma pourrait augmenter la probabilité d’un
tirage rare ou réduire les doublons. Comparer les effets séparément. Si un
objet garantit une rare à un seuil donné, afficher ce seuil. Distinguer cette
garantie d’une simple hausse de probabilité.

Mesurer les délais avec et sans objet. Éviter de réserver l’aide contre les
doublons aux joueurs qui ont déjà terminé l’extension concernée. Préserver une
voie de complétion sans objet et afficher les chances effectives avant ouverture.

## Profil et interactions sociales

- À explorer — blocs de statistiques, favoris, succès, niveau, titre, compagnon
  lié aux Pokémon développés et cosmétiques débloqués par des objectifs.
- Plus tard — vitrine, classeurs personnalisés, profils publics, amis,
  classements et échanges.
