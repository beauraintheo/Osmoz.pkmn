# Osmoz · Prototype Collection

[Feuille de route](roadmap.md) · Phase 2 · Tickets pour Linear

**Objectif du projet** — Parcourir une extension réelle en français sur mobile et
ordinateur, puis repérer les versions manquantes dans un inventaire de démonstration.

| Référence locale | Ticket                                                  | Jalon      | Priorité | Estimation | Dépendances       |
| ---------------- | ------------------------------------------------------- | ---------- | -------- | ---------- | ----------------- |
| COL-01           | Vérifier la couverture d’une extension française        | Catalogue  | Haute    | 2 pts      | Aucune            |
| COL-02           | Charger et valider les cartes de l’extension pilote     | Catalogue  | Haute    | 3 pts      | COL-01            |
| COL-03           | Parcourir la grille et consulter une fiche carte        | Catalogue  | Haute    | 5 pts      | COL-02, maquettes |
| COL-04           | Calculer la complétion par version de carte             | Complétion | Normale  | 3 pts      | COL-02            |
| COL-05           | Filtrer les versions manquantes et afficher la médaille | Complétion | Normale  | 3 pts      | COL-03, COL-04    |

Les points indiquent un effort relatif proposé. Les références locales servent à
relier les tickets avant attribution des identifiants Linear. Le ticket de cadrage
de phase 1 existe déjà. La direction artistique avance en parallèle du catalogue.

## COL-01 · Vérifier la couverture d’une extension française

**Recherche technique · Haute · 2 points · Aucun prérequis**

### Objectif

Choisir une extension dont on peut afficher les cartes et déterminer quels
compteurs seront fiables. Examiner ME5 en premier, sans présumer de sa disponibilité.

### Périmètre

- Interroger TCGdex en français pour l’extension, ses cartes et un échantillon de fiches détaillées.
- Comparer les résultats à une liste de référence indépendante et datée. Distinguer numéros standard, secrètes et variantes.
- Relever les identifiants, noms, numéros, raretés, illustrations et informations sur les reverse. Distinguer données absentes et absence confirmée d’une version.

### Hors périmètre

Intégration dans l’application, import de toutes les extensions, PokéAPI, probabilités de tirage et maquettes.

### Critères d’acceptation

- [ ] Le relevé indique les sources, la date, la langue, les requêtes reproductibles et l’identifiant de l’extension.
- [ ] Les totaux attendus et observés sont rapprochés. Les écarts, champs manquants et limites de vérification sont listés.
- [ ] Une extension exploitable est recommandée. Si ME5 est écartée, le motif et le résultat de l’essai sur une autre extension sont précisés.
- [ ] Pour chaque compteur, le relevé indique si le dénominateur est vérifiable. Une liste de reverse non vérifiée bloque uniquement les objectifs qui en dépendent.
- [ ] Des exemples de réponses réutilisables en test couvrent une carte de référence, une reverse et une image absente. Les cas simulés sont identifiés.

**Livrable** — Un relevé de couverture dans la documentation du projet et des échantillons de test pour COL-02.

## COL-02 · Charger et valider les cartes de l’extension pilote

**Développement · Données · Haute · 3 points · Bloqué par COL-01**

### Objectif

Fournir au front un catalogue typé, ordonné et indépendant des données de possession.

### Périmètre

- Créer les schémas Zod et les requêtes TanStack Query de la feature collection.
- Charger la série et sa liste de cartes. Prévoir une requête de détail à la demande si nécessaire.
- Conserver le numéro imprimé et la rareté fournie. Distinguer extension, numéro et version, même avec une illustration identique.
- Exposer les données nécessaires à la grille, à la fiche et aux compteurs.

### Hors périmètre

Interface, compte utilisateur, inventaire, calcul de progression et récupération des espèces.

### Critères d’acceptation

- [ ] Sur l’extension pilote, les identifiants et le nombre de numéros distincts correspondent au relevé COL-01.
- [ ] Les cartes suivent l’ordre de l’extension, y compris les numéros à plusieurs chiffres et les secrètes.
- [ ] Une normale et une reverse de même numéro restent identifiables séparément. Une information inconnue ne génère aucune version fictive.
- [ ] Une image absente n’invalide pas la liste. Une réponse invalide sur un champ obligatoire remonte une erreur exploitable.
- [ ] Les tests couvrent les réponses retenues, les erreurs réseau et de validation, les champs facultatifs et l’ordre des cartes, sans dépendre de l’API en direct.

**Livrable** — Requêtes, schémas et tests utilisables par COL-03 et COL-04.

## COL-03 · Parcourir la grille et consulter une fiche carte

