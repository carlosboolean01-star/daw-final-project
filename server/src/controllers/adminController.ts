import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';

export async function listAllUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        provider: true,
        createdAt: true,
        _count: {
          select: { todos: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

export async function toggleUserStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    if (user.role === 'ADMIN') {
      return res.status(403).json({ message: 'Não é possível desativar um administrador.' });
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    res.json({ 
      message: `Usuário ${updated.isActive ? 'ativado' : 'desativado'} com sucesso.`,
      user: updated 
    });
  } catch (err) {
    next(err);
  }
}

export async function changeUserRole(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['ADMIN', 'USER'].includes(role)) {
      return res.status(400).json({ message: 'Role inválida.' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    if (user.role === 'ADMIN' && role === 'USER') {
      // Verificar se não é o último admin
      const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
      if (adminCount <= 1) {
        return res.status(403).json({ message: 'Não é possível remover o último administrador.' });
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    res.json({ 
      message: `Role alterada para ${role} com sucesso.`,
      user: updated 
    });
  } catch (err) {
    next(err);
  }
}

export async function getStats(req: Request, res: Response, next: NextFunction) {
  try {
    const [totalUsers, totalTodos, completedTodos, usersWithTodos] = await Promise.all([
      prisma.user.count(),
      prisma.todo.count(),
      prisma.todo.count({ where: { completed: true } }),
      prisma.user.count({
        where: {
          todos: {
            some: {},
          },
        },
      }),
    ]);

    res.json({
      stats: {
        totalUsers,
        totalTodos,
        completedTodos,
        pendingTodos: totalTodos - completedTodos,
        usersWithTodos,
        completionRate: totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0,
      },
    });
  } catch (err) {
    next(err);
  }
}
