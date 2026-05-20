import { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/error.middleware';
import adminService from '@/services/admin.service';

export class AdminController {
  /** GET /api/admin/users */
  getUsers = asyncHandler(async (req: Request, res: Response) => {
    const page   = Number(req.query.page)  || 1;
    const limit  = Number(req.query.limit) || 20;
    const search = req.query.search as string | undefined;
    const data   = await adminService.getAllUsers(page, limit, search);
    res.json({ success: true, data: data.users, pagination: { total: data.total, page: data.page, totalPages: data.pages } });
  });

  /** PATCH /api/admin/users/:id/ban */
  banUser = asyncHandler(async (req: Request, res: Response) => {
    const data = await adminService.toggleBan(req.params.id, true);
    res.json({ success: true, data });
  });

  /** PATCH /api/admin/users/:id/unban */
  unbanUser = asyncHandler(async (req: Request, res: Response) => {
    const data = await adminService.toggleBan(req.params.id, false);
    res.json({ success: true, data });
  });

  /** DELETE /api/admin/users/:id */
  deleteUser = asyncHandler(async (req: Request, res: Response) => {
    const data = await adminService.deleteUser(req.params.id);
    res.json({ success: true, data });
  });

  /** GET /api/admin/polls */
  getPolls = asyncHandler(async (req: Request, res: Response) => {
    const page  = Number(req.query.page)  || 1;
    const limit = Number(req.query.limit) || 20;
    const data  = await adminService.getAllPolls(page, limit);
    res.json({ success: true, data: data.polls, pagination: { total: data.total, page: data.page, totalPages: data.pages } });
  });

  /** DELETE /api/admin/polls/:id */
  deletePoll = asyncHandler(async (req: Request, res: Response) => {
    const data = await adminService.deletePoll(req.params.id);
    res.json({ success: true, data });
  });

  /** PATCH /api/admin/polls/:id/status */
  togglePoll = asyncHandler(async (req: Request, res: Response) => {
    const data = await adminService.togglePollStatus(req.params.id, req.body.status || req.body.isActive);
    res.json({ success: true, data });
  });
}

export default new AdminController();