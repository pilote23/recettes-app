# Recettes & listes de courses

Application de gestion de recettes, d'ingrédients et de listes de courses.

- Back : Node.js, Express, Sequelize, PostgreSQL, JWT
- Front : React (Vite)

## Lancement

```bash
docker compose run --rm backend npm install
docker compose run --rm frontend npm install
docker compose up -d database
docker compose run --rm backend npm run migrate
docker compose up
```

- Front : http://localhost:5173
- API : http://localhost:3000/api

## Compte admin

- Admin : `admin@admin.com` / `admin1234`
