import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'polytech_mern_2026_secret_key';

// Middleware JWT : verifie "Authorization: Bearer <token>" avant d'executer la route privee
export function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Acces refuse : jeton JWT manquant.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Jeton JWT invalide ou expire.' });
  }
}
