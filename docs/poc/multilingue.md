# POC · Plusieurs langues de cartes

[Idées](../ideas.md) · [Catalogue français](../catalogue.md) · [Administration](catalogue.md)

**Statut** — Essai mis de côté. Le site et les commandes utilisent uniquement le
[registre français](../../packages/catalog/registry.json). Le chemin `/catalog/fr/`
reste stable pour les illustrations déjà importées.

## Question à trancher

Une personne qui possède une carte française et une carte japonaise doit-elle suivre
deux collections ou une collection avec plusieurs éditions ? Vérifier d’abord ce besoin
sur une extension. Le choix de la langue des cartes est indépendant de la traduction du site.

## Ce que couvrait l’essai

Le prototype séparait les registres français, japonais et anglais, les instantanés,
les corrections et les images. Il transmettait la langue aux commandes d’import,
aux liens et aux clés de cache. Le scénario de test utilisait le même identifiant
dans deux langues pour détecter les mélanges. Seul le français contenait des données réelles.

## Si la piste est reprise

1. Choisir une deuxième édition et vérifier auprès de TCGdex ses identifiants, ses
   listes de cartes, ses numéros et ses variantes. Éviter les rapprochements par numéro seul.
2. Définir comment compter les doublons et la progression. Préserver les identifiants
   français et prévoir la migration des données personnelles.
3. Isoler par édition les registres, imports, corrections, rapports et fichiers publiés.
   Valider la langue à l’entrée et refuser les chemins d’images d’une autre édition.
4. Réintroduire la sélection dans les commandes et les liens. Inclure l’édition dans les
   clés de cache et décider quoi afficher lorsqu’une extension manque dans la langue choisie.
5. Tester deux imports avec un même identifiant, une correction locale et une publication
   partielle. Passer d’une édition à l’autre puis revenir en arrière. Vérifier les images,
   les compteurs, le focus et la stabilité des liens existants.
