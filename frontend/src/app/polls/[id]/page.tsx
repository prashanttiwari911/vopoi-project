'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Clock, Share2, CheckCircle, Wifi, WifiOff, Copy } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { pollsApi, votesApi } from '@/services/api';
import { usePollSocket } from '@/hooks/usePollSocket';
import { useCountdown } from '@/hooks/useCountdown';
import { useAuthStore } from '@/store/auth.store';
import { cn, getPercentage, STATUS_LABELS, CATEGORY_COLORS, copyToClipboard, getPollShareUrl } from '@/lib/utils';
import type { Poll } from '@/types';
import { toast } from 'sonner';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const CHART_COLORS = ['#7c3aed', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

export default function PollDetailPage() {
  const params  = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [poll, setPoll]       = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [voted, setVoted]     = useState<string | null>(null);
  const [voting, setVoting]   = useState(false);

  // Socket real-time
  const { isConnected, activeUsers, options, totalVotes } = usePollSocket({
    pollId: params.id,
    initialPoll: poll ?? undefined,
  });

  const countdown = useCountdown(poll?.endsAt);

  useEffect(() => {
    const load = async () => {
      try {
        const [pollRes, voteRes] = await Promise.all([
          pollsApi.getById(params.id),
          votesApi.getUserVote(params.id),
        ]);
        setPoll(pollRes.data.data ?? null);
        setVoted(voteRes.data.data?.optionId ?? null);
      } catch { toast.error('Failed to load poll'); }
      finally { setLoading(false); }
    };
    load();
  }, [params.id]);

  const handleVote = async (optionId: string) => {
    if (voted || voting || poll?.status !== 'ACTIVE') return;
    setVoting(true);
    try {
      await votesApi.cast(params.id, { optionId });
      setVoted(optionId);
      toast.success('Vote cast! 🎉');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to cast vote');
    } finally { setVoting(false); }
  };

  const handleShare = async () => {
    if (!poll) return;
    const url = getPollShareUrl(poll.shareCode);
    const ok = await copyToClipboard(url);
    if (ok) toast.success('Share link copied!');
  };

  const liveOptions = options.length > 0 ? options : (poll?.options ?? []);
  const liveTotal   = totalVotes || poll?.totalVotes || 0;
  const statusInfo  = poll ? STATUS_LABELS[poll.status] : null;
  const pieData     = liveOptions.map((o) => ({ name: o.text, value: o.voteCount }));

  if (loading) {
    return (
      <DashboardLayout title="Poll">
        <div className="space-y-4 max-w-4xl animate-pulse">
          <div className="h-8 w-2/3 rounded-xl bg-white/10" />
          <div className="h-4 w-1/3 rounded bg-white/10" />
          {[1,2,3,4].map(i => <div key={i} className="h-16 rounded-xl bg-white/10" />)}
        </div>
      </DashboardLayout>
    );
  }

  if (!poll) {
    return (
      <DashboardLayout title="Poll">
        <div className="text-center py-20 text-zinc-500">Poll not found.</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Poll Details">
      <div className="max-w-4xl space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusInfo?.color)}>
                  {statusInfo?.label}
                </span>
                <span className="text-xs text-zinc-500"
                  style={{ color: CATEGORY_COLORS[poll.category] }}>
                  {poll.category}
                </span>
              </div>
              <h1 className="text-xl font-bold text-white leading-tight">{poll.title}</h1>
              {poll.description && <p className="text-sm text-zinc-400">{poll.description}</p>}
            </div>
            <button onClick={handleShare}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-white/10 text-zinc-400 hover:bg-white/5 transition-colors">
              <Copy className="w-3.5 h-3.5" /> Share
            </button>
          </div>

          {/* Live stats */}
          <div className="flex items-center gap-5 text-sm text-zinc-400 flex-wrap">
            <span className="flex items-center gap-1.5">
              {isConnected
                ? <Wifi className="w-3.5 h-3.5 text-green-400" />
                : <WifiOff className="w-3.5 h-3.5 text-zinc-600" />}
              {activeUsers} watching
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> {liveTotal.toLocaleString()} votes
            </span>
            {poll.endsAt && !countdown.isExpired && (
              <span className="flex items-center gap-1.5 text-amber-400">
                <Clock className="w-3.5 h-3.5" /> {countdown.formatted}
              </span>
            )}
            {countdown.isExpired && (
              <span className="text-red-400 text-xs">Poll ended</span>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Options */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Options</h2>
            {liveOptions.map((option, i) => {
              const pct      = getPercentage(option.voteCount, liveTotal);
              const isVoted  = voted === option.id;
              const canVote  = !voted && poll.status === 'ACTIVE' && !countdown.isExpired;

              return (
                <motion.button
                  key={option.id}
                  onClick={() => canVote && handleVote(option.id)}
                  disabled={!canVote || voting}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className={cn(
                    'w-full glass-card p-4 text-left transition-all duration-300',
                    canVote && 'hover:border-violet-500/40 cursor-pointer active:scale-[0.99]',
                    isVoted && 'border-violet-500/60 bg-violet-500/10',
                    !canVote && 'cursor-default'
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white flex items-center gap-2">
                      {option.emoji && <span>{option.emoji}</span>}
                      {option.text}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400">{option.voteCount}</span>
                      <span className="text-sm font-bold text-white">{pct}%</span>
                      {isVoted && <CheckCircle className="w-4 h-4 text-violet-400" />}
                    </div>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6 }}
                    />
                  </div>
                </motion.button>
              );
            })}
            {voted && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-xs text-zinc-500 text-center pt-2">
                ✓ Your vote has been recorded
              </motion.p>
            )}
          </div>

          {/* Pie Chart */}
          <div className="lg:col-span-2 glass-card p-5">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Distribution</h2>
            {liveTotal > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                    dataKey="value" paddingAngle={3}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }}
                    labelStyle={{ color: '#a1a1aa' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#71717a' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-zinc-600 text-sm">
                No votes yet
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
