'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Vote, User, Mail, ArrowRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { authApi } from '@/services/api';
import { cn } from '@/lib/utils';

export default function RegisterPage() {
  const [form, setForm]     = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    setLoading(true);
    try {
      await authApi.sendOTP(form.email);
      toast.success('OTP sent to your email!');
      router.push(
        `/auth/otp?email=${encodeURIComponent(form.email)}&name=${encodeURIComponent(form.name)}&mode=register`
      );
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
      <div className="fixed inset-0 -z-10 bg-mesh" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card w-full max-w-md p-8 space-y-7"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Vote className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Create account</h1>
            <p className="text-sm text-zinc-500 mt-1">Join VoPoI — free forever</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-zinc-400">Full name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                minLength={2}
                placeholder="Priya Sharma"
                className={cn(
                  'w-full pl-10 pr-4 py-2.5 text-sm rounded-xl',
                  'bg-white/5 border border-white/10 text-white placeholder:text-zinc-600',
                  'focus:outline-none focus:ring-2 focus:ring-violet-500/50',
                  'transition-all'
                )}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-zinc-400">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                placeholder="you@gmail.com"
                className={cn(
                  'w-full pl-10 pr-4 py-2.5 text-sm rounded-xl',
                  'bg-white/5 border border-white/10 text-white placeholder:text-zinc-600',
                  'focus:outline-none focus:ring-2 focus:ring-violet-500/50',
                  'transition-all'
                )}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !form.name || !form.email}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium',
              'bg-gradient-to-r from-violet-600 to-cyan-600 text-white',
              'hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-all'
            )}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
              <><span>Send Verification OTP</span><ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-zinc-600">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-violet-400 hover:text-violet-300">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
