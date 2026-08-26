'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink, Terminal } from 'lucide-react';

export default function Header() {
  const [time, setTime] = useState<string>('');


  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-GB', { hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-14 flex items-center px-4 md:px-8 fixed top-0 w-full z-50 font-mono border-b border-black-primary bg-surface text-black-primary shadow-sm select-none">
      {/* Brand / Logo */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 hover:opacity-90 transition-opacity group"
        >
          <div className="w-8 h-8 rounded-sm flex items-center justify-center bg-white border border-border group-hover:scale-105 transition-transform">
            <Image src="/logop2.svg" alt="Logo" width={28} height={28} priority />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-widest text-black-primary">
              PIXLAPE <span className="text-black-secondary">ADMIN</span>
            </span>
          </div>
        </Link>
      </div>


      {/* Live Clock & Main Site link */}
      <div className="ml-auto flex items-end justify-between gap-6">
        {time && (
          <div className="hidden sm:flex items-center gap-2 px-4 py-1 bg-green-300 border border-black rounded-md text-xs font-mono font-bold pixel-shadow-sm text-green-700">
            <Terminal className="w-3.5 h-3.5 text-green-700" />
            <span>{time}</span>
          </div>
        )}

        <Link
          href="https://pixlape.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1 bg-border hover:scale-98 text-black-primary border border-black-primary rounded-md text-xs font-mono font-mono transition-all"
          title="Visit Main Pixlape Vault Site"
        >
          <span className="hidden sm:inline">PIXLAPE.COM</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </header>
  );
}
