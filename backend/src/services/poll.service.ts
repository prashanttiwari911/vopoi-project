import prisma from '@/config/database';
import { AppError } from '@/middleware/error.middleware';
import { PollCategory, PollStatus } from '@prisma/client';

interface CreatePollData {
  title:         string;
  description?:  string;
  category?:     PollCategory;
  options:       { text: string; emoji?: string; color?: string }[];
  isPublic?:     boolean;
  isAnonymous?:  boolean;
  allowMultiple?: boolean;
  endsAt?:       string;
  scheduledAt?:  string;
  tags?:         string[];
}

export class PollService {
  /** Create a new poll with options */
  async createPoll(userId: string, data: CreatePollData) {
    const {
      title, description, category = 'OTHER', options,
      isPublic = true, isAnonymous = false, allowMultiple = false,
      endsAt, scheduledAt, tags = [],
    } = data;

    if (!options || options.length < 2)  throw new AppError('Need at least 2 options', 400);
    if (options.length > 10)             throw new AppError('Max 10 options allowed', 400);

    const poll = await prisma.poll.create({
      data: {
        title, description, category,
        isPublic, isAnonymous, allowMultiple, tags,
        endsAt:      endsAt      ? new Date(endsAt)      : undefined,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
        status:      scheduledAt ? 'SCHEDULED' : 'DRAFT',
        createdById: userId,
        options: {
          create: options.map((o, i) => ({
            text:  o.text,
            emoji: o.emoji,
            color: o.color,
            order: i,
          })),
        },
      },
      include: {
        options:   { orderBy: { order: 'asc' } },
        createdBy: { select: { id: true, name: true, avatar: true } },
      },
    });

    // Seed analytics record
    await prisma.pollAnalytics.create({ data: { pollId: poll.id } });

    return poll;
  }

  /** List polls with filters and pagination */
  async getPolls(filters: {
    status?:   PollStatus;
    category?: PollCategory;
    search?:   string;
    userId?:   string;
    sort?:     'newest' | 'popular' | 'closing' | 'oldest';
    page?:     number;
    limit?:    number;
  }) {
    const { status, category, search, userId, sort = 'newest', page = 1, limit = 10 } = filters;

    const where: Record<string, unknown> = { isPublic: true };
    if (status)   where.status     = status;
    if (category) where.category   = category;
    if (userId)   where.createdById = userId;
    if (search)   where.title      = { contains: search, mode: 'insensitive' };

    const orderBy = sort === 'popular' ? { totalVotes: 'desc' as const }
                  : sort === 'closing' ? { endsAt:     'asc'  as const }
                  : sort === 'oldest'  ? { createdAt:  'asc'  as const }
                  :                     { createdAt:   'desc' as const };

    const [polls, total] = await Promise.all([
      prisma.poll.findMany({
        where,
        orderBy,
        skip:    (page - 1) * limit,
        take:    limit,
        include: {
          options:   { orderBy: { order: 'asc' } },
          createdBy: { select: { id: true, name: true, avatar: true } },
        },
      }),
      prisma.poll.count({ where }),
    ]);

    return {
      polls,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext:    page * limit < total,
        hasPrev:    page > 1,
      },
    };
  }

  /** Get single poll by ID */
  async getPollById(pollId: string, userId?: string) {
    const poll = await prisma.poll.findUnique({
      where:   { id: pollId },
      include: {
        options:   { orderBy: { order: 'asc' } },
        createdBy: { select: { id: true, name: true, avatar: true } },
        analytics: true,
      },
    });
    if (!poll) throw new AppError('Poll not found', 404);

    // Increment view count
    await prisma.poll.update({ where: { id: pollId }, data: { viewCount: { increment: 1 } } });

    // Get user's vote if authenticated
    let userVote: string | null = null;
    if (userId) {
      const vote = await prisma.vote.findFirst({ where: { userId, pollId } });
      userVote = vote?.optionId ?? null;
    }

    const total   = poll.totalVotes;
    const options = poll.options.map((o) => ({
      ...o,
      percentage: total > 0 ? Math.round((o.voteCount / total) * 100) : 0,
    }));

    return { ...poll, options, userVote };
  }

  /** Get poll by share code */
  async getPollByShareCode(code: string, userId?: string) {
    const poll = await prisma.poll.findUnique({ where: { shareCode: code } });
    if (!poll) throw new AppError('Poll not found', 404);
    return this.getPollById(poll.id, userId);
  }

  /** Update poll — only owner or admin */
  async updatePoll(pollId: string, userId: string, data: Partial<CreatePollData>) {
    const poll = await prisma.poll.findUnique({ where: { id: pollId } });
    if (!poll)                    throw new AppError('Poll not found', 404);
    if (poll.createdById !== userId) throw new AppError('Not authorized', 403);

    return prisma.poll.update({
      where: { id: pollId },
      data:  {
        title:       data.title,
        description: data.description,
        endsAt:      data.endsAt ? new Date(data.endsAt) : undefined,
        tags:        data.tags,
      },
      include: { options: true },
    });
  }

  /** Change poll status */
  async updateStatus(pollId: string, userId: string, status: PollStatus) {
    const poll = await prisma.poll.findUnique({ where: { id: pollId } });
    if (!poll)                    throw new AppError('Poll not found', 404);
    if (poll.createdById !== userId) throw new AppError('Not authorized', 403);
    return prisma.poll.update({ where: { id: pollId }, data: { status } });
  }

  /** Delete poll — owner or admin */
  async deletePoll(pollId: string, userId: string, isAdminUser = false) {
    const poll = await prisma.poll.findUnique({ where: { id: pollId } });
    if (!poll)                                   throw new AppError('Poll not found', 404);
    if (poll.createdById !== userId && !isAdminUser) throw new AppError('Not authorized', 403);
    await prisma.poll.delete({ where: { id: pollId } });
  }

  /** Get polls created by a user */
  async getUserPolls(userId: string) {
    return prisma.poll.findMany({
      where:   { createdById: userId },
      orderBy: { createdAt: 'desc' },
      include: { options: true },
    });
  }
}

export default new PollService();