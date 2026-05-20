import { Router } from 'express';
import authRoutes from './auth.routes';
import pollRoutes from './poll.routes';
import { voteRouter } from './combined.routes';
import { analyticsRouter } from './combined.routes';
import { adminRouter } from './combined.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/polls', pollRoutes);
router.use('/votes', voteRouter);
router.use('/analytics', analyticsRouter);
router.use('/admin', adminRouter);

// Health check
router.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date() }));

export default router;