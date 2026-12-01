import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();

// Compte de test pre-configure (mot de passe hache par bcrypt)
const users = [
  {
    id: 'u1',
    name: 'Etudiant Polytech',
    email: 'etudiant@polytecsousse.tn',
    passwordHash: bcrypt.hashSync('mern2026', 10),
    role: 'author'
  }
];

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
  }
  if (users.find((u) => u.email === email)) {
    return res.status(400).json({ message: 'Cet email est deja utilise.' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  users.push({ id: 'u' + Date.now(), name, email, passwordHash, role: 'author' });
  res.status(201).json({ message: 'Compte cree avec succes.' });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
  }
  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '2h' }
  );
  res.status(200).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

export default router;
