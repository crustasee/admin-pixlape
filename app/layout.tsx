import React from 'react';
import type { Metadata } from 'next';
import { JetBrains_Mono, VT323 } from 'next/font/google';
import './globals.css';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const vt323 = VT323({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pixel',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PIXLApe Admin — Digital Asset Vault Management',
  description: 'Administration dashboard and asset management backend for pixlape-vault.',
  icons: {
    icon: '/logop2.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} ${vt323.variable}`}>
      <body className="max-w-full w-full bg-border text-black-primary antialiased">
        {children}
      </body>
    </html>
  );
}
