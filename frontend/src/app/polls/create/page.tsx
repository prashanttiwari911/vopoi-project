'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChevronDown, Loader2, Calendar, Tag } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { pollsApi } from '@/services/api';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { PollCategory } from '@/types';

const CATEGORIES: PollCategory[] = [
  'POLITICS','SPORTS','ENTERTAINMENT','TECHNOLOGY','EDUCATION','HEALTH','ECONOMY','SOCIAL','OTHER',
];

interface OptionField { id: string; text: string; emoji: string }

export default function CreatePollPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'OTHER' as PollCategory,
    isPublic: true,
    allowMultiple: false,
    endsAt: '',
    tags: '',
  });
  const [options, setOptions] = useState<OptionField[]>([
    { id: '1', text: '', emoji: '' },
    { id: '2', text: '', emoji: '' },
  ]);
  const [loading, setLoading] = useState(false);

  const addOption = () => {
    if (options.length >= 10) return;
    setOptions([...options, { id: Date.now().toString(), text: '', emoji: '' }]);
  };

  const removeOption = (id: string) => {
    if (options.length <= 2) return;
    setOptions(options.filter((o) => o.id !== id));
  };

  const updateOption = (id: string, field: keyof OptionField, value: string) =>
    setOptions(options.map((o) => o.id === id ? { ...o, [field]: value } : o));

  const handleSubmit = async (e: React.FormEvent, status: 'DRAFT' | 'ACTIVE' = 'ACTIVE') => {
    e.preventDefault();
    const validOptions = options.filter((o) => o.text.trim());
    if (validOptions.length < 2) {
      toast.error('Add at least 2 options');
      return;
    }
    setLoading(true);
    try {
      const res = await pollsApi.create({
        title:       form.title,
        description: form.description || undefined,
        category:    form.category,
        isPublic:    form.isPublic,
        allowMultiple: form.allowMultiple,
        endsAt:      form.endsAt || undefined,
        tags:        form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        options:     validOptions.map((o) => ({ text: o.text, emoji: o.emoji || undefined })),
      });
      if (status === 'ACTIVE') {
        await pollsApi.updateStatus(res.data.data!.id, 'ACTIVE');
      }
      toast.success('Poll created!');
      router.push(`/polls/${res.data.data!.id}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to create poll');
    } finally { setLoading(false); }
  };

  return (
    <DashboardLayout title="Create Poll">
      <div className="max-w-2xl space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white">Create a New Poll</h2>
          <p className="text-sm text-zinc-500 mt-1">Launch your poll and collect votes in real-time</p>
        </div>

        <form onSubmit={(e) => handleSubmit(e, 'ACTIVE')} className="space-y-5">
          {/* Title */}
          <div className="glass-card p-5 space-y-4">
            <h3 className="font-medium text-white">Poll Details</h3>
            <div className="space-y-2">
              <label className="text-sm text-zinc-400">Question *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required placeholder="What's your question?"
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                  placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-zinc-400">Description (optional)</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2} placeholder="Add more context..."
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                  placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Category */}
              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Category</label>
                <div className="relative">
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as PollCategory })}
                    className="w-full appearance-none px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                      focus:outline-none focus:ring-2 focus:ring-violet-500/50 cursor-pointer"
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                </div>
              </div>

              {/* End Date */}
              <div className="space-y-2">
                <label className="text-sm text-zinc-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> End Date
                </label>
                <input
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                    focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                />
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <label className="text-sm text-zinc-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> Tags (comma separated)
              </label>
              <input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="india, 2025, election"
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                  placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
              />
            </div>

            {/* Toggles */}
            <div className="flex gap-6 pt-1">
              {[
                { label: 'Public Poll',     key: 'isPublic',      value: form.isPublic },
                { label: 'Multiple Votes',  key: 'allowMultiple', value: form.allowMultiple },
              ].map(({ label, key, value }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, [key]: !value })}
                    className={cn(
                      'w-10 h-5 rounded-full transition-all relative',
                      value ? 'bg-violet-600' : 'bg-white/10'
                    )}>
                    <span className={cn(
                      'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all',
                      value ? 'left-5' : 'left-0.5'
                    )} />
                  </button>
                  <span className="text-sm text-zinc-400">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="glass-card p-5 space-y-4">
            <h3 className="font-medium text-white">Poll Options</h3>
            <AnimatePresence>
              {options.map((opt, i) => (
                <motion.div
                  key={opt.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2"
                >
                  <span className="text-xs text-zinc-600 w-5 text-center shrink-0">{i + 1}</span>
                  <input
                    value={opt.emoji}
                    onChange={(e) => updateOption(opt.id, 'emoji', e.target.value)}
                    placeholder="🗳️"
                    maxLength={2}
                    className="w-12 text-center px-2 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                      focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                  <input
                    value={opt.text}
                    onChange={(e) => updateOption(opt.id, 'text', e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    className="flex-1 px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                      placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                  {options.length > 2 && (
                    <button type="button" onClick={() => removeOption(opt.id)}
                      className="p-2 text-zinc-500 hover:text-red-400 transition-colors shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {options.length < 10 && (
              <button type="button" onClick={addOption}
                className="flex items-center gap-2 text-sm text-zinc-500 hover:text-violet-400 transition-colors">
                <Plus className="w-4 h-4" /> Add option
              </button>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={(e) => handleSubmit(e as unknown as React.FormEvent, 'DRAFT')}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl text-sm font-medium border border-white/10 text-zinc-400
                hover:bg-white/5 disabled:opacity-50 transition-all"
            >
              Save Draft
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium
                bg-gradient-to-r from-violet-600 to-cyan-600 text-white hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Launch Poll
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
