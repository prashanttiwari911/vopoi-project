import { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/error.middleware';
import analyticsService from '@/services/analytics.service';

export class AnalyticsController {
  /** GET /api/analytics/dashboard */
  getDashboard = asyncHandler(async (_req: Request, res: Response) => {
    const data = await analyticsService.getDashboardAnalytics();
    res.json({ success: true, data });
  });

  /** GET /api/analytics/poll/:id */
  getPollAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const data = await analyticsService.getPollAnalytics(req.params.id);
    res.json({ success: true, data });
  });
}

export default new AnalyticsController();