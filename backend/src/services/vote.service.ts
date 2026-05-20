import prisma from '@/config/database';
import { AppError } from '@/middleware/error.middleware';
import { getIO } from '@/sockets/socket.server';

export class VoteService {
  /** Cast a vote — prevents duplicates via unique constraint */
  async castVote(userId: string, pollId: string, optionId: string) {
    // Validate poll
    const poll = await prisma.poll.findUnique({
      where:   { id: pollId },
      include: { options: true },
    });
    if (!poll)                       throw new AppError('Poll not found', 404);
    if (poll.status !== 'ACTIVE')    throw new AppError('Poll is not active', 400);
    if (poll.endsAt && new Date() > poll.endsAt) {
      throw new AppError('Poll has expired', 400);
    }

    const option = poll.options.find((o) => o.id === optionId);
    if (!option) throw new AppError('Invalid option for this poll', 400);

    // Create vote (throws on duplicate due to @@unique)
    const [vote] = await prisma.$transaction([
      prisma.vote.create({ data: { userId, pollId, optionId } }),
      prisma.pollOption.update({
        where: { id: optionId },
        data:  { voteCount: { increment: 1 } },
      }),
      prisma.poll.update({
        where: { id: pollId },
        data:  { totalVotes: { increment: 1 } },
      }),
    ]);

    // Broadcast real-time update
    try {
      const results = await this.getPollResults(pollId);
      getIO().to(`poll:${pollId}`).emit('vote-update', {
        pollId,
        optionId,
        options:    results.options,
        totalVotes: results.totalVotes,
      });
    } catch { /* socket may not be init yet in tests */ }

    return vote;
  }

  /** Get live results for a poll */
  async getPollResults(pollId: string) {
    const poll = await prisma.poll.findUnique({
      where:   { id: pollId },
      include: { options: { orderBy: { voteCount: 'desc' } } },
    });
    if (!poll) throw new AppError('Poll not found', 404);

    const total = poll.totalVotes || 0;
    const options = poll.options.map((o) => ({
      ...o,
      percentage: total > 0 ? Math.round((o.voteCount / total) * 100) : 0,
    }));
    return { pollId, title: poll.title, totalVotes: total, options };
  }

  /** Get the vote a specific user cast on a poll (or null) */
  async getUserVote(userId: string, pollId: string) {
    return prisma.vote.findFirst({
      where:   { userId, pollId },
      include: { option: true },
    });
  }
}

export default new VoteService();