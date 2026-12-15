# Duc Motion

> Le mini YouTube de l'animation — publiez vos courtes animations, faites-vous liker,
> télécharger et rassembler une communauté.

Duc Motion est une plateforme web où les créateurs publient de courtes animations
(MP4, WebM, GIF, WebP), et où les visiteurs peuvent les regarder, les liker, les
télécharger et s'abonner aux créateurs.

## Fonctionnalités (v1)

- Comptes : inscription, connexion, profil public `/u/[pseudo]`, paramètres
- Publication : upload 50 Mo / 60 s, miniature, titre, description, catégorie, tags, option de téléchargement
- Consultation : feed, page animation, lecteur, recherche, filtres, fil des abonnements
- Interactions : likes, téléchargements, abonnements, compteurs, vues
- Tableau de bord créateur : totaux et détail par animation (vues, likes, téléchargements)
- Administration : suppression de contenus

## Stack

| Côté | Technologies |
| --- | --- |
| Client | React 19, Vite, TypeScript, Tailwind CSS 4, React Router |
| API | Node.js, Express, TypeScript, Zod |
| Données | SQLite via Prisma |
| Auth | Sessions en base, cookies `HttpOnly`, `bcryptjs` |
| Fichiers | Upload local (`uploads/`), streaming avec support `Range` |
| CI | GitHub Actions (build API + client) |

## Design

Interface sombre et chaude, sans dégradé décoratif : encre `#0B0A09`, ivoire `#F4EFE4`,
un seul accent vermillon `#FF6A3D`. Titres en **Instrument Serif**, texte et interface en
**Poppins**. Les blocs sont séparés par des filets d'un pixel plutôt que par des boîtes
empilées, et la couleur vient des animations, pas des effets d'interface.

Les GIF du héros et du jeu de démonstration sont générés localement
(`server/prisma/gif-renderer.ts`) selon trois motifs — orbite, onde, treillis — recolorés
avec la palette du site.

## Structure

```
duc-motion/
├─ client/                 # Application React (Vite)
├─ server/                 # API Express + Prisma
├─ uploads/                # Animations et miniatures envoyées (ignoré par Git)
├─ docs/                   # Cahier des charges et documentation
├─ .github/workflows/      # Intégration continue
└─ package.json            # Workspaces npm et scripts racine
```

## Démarrage

Prérequis : Node.js 22+ et npm 10+.

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer l'API
cp server/.env.example server/.env

# 3. Créer la base SQLite et générer le client Prisma
npm run db:push

# 4. (Optionnel) Charger le jeu de données de démonstration
npm run db:seed

# 5. Lancer client + API en développement
npm run dev
```

- Client : http://localhost:5173
- API : http://localhost:4000 (`GET /api/health`)

### Comptes de démonstration

Le seed crée trois créateurs, six animations (de vrais GIF générés localement),
des likes, des téléchargements et des abonnements. Mot de passe commun :
`demo12345`.

| Compte | Email |
| --- | --- |
| Lina Moreau | `lina@duc-motion.local` |
| Noah Petit | `noah@duc-motion.local` |
| Sana Diallo | `sana@duc-motion.local` |

Relancer `npm run db:seed` remplace les animations de ces trois comptes sans
toucher aux autres utilisateurs.

## Scripts

| Commande | Description |
| --- | --- |
| `npm run dev` | Lance l'API et le client en parallèle |
| `npm run dev:client` | Lance uniquement le client Vite |
| `npm run dev:server` | Lance uniquement l'API Express |
| `npm run build` | Construit l'API puis le client |
| `npm start` | Démarre l'API compilée |
| `npm test` | Lance les tests unitaires de l'API |
| `npm run db:push` | Applique le schéma Prisma à la base SQLite |
| `npm run db:seed` | Charge le jeu de données de démonstration |
| `npm run assets:hero` | Régénère les trois boucles GIF du héros |
| `npm run db:generate` | Régénère le client Prisma |
| `npm run db:studio` | Ouvre Prisma Studio |

## Documentation

- [Cahier des charges](docs/CAHIER_DES_CHARGES.md)
- [Architecture et principes SOLID](docs/ARCHITECTURE.md)
- [Référence de l'API](docs/API.md)
- [Guide de déploiement](docs/DEPLOYMENT.md)

## Architecture

Le serveur est organisé en couches (`domain`, `application`, `infrastructure`,
`http`) avec inversion de dépendances : les services métier dépendent d'interfaces
(ports) et les implémentations Prisma/bcrypt sont injectées via un composition root.
Le détail et la correspondance avec les principes SOLID sont dans
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Feuille de route

- [x] Étape 1 — Initialisation, structure React + Express, CI
- [x] Étape 2 — Design system, layout, pages
- [x] Étape 3 — Base de données et authentification
- [x] Étape 4 — Upload, feed et lecteur
- [x] Étape 5 — Likes et abonnements
- [x] Étape 6 — Recherche, profils, dashboard créateur
- [x] Étape 7 — Polish, tests, déploiement

Le détail du périmètre est disponible dans
[docs/CAHIER_DES_CHARGES.md](docs/CAHIER_DES_CHARGES.md).
