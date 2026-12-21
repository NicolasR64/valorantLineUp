# Line-ups Valorant

Web app perso (PWA Angular) pour retrouver rapidement les line-ups de Sova et les setups de Cypher et Sage, filtrables par agent, map et side. Utilisable sur tablette et sur PC.

Site : https://nicolasr64.github.io/valorantLineUp/

## Lancer en local

```bash
npm install
npm start        # http://localhost:4200
npm test         # tests unitaires (Vitest)
npm run build    # build de production dans dist/
```

## Déploiement

Chaque push sur `main` lance le workflow `.github/workflows/deploy.yml`, qui teste, construit et publie l'app sur GitHub Pages.

L'ancienne version (Angular 14) est conservée dans le tag `v0-angular14`.
