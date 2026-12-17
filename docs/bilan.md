# Bilan du projet

[Documentation](README.md) · [Décisions d’architecture](adr/README.md) · [Feuille de route](roadmap.md)

## État au 17 décembre 2026

L’accueil propose uniquement **151** (`sv03.5`, code MEW). L’export français a vérifié
207 cartes illustrées et un logo. La grille s’ouvre depuis la liste et permet de revenir
à celle-ci. Les imports passent par les [commandes locales](catalogue.md).

Le [gestionnaire local](poc/catalogue.md) est retiré. Le site conserve le symbole
des deux cartes. [Ozzy et la Ball](poc/identite.md) restent des essais graphiques.

## Étapes réalisées

1. **Cadrage du produit.** La [vision produit](produit/vision.md) décrit le parcours
   du défi quotidien à la collection. Le prototype couvre la consultation du JCC
   physique français. Les comptes, boosters et collections personnelles restent à développer.
2. **Socle de l’application.** React, TypeScript et Vite portent l’interface.
   TanStack Router et Query assurent le chargement des données. Le projet gère
   les thèmes clair et sombre, le chargement et les erreurs. Biome, le contrôle
   des types, Vitest et Playwright couvrent les vérifications de développement.
3. **Première grille de cartes.** L’extension 151 a servi à tester la lecture
   directe de TCGdex, le tri des cartes et le chargement différé des images
   sur mobile et ordinateur.
4. **Essai de navigation.** Le prototype du bloc Méga-Évolution présentait les
   extensions de la plus récente à la plus ancienne, en liste sur mobile et en
   grille sur ordinateur. Chaque entrée ouvrait ses cartes avec un retour à la
   liste. La présentation a été validée puis l’écran mis de côté pendant la
   construction du catalogue local.
5. **Catalogue local.** La synchronisation regroupe les deux sources du
   30ᵉ Anniversaire dans une seule extension. L’ajout de 151 a permis de
   vérifier le même processus sur une deuxième extension. L’import valide les
   fiches, réutilise les images en cache, déduplique les fichiers par contenu
   et donne priorité aux illustrations fournies localement. TCGdex intervient
   désormais lors de l’import. La consultation fonctionne sans appel au fournisseur.

## Suivi

À chaque jalon, actualiser l’état observable et consigner le résultat de l’essai.
Les [ADR](adr/README.md) expliquent les choix durables. La [feuille de route](roadmap.md)
précise les prochaines validations et les [idées](ideas.md) regroupent les pistes en attente.
