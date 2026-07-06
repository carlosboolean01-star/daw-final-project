import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as todoService from '../services/todoService';

function handleValidation(req: Request, res: Response): boolean {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dados inválidos.', errors: errors.array() });
    return false;
  }
  return true;
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const actor = { userId: req.user!.sub, role: req.user!.role };
    const todos = await todoService.listTodos(actor, req.query);
    res.json({ todos });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const actor = { userId: req.user!.sub, role: req.user!.role };
    const todo = await todoService.getTodoById(String(req.params.id), actor);
    res.json({ todo });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  if (!handleValidation(req, res)) return;
  try {
    const todo = await todoService.createTodo(req.user!.sub, req.body);
    res.status(201).json({ message: 'Tarefa criada com sucesso.', todo });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  if (!handleValidation(req, res)) return;
  try {
    const actor = { userId: req.user!.sub, role: req.user!.role };
    const todo = await todoService.updateTodo(String(req.params.id), req.body, actor);
    res.json({ message: 'Tarefa atualizada com sucesso.', todo });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const actor = { userId: req.user!.sub, role: req.user!.role };
    await todoService.deleteTodo(String(req.params.id), actor);
    res.json({ message: 'Tarefa removida com sucesso.' });
  } catch (err) {
    next(err);
  }
}
