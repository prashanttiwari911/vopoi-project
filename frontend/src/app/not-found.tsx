'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Vote, Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
      <div className="fixed inset-0 -z-10 bg-mesh" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6 max-w-md"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600/20 to-cyan-600/20 border border-white/10
          flex items-center justify-center mx-auto">
          <Vote className="w-8 h-8 text-violet-400" />
        </div>

        <div>
          <h1 className="text-8xl font-black text-gradient mb-2">404</h1>
          <h2 className="text-xl font-bold text-white">Poll not found</h2>
          <p className="text-zinc-500 mt-2">
            The page you're looking for doesn't exist or has been removed.
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <Link href="/"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium
              bg-gradient-to-r from-violet-600 to-cyan-600 text-white hover:opacity-90 transition-opacity">
            <Home className="w-4 h-4" /> Go Home
          </Link>
          <Link href="/polls"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium
              border border-white/10 text-zinc-400 hover:bg-white/5 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Browse Polls
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
