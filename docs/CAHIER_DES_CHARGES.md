# Cahier des charges — Duc Motion v1

> Statut : **validé** le 14/12/2026.
> Plateforme communautaire de publication et de partage de courtes animations.

## 1. Vision

Duc Motion est un « mini YouTube » dédié à l'animation. Les créateurs publient de
courtes animations (vidéos courtes, GIF, WebP animés) ; les visiteurs les regardent,
les likent, les téléchargent et s'abonnent aux créateurs.

## 2. Périmètre fonctionnel V1

### 2.1 Comptes et authentification

| Fonction | Détail |
| --- | --- |
| Inscription | email + pseudo unique + mot de passe (8 caractères minimum), hash `bcrypt` |
| Connexion / déconnexion | session en base, cookie `HttpOnly` `SameSite=Lax`, durée 7 jours |
| Profil public | `/u/[pseudo]` : avatar, bio, animations publiées, nombre d'abonnés |
| Paramètres | modifier nom affiché, bio, avatar et mot de passe |
| Rôles | `user` / `admin` (suppression de contenus) |

### 2.2 Publication

- Formats acceptés : **MP4, WebM, GIF, WebP animés**.
- Limite : **50 Mo max**, vidéo **60 secondes max**.
- Miniature : extraite automatiquement de la vidéo, sinon image uploadée, sinon dégradé.
- Métadonnées : titre (3–100 caractères), description (1000 caractères max),
  catégorie, **5 tags maximum**.
- Publication immédiate (pas de brouillon en V1).
- **Téléchargement activable/désactivable** par le créateur, animation par animation
  (activé par défaut).
- Gestion « Mes animations » : modifier et supprimer.

### 2.3 Consultation

- **Accueil** : hero, feed (récent / populaires), filtres par catégorie.
- **Page animation** `/a/[id]` : lecteur (lecture en boucle pour GIF/WebP), informations,
  auteur, compteurs, boutons Like / Télécharger / S'abonner.
- **Recherche** par titre, tags et auteur.
- **Téléchargement** du fichier original avec compteur, **uniquement si le créateur
  l'autorise** : bouton masqué et API refusée (403) sinon.
- Compteur de vues.

### 2.4 Interactions sociales

- **Like / Unlike** : un seul par utilisateur et par animation.
- **Abonnement / désabonnement** : un seul par utilisateur, impossible de s'abonner à soi-même.
- Compteurs calculés côté serveur.
- Les commentaires sont hors V1 (voir backlog).

### 2.5 Administration

- Rôle admin : suppression de toute animation et masquage d'un compte problématique.

## 3. Exigences non fonctionnelles

- **Responsive** mobile-first, thème sombre, animations subtiles.
- **Sécurité** : validation type MIME + extension + taille, noms de fichiers UUID,
  sessions en base, vérification d'origine sur les mutations, rate-limit basique
  sur la connexion et l'upload.
- **Performance** : streaming vidéo avec support `Range`, images `next/image`,
  pagination du feed (12 par page).
- **Accessibilité** : contrastes AA, navigation clavier, `alt`, labels explicites.
- **SEO** : metadata et OpenGraph par page.
- **Langue** : interface entièrement en français.

## 4. Stack technique

- **Client** : React 19 + Vite + TypeScript + Tailwind CSS 4 + React Router
- **API** : Node.js + Express 5 + TypeScript
- **Données** : Prisma + SQLite (migration PostgreSQL prévue)
- Authentification maison : `bcryptjs` + sessions en base
- Validation des entrées avec **Zod**
- Uploads stockés dans `./uploads`, servis par une route API avec support `Range`
- **GitHub Actions** : build API + client à chaque push
- **Push GitHub à chaque étape**

## 5. Modèle de données

```prisma
User         id, email, username, passwordHash, displayName, bio, avatarUrl,
             role, createdAt
Session      id, token, userId, expiresAt
Animation    id, title, description, category, tags, filePath, fileName, mimeType,
             sizeBytes, durationSec, thumbnailUrl, views, downloadsEnabled, createdAt, authorId
Like         userId + animationId (clé composite), createdAt
Download     id, animationId, userId?, createdAt
Subscription subscriberId + creatorId (clé composite), createdAt
```

## 6. Backlog V2

Commentaires, notifications, messagerie, playlists/collections, signalements,
modération automatique, monétisation, live, application mobile, i18n.

## 7. Découpage en étapes

1. **Init** : projet, README, `.gitignore`, dépôt GitHub, CI
2. **Design system** : layout, navbar, footer, pages statiques
3. **Base de données + authentification**
4. **Upload + feed + lecteur**
5. **Likes, téléchargements, abonnements**
6. **Recherche, profils, dashboard créateur**
7. **Polish, tests, documentation de déploiement**

## 8. Critères d'acceptation

- [ ] Un visiteur peut créer un compte, se connecter, publier une animation et la voir dans le feed.
- [ ] Un autre utilisateur peut la liker, la télécharger et s'abonner au créateur ; les compteurs se mettent à jour.
- [ ] Impossible de liker ou s'abonner deux fois, ou de s'abonner à soi-même.
- [ ] Les fichiers invalides ou trop lourds sont rejetés avec un message clair.
- [ ] Le téléchargement est bloqué quand le créateur l'a désactivé (bouton masqué, API en 403).
- [ ] Le site est utilisable sur mobile et desktop.

## 9. Décisions validées

| Sujet | Décision |
| --- | --- |
| Stack | React + Vite + Express + Tailwind + SQLite (Prisma) |
| Commentaires | V2 |
| Langue | Français uniquement |
| Upload | 50 Mo max, 60 s max |
| Téléchargement | Activable/désactivable par le créateur (activé par défaut) |
| Dépôt GitHub | Public |
