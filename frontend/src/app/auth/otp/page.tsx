'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Vote, Loader2, RefreshCw } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { authApi } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

const OTP_LENGTH = 6;

export default function OTPPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const name  = searchParams.get('name')  || undefined;
  const mode  = searchParams.get('mode')  || 'login';

  const [otp, setOtp]         = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown]   = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const router  = useRouter();
  const { setAuth } = useAuthStore();

  // Cooldown timer
  useEffect(() => {
    if (!cooldown) return;
    const id = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const handleChange = (index: number, value: string) => {
    const char = value.slice(-1);
    if (!/\d/.test(char) && char !== '') return;
    const next = [...otp];
    next[index] = char;
    setOtp(next);
    if (char && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
    if (next.every((d) => d !== '') && next.join('').length === OTP_LENGTH) {
      handleVerify(next.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (pasted.length === OTP_LENGTH) {
      setOtp(pasted.split(''));
      inputs.current[OTP_LENGTH - 1]?.focus();
      handleVerify(pasted);
    }
  };

  const handleVerify = async (code?: string) => {
    const finalOtp = code ?? otp.join('');
    if (finalOtp.length < OTP_LENGTH) return;
    setLoading(true);
    try {
      const res = await authApi.verifyOTP(email, finalOtp, name);
      const { token, user } = res.data.data!;
      setAuth(user, token);
      toast.success(`Welcome${mode === 'register' ? ' to VoPoI' : ' back'}, ${user.name}!`);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Invalid OTP. Please try again.');
      setOtp(Array(OTP_LENGTH).fill(''));
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authApi.sendOTP(email);
      toast.success('New OTP sent!');
      setOtp(Array(OTP_LENGTH).fill(''));
      setCooldown(60);
      inputs.current[0]?.focus();
    } catch {
      toast.error('Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
      <div className="fixed inset-0 -z-10 bg-mesh" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-md p-8 space-y-7 text-center"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Vote className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Check your email</h1>
            <p className="text-sm text-zinc-500 mt-1">
              We sent a 6-digit code to <span className="text-violet-400">{email}</span>
            </p>
          </div>
        </div>

        {/* OTP Inputs */}
        <div className="flex gap-2.5 justify-center">
          {otp.map((digit, i) => (
            <motion.input
              key={i}
              ref={(el) => { inputs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                'w-12 h-14 text-center text-xl font-bold rounded-xl',
                'bg-white/5 border border-white/10 text-white',
                'focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50',
                'transition-all',
                digit && 'border-violet-500/50 bg-violet-500/10'
              )}
            />
          ))}
        </div>

        <button
          onClick={() => handleVerify()}
          disabled={loading || otp.some((d) => !d)}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium',
            'bg-gradient-to-r from-violet-600 to-cyan-600 text-white',
            'hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed',
            'transition-all'
          )}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Continue'}
        </button>

        <p className="text-xs text-zinc-600">
          Didn't receive it?{' '}
          <button
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="text-violet-400 hover:text-violet-300 disabled:opacity-50"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? 'Sending…' : 'Resend OTP'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
