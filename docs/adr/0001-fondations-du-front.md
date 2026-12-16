# ADR 0001 — Rendre le front React dans le navigateur

- Statut — Acceptée
- Date — 2026-12-14

## Contexte

Le projet démarre sans serveur applicatif. Il doit permettre de parcourir des
cartes sur ordinateur et mobile, avec une navigation typée et des données
partagées entre les écrans. Le référencement de chaque carte reste secondaire
pour ce prototype.

## Décision

Livrer une application React en TypeScript compilée par Vite et rendue côté client.
TanStack Router orchestre les transitions et le préchargement. TanStack Query
partage les données entre les loaders et les composants afin d’éviter deux
requêtes pour la même ressource lors de la navigation.

## Alternatives écartées

Le rendu serveur avec TanStack Start faciliterait l’indexation des pages publiques.
Il introduirait dès maintenant un environnement d’exécution serveur à déployer
et à maintenir pour un besoin encore incertain.

## Conséquences

Le front peut être hébergé sous forme de fichiers statiques. L’hébergeur doit
renvoyer la page d’entrée pour les liens directs. Le contenu et les métadonnées
des routes dépendent de JavaScript. Réévaluer le rendu serveur si les aperçus
de partage ou l’indexation des extensions deviennent indispensables.
