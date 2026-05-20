import prisma from '@/config/database';
import { AppError } from '@/middleware/error.middleware';

export class AdminService {
  /** Paginated user list with optional search */
  async getAllUsers(page = 1, limit = 20, search?: string) {
    const skip  = (page - 1) * limit;
    const where = search
      ? { OR: [{ email: { contains: search } }, { name: { contains: search } }] }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take:    limit,
        select:  {
          id: true, email: true, name: true, role: true,
          isBanned: true, isVerified: true, createdAt: true,
          _count: { select: { votes: true, pollsCreated: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total, page, pages: Math.ceil(total / limit) };
  }

  /** Ban or unban a user */
  async toggleBan(userId: string, ban: boolean) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user)               throw new AppError('User not found', 404);
    if (user.role === 'ADMIN') throw new AppError('Cannot ban an admin', 403);

    return prisma.user.update({
      where:  { id: userId },
      data:   { isBanned: ban },
      select: { id: true, email: true, isBanned: true },
    });
  }

  /** Delete a user account */
  async deleteUser(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user)               throw new AppError('User not found', 404);
    if (user.role === 'ADMIN') throw new AppError('Cannot delete an admin', 403);
    await prisma.user.delete({ where: { id: userId } });
    return { deleted: true, userId };
  }

  /** Admin poll list */
  async getAllPolls(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [polls, total] = await Promise.all([
      prisma.poll.findMany({
        skip,
        take:    limit,
        include: {
          createdBy: { select: { id: true, email: true, name: true } },
          _count:    { select: { votes: true, options: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.poll.count(),
    ]);
    return { polls, total, page, pages: Math.ceil(total / limit) };
  }

  /** Force delete any poll */
  async deletePoll(pollId: string) {
    const poll = await prisma.poll.findUnique({ where: { id: pollId } });
    if (!poll) throw new AppError('Poll not found', 404);
    await prisma.poll.delete({ where: { id: pollId } });
    return { deleted: true, pollId };
  }

  /** Update poll status */
  async togglePollStatus(pollId: string, status: string) {
    const poll = await prisma.poll.findUnique({ where: { id: pollId } });
    if (!poll) throw new AppError('Poll not found', 404);
    return prisma.poll.update({
      where:  { id: pollId },
      data:   { status: status as 'ACTIVE' | 'CLOSED' | 'ARCHIVED' },
      select: { id: true, title: true, status: true },
    });
  }
}

export default new AdminService();