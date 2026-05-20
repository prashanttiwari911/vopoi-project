'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Vote, Mail, ArrowRight, Loader2, User } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { authApi } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const [email, setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const router        = useRouter();
  const searchParams  = useSearchParams();
  const { setAuth }   = useAuthStore();

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await authApi.sendOTP(email);
      toast.success('OTP sent! Check your inbox.');
      router.push(`/auth/otp?email=${encodeURIComponent(email)}&mode=login`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setGuestLoading(true);
    try {
      const res = await authApi.guestLogin();
      const { token, user } = res.data.data!;
      setAuth(user, token);
      toast.success(`Welcome, ${user.name}!`);
      router.push('/dashboard');
    } catch {
      toast.error('Guest login failed');
    } finally {
      setGuestLoading(false);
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
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Vote className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Welcome back</h1>
            <p className="text-sm text-zinc-500 mt-1">Sign in to VoPoI with your email</p>
          </div>
        </div>

        {/* OTP Form */}
        <form onSubmit={handleSendOTP} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-zinc-400">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@gmail.com"
                className={cn(
                  'w-full pl-10 pr-4 py-2.5 text-sm rounded-xl',
                  'bg-white/5 border border-white/10 text-white placeholder:text-zinc-600',
                  'focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50',
                  'transition-all'
                )}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !email}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium',
              'bg-gradient-to-r from-violet-600 to-cyan-600 text-white',
              'hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-all'
            )}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
              <><span>Send OTP</span><ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </form>

        <div className="relative flex items-center gap-3">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs text-zinc-600">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Guest Login */}
        <button
          onClick={handleGuestLogin}
          disabled={guestLoading}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium',
            'border border-white/10 text-zinc-300',
            'hover:bg-white/5 disabled:opacity-50',
            'transition-all'
          )}
        >
          {guestLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <User className="w-4 h-4" />}
          Continue as Guest
        </button>

        <p className="text-center text-xs text-zinc-600">
          No account?{' '}
          <Link href="/auth/register" className="text-violet-400 hover:text-violet-300">
            Create one free
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
