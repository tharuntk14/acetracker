import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AceTracker',
  description: 'Internal report tracking — simple, fast, portable',
  icons: { icon: '/favicon.ico' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0A0A0C',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ height: '100%', background: '#0A0A0C' }}>
      <body style={{ height: '100%', margin: 0 }}>{children}</body>
    </html>
  );
}
