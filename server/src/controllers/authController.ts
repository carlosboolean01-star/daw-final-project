import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as authService from '../services/authService';
import { signAccessToken } from '../utils/token';

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function handleValidation(req: Request, res: Response): boolean {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dados inválidos.', errors: errors.array() });
    return false;
  }
  return true;
}

export async function register(req: Request, res: Response, next: NextFunction) {
  if (!handleValidation(req, res)) return;
  try {
    const user = await authService.register(req.body);
    res.status(201).json({ message: 'Utilizador registado com sucesso.', user });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  if (!handleValidation(req, res)) return;
  try {
    const { user, accessToken, refreshToken } = await authService.login(req.body);
    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
    res.json({ message: 'Autenticado com sucesso.', user, accessToken });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ message: 'Refresh token em falta.' });
    }
    const result = await authService.refresh(token);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response) {
  res.clearCookie('refreshToken', REFRESH_COOKIE_OPTIONS);
  res.json({ message: 'Sessão terminada com sucesso.' });
}

// OAuth Callbacks
export function googleAuth(req: Request, res: Response) {
  // Iniciado pelo Passport
}

export function googleAuthCallback(req: Request, res: Response, next: NextFunction) {
  // O Passport vai chamar este callback
  res.redirect(`${process.env.FRONTEND_URL}/oauth-callback?token=${req.user?.id}`);
}

export function githubAuth(req: Request, res: Response) {
  // Iniciado pelo Passport
}

export function githubAuthCallback(req: Request, res: Response, next: NextFunction) {
  // O Passport vai chamar este callback
  res.redirect(`${process.env.FRONTEND_URL}/oauth-callback?token=${req.user?.id}`);
}
