import { Router } from 'express';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/role';
import * as adminController from '../controllers/adminController';

const router = Router();

// Todas as rotas de admin exigem autenticação e role ADMIN
router.use(requireAuth);
router.use(requireRole('ADMIN'));

router.get('/users', adminController.listAllUsers);
router.patch('/users/:userId/toggle', adminController.toggleUserStatus);
router.patch('/users/:userId/role', adminController.changeUserRole);
router.get('/stats', adminController.getStats);

export default router;
