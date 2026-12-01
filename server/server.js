import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import { protect } from './middleware/authMiddleware.js';
import aiRoutes from './routes/aiRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
// Render place l'API derriere un proxy : necessaire pour que le rate limit voie la vraie IP
app.set('trust proxy', 1);

// CORS dynamique : autorise localhost en dev + l'URL Vercel en production
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Origine bloquee par CORS_ORIGINS'));
    }
  })
);
app.use(express.json());

let articles = [
  {
    id: '1',
    titre: 'Architecture BFF : Proteger sa Cle Gemini cote Express',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'IA & Securite',
    contenu:
      'Une cle API LLM ne doit jamais figurer dans le code React. Le serveur Express agit comme proxy BFF authentifie par JWT afin d isoler GEMINI_API_KEY dans .env.'
  },
  {
    id: '2',
    titre: 'Deploiement Cloud MERN : Atlas, Render et Vercel',
    auteur: 'Equipe Polytech Sousse',
    categorie: 'DevOps',
    contenu:
      'Le passage en production decouple le bundle statique React (Vercel + vercel.json) de l API REST Express (Render + CORS_ORIGINS + /api/health).'
  }
];

// Connexion MongoDB Atlas (optionnelle) : sans MONGO_URI, l'API reste en mode memoire (TP local)
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('[MongoDB] Connecte a Atlas'))
    .catch((err) => console.error('[MongoDB] Connexion impossible :', err.message));
}

// Sonde de disponibilite verifiee par Render a chaque deploiement
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGO_URI
      ? mongoose.connection.readyState === 1
        ? 'connected'
        : 'connecting'
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Routeur Auth (deja fonctionnel depuis la Seance 8)
app.use('/api/auth', authRoutes);

// Routeur IA (Seance 9) : POST /api/ai/draft et POST /api/ai/summarize
app.use('/api/ai', aiRoutes);

// CRUD Articles (deja fonctionnel depuis la Seance 8)
app.get('/api/articles', (req, res) => res.status(200).json(articles));

app.get('/api/articles/:id', (req, res) => {
  const art = articles.find((a) => a.id === req.params.id);
  if (!art) return res.status(404).json({ message: 'Article introuvable.' });
  res.status(200).json(art);
});

app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) return res.status(400).json({ message: 'Titre et contenu requis.' });
  const created = { id: String(Date.now()), titre, auteur: req.user.name, categorie: categorie || 'MERN', contenu };
  articles.unshift(created);
  res.status(201).json(created);
});

app.delete('/api/articles/:id', protect, (req, res) => {
  articles = articles.filter((a) => a.id !== req.params.id);
  res.status(200).json({ message: 'Article supprime.' });
});

app.listen(PORT, () => console.log(`Serveur Express (JWT + IA Gemini) actif sur le port ${PORT}`));
