'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, TrendingUp, PieChart as PieIcon, Users, Activity,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { analyticsApi } from '@/services/api';
import type { DashboardStats } from '@/types';
import { CATEGORY_COLORS } from '@/lib/utils';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

export default function AnalyticsPage() {
  const [stats, setStats]     = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.dashboard()
      .then((r) => setStats(r.data.data ?? null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Analytics">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[1,2,3,4].map(i => <div key={i} className="glass-card h-64" />)}
        </div>
      </DashboardLayout>
    );
  }

  const categoryData = (stats?.categoryBreakdown ?? []).map((c) => ({
    ...c,
    fill: CATEGORY_COLORS[c.category] ?? '#6b7280',
  }));

  return (
    <DashboardLayout title="Analytics">
      <div className="space-y-6 max-w-7xl">
        <div>
          <h2 className="text-xl font-bold text-white">Analytics Dashboard</h2>
          <p className="text-sm text-zinc-500 mt-1">Platform-wide voting insights</p>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Polls',  value: stats?.totalPolls,  icon: BarChart3,  color: 'text-violet-400' },
            { label: 'Active Polls', value: stats?.activePolls, icon: Activity,   color: 'text-cyan-400' },
            { label: 'Total Votes',  value: stats?.totalVotes,  icon: TrendingUp, color: 'text-pink-400' },
            { label: 'Users',        value: stats?.totalUsers,  icon: Users,      color: 'text-amber-400' },
          ].map(({ label, value, icon: Icon, color }, i) => (
            <motion.div key={label}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="glass-card p-5 flex items-center gap-4">
              <Icon className={cn('w-6 h-6 shrink-0', color)} />
              <div>
                <p className="text-2xl font-bold text-white">{value?.toLocaleString() ?? '—'}</p>
                <p className="text-xs text-zinc-500">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Vote Trend - Area */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="glass-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              <h3 className="font-semibold text-white">Vote Trend (7 days)</h3>
            </div>
            {stats?.votesTrend?.length ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={stats.votesTrend}>
                  <defs>
                    <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#7c3aed" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}   />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                  <XAxis dataKey="date" tick={{ fill: '#71717a', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }} />
                  <Area type="monotone" dataKey="votes" stroke="#7c3aed" fill="url(#ag)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <EmptyChart />}
          </motion.div>

          {/* Category Breakdown - Pie */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            className="glass-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <PieIcon className="w-4 h-4 text-cyan-400" />
              <h3 className="font-semibold text-white">Poll Categories</h3>
            </div>
            {categoryData.length ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" outerRadius={80} dataKey="count" paddingAngle={3}>
                    {categoryData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#71717a' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyChart />}
          </motion.div>

          {/* Top Polls - Bar */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="glass-card p-6 lg:col-span-2">
            <div className="flex items-center gap-2 mb-5">
              <BarChart3 className="w-4 h-4 text-pink-400" />
              <h3 className="font-semibold text-white">Top Polls by Votes</h3>
            </div>
            {stats?.topPolls?.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.topPolls.map((p) => ({ name: p.title.slice(0, 20), votes: p.totalVotes }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                  <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }} />
                  <Bar dataKey="votes" radius={[4, 4, 0, 0]}>
                    {stats.topPolls.map((_, i) => (
                      <Cell key={i} fill={['#7c3aed','#06b6d4','#f59e0b','#10b981','#ef4444'][i % 5]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyChart />}
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function EmptyChart() {
  return (
    <div className="h-48 flex items-center justify-center text-zinc-600 text-sm">
      No data available yet
    </div>
  );
}

function cn(...c: (string | boolean | undefined)[]) {
  return c.filter(Boolean).join(' ');
}
