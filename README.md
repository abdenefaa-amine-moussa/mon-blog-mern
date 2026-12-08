# MERN Seance 9 (Finale) — IA Gemini (proxy Express) & Deploiement Cloud

## Demarrage local
```bash
npm install
cp .env.example .env        # puis collez votre cle GEMINI_API_KEY (Google AI Studio)
# Terminal 1 (API Express : port 5000)
npm run server
# Terminal 2 (Client React Vite : port 5173)
npm run dev
```
Compte de test : `etudiant@polytecsousse.tn` / `mern2026`.
Sans cle Gemini, l'API fonctionne en **mode demo hors-ligne** (reponses simulees).

## Travail realise
| Etape | Fichier | Statut |
|---|---|---|
| 1 | `server/services/geminiService.js` : prompt 5 piliers, `genererBrouillon` + `resumerArticle` (JSON schema) | fait |
| 1B/1C | `server/routes/aiRoutes.js` (`POST /draft`, `POST /summarize`) monte sur `/api/ai` | fait |
| 2A | `ArticleCreate.jsx` : bouton « Generer brouillon (Gemini) » + etat `loadingAI` | fait |
| 2B | `ArticleDetail.jsx` : panneau « Synthese Express » (3 points + temps de lecture) | fait |
| 3 | `src/services/api.js` : `VITE_API_URL` ; `vercel.json` ; CORS `CORS_ORIGINS` ; `GET /api/health` ; `process.env.PORT` | fait |
| 3 | Connexion MongoDB Atlas optionnelle (si `MONGO_URI` est renseignee), visible dans `/api/health` | fait |
| Defi 1 | Menu de ton (Academique / Vulgarisation / Synthetique) -> `POST /api/ai/draft` -> bloc FORMAT (liste blanche cote serveur) | fait |
| Defi 2 | `express-rate-limit` : 10 requetes/minute/IP sur `/api/ai/*` | fait |
| Defi 3 | Deploiement reel Atlas + Render + Vercel | **a faire par vous** (voir plus bas) |

Remarques : `/api/ai/summarize` est protegee par JWT (comme `/draft`) pour qu'un visiteur anonyme ne consomme pas
le quota Gemini ; le panneau de synthese n'apparait donc que pour un utilisateur connecte. Les articles restent
stockes en memoire (comme dans le TP) ; seule la connexion/sonde Atlas est branchee.

## Deploiement (Phases A a D du PDF)
1. **GitHub** : `.gitignore` contient deja `.env`, `node_modules/`, `dist/`. Verifiez avec `git status`, puis
   `git init`, `git add .`, `git commit -m "Projet MERN Final"`, `git remote add origin ...`, `git push -u origin main`.
2. **Atlas** : cluster M0, utilisateur + mot de passe alphanumerique, Network Access `0.0.0.0/0`, copiez `MONGO_URI`.
3. **Render** (Web Service, Node, Free) : Build `npm install`, Start `node server/server.js`, variables
   `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CORS_ORIGINS`. Un `render.yaml` est fourni (sonde `/api/health`).
4. **Vercel** : Vite, variable `VITE_API_URL=https://<votre-api>.onrender.com/api` (sans slash final).
   Puis remettez a jour `CORS_ORIGINS` sur Render : `http://localhost:5173,https://<votre-front>.vercel.app`.

### URLs live (Defi 3 — a completer apres votre deploiement)
- Front (Vercel) : https://mon-blog-mern.vercel.app
- API (Render) : https://mon-blog-mern-y8uq.onrender.com/api/health
## Points de controle
1. `POST /api/ai/draft` sans `Authorization: Bearer` -> 401.
2. Brouillon Gemini : 3 paragraphes, texte brut (le serveur retire aussi `**` et `#`).
3. `GET /api/health` -> 200 `{ "status": "OK" }`.
4. `.env` n'est jamais commite (aucun `.env` dans cette archive).
5. F5 sur `/articles/1` ou `/nouveau` en production -> pas de 404 grace a `vercel.json`.
