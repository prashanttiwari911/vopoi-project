'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Vote, TrendingUp, Users, BarChart3, Activity } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PollCard, PollCardSkeleton } from '@/components/polls/PollCard';
import { analyticsApi, pollsApi } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { Poll, DashboardStats } from '@/types';
import { cn } from '@/lib/utils';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [polls, setPolls]     = useState<Poll[]>([]);
  const [stats, setStats]     = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [pollRes, statsRes] = await Promise.all([
          pollsApi.list({ limit: 6, status: 'ACTIVE', sort: 'popular' }),
          analyticsApi.dashboard(),
        ]);
        setPolls(pollRes.data.data || []);
        setStats(statsRes.data.data || null);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  const statCards = [
    { label: 'Total Polls',   value: stats?.totalPolls  ?? '—', icon: Vote,       color: 'from-violet-600 to-violet-400' },
    { label: 'Active Polls',  value: stats?.activePolls ?? '—', icon: Activity,   color: 'from-cyan-600  to-cyan-400'  },
    { label: 'Total Votes',   value: stats?.totalVotes  ?? '—', icon: TrendingUp, color: 'from-pink-600  to-pink-400'  },
    { label: 'Total Users',   value: stats?.totalUsers  ?? '—', icon: Users,      color: 'from-amber-600 to-amber-400' },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-8 max-w-7xl">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-xl font-bold text-white">
            Good day, <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
          </h2>
          <p className="text-sm text-zinc-500 mt-1">Here's what's happening on VoPoI today.</p>
        </motion.div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-5 flex items-center gap-4"
            >
              <div className={cn('w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0', color)}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{typeof value === 'number' ? value.toLocaleString() : value}</p>
                <p className="text-xs text-zinc-500">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Vote Trend Chart */}
        {stats?.votesTrend && stats.votesTrend.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-white">Vote Trend</h3>
                <p className="text-xs text-zinc-500">Last 7 days</p>
              </div>
              <BarChart3 className="w-4 h-4 text-zinc-500" />
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={stats.votesTrend}>
                <defs>
                  <linearGradient id="voteGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="date" tick={{ fill: '#71717a', fontSize: 11 }} />
                <YAxis tick={{ fill: '#71717a', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }}
                  labelStyle={{ color: '#a1a1aa' }}
                />
                <Area type="monotone" dataKey="votes" stroke="#7c3aed" fill="url(#voteGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Active Polls */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white">Active Polls</h3>
              <p className="text-xs text-zinc-500">Live and accepting votes</p>
            </div>
            <div className="flex gap-2">
              <Link href="/polls/create"
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg
                  bg-gradient-to-r from-violet-600 to-cyan-600 text-white hover:opacity-90">
                <Plus className="w-3.5 h-3.5" /> New Poll
              </Link>
              <Link href="/polls"
                className="text-xs font-medium px-3 py-1.5 rounded-lg border border-white/10 text-zinc-400 hover:bg-white/5">
                View All
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading
              ? Array(6).fill(0).map((_, i) => <PollCardSkeleton key={i} />)
              : polls.length > 0
                ? polls.map((poll, i) => <PollCard key={poll.id} poll={poll} index={i} />)
                : (
                  <div className="col-span-3 glass-card p-12 text-center text-zinc-500">
                    <Vote className="w-8 h-8 mx-auto mb-3 opacity-30" />
                    <p>No active polls yet.</p>
                    <Link href="/polls/create" className="text-violet-400 text-sm mt-2 inline-block">
                      Create the first one →
                    </Link>
                  </div>
                )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
