'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Vote, BarChart3, Zap, Shield, Users, Globe } from 'lucide-react';

const features = [
  { icon: Vote,     title: 'Real-Time Voting',     desc: 'Cast votes and watch live results update instantly with Socket.IO.' },
  { icon: BarChart3,title: 'Rich Analytics',       desc: 'Recharts-powered pie charts, area graphs, and trend analysis.' },
  { icon: Zap,      title: 'Instant Results',      desc: 'Zero page refresh. Results broadcast in milliseconds.' },
  { icon: Shield,   title: 'Secure Auth',          desc: 'Gmail OTP login with JWT sessions. No passwords needed.' },
  { icon: Users,    title: 'Guest Participation',  desc: 'Allow anyone to vote without signing up.' },
  { icon: Globe,    title: 'Shareable Polls',      desc: 'One-click share links for instant distribution.' },
];

const stats = [
  { label: 'Active Polls',   value: '10K+' },
  { label: 'Votes Cast',     value: '2M+' },
  { label: 'Users',          value: '50K+' },
  { label: 'Uptime',         value: '99.9%' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white overflow-x-hidden">
      {/* Gradient bg */}
      <div className="fixed inset-0 -z-10 bg-mesh" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] -z-10
        bg-violet-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 h-16
        border-b border-white/5 bg-zinc-950/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Vote className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white">VoPoI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login"
            className="text-sm text-zinc-400 hover:text-white transition-colors px-4 py-2">
            Sign In
          </Link>
          <Link href="/auth/register"
            className="text-sm font-medium px-4 py-2 rounded-xl
              bg-gradient-to-r from-violet-600 to-cyan-600 text-white
              hover:opacity-90 transition-opacity">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 pt-24 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="space-y-6 max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Real-time voting is live
          </div>
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            <span className="text-gradient">Vote & Poll</span>
            <br />
            <span className="text-white">of India</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto leading-relaxed">
            India's most powerful real-time voting platform. Create polls, cast votes,
            and watch live results unfold — all in milliseconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/register"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl
                bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-medium
                hover:opacity-90 transition-opacity">
              Start Voting Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/auth/login?guest=true"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl
                border border-white/10 text-zinc-300 font-medium
                hover:bg-white/5 transition-colors">
              Try as Guest
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 w-full max-w-2xl"
        >
          {stats.map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-2xl md:text-3xl font-bold text-gradient">{value}</p>
              <p className="text-xs text-zinc-500 mt-1">{label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="px-6 md:px-12 py-20 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-white">Everything you need</h2>
          <p className="text-zinc-500 mt-2">Built for speed, scale and simplicity</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-6 space-y-3 hover:border-violet-500/20"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600/20 to-cyan-600/20 flex items-center justify-center">
                <Icon className="w-5 h-5 text-violet-400" />
              </div>
              <h3 className="font-semibold text-white">{title}</h3>
              <p className="text-sm text-zinc-500 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card max-w-2xl mx-auto p-12 space-y-6"
        >
          <h2 className="text-2xl font-bold text-white">Ready to start polling?</h2>
          <p className="text-zinc-400">Join thousands of users who trust VoPoI for real-time decisions.</p>
          <Link href="/auth/register"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl
              bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-medium
              hover:opacity-90 transition-opacity">
            Create Your First Poll <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-8 text-center text-xs text-zinc-600">
        © 2025 VoPoI – Vote &amp; Poll of India. All rights reserved.
      </footer>
    </div>
  );
}
