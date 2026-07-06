import { Router } from 'express';
import { body } from 'express-validator';
import * as todoController from '../controllers/todoController';
import { requireAuth } from '../middlewares/auth';

const router = Router();
router.use(requireAuth);

const todoValidation = [
  body('title').trim().notEmpty().withMessage('O título é obrigatório.'),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Prioridade inválida.'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Data inválida.'),
];

router.get('/', todoController.list);
router.post('/', todoValidation, todoController.create);
router.get('/:id', todoController.getOne);
router.put('/:id', todoValidation, todoController.update);
router.delete('/:id', todoController.remove);

export default router;
