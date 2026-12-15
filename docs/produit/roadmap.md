# Osmoz · Feuille de route et livrables

[Suivi des décisions](README.md) · 15 décembre 2026 · Séquencement proposé

**Premier prototype** — Parcourir une extension française sur mobile et ordinateur,
puis identifier les versions manquantes dans une collection de démonstration.

**Jalon jouable ultérieur (phase 5)** — Depuis un navigateur mobile, créer un compte,
terminer un défi, recevoir un booster, l’ouvrir et retrouver ses cartes sur
ordinateur. Une série réelle et un mini-jeu suffisent pour vérifier ce parcours.

Les livrables ci-dessous sont à produire sauf mention contraire. Les étapes
indiquent les dépendances du travail, sans engagement de calendrier.

## 1. Cadrer la collection · en cours

**Livrables** — [Vision](vision.md) réécrite, [accès](acces.md) validé,
[glossaire de collection](collection.md) et grille de
comptage avec des exemples de normale, reverse, secrète, double et promo.

**Pour avancer** — Deux personnes qui lisent la grille obtiennent les mêmes
compteurs sur la grille fictive, y compris avec une reverse seule.

## 2. Explorer une extension · prochain lot

**Catalogue** — Parcourir les 120 numéros de Nuit Noire, ouvrir une fiche
et retrouver sa position et le focus à la fermeture. Garder le nom et le
numéro lisibles si l’image manque. Permettre de réessayer après une erreur.

**Collection de démonstration** — Tester trois inventaires (vide, partiel,
terminé). Filtrer les versions manquantes et afficher la [médaille](collection.md)
du dernier palier vérifié. Une reverse seule laisse la normale dans les
manquantes. Un objectif inconnu ne déclenche aucune médaille.

**Pour avancer** — Vérifier les deux parcours à 375 et 1 440 px en clair
et en sombre, au clavier et au toucher, avec un contrôle d’accessibilité.

L’enrichissement des espèces et les taux de tirage attendront leurs usages
respectifs. Vérifier les conditions de diffusion avant publication.

## 3. Dessiner le parcours sur mobile et ordinateur

**Livrables** — Arborescence publique et privée, wireframes et prototype cliquable
de la présentation, connexion, accueil, défi, ouverture, collection, fiche carte
et réglages. Prévoir un compte vide, une session expirée et une série terminée.

**Pour avancer** — Tester deux versions du gain de partie, paquet attribué
ou extension choisie. Vérifier que le joueur sait ce qu’il gagne et comment
continuer sa série. Retenir une règle provisoire pour le prototype.

## 4. Choisir la direction artistique et tester les interactions

**Livrables** — Planches d’inspiration, pistes appliquées aux mêmes scènes,
maquettes haute fidélité et premiers composants du design system. Comparer
l’accueil, la découverte d’une ultra-rare et le passage à 100 %.

**Pour avancer** — Valider une piste en clair et sombre, sur téléphone et
ordinateur. Essayer le reflet, le zoom et la révélation rapide avec et sans
mouvement. Revoir [l’ouverture](ouverture.md) sur un appareil tactile.

## 5. Construire le premier parcours jouable

**Livrables** — Règles d’un mini-jeu et de son défi, décisions d’architecture
sur les comptes et la sauvegarde, modèle de données, application de test
connectée au catalogue. Proposer un booster en récompense directe pour cet essai.

**Pour avancer** — Jouer le parcours connecté. Fermer la page pendant
l’ouverture et reprendre sur un autre appareil. Obtenir exactement le même
résultat, sans double débit ni double gain. Vérifier que le mode public
ne permet aucune partie.

## 6. Préparer la première version privée

**Livrables** — Accueil personnel, page Réglages avec thème, première icône,
les succès éventuellement retenus lors du cadrage de la gamification, limite de gains et règle de recharge expliquées. Ajouter les tests
de parcours, d’accessibilité et de synchronisation, puis un compte rendu d’essai.

**Pour avancer** — Observer une première visite et un retour le lendemain.
Vérifier que le joueur sait retrouver sa carte, comprendre sa progression et
reprendre une partie. Tester une collection presque terminée. Avant de promettre
la complétion, vérifier qu’aucune carte ne reste inaccessible gratuitement.

## 7. Équilibrer et étendre après les essais

**Livrables** — Simulateur et rapport comparant tirages de référence, pièces,
poussière et garanties. Décider ensuite des règles de recyclage, de la boutique
et des objets de succès. Voir [économie](economie.md) et [progression](progression.md).

**Pour avancer** — Mesurer le délai de la dernière carte avec et sans bonus.
Retenir la règle la plus simple qui préserve la surprise et assure une voie
gratuite vers le 100 %. Étendre ensuite le catalogue et les jeux selon les retours.

Les échanges, le social et les paiements restent hors de la première version.

## Idée de jeu à conserver pour la suite

**Défi mémoire — retrouver tous les Pokémon.** En complément des mini-jeux
courts, proposer un quiz long où le joueur saisit de mémoire les noms de
toutes les espèces d’une liste. Essayer une génération avant le Pokédex entier.
Afficher les noms trouvés et le nombre restant. Tester la reprise de partie
sur mobile, les accents et les variantes de saisie.

Une liste entièrement retrouvée peut débloquer un succès de jeu indépendant
du Pokédex de collection. Connaître le nom d’une espèce et posséder sa carte
sont deux accomplissements différents.
