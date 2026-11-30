import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OTTO — Marketing Intelligence',
  description: 'AI-powered marketing operations platform',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" suppressHydrationWarning><body>{children}</body></html>;
}
