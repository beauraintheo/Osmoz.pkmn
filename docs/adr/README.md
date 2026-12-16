# Décisions d’architecture

[Documentation](../README.md) · [Modèle](template.md)

Chaque ADR expose un choix durable, les alternatives étudiées et les conditions
qui justifieraient de le revoir. Les [procédures d’import](../catalogue.md)
et les [priorités produit](../roadmap.md) évoluent séparément.

## Décisions en vigueur

| ADR                                    | Décision                                         | Conséquence principale                                    |
| -------------------------------------- | ------------------------------------------------ | --------------------------------------------------------- |
| [0001](0001-fondations-du-front.md)    | Rendre le front React dans le navigateur         | Le site peut être servi par un hébergement statique.      |
| [0002](0002-evolution-des-features.md) | Séparer les domaines métier du front             | Le catalogue reste indépendant des possessions du joueur. |
| [0003](0003-catalogue-local.md)        | Séparer l’import du catalogue de sa consultation | Les écrans consomment des fichiers locaux validés.        |

## Historique du catalogue

Le 15 décembre 2026, le navigateur interrogeait directement TCGdex pour
limiter les besoins de déploiement. Le 16 décembre, la validation des réponses
et leur conversion en modèles Osmoz ont été intégrées à l’import local.
L’[ADR 0003](0003-catalogue-local.md) rassemble ces choix et leurs conséquences.

## Quand ouvrir une ADR ?

Si revenir sur le choix impose une migration, modifie une frontière entre domaines
ou engage un fournisseur, expliquer le compromis ici. Une nouvelle page, un
renommage local, un ticket ou une idée de fonctionnalité vont dans les
[autres documents du projet](../README.md).

1. Copier le modèle dans `NNNN-titre-en-kebab-case.md` avec le prochain numéro libre.
2. Dater la proposition et décrire ses conséquences. Viser une page.
3. Après adoption, mettre à jour le statut et la date puis inscrire la décision dans le registre.
4. Si une décision acceptée change, créer une nouvelle ADR. Conserver le raisonnement
   initial et relier les deux fiches avec « Remplace » et « Remplacée par ».