**Interface · Haute · 5 points · Bloqué par COL-02 et les maquettes de la grille et de la fiche**

### Objectif

Permettre de parcourir une extension sur téléphone et ordinateur, d’examiner une carte et de reprendre la navigation au même endroit.

### Périmètre

- Afficher le nom de l’extension, le nombre de numéros référencés et une grille ordonnée avec une entrée par numéro.
- Ouvrir une fiche avec illustration agrandie, nom, numéro, rareté et versions connues.
- Prévoir le chargement, l’erreur avec nouvelle tentative, la liste vide et l’illustration indisponible.

### Hors périmètre

Conception de la DA, effets holographiques, ouverture de boosters, filtres de possession, compteurs et médailles.

### Critères d’acceptation

- [ ] La grille affiche les cartes du catalogue réel sans appeler systématiquement la fiche de chaque carte au chargement.
- [ ] La sélection au toucher, à la souris ou au clavier ouvre la bonne fiche. À la fermeture, la position et le focus reviennent à la carte.
- [ ] Une carte sans illustration conserve un nom et un numéro lisibles. Une erreur de chargement permet de réessayer.
- [ ] À 375 et 1 440 pixels de largeur, la page reste utilisable sans défilement horizontal en clair et en sombre.
- [ ] Les tests couvrent les états de la page et le parcours grille → fiche → grille, avec contrôle d’accessibilité.

**Livrable** — Démo 1 navigable avec les données réelles d’une extension, sans inventaire.

## COL-04 · Calculer la complétion par version de carte

**Logique métier · Normale · 3 points · Bloqué par COL-02 · Parallèle à COL-03**

### Objectif

Calculer les versions possédées et manquantes sans qu’une reverse valide la normale du même numéro.

### Périmètre

- Préparer des inventaires simulés vide, partiel et terminé, indépendants du catalogue.
- Calculer les compteurs des versions de référence standard, des secrètes et des reverse. Composer les paliers vérifiables à partir de ces listes.
- Renvoyer les versions manquantes, le dernier palier atteint et le suivant sans dépendre des noms affichés.

### Hors périmètre

Interface, persistance, désenchantement, succès, promotions, trophées et équilibrage.

### Critères d’acceptation

- [ ] Pour un numéro possédé uniquement en reverse, la normale reste manquante. Le cas inverse est également couvert.
- [ ] Posséder les deux versions valide deux cases distinctes. Un troisième exemplaire identique n’augmente aucun compteur.
- [ ] Dans l’exemple avec 198 normales, 27 secrètes et 120 reverse, si seule la normale 42 manque, les compteurs sont 197/198, 224/225 et 344/345. Son ajout les complète tous les trois.
- [ ] Une liste vide ou inconnue ne produit ni 100 % ni médaille. L’absence de données reverse ne bloque pas les compteurs normaux vérifiés.
- [ ] Les tests couvrent les inventaires vide, partiel, terminé et les doublons, y compris un même numéro dans deux extensions.

**Livrable** — Calculs testés et inventaires de démonstration réutilisables par COL-05.

## COL-05 · Filtrer les versions manquantes et afficher la médaille

**Interface · Normale · 3 points · Bloqué par COL-03 et COL-04**

### Objectif

Montrer au collectionneur où il en est dans la série et quelles cartes il lui reste à trouver.

### Périmètre

- Brancher les inventaires simulés sur la grille et la fiche. Afficher « Collection de démonstration ».
- Ajouter un filtre « Manquantes » et indiquer les versions acquises ou absentes dans la fiche.
- Afficher la médaille du dernier palier atteint à côté de la série et la fraction du prochain objectif. Garder les noms des paliers modifiables.

### Hors périmètre

Création de succès, récompenses, charmes, économie, compte et sauvegarde. La médaille résume uniquement la complétion.

### Critères d’acceptation

- [ ] Une carte possédée uniquement en reverse apparaît encore dans « Manquantes » si sa normale est requise. La fiche précise quelle version manque.
- [ ] Une carte dont toutes les versions requises sont acquises disparaît du filtre. Désactiver le filtre restaure toute la série.
- [ ] Avant le premier palier, seul le compteur apparaît. Après le dernier, la médaille et le total restent visibles sans objectif fictif.
- [ ] Une liste de reverse inconnue ne crée ni carte manquante ni palier invérifiable.
- [ ] Le statut reste compréhensible sans couleur. Le parcours de filtrage et d’inspection est testé sur mobile et ordinateur, dans les deux thèmes, au clavier et avec un contrôle d’accessibilité.

**Livrable** — Démo 2 avec trois états de collection reproductibles et un passage de palier vérifiable.
