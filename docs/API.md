# API — Duc Motion

Base URL en développement : `http://localhost:4000/api` (proxy Vite : `/api`).

Toutes les réponses sont en JSON. Les erreurs suivent ce format :

```json
{
  "error": {
    "message": "Message lisible",
    "code": "validation_error",
    "fields": { "email": "Adresse email invalide." }
  }
}
```

Codes HTTP utilisés : `400`, `401`, `403`, `404`, `409`, `429`, `500`.

## Authentification

| Méthode | Route | Corps | Réponse |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | `{ username, email, password }` | `201 { user }` + cookie de session |
| `POST` | `/auth/login` | `{ email, password }` | `200 { user }` + cookie de session |
| `POST` | `/auth/logout` | — | `204` + cookie supprimé |
| `GET` | `/auth/me` | — | `200 { user: User \| null }` |

Règles :

- `username` : 3 à 24 caractères, lettres/chiffres/points/tirets/underscores, converti en minuscules.
- `email` : format valide, converti en minuscules.
- `password` : 8 à 72 caractères.

Cookie : `dm_session`, `HttpOnly`, `SameSite=Lax`, durée 7 jours.

## Utilisateurs

| Méthode | Route | Auth | Corps | Réponse |
| --- | --- | --- | --- | --- |
| `GET` | `/users/:username` | non | — | `200 { profile }` |
| `POST` | `/users/:username/subscribe` | oui | — | `200 { following, followersCount }` |
| `DELETE` | `/users/:username/subscribe` | oui | — | `200 { following, followersCount }` |
| `GET` | `/users/me/dashboard` | oui | — | `200 { dashboard }` |
| `PATCH` | `/users/me` | oui | `{ displayName, bio }` | `200 { user }` |
| `POST` | `/users/me/password` | oui | `{ currentPassword, newPassword }` | `204` |

Le profil public contient en plus les compteurs `animationsCount`, `followersCount`
et `followingCount`, ainsi que `isFollowing` (abonnement du visiteur connecté).
S'abonner à soi-même renvoie `403`, un créateur inconnu `404`. Les deux opérations
sont idempotentes. Le changement de mot de passe invalide toutes les autres
sessions de l'utilisateur.

`GET /users/me/dashboard` renvoie les statistiques du créateur connecté :

```json
{
  "dashboard": {
    "totals": {
      "animations": 12,
      "views": 1340,
      "likes": 220,
      "downloads": 76,
      "followers": 48
    },
    "animations": [
      {
        "id": "cm...",
        "title": "Neon Loop",
        "thumbnailUrl": "/uploads/2026/12/uuid.jpg",
        "views": 310,
        "likesCount": 42,
        "downloadsCount": 18,
        "downloadsEnabled": true,
        "createdAt": "2026-12-14T09:00:00.000Z"
      }
    ]
  }
}
```

Les totaux agrègent toutes les animations du créateur, les abonnés correspondent
aux abonnements reçus. La liste est triée de la plus récente à la plus ancienne.

## Animations

| Méthode | Route | Auth | Corps | Réponse |
| --- | --- | --- | --- | --- |
| `GET` | `/animations` | non | — | `200 { items, total, limit, offset }` |
| `GET` | `/animations/following` | oui | — | `200 { items, total, limit, offset }` |
| `GET` | `/animations/:id` | non | — | `200 { animation }` |
| `GET` | `/animations/:id/download` | non | — | fichier (`403` si désactivé) |
| `POST` | `/animations` | oui | `multipart/form-data` | `201 { animation }` |
| `POST` | `/animations/:id/like` | oui | — | `200 { liked, likesCount }` |
| `DELETE` | `/animations/:id/like` | oui | — | `200 { liked, likesCount }` |
| `DELETE` | `/animations/:id` | oui | — | `204` |

Paramètres de liste :

