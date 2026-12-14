# Architecture — Duc Motion

Ce document décrit l'organisation du code et la manière dont les principes **SOLID**
sont appliqués. Il sert de guide pour ajouter une fonctionnalité sans casser la structure.

## Vue d'ensemble

```
duc-motion/
├─ client/                 # SPA React (Vite)
│  └─ src/
│     ├─ components/       # UI réutilisable (design system, layout, lecteur)
│     ├─ context/          # État global d'authentification
│     ├─ hooks/            # Chargement des flux d'animations
│     ├─ lib/              # Transport HTTP, helpers, styles, médias
│     ├─ pages/            # Pages associées aux routes
│     ├─ services/         # Appels API par domaine
│     └─ types.ts          # Types partagés côté client
└─ server/                 # API Express + Prisma
   ├─ prisma/schema.prisma # Modèle de données
   └─ src/
      ├─ domain/           # Entités, erreurs, règles média (aucune dépendance externe)
      ├─ application/      # Ports (interfaces) + services métier
      ├─ infrastructure/   # Implémentations concrètes (Prisma, bcrypt, stockage)
      ├─ http/             # Contrôleurs, routes, middlewares, validation
      ├─ config/           # Configuration d'environnement
      ├─ composition-root.ts # Assemblage des dépendances
      ├─ app.ts            # Application Express
      └─ index.ts          # Point d'entrée
```

La règle de dépendance est stricte : `domain` ne dépend de rien, `application`
dépend uniquement de `domain`, et `http` / `infrastructure` dépendent des deux.
Le sens inverse est interdit.

## Serveur : les couches

### 1. Domain (`server/src/domain`)

Le cœur métier, sans Express, sans Prisma :

- `models.ts` : entités `User`, `PublicUser`, `Animation`, `PublicAnimation` et mappings de sortie.
- `errors.ts` : hiérarchie d'erreurs (`AppError`, `ConflictError`, `UnauthorizedError`,
  `ValidationError`, `ForbiddenError`, `NotFoundError`).
- `media.ts` : formats acceptés, tailles maximales, catégories et normalisation
  des tags.

### 2. Application (`server/src/application`)

Les cas d'usage, indépendants de la technique :

- `ports.ts` : interfaces `UserRepository`, `SessionRepository`, `AnimationRepository`,
  `FileStorage`, `PasswordHasher`, `TokenGenerator`, `UserProfileReader`.
- `auth-service.ts` : inscription, connexion, déconnexion, résolution de session.
- `user-service.ts` : profil public, mise à jour du profil, changement de mot de passe.
- `animation-service.ts` : publication, liste filtrable, détail avec comptage de vue,
  suppression et téléchargement contrôlé.

### 3. Infrastructure (`server/src/infrastructure`)

Les implémentations concrètes des ports :

- `PrismaUserRepository`, `PrismaSessionRepository`, `PrismaAnimationRepository` :
  accès aux données.
- `BcryptPasswordHasher` : hachage des mots de passe.
- `CryptoTokenGenerator` : génération et hachage des jetons de session.
- `LocalFileStorage` : écriture des fichiers dans `uploads/année/mois`, suppression
  et résolution sécurisée des chemins.

### 4. HTTP (`server/src/http`)

L'adaptation HTTP :

- `validation/` : schémas Zod et parsing.
- `middleware/` : session, authentification, origine, rate-limit, upload multipart, erreurs.
- `controllers/` : traduction requête → service → réponse.
- `routes/` : association des routes aux contrôleurs.
- `app.ts` : sécurité HTTP, fichiers statiques (`/uploads`), montage des routeurs.

### 5. Composition root (`server/src/composition-root.ts`)

Seul endroit où les implémentations sont instanciées et injectées. C'est le point
d'assemblage de l'application.

## Application des principes SOLID

| Principe | Application concrète |
| --- | --- |
| **S** — Responsabilité unique | Un service par cas d'usage, un contrôleur par ressource, un dépôt par entité. Les contrôleurs ne contiennent pas de règles métier ; les services ne connaissent pas HTTP. |
| **O** — Ouvert/fermé | Les erreurs héritent de `AppError` : ajouter un cas d'erreur ne modifie pas le gestionnaire central. Les middlewares sont composables sans modifier les routes existantes. |
| **L** — Substitution de Liskov | Toute implémentation d'un port (`UserRepository`, `PasswordHasher`…) est interchangeable : Prisma peut être remplacé par un autre stockage sans toucher aux services. |
| **I** — Ségrégation des interfaces | Interfaces fines et spécialisées (`UserRepository`, `SessionRepository`, `TokenGenerator`) plutôt qu'une grosse interface fourre-tout. |
| **D** — Inversion des dépendances | `AuthService` dépend d'abstractions et reçoit ses implémentations par constructeur. Le composition root choisit les implémentations. |

### Exemple : ajouter une fonctionnalité

Pour ajouter « liker une animation » :

1. `domain` : définir les règles (un like par utilisateur, pas d'auto-like).
2. `application/ports.ts` : ajouter `LikeRepository`.
3. `application/like-service.ts` : implémenter le cas d'usage.
4. `infrastructure/prisma/like-repository.ts` : implémenter le port.
5. `http/controllers/like-controller.ts` + `routes/like-routes.ts`.
6. `composition-root.ts` : injecter le dépôt et le service.
7. `app.ts` : monter le routeur.

## Client : organisation

- **`lib/api.ts`** : unique point de transport HTTP JSON. Les erreurs sont normalisées
  en `ApiError` (statut, code, champs).
- **`lib/media.ts`** : validation des formats/tailles, extraction de la durée et
  capture de miniature côté navigateur.
- **`services/`** : une fonction par cas d'usage API (`authService`, `userService`,
  `animationService`). L'upload passe par `XMLHttpRequest` pour exposer la progression.
- **`context/`** : `AuthProvider` orchestre l'état de session ; `auth-context.ts`
  expose le contexte et le hook `useAuth`.
- **`hooks/useAnimations.ts`** : chargement, rafraîchissement et pagination d'un flux
  filtré, avec annulation des requêtes obsolètes.
- **`components/`** : composants présentationnels réutilisables (`AnimationCard`,
  `AnimationGrid`, `AnimationPlayer`).
- **`pages/`** : composition des composants et appels aux services.

Cette séparation permet de modifier le transport (par exemple ajouter un refresh
token) sans toucher aux pages.

## Sécurité

- Mots de passe hachés avec **bcrypt** (12 tours).
- Jetons de session aléatoires (32 octets), stockés **hachés en SHA-256**.
- Cookie `HttpOnly`, `SameSite=Lax`, `Secure` en production.
- Vérification d'origine sur toutes les mutations (protection CSRF).
- Rate-limit sur l'inscription et la connexion.
- Validation systématique des entrées avec Zod.
- Les requêtes SQL passent par Prisma (requêtes paramétrées).
