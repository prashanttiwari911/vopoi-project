'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Clock, Users, TrendingUp, Share2, Lock } from 'lucide-react';
import { cn, timeAgo, getPercentage, STATUS_LABELS, CATEGORY_COLORS } from '@/lib/utils';
import { useCountdown } from '@/hooks/useCountdown';
import type { Poll } from '@/types';

interface PollCardProps {
  poll: Poll;
  index?: number;
}

export function PollCard({ poll, index = 0 }: PollCardProps) {
  const countdown = useCountdown(poll.endsAt);
  const statusInfo = STATUS_LABELS[poll.status];
  const topOption  = poll.options.reduce(
    (prev, cur) => (cur.voteCount > prev.voteCount ? cur : prev),
    poll.options[0]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <Link href={`/polls/${poll.id}`}>
        <div className="glass-card p-5 space-y-4 cursor-pointer hover:border-violet-500/30 transition-all duration-300">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: `${CATEGORY_COLORS[poll.category]}20`, color: CATEGORY_COLORS[poll.category] }}
              >
                {poll.category}
              </span>
              <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusInfo.color)}>
                {statusInfo.label}
              </span>
            </div>
            {!poll.isPublic && <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />}
          </div>

          {/* Title */}
          <div>
            <h3 className="font-semibold text-white text-sm leading-snug line-clamp-2 group-hover:text-violet-300 transition-colors">
              {poll.title}
            </h3>
            {poll.description && (
              <p className="text-xs text-zinc-500 mt-1 line-clamp-1">{poll.description}</p>
            )}
          </div>

          {/* Top option progress */}
          {poll.options.length > 0 && topOption && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-zinc-400">
                <span className="truncate">{topOption.text}</span>
                <span className="font-medium text-white ml-2">
                  {getPercentage(topOption.voteCount, poll.totalVotes)}%
                </span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${getPercentage(topOption.voteCount, poll.totalVotes)}%` }}
                  transition={{ duration: 0.8, delay: index * 0.05 + 0.3 }}
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {poll.totalVotes.toLocaleString()}
              </span>
              {poll.status === 'ACTIVE' && !countdown.isExpired && poll.endsAt && (
                <span className="flex items-center gap-1 text-amber-400">
                  <Clock className="w-3 h-3" />
                  {countdown.formatted}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {poll.viewCount}
              </span>
              <Share2 className="w-3 h-3" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/** Skeleton loader for PollCard */
export function PollCardSkeleton() {
  return (
    <div className="glass-card p-5 space-y-4 animate-pulse">
      <div className="flex gap-2">
        <div className="h-5 w-20 rounded-full bg-white/10" />
        <div className="h-5 w-12 rounded-full bg-white/10" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-3/4 rounded bg-white/10" />
        <div className="h-3 w-1/2 rounded bg-white/10" />
      </div>
      <div className="space-y-1">
        <div className="h-3 w-full rounded bg-white/10" />
        <div className="h-1.5 w-full rounded-full bg-white/10" />
      </div>
      <div className="flex justify-between">
        <div className="h-3 w-16 rounded bg-white/10" />
        <div className="h-3 w-12 rounded bg-white/10" />
      </div>
    </div>
  );
}
