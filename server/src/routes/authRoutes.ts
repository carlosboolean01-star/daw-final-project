import { Router } from 'express';
import { body } from 'express-validator';
import passport from '../config/passport';
import * as authController from '../controllers/authController';

const router = Router();

// Rotas normais
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Nome é obrigatório.'),
  body('email').isEmail().withMessage('Email inválido.').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('A palavra-passe deve ter pelo menos 8 caracteres.'),
], authController.register);

router.post('/login', [
  body('email').isEmail().withMessage('Email inválido.').normalizeEmail(),
  body('password').notEmpty().withMessage('Palavra-passe obrigatória.'),
], authController.login);

router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

// Rotas OAuth - Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  authController.googleAuthCallback
);

// Rotas OAuth - GitHub
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get('/github/callback',
  passport.authenticate('github', { failureRedirect: '/login' }),
  authController.githubAuthCallback
);

export default router;
