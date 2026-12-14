# Déploiement — Duc Motion

L'application se déploie en deux parties indépendantes :

| Partie | Contenu | Hébergement type |
| --- | --- | --- |
| Client | fichiers statiques générés par Vite (`client/dist`) | Netlify, Vercel, Cloudflare Pages, Nginx |
| API | Node.js (`server/dist`) + SQLite ou PostgreSQL + dossier `uploads/` | Render, Railway, Fly.io, VPS |

## Variables d'environnement

À définir côté API (voir `server/.env.example`) :

| Variable | Exemple production | Rôle |
| --- | --- | --- |
| `PORT` | `4000` | Port d'écoute (souvent injecté par l'hébergeur) |
| `CLIENT_ORIGIN` | `https://duc-motion.example` | Origine autorisée (CORS + garde d'origine) |
| `DATABASE_URL` | `postgresql://user:pass@host/db` | Base de données Prisma |
| `UPLOADS_DIR` | `/var/data/duc-motion/uploads` | Dossier des fichiers envoyés |

`CLIENT_ORIGIN` doit correspondre **exactement** au domaine du client : toutes les
mutations (`POST`, `PATCH`, `DELETE`) sont refusées sinon.

## Build

```bash
npm ci
npm run db:generate
npm run build      # API compilée dans server/dist, client dans client/dist
npm test           # tests unitaires de l'API
```

Démarrage de l'API :

```bash
npm start          # node server/dist/index.js
```

## Client statique

Servez `client/dist` derrière un hébergeur statique. Le client est une SPA :
toutes les routes inconnues doivent renvoyer `index.html`.

Exemple Nginx :

```nginx
location / {
  try_files $uri $uri/ /index.html;
}

location /api/ {
  proxy_pass http://127.0.0.1:4000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}

location /uploads/ {
  proxy_pass http://127.0.0.1:4000;
}
```

Sur Vercel/Netlify, configurez une règle de réécriture `/* → /index.html` et une
variable de proxy pour `/api` et `/uploads` vers l'API.

## Fichiers envoyés

Les animations sont écrites dans `UPLOADS_DIR` (`uploads/` par défaut). En
production :

- montez un **volume persistant** sur ce dossier, sinon les fichiers disparaissent
  à chaque redéploiement ;
- sauvegardez ce volume avec la base de données ;
- pour un stockage objet (S3, R2), implémentez le port `FileStorage`
  (`server/src/application/ports.ts`) et injectez-le dans le composition root —
  aucun service métier n'a besoin d'être modifié.

Les fichiers sont servis par l'API avec `Cache-Control: immutable` et support des
requêtes `Range` pour la lecture vidéo.

## Passage à PostgreSQL

SQLite convient au développement et aux petites instances. Pour la production :

1. Dans `server/prisma/schema.prisma`, remplacez `provider = "sqlite"` par
   `provider = "postgresql"`.
2. Renseignez `DATABASE_URL`.
3. Générez une migration initiale : `npx prisma migrate dev --name init`.
4. En déploiement : `npx prisma migrate deploy` avant de démarrer l'API.

Les types Prisma ne changent pas ; les services et contrôleurs restent identiques.

## Sécurité et exploitation

- **HTTPS obligatoire** : en production, le cookie de session est `Secure` et ne
  serait pas envoyé en HTTP.
- Placez l'API derrière un reverse proxy qui transmet `X-Forwarded-For` et
  `X-Forwarded-Proto` (Express est configuré avec `trust proxy`).
- Limitez la taille des requêtes au niveau du proxy (les uploads passent par
  l'API : 50 Mo de fichier + 5 Mo de miniature).
- Sauvegardez la base **et** `UPLOADS_DIR` au même rythme.
- Surveillez `GET /api/health` (statut, horodatage).
- Les limitations de débit (connexion, publication) sont en mémoire : pour
  plusieurs instances, remplacez le store par Redis.

## Intégration continue

`.github/workflows/ci.yml` installe les dépendances, génère le client Prisma,
compile l'API et le client, puis exécute `npm test` à chaque push sur `main` et
sur les pull requests.

Un déploiement continu peut être ajouté en fin de workflow (déclencheur sur
`main`) vers la plateforme choisie, une fois les secrets configurés.
