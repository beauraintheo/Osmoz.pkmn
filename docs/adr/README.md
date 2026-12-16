# Décisions d’architecture

[Documentation](../README.md) · [Modèle](template.md)

Une ADR explique **un choix technique durable**. Elle doit permettre de comprendre
quelle contrainte a motivé ce choix, quelle alternative a été écartée et quel coût
le projet accepte.

## Registre

| N°                                      | Décision                                      | Statut   |
| --------------------------------------- | --------------------------------------------- | -------- |
| [0001](0001-fondations-du-front.md)     | Rendre le front React dans le navigateur      | Acceptée |
| [0002](0002-catalogues-tcgdex.md)       | Lire le catalogue directement depuis TCGdex   | Acceptée |
| [0003](0003-evolution-des-features.md)  | Séparer les domaines métier du front          | Acceptée |
| [0004](0004-extensions-jcc-physique.md) | Traduire les réponses TCGdex en modèles Osmoz | Acceptée |

**Reprise du 16 décembre 2026.** Les numéros et chemins ont été conservés.
La première rédaction de 0004 remplaçait 0002 et 0003 en bloc. Le registre
reprend désormais leurs décisions techniques toujours applicables, en intégrant
les changements de 0004. Le périmètre du prototype est dans la
[feuille de route](../roadmap.md), le vocabulaire dans le [glossaire](../produit/collection.md).

## Quand ouvrir une ADR ?

Si revenir sur le choix impose une migration, modifie une frontière entre domaines
ou engage un fournisseur, expliquer le compromis ici. Une nouvelle page, un
renommage local, un ticket ou une idée de fonctionnalité vont dans les
[autres documents du projet](../README.md).

1. Copier le modèle dans `NNNN-titre-en-kebab-case.md` avec le prochain numéro libre.
2. Inscrire la proposition dans le registre. Viser une page, sans plan de réalisation.
3. Après arbitrage, mettre à jour le statut et la date dans la fiche et le statut dans le registre.
4. Si une décision acceptée change, créer une nouvelle ADR. Conserver le raisonnement
   initial et relier les deux fiches avec « Remplace » et « Remplacée par ».
