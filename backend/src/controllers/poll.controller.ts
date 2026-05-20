import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '@/middleware/error.middleware';
import pollService from '@/services/poll.service';
import { PollCategory, PollStatus } from '@prisma/client';

export class PollController {
  /** GET /api/polls */
  list = asyncHandler(async (req: Request, res: Response) => {
    const { status, category, search, sort, page, limit } = req.query;
    const result = await pollService.getPolls({
      status:   status   as PollStatus   | undefined,
      category: category as PollCategory | undefined,
      search:   search   as string       | undefined,
      sort:     sort     as 'newest' | 'popular' | 'closing' | 'oldest' | undefined,
      page:     page   ? Number(page)  : undefined,
      limit:    limit  ? Number(limit) : undefined,
    });
    res.json({ success: true, ...result });
  });

  /** GET /api/polls/my */
  myPolls = asyncHandler(async (req: Request, res: Response) => {
    const polls = await pollService.getUserPolls(req.user!.userId);
    res.json({ success: true, data: polls });
  });

  /** GET /api/polls/share/:code */
  getByShareCode = asyncHandler(async (req: Request, res: Response) => {
    const poll = await pollService.getPollByShareCode(req.params.code, req.user?.userId);
    res.json({ success: true, data: poll });
  });

  /** GET /api/polls/:id */
  getById = asyncHandler(async (req: Request, res: Response) => {
    const poll = await pollService.getPollById(req.params.id, req.user?.userId);
    res.json({ success: true, data: poll });
  });

  /** POST /api/polls */
  create = asyncHandler(async (req: Request, res: Response) => {
    const poll = await pollService.createPoll(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: poll });
  });

  /** PUT /api/polls/:id */
  update = asyncHandler(async (req: Request, res: Response) => {
    const poll = await pollService.updatePoll(req.params.id, req.user!.userId, req.body);
    res.json({ success: true, data: poll });
  });

  /** PATCH /api/polls/:id/status */
  updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const poll = await pollService.updateStatus(req.params.id, req.user!.userId, req.body.status);
    res.json({ success: true, data: poll });
  });

  /** DELETE /api/polls/:id */
  delete = asyncHandler(async (req: Request, res: Response) => {
    await pollService.deletePoll(req.params.id, req.user!.userId);
    res.json({ success: true, message: 'Poll deleted' });
  });
}

export default new PollController();