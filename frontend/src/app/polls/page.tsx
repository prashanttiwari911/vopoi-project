'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, ChevronDown, Plus } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PollCard, PollCardSkeleton } from '@/components/polls/PollCard';
import { pollsApi } from '@/services/api';
import { debounce, cn } from '@/lib/utils';
import type { Poll, PollStatus, PollCategory } from '@/types';

const STATUSES: { value: string; label: string }[] = [
  { value: '', label: 'All Status' },
  { value: 'ACTIVE', label: 'Live' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'DRAFT', label: 'Draft' },
];

const SORTS = [
  { value: 'newest',  label: 'Newest' },
  { value: 'popular', label: 'Most Voted' },
  { value: 'closing', label: 'Closing Soon' },
];

export default function PollsPage() {
  const [polls, setPolls]     = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [status, setStatus]   = useState('');
  const [sort, setSort]       = useState('newest');
  const [page, setPage]       = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal]     = useState(0);

  const fetchPolls = useCallback(async (s: string, st: string, so: string, p: number, append = false) => {
    setLoading(true);
    try {
      const res = await pollsApi.list({
        search: s || undefined,
        status: (st as PollStatus) || undefined,
        sort:   so as 'newest' | 'popular' | 'closing',
        page:   p,
        limit:  9,
      });
      const data  = res.data.data ?? [];
      const pag   = res.data.pagination;
      setPolls(append ? (prev) => [...prev, ...data] : data);
      setHasMore(pag?.hasNext ?? false);
      setTotal(pag?.total ?? 0);
    } catch {}
    finally { setLoading(false); }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(debounce((v: string) => {
    setPage(1);
    fetchPolls(v, status, sort, 1);
  }, 400), [status, sort, fetchPolls]);

  useEffect(() => { fetchPolls(search, status, sort, 1); }, [status, sort]);
  useEffect(() => { debouncedSearch(search); }, [search]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchPolls(search, status, sort, next, true);
  };

  return (
    <DashboardLayout title="Polls">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Browse Polls</h2>
            <p className="text-sm text-zinc-500 mt-1">{total} polls available</p>
          </div>
          <Link href="/polls/create"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium
              bg-gradient-to-r from-violet-600 to-cyan-600 text-white hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Create Poll
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search polls…"
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
          </div>
          {/* Status */}
          <div className="relative">
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="appearance-none pl-4 pr-8 py-2 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                focus:outline-none focus:ring-2 focus:ring-violet-500/50 cursor-pointer"
            >
              {STATUSES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
          </div>
          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="appearance-none pl-4 pr-8 py-2 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                focus:outline-none focus:ring-2 focus:ring-violet-500/50 cursor-pointer"
            >
              {SORTS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading && page === 1
            ? Array(9).fill(0).map((_, i) => <PollCardSkeleton key={i} />)
            : polls.map((poll, i) => <PollCard key={poll.id} poll={poll} index={i} />)
          }
        </div>

        {polls.length === 0 && !loading && (
          <div className="glass-card p-12 text-center text-zinc-500">
            No polls found. Try different filters.
          </div>
        )}

        {hasMore && (
          <div className="text-center">
            <button
              onClick={loadMore}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl text-sm font-medium border border-white/10 text-zinc-400
                hover:bg-white/5 disabled:opacity-50 transition-all"
            >
              {loading ? 'Loading…' : 'Load More'}
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
