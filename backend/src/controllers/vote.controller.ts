import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '@/middleware/error.middleware';
import voteService from '@/services/vote.service';

export class VoteController {
  /** POST /api/votes/:pollId — cast a vote */
  castVote = asyncHandler(async (req: Request, res: Response) => {
    const { pollId }  = req.params;
    const { optionId } = req.body;
    const userId      = req.user!.userId;
    const result = await voteService.castVote(userId, pollId, optionId);
    res.status(201).json({ success: true, data: result });
  });

  /** GET /api/votes/:pollId/results */
  getResults = asyncHandler(async (req: Request, res: Response) => {
    const results = await voteService.getPollResults(req.params.pollId);
    res.json({ success: true, data: results });
  });

  /** GET /api/votes/:pollId/my — user's vote on this poll */
  getMyVote = asyncHandler(async (req: Request, res: Response) => {
    const vote = await voteService.getUserVote(req.user!.userId, req.params.pollId);
    res.json({ success: true, data: vote });
  });
}

export default new VoteController();