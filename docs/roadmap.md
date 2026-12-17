# Feuille de route

[Documentation](README.md) · [Idées à explorer](ideas.md) · [Vision produit](produit/vision.md)

L’état actuel est décrit dans le [bilan](bilan.md).

## Périmètre actuel

- Ouvrir 151 depuis la liste, consulter ses 207 cartes et retrouver le focus au retour.
- Vérifier l’agrandissement et la fermeture d’une carte sur mobile et ordinateur,
  au clavier et au toucher, dans les deux thèmes.
- Conserver une [publication](publication.md) reproductible avec les seuls fichiers de 151.

Les prochaines étapes de l’interface restent à définir. À l’arrivée des comptes,
reprendre la [piste de gestion des imports et de la disponibilité](poc/catalogue.md).

## Pistes pour la suite

L’ordre de la suite reste à arbitrer. Les lots ci-dessous décrivent les dépendances
du parcours envisagé, sans engagement de calendrier. Le premier jalon jouable
serait de terminer un défi sur mobile, d’ouvrir un booster puis de retrouver
les cartes sur ordinateur avec le même compte.

### 1. Valider le comptage

La [vision](produit/vision.md), les [règles d’accès](produit/acces.md) et le
[glossaire](produit/collection.md) donnent le cadre. Faire vérifier la grille
fictive par deux personnes. Elles doivent obtenir les mêmes compteurs, y compris
pour une reverse seule, un doublon, une secrète et une promo.

### 2. Essayer la collection de démonstration

**Fiche carte** — Depuis la grille d’une extension, ouvrir une fiche
et retrouver sa position et le focus à la fermeture. Garder le nom et le
numéro lisibles si l’image manque. Permettre de réessayer après une erreur.

**Collection de démonstration** — Tester trois inventaires (vide, partiel,
terminé). Filtrer les versions manquantes et afficher la [médaille](produit/collection.md)
du dernier palier vérifié. Une reverse seule laisse la normale dans les
manquantes. Un objectif inconnu ne déclenche aucune médaille.

Valider les deux parcours avec les critères du premier écran. L’enrichissement des
espèces et les taux de tirage attendront leurs usages respectifs.

### 3. Dessiner le parcours sur mobile et ordinateur

**Livrables** — Arborescence publique et privée, wireframes et prototype cliquable
de la présentation, connexion, accueil, défi, ouverture, collection, fiche carte
et réglages. Prévoir un compte vide, une session expirée et une extension terminée.

**Pour avancer** — Tester deux versions du gain de partie, paquet attribué
ou extension choisie. Vérifier que le joueur sait ce qu’il gagne et comment
progresser dans son extension. Retenir une règle provisoire pour le prototype.

### 4. Choisir la direction artistique et tester les interactions

**Livrables** — Planches d’inspiration, pistes appliquées aux mêmes scènes,
maquettes haute fidélité et premiers composants du design system. Comparer
l’accueil, la découverte d’une ultra-rare et le passage à 100 %.

**Pour avancer** — Valider une piste en clair et sombre, sur téléphone et
ordinateur. Essayer le reflet, le zoom et la révélation rapide avec et sans
mouvement. Revoir [l’ouverture](produit/ouverture.md) sur un appareil tactile.

### 5. Construire le premier parcours jouable

**Livrables** — Règles d’un mini-jeu et de son défi, décisions d’architecture
sur les comptes et la sauvegarde, modèle de données, application de test
connectée au catalogue. Proposer un booster en récompense directe pour cet essai.

**Pour avancer** — Jouer le parcours connecté. Fermer la page pendant
l’ouverture et reprendre sur un autre appareil. Obtenir exactement le même
résultat, sans double débit ni double gain. Vérifier que le mode public
ne permet aucune partie.

### 6. Préparer la première version privée

**Livrables** — Accueil personnel, page Réglages avec thème, première icône,
les succès éventuellement retenus lors du cadrage de la gamification, limite de gains et règle de recharge expliquées. Ajouter les tests
de parcours, d’accessibilité et de synchronisation, puis un compte rendu d’essai.

**Pour avancer** — Observer une première visite et un retour le lendemain.
Vérifier que le joueur sait retrouver sa carte, comprendre sa progression et
reprendre une partie. Tester une collection presque terminée. Avant de promettre
la complétion, vérifier qu’aucune carte ne reste inaccessible gratuitement.

### 7. Équilibrer et étendre après les essais

**Livrables** — Simulateur et rapport comparant tirages de référence, pièces,
poussière et garanties. Décider ensuite des règles de recyclage, de la boutique
et des objets de succès. Voir [économie](produit/economie.md) et [progression](produit/progression.md).

**Pour avancer** — Mesurer le délai de la dernière carte avec et sans bonus.
Retenir la règle la plus simple qui préserve la surprise et assure une voie
gratuite vers le 100 %. Étendre ensuite le catalogue et les jeux selon les retours.

Les échanges, le social et les paiements restent hors de la première version.
