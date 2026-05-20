import prisma from '@/config/database';
import { AppError } from '@/middleware/error.middleware';
import { subDays, format, startOfDay } from 'date-fns';

export class AnalyticsService {
  /** Detailed analytics for a single poll */
  async getPollAnalytics(pollId: string) {
    const poll = await prisma.poll.findUnique({
      where:   { id: pollId },
      include: {
        options:   { orderBy: { voteCount: 'desc' } },
        analytics: true,
      },
    });
    if (!poll) throw new AppError('Poll not found', 404);

    const total = poll.totalVotes;
    const options = poll.options.map((o) => ({
      ...o,
      percentage: total > 0 ? Math.round((o.voteCount / total) * 100) : 0,
    }));

    return { poll, options, analytics: poll.analytics };
  }

  /** Platform-wide dashboard stats */
  async getDashboardAnalytics() {
    const [totalPolls, totalVotes, totalUsers, activePolls] = await Promise.all([
      prisma.poll.count(),
      prisma.vote.count(),
      prisma.user.count({ where: { isBanned: false } }),
      prisma.poll.count({ where: { status: 'ACTIVE' } }),
    ]);

    // Top 5 polls by totalVotes
    const topPolls = await prisma.poll.findMany({
      take:    5,
      orderBy: { totalVotes: 'desc' },
      include: { options: true, createdBy: { select: { id: true, name: true, avatar: true } } },
    });

    // Recent 6 polls
    const recentPolls = await prisma.poll.findMany({
      take:    6,
      orderBy: { createdAt: 'desc' },
      include: { options: true, createdBy: { select: { id: true, name: true, avatar: true } } },
    });

    // 7-day vote trend
    const sevenDaysAgo = subDays(new Date(), 7);
    const recentVotes  = await prisma.vote.findMany({
      where:   { votedAt: { gte: sevenDaysAgo } },
      select:  { votedAt: true },
      orderBy: { votedAt: 'asc' },
    });
    const votesTrend = this.buildDailyTrend(recentVotes.map((v) => v.votedAt));

    // Category breakdown
    const categories = await prisma.poll.groupBy({
      by:      ['category'],
      _count:  { id: true },
      orderBy: { _count: { id: 'desc' } },
    });
    const categoryBreakdown = categories.map((c) => ({
      category: c.category,
      count:    c._count.id,
    }));

    return {
      totalPolls,
      totalVotes,
      totalUsers,
      activePolls,
      topPolls,
      recentPolls,
      votesTrend,
      categoryBreakdown,
    };
  }

  private buildDailyTrend(dates: Date[]): { date: string; votes: number }[] {
    const buckets: Record<string, number> = {};
    // Pre-fill last 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const d = format(subDays(new Date(), i), 'MMM d');
      buckets[d] = 0;
    }
    dates.forEach((d) => {
      const key = format(startOfDay(d), 'MMM d');
      if (key in buckets) buckets[key]++;
    });
    return Object.entries(buckets).map(([date, votes]) => ({ date, votes }));
  }
}

export default new AnalyticsService();