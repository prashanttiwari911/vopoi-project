import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/providers/ThemeProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'VoPoI – Vote & Poll of India',
  description:
    "India's most powerful real-time voting and analytics platform. Create polls, cast votes, and watch results unfold live.",
  keywords: ['voting', 'polls', 'india', 'real-time', 'analytics', 'VoPoI'],
  authors: [{ name: 'VoPoI Team' }],
  openGraph: {
    title: 'VoPoI – Vote & Poll of India',
    description: 'Real-time voting & poll analytics platform for India.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
