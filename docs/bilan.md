# Bilan du projet

[Documentation](README.md) · [Décisions d’architecture](adr/README.md) · [Feuille de route](roadmap.md)

## État au 16 décembre 2026

L’accueil affiche les 191 cartes du **30ᵉ Anniversaire** en français.
Le navigateur charge les fiches et les illustrations depuis le site.
Une carte sans image reste identifiable par son nom et son numéro.
L’extension **151** est également importée. Le choix de l’extension depuis
l’interface reste à intégrer.

### Résultats de l’import local

| Extension        |  Fiches | Cartes illustrées | Images manquantes |
| ---------------- | ------: | ----------------: | ----------------: |
| 30ᵉ Anniversaire |     191 |               158 |                33 |
| 151              |     207 |               207 |                 0 |
| **Total**        | **398** |           **365** |            **33** |

Les 33 visuels manquants concernent les trois Mew RGB et les 30 réimpressions.
Le dernier rapport local indique de réessayer les Mew en ligne. Pour les
réimpressions, les données importées ne contiennent aucune URL d’image.
Ces chiffres décrivent un import précis. Après une nouvelle synchronisation,
consulter les rapports décrits dans le [guide du catalogue](catalogue.md).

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
