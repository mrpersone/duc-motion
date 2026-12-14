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
  `SubscriptionRepository`, `DashboardReader`, `FileStorage`, `PasswordHasher`,
  `TokenGenerator`, `UserProfileReader`.
- `auth-service.ts` : inscription, connexion, déconnexion, résolution de session.
- `user-service.ts` : profil public, abonnement/désabonnement, mise à jour du profil,
  changement de mot de passe.
- `animation-service.ts` : publication, liste filtrable, fil des créateurs suivis,
  détail avec comptage de vue, likes, suppression et téléchargement contrôlé.
- `dashboard-service.ts` : lecture du tableau de bord créateur (totaux et détail par
  animation).

### 3. Infrastructure (`server/src/infrastructure`)

Les implémentations concrètes des ports :

- `PrismaUserRepository`, `PrismaSessionRepository`, `PrismaAnimationRepository`,
  `PrismaSubscriptionRepository`, `PrismaDashboardReader` : accès aux données. Le
  dépôt d'animations agrège les compteurs (likes, téléchargements) et l'état
  `likedByMe` du visiteur ; le lecteur de tableau de bord calcule les totaux en
  lecture seule.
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

Le cas des likes et des abonnements a suivi exactement cette méthode :

1. `domain` : aucune règle nouvelle hors `ForbiddenError` (pas d'auto-abonnement).
2. `application/ports.ts` : ajout de `SubscriptionRepository` et des méthodes
   `like`, `unlike`, `countLikes`, `findCreatorIds` sur `AnimationRepository`.
3. `application` : les cas d'usage vivent dans `AnimationService` et `UserService`.
4. `infrastructure/prisma/subscription-repository.ts` : implémentation du port.
5. `http` : routes `POST/DELETE /animations/:id/like` et
   `POST/DELETE /users/:username/subscribe`.
6. `composition-root.ts` : injection du dépôt et du service.
7. Aucune modification des services existants en dehors de leurs dépendances.

## Client : organisation

- **`lib/api.ts`** : unique point de transport HTTP JSON. Les erreurs sont normalisées
  en `ApiError` (statut, code, champs).
- **`lib/media.ts`** : validation des formats/tailles, extraction de la durée et
  capture de miniature côté navigateur.
- **`services/`** : une fonction par cas d'usage API (`authService`, `userService`,
  `profileService`, `animationService`). L'upload passe par `XMLHttpRequest` pour
  exposer la progression.
- **`context/`** : `AuthProvider` orchestre l'état de session ; `auth-context.ts`
  expose le contexte et le hook `useAuth`.
- **`hooks/useAnimations.ts`** : chargement, rafraîchissement et pagination d'un flux
  filtré (global ou abonnements), avec annulation des requêtes obsolètes.
- **`components/`** : composants présentationnels réutilisables (`AnimationCard`,
  `AnimationGrid`, `AnimationPlayer`).
- **`pages/`** : composition des composants et appels aux services. `Following.tsx`
  réutilise `useAnimations` avec l'option `following` ; `Dashboard.tsx` expose les
  statistiques du créateur avec une table sur ordinateur et des cartes sur mobile.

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

## Tests

Les tests unitaires vivent dans `server/tests/` et s'exécutent avec le lanceur
intégré de Node (via `tsx`), sans framework supplémentaire :

- `tests/domain/` : règles pures (formats MIME, normalisation des tags, limites).
- `tests/application/` : cas d'usage (`AnimationService`, `UserService`) avec des
  doubles en mémoire qui implémentent les ports — aucune base de données requise.
- `tests/helpers/fakes.ts` : dépôts, stockage, hachage et jetons factices.

Les tests suivent donc la même inversion de dépendances que le code de
production : les services sont testés à travers leurs interfaces, pas à travers
Prisma.

## Données de démonstration

`server/prisma/seed.ts` crée trois créateurs et six animations. Les GIF sont
produits à la volée par `gifenc` (palette fixe, 12 images, boucle infinie) et
écrits dans `UPLOADS_DIR` : le seed fonctionne donc hors ligne, sans fichiers
binaires versionnés. Les likes, téléchargements et abonnements rendent le fil et
le tableau de bord immédiatement crédibles.
