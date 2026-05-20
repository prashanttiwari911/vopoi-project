import { Router } from 'express';
import pollController from '../controllers/poll.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public routes (optional auth to get userVote)
router.get('/',              optionalAuth, pollController.list);
router.get('/my',            authenticate, pollController.myPolls);
router.get('/share/:code',   optionalAuth, pollController.getByShareCode);
router.get('/:id',           optionalAuth, pollController.getById);

// Protected routes
router.post('/',             authenticate, pollController.create);
router.put('/:id',           authenticate, pollController.update);
router.patch('/:id/status',  authenticate, pollController.updateStatus);
router.delete('/:id',        authenticate, pollController.delete);

export default router;