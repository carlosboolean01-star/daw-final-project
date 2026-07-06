import bcrypt from 'bcrypt';
import prisma from '../config/db';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/token';

const SALT_ROUNDS = 12;

function sanitizeUser(user: any) {
  const { password, ...rest } = user;
  return rest;
}

export async function register(data: { name: string; email: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    const err: any = new Error('Já existe uma conta com este email.');
    err.status = 409;
    throw err;
  }

  const hashed = await bcrypt.hash(data.password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { name: data.name, email: data.email, password: hashed, role: 'USER' },
  });
  return sanitizeUser(user);
}

export async function login(data: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !user.password) {
    const err: any = new Error('Credenciais inválidas.');
    err.status = 401;
    throw err;
  }

  const match = await bcrypt.compare(data.password, user.password);
  if (!match) {
    const err: any = new Error('Credenciais inválidas.');
    err.status = 401;
    throw err;
  }
  if (!user.isActive) {
    const err: any = new Error('Conta desativada. Contacte o administrador.');
    err.status = 403;
    throw err;
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  return { user: sanitizeUser(user), accessToken, refreshToken };
}

export async function refresh(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (err) {
    const e: any = new Error('Refresh token inválido ou expirado.');
    e.status = 401;
    throw e;
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) {
    const e: any = new Error('Utilizador não encontrado.');
    e.status = 401;
    throw e;
  }

  return { accessToken: signAccessToken(user), user: sanitizeUser(user) };
}

export { sanitizeUser };
