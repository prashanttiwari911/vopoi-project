// ── Vote Routes ──────────────────────────────────────────────────────────────
import { Router } from 'express';
import voteController from '../controllers/vote.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

export const voteRouter = Router();
voteRouter.post('/:pollId',         authenticate, voteController.castVote);
voteRouter.get('/:pollId/results',  optionalAuth,  voteController.getResults);
voteRouter.get('/:pollId/my',       authenticate, voteController.getMyVote);

// ── Analytics Routes ─────────────────────────────────────────────────────────
import analyticsController from '../controllers/analytics.controller';

export const analyticsRouter = Router();
analyticsRouter.get('/dashboard',   authenticate, analyticsController.getDashboard);
analyticsRouter.get('/poll/:id',    optionalAuth,  analyticsController.getPollAnalytics);

// ── Admin Routes ─────────────────────────────────────────────────────────────
import adminController from '../controllers/admin.controller';
import { requireAdmin } from '../middleware/auth.middleware';

export const adminRouter = Router();
adminRouter.use(authenticate, requireAdmin);
adminRouter.get('/users',              adminController.getUsers);
adminRouter.patch('/users/:id/ban',    adminController.banUser);
adminRouter.patch('/users/:id/unban',  adminController.unbanUser);
adminRouter.delete('/users/:id',       adminController.deleteUser);
adminRouter.get('/polls',              adminController.getPolls);
adminRouter.delete('/polls/:id',       adminController.deletePoll);
adminRouter.patch('/polls/:id/status', adminController.togglePoll);