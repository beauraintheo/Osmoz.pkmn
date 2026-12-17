# Publier le site et le catalogue

[Documentation](README.md) · [Synchroniser le catalogue](catalogue.md) · [ADR 0004](adr/0004-livrables-independants.md)

Le front et le catalogue forment deux livrables indépendants. Le front se compile
sans catalogue ni accès à TCGdex.

## Construire les livrables

Sur une machine neuve, restaurer le catalogue ou lancer `pnpm catalog:sync`
après installation des dépendances. Sauvegarder les corrections locales à part.

| Commande             | Sortie                  | Destination sur un domaine commun         |
| -------------------- | ----------------------- | ----------------------------------------- |
| `pnpm build`         | `dist/`                 | Racine du site, en préservant `/catalog/` |
| `pnpm build:catalog` | `dist-catalog/catalog/` | `/catalog/`                               |
| `pnpm build:release` | Les deux dossiers       | Préparation locale sans publication       |

Le catalogue contient l’index `/catalog/fr/expansions.json`, les fiches et les
images référencées. L’export vérifie la présence de chaque extension du registre
et le minimum de cartes par source. Pour les sources imbriquées comme `30th`
et `30th-c`, le préfixe le plus long détermine la source de chaque carte.
Le bilan indique combien de cartes n’ont pas d’illustration. Un champ `image`
à `null` est accepté. Un fichier référencé absent ou dont l’empreinte SHA-256
est incorrecte bloque la génération.

## Préparer les archives

Sous macOS ou Linux avec `zip`, lancer `pnpm package:release`. Cette commande
reconstruit les deux livrables hors ligne avant de créer les archives.
Décompresser les deux ZIP à la même racine. `front.zip` contient le contenu
de `dist/` : `public/` et les fichiers compilés. `catalog.zip` contient déjà le dossier `catalog/`.
Pour une mise à jour isolée, ne remplacer que les fichiers du livrable concerné.

## Configurer le domaine

Avant le build, définir `VITE_SITE_URL` dans `.env.local` avec l’origine publique sans barre
finale (exemple `https://example.org`) pour fournir une URL absolue aux réseaux sociaux.
Sans domaine configuré, le visuel de partage utilise le chemin local `/brand/partage.png`.

Configurer l’hébergement pour servir les fichiers statiques en priorité.
Les URL applicatives comme `/extensions/sv03.5` doivent renvoyer `index.html`.
Un fichier inexistant sous `/catalog/` doit répondre 404. Pour une mise à jour,
publier les images avant les fiches, puis l’index en dernier. Les images nommées
par empreinte peuvent rester en cache. Revalider les JSON et `index.html` à chaque visite.