- `category` : `Animation`, `3D`, `Motion design`, `Court-métrage` ou `Autre`.
- `q` : recherche sur le titre, la description, les tags et le créateur.
- `author` : pseudo du créateur.
- `limit` (1–48, défaut 12) et `offset` (défaut 0).

Chaque appel à `GET /animations/:id` incrémente le compteur de vues. Ajoutez
`?view=0` pour consulter une animation sans compter une vue.

`GET /animations/following` renvoie uniquement les animations des créateurs suivis
par l'utilisateur connecté (fil « Abonnements »). Il accepte `category`, `q`,
`limit` et `offset`.

Les routes de like sont idempotentes et renvoient l'état à jour. Le champ
`likedByMe` de chaque animation dépend du visiteur : il vaut `false` pour un
utilisateur anonyme.

### Publication

`POST /animations` accepte un formulaire `multipart/form-data` :

| Champ | Requis | Règles |
| --- | --- | --- |
| `file` | oui | MP4, WebM, GIF ou WebP animé, 50 Mo maximum |
| `title` | oui | 3 à 80 caractères |
| `description` | non | 500 caractères maximum |
| `category` | oui | une des catégories ci-dessus |
| `tags` | non | séparés par des virgules, 8 tags de 24 caractères maximum |
| `durationSec` | non | entre 0 et 60 secondes (calculée côté client) |
| `downloadsEnabled` | non | `true` par défaut ; `false` interdit le téléchargement |
| `thumbnail` | non | JPEG, PNG ou WebP, 5 Mo maximum |

Le serveur revalide le type MIME, la taille et la durée : un fichier de plus de
60 secondes ou de plus de 50 Mo est refusé (`400`). Le nom du fichier stocké est
aléatoire ; seul le nom d'origine est conservé pour le téléchargement.

### Téléchargement

`GET /animations/:id/download` renvoie le fichier original avec
`Content-Disposition: attachment`. Si le créateur a désactivé le téléchargement,
la route répond **`403`** même si l'interface masque le bouton. Chaque
téléchargement réussi est enregistré et alimente `downloadsCount`.

### Objet `animation`

```json
{
  "id": "cm...",
  "title": "Neon Loop",
  "description": "Une boucle lumineuse.",
  "category": "Motion design",
  "tags": ["loop", "neon"],
  "fileName": "neon-loop.mp4",
  "mimeType": "video/mp4",
  "sizeBytes": 4823000,
  "durationSec": 12.4,
  "thumbnailUrl": "/uploads/2026/12/uuid.jpg",
  "views": 42,
  "downloadsEnabled": true,
  "createdAt": "2026-12-14T09:00:00.000Z",
  "updatedAt": "2026-12-14T09:00:00.000Z",
  "fileUrl": "/uploads/2026/12/uuid.mp4",
  "author": {
    "id": "cm...",
    "username": "studio.duck",
    "displayName": "Studio Duck",
    "avatarUrl": null
  },
  "likesCount": 7,
  "downloadsCount": 3,
  "likedByMe": false
}
```

## Fichiers

Les fichiers sont servis sur `/uploads/<année>/<mois>/<uuid>.<ext>` avec
`Cache-Control: immutable`. Le serveur Express prend en charge les requêtes
`Range` pour la lecture vidéo. Les noms de fichiers sont aléatoires et le
répertoire ne liste pas son contenu.

## Sécurité

- Toutes les mutations (`POST`, `PATCH`, `DELETE`) exigent un en-tête `Origin`
  correspondant à `CLIENT_ORIGIN`.
- L'inscription et la connexion sont limitées à 20 tentatives par 15 minutes et par IP.
- La publication est limitée à 30 envois par heure et par IP.
- Les entrées sont validées côté serveur avec Zod ; les messages d'erreur sont
  renvoyés dans `error.fields`.
- Les en-têtes `X-Content-Type-Options: nosniff` et `Referrer-Policy` sont appliqués
  à toutes les réponses.
