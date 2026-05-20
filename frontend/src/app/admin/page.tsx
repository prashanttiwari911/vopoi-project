'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, Vote, Trash2, Ban, CheckCircle, Search, BarChart3 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { adminApi } from '@/services/api';
import { useRequireAdmin } from '@/hooks/useAuth';
import { cn, formatDate, timeAgo } from '@/lib/utils';
import type { User, Poll } from '@/types';
import { toast } from 'sonner';

type Tab = 'users' | 'polls';

export default function AdminPage() {
  const { isAdmin } = useRequireAdmin();
  const [tab, setTab]       = useState<Tab>('users');
  const [users, setUsers]   = useState<User[]>([]);
  const [polls, setPolls]   = useState<Poll[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (tab === 'users') {
          const res = await adminApi.listUsers();
          setUsers(res.data.data ?? []);
        } else {
          const res = await adminApi.listPolls();
          setPolls(res.data.data ?? []);
        }
      } catch { toast.error('Failed to load data'); }
      finally { setLoading(false); }
    };
    if (isAdmin) load();
  }, [tab, isAdmin]);

  const handleBan = async (userId: string, isBanned: boolean) => {
    try {
      if (isBanned) await adminApi.unbanUser(userId);
      else          await adminApi.banUser(userId);
      setUsers((u) => u.map((usr) => usr.id === userId ? { ...usr, isBanned: !isBanned } : usr));
      toast.success(isBanned ? 'User unbanned' : 'User banned');
    } catch { toast.error('Action failed'); }
  };

  const handleDeletePoll = async (pollId: string) => {
    if (!confirm('Delete this poll permanently?')) return;
    try {
      await adminApi.deletePoll(pollId);
      setPolls((p) => p.filter((pl) => pl.id !== pollId));
      toast.success('Poll deleted');
    } catch { toast.error('Failed to delete poll'); }
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );
  const filteredPolls = polls.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Admin Panel">
      <div className="max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-400" /> Admin Panel
            </h2>
            <p className="text-sm text-zinc-500 mt-1">Manage users and polls</p>
          </div>
          <div className="flex gap-2">
            {[
              { id: 'users' as Tab, label: 'Users',  icon: Users },
              { id: 'polls' as Tab, label: 'Polls',  icon: Vote  },
            ].map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => { setTab(id); setSearch(''); }}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  tab === id
                    ? 'bg-white/10 text-white'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                )}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === 'users' ? 'Search users…' : 'Search polls…'}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
              placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
          />
        </div>

        {/* Table */}
        {loading ? (
          <div className="glass-card p-6 space-y-3 animate-pulse">
            {Array(5).fill(0).map((_, i) => <div key={i} className="h-12 rounded-lg bg-white/10" />)}
          </div>
        ) : tab === 'users' ? (
          <div className="glass-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-white/5">
                <tr className="text-xs text-zinc-500 uppercase tracking-wider">
                  <th className="text-left px-5 py-3">User</th>
                  <th className="text-left px-5 py-3 hidden md:table-cell">Role</th>
                  <th className="text-left px-5 py-3 hidden lg:table-cell">Joined</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-right px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u, i) => (
                  <motion.tr key={u.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500
                          flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {u.name[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate">{u.name}</p>
                          <p className="text-xs text-zinc-500 truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full',
                        u.role === 'ADMIN' ? 'text-red-400 bg-red-400/10' : 'text-violet-400 bg-violet-400/10')}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-500 hidden lg:table-cell">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full',
                        u.isBanned ? 'text-red-400 bg-red-400/10' : 'text-green-400 bg-green-400/10')}>
                        {u.isBanned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => handleBan(u.id, !!u.isBanned)}
                        className={cn('p-1.5 rounded-lg transition-colors',
                          u.isBanned
                            ? 'text-green-400 hover:bg-green-400/10'
                            : 'text-red-400 hover:bg-red-400/10')}>
                        {u.isBanned ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <p className="text-center py-10 text-zinc-600 text-sm">No users found.</p>
            )}
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-white/5">
                <tr className="text-xs text-zinc-500 uppercase tracking-wider">
                  <th className="text-left px-5 py-3">Poll</th>
                  <th className="text-left px-5 py-3 hidden md:table-cell">Status</th>
                  <th className="text-left px-5 py-3 hidden lg:table-cell">Votes</th>
                  <th className="text-left px-5 py-3 hidden lg:table-cell">Created</th>
                  <th className="text-right px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPolls.map((p, i) => (
                  <motion.tr key={p.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-white font-medium truncate max-w-xs">{p.title}</p>
                      <p className="text-xs text-zinc-500">{p.category}</p>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className="text-xs px-2 py-0.5 rounded-full text-green-400 bg-green-400/10">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-400 hidden lg:table-cell">
                      {p.totalVotes.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-zinc-500 hidden lg:table-cell">{timeAgo(p.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => handleDeletePoll(p.id)}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {filteredPolls.length === 0 && (
              <p className="text-center py-10 text-zinc-600 text-sm">No polls found.</p>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
