import prisma from '../config/db';

interface Actor {
  userId: string;
  role: string;
}

export async function listTodos(actor: Actor, filters: any = {}) {
  const where: any = actor.role === 'ADMIN' && filters.allUsers === 'true' ? {} : { userId: actor.userId };

  if (filters.completed !== undefined) where.completed = filters.completed === 'true';
  if (filters.priority) where.priority = filters.priority;
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  return prisma.todo.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
}

export async function getTodoById(id: string, actor: Actor) {
  const todo = await prisma.todo.findUnique({ where: { id } });
  if (!todo) {
    const err: any = new Error('Tarefa não encontrada.');
    err.status = 404;
    throw err;
  }
  if (todo.userId !== actor.userId && actor.role !== 'ADMIN') {
    const err: any = new Error('Sem permissão para aceder a esta tarefa.');
    err.status = 403;
    throw err;
  }
  return todo;
}

export async function createTodo(userId: string, data: any) {
  return prisma.todo.create({
    data: {
      title: data.title,
      description: data.description || null,
      priority: data.priority || 'MEDIUM',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      userId,
    },
  });
}

export async function updateTodo(id: string, data: any, actor: Actor) {
  await getTodoById(id, actor);
  return prisma.todo.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      priority: data.priority,
      completed: data.completed,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    },
  });
}

export async function deleteTodo(id: string, actor: Actor) {
  await getTodoById(id, actor);
  await prisma.todo.delete({ where: { id } });
  return true;
}
