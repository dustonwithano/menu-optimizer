import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'MenuOptimizer',
  description:
    'AI-powered macro, calorie, and cost optimization for local restaurants without nutrition info.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    /*
     * Dark mode strategy: strict hardcoded dark palette — no toggle, no media query.
     * Setting backgroundColor inline here + in globals.css means the browser
     * renders a dark page before any JS or stylesheet finishes loading.
     * Zero flash of white.
     */
    <html
      lang="en"
      style={{ backgroundColor: '#09090b' }}
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body
        className="antialiased min-h-screen"
        style={{ backgroundColor: '#09090b', color: '#ffffff' }}
      >
        {children}
      </body>
    </html>
  );
}
