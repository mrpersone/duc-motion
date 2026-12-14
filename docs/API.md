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

Routes protégées (session requise).

| Méthode | Route | Corps | Réponse |
| --- | --- | --- | --- |
| `PATCH` | `/users/me` | `{ displayName, bio }` | `200 { user }` |
| `POST` | `/users/me/password` | `{ currentPassword, newPassword }` | `204` |

Le changement de mot de passe invalide toutes les autres sessions de l'utilisateur.

## Objet `User`

```json
{
  "id": "cm...",
  "username": "studio.duck",
  "displayName": "Studio Duck",
  "bio": "Animation 2D et motion design.",
  "avatarUrl": null,
  "role": "user",
  "createdAt": "2026-12-14T09:00:00.000Z"
}
```

L'email n'est jamais exposé publiquement.

## Sécurité

- Toutes les mutations (`POST`, `PATCH`, `DELETE`) exigent un en-tête `Origin`
  correspondant à `CLIENT_ORIGIN`.
- L'inscription et la connexion sont limitées à 20 tentatives par 15 minutes et par IP.
- Les entrées sont validées côté serveur avec Zod ; les messages d'erreur sont
  renvoyés dans `error.fields`.
