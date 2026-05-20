'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Camera, Save, Loader2, Mail, Calendar, Shield, BarChart3, Vote } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { authApi } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { cn, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ name: user?.name ?? '', bio: user?.bio ?? '' });
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState<typeof user | null>(null);

  useEffect(() => {
    authApi.getProfile().then((r) => {
      setProfileData(r.data.data ?? null);
    }).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authApi.updateProfile({ name: form.name, bio: form.bio });
      updateUser(res.data.data!);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally { setSaving(false); }
  };

  const currentUser = profileData ?? user;

  return (
    <DashboardLayout title="Profile">
      <div className="max-w-3xl space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white">Your Profile</h2>
          <p className="text-sm text-zinc-500 mt-1">Manage your account information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Avatar Card */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="glass-card p-6 flex flex-col items-center gap-4 text-center">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500
                flex items-center justify-center text-white text-3xl font-bold">
                {currentUser?.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-zinc-800 border border-white/10
                flex items-center justify-center hover:bg-zinc-700 transition-colors">
                <Camera className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            </div>
            <div>
              <p className="font-semibold text-white">{currentUser?.name}</p>
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full',
                currentUser?.role === 'ADMIN'
                  ? 'text-red-400 bg-red-400/10'
                  : 'text-violet-400 bg-violet-400/10'
              )}>
                {currentUser?.role}
              </span>
            </div>

            {/* Stats */}
            <div className="w-full grid grid-cols-2 gap-3 pt-2">
              {[
                { label: 'Votes Cast',  value: currentUser?.analytics?.totalVotes ?? 0, icon: Vote },
                { label: 'Polls Made',  value: currentUser?.analytics?.pollsCreated ?? 0, icon: BarChart3 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-white/5 rounded-xl p-3">
                  <p className="text-lg font-bold text-white">{value}</p>
                  <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                    <Icon className="w-3 h-3" />{label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Edit Form */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            className="glass-card p-6 lg:col-span-2 space-y-5">
            <h3 className="font-semibold text-white">Edit Information</h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Display Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required minLength={2}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                      placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Email</label>
                <div className="relative opacity-60">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    value={currentUser?.email ?? ''}
                    disabled
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-zinc-400 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  rows={3}
                  placeholder="Tell us about yourself..."
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/10 text-white
                    placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium
                  bg-gradient-to-r from-violet-600 to-cyan-600 text-white
                  hover:opacity-90 disabled:opacity-50 transition-all"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </form>

            {/* Meta Info */}
            <div className="border-t border-white/5 pt-4 grid grid-cols-2 gap-4 text-xs text-zinc-500">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Joined {currentUser?.createdAt ? formatDate(currentUser.createdAt) : '—'}
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                {currentUser?.isVerified ? 'Verified Account' : 'Unverified'}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
