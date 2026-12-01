import express from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle, TONS, TON_PAR_DEFAUT } from '../services/geminiService.js';

const router = express.Router();

// Defi 2 : anti-abus, 10 requetes par minute et par IP pour proteger le quota Gemini
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Trop de requetes IA : reessayez dans une minute.' }
});

// 1. POST /api/ai/draft (protegee par le middleware JWT protect de la Seance 8)
router.post('/draft', aiLimiter, protect, async (req, res) => {
  const { titre, ton } = req.body;
  if (!titre || typeof titre !== 'string' || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  const tonValide = Object.prototype.hasOwnProperty.call(TONS, ton) ? ton : TON_PAR_DEFAUT;
  try {
    const brouillon = await genererBrouillon(titre.trim().slice(0, 200), tonValide);
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error('[Gemini /draft]', err.message);
    res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

// 2. POST /api/ai/summarize (synthese JSON en 3 points cles pour ArticleDetail.jsx)
// Protegee aussi par protect : evite qu'un visiteur anonyme consomme le quota Gemini.
router.post('/summarize', aiLimiter, protect, async (req, res) => {
  const { titre, contenu } = req.body;
  if (!contenu || typeof contenu !== 'string' || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(
      typeof titre === 'string' && titre ? titre : 'Article MERN',
      contenu.trim().slice(0, 6000)
    );
    res.status(200).json(synthese);
  } catch (err) {
    console.error('[Gemini /summarize]', err.message);
    res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;
