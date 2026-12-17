# POC · Administration du catalogue après connexion

[Idées](../ideas.md) · [Import actuel](../catalogue.md) · [Accès](../produit/acces.md)

**Statut** — Essai local retiré. La liste publique reste limitée à 151. Les écrans,
les rôles et l’ordre des prochaines étapes restent à discuter.

Les choix de langue relèvent du [POC multilingue](multilingue.md). Une première version du gestionnaire pourrait se limiter au français.

## Ce que l’essai permettait

Le gestionnaire local interrogeait TCGdex par langue, recherchait par nom ou identifiant
sans tenir compte des accents et filtrait les sources disponibles, enregistrées ou importées.
Une sélection persistait pendant la recherche et se vidait au changement de langue.
Les sources rattachées à une même extension étaient traitées ensemble.

On pouvait enregistrer une sélection sans télécharger, importer plusieurs extensions,
actualiser les fiches et appliquer les corrections hors ligne. Après un échec, les imports
terminés restaient acquis et les autres éléments sélectionnés pour la reprise.
Le navigateur devait rester ouvert. Le serveur local empêchait deux imports simultanés
dans la même langue. Il ne gérait ni compte ni droit de publication.

## Parcours à essayer après la connexion

Un administrateur doit pouvoir préparer une extension sans la rendre visible immédiatement.
Exemple d’essai avec 151 déjà en ligne et une deuxième extension en préparation.

| Étape     | Action proposée                                                                                                        | Résultat à vérifier                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Découvrir | Filtrer les blocs puis leurs extensions par langue, nom, code et état.                                                 | Distinguer une source disponible chez TCGdex d’une extension accessible aux joueurs.                        |
| Choisir   | Sélectionner un bloc entier ou quelques extensions. Afficher les sources regroupées et le nombre de cartes prévu.      | La sélection seule ne télécharge rien. Un second clic ne crée aucun doublon.                                |
| Importer  | Lancer le traitement, suivre l’avancement et relancer les seuls échecs.                                                | Fermer la page puis se reconnecter permet de retrouver le résultat. 151 reste accessible.                   |
| Contrôler | Prévisualiser les cartes, logos et symboles. Comparer les ajouts, retraits et images absentes avec la version publiée. | Un fichier référencé mais corrompu bloque la publication. Une illustration absente est signalée séparément. |
| Publier   | Rendre une version validée disponible dans la langue choisie.                                                          | La liste et les liens directs servent la même version. Les autres langues restent inchangées.               |
| Retirer   | Masquer une extension ou revenir à la version précédente.                                                              | Les cartes possédées et les images partagées sont préservées. Tester le comportement des anciens liens.     |

## Travail à prévoir

1. **Accès.** Après la connexion, distinguer consultation et administration. Vérifier les
   autorisations côté serveur à chaque action, y compris via un appel direct. Tester visiteur,
   membre, administrateur et session expirée. L’ancien contrôle local ne suffit pas.
2. **Données.** Relier chaque bloc aux extensions et chaque édition aux sources TCGdex.
   Conserver séparément la sélection, la dernière tentative d’import, la version validée et
   la version publiée. Une mise à jour en échec ne doit pas dépublier la précédente.
3. **Traitement.** Réutiliser la recherche, la synchronisation et les validations du
   [package catalogue](../../packages/catalog/). Exécuter les imports côté serveur, enregistrer
   leur avancement et éviter les traitements concurrents sur les mêmes données.
4. **Diffusion.** Préparer une version vérifiée, publier ses fichiers avant son index et
   conserver la version précédente pour le retour arrière. Écarter les brouillons des fichiers
   publics. Journaliser l’auteur, la date, la langue et le résultat de chaque action.
5. **Essai de bout en bout.** Importer une deuxième extension, simuler une coupure, reprendre,
   corriger puis publier. Vérifier en tant que joueur, masquer et rétablir sans perte.

## Décisions ouvertes

- La disponibilité concerne-t-elle la consultation, les boosters ou les deux séparément ?
- Un bloc sélectionné doit-il inclure automatiquement ses futures extensions ?
- Qui peut publier et qui peut seulement préparer un import ?
- Que voit le propriétaire d’une carte quand son extension est masquée ?
