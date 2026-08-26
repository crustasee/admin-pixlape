'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Boxes,
  FileText,
  Globe,
  Settings,
  Terminal,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import { useAssets, useArticles } from '@/lib/assetStore';

export interface MenuItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tag?: string;
  badgeCount?: (assetsCount: number, articlesCount: number) => string | number;
}

const MENU_ITEMS: MenuItem[] = [
  {
    name: 'OVERVIEW',
    href: '/',
    icon: LayoutDashboard,
    tag: 'SYS',
  },
  {
    name: 'ASSET LIST',
    href: '/asset-list',
    icon: Boxes,
    badgeCount: (a) => a,
  },
  {
    name: 'ARTICLE LIST',
    href: '/article-list',
    icon: FileText,
    badgeCount: (_, arts) => arts,
  },
  {
    name: 'MAINSITE',
    href: '/main-site',
    icon: Globe,
    tag: 'SYNC',
  },
  {
    name: 'ACCOUNT SETTING',
    href: '/account-setting',
    icon: Settings,
    tag: 'AUTH',
  },
  {
    name: 'DEV TOOLS',
    href: '/developers-tools',
    icon: Terminal,
    tag: 'API',
  },
];

interface SidebarProps {
  selectedMenu?: string | null;
  onSelectMenu?: (menuName: string | null) => void;
  className?: string;
}

export default function SidePanel({
  selectedMenu = null,
  onSelectMenu,
  className = '',
}: SidebarProps) {
  const pathname = usePathname();
  const assets = useAssets();
  const articles = useArticles();

  return (
    <aside
      className={`w-full lg:w-72 bg-black-secondary/40 rounded-md border border-black-primary p-4 flex flex-col gap-4 shrink-0 font-mono ${className}`}
    >
      {/* Header section */}
      <div className="flex items-center justify-between border-b border-black-primary pb-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-primary border border-white rounded-md animate-pulse"></div>
          <h3 className="text-xs font-bold text-black-secondary uppercase tracking-wider">
            ++ CONTROL PANEL ++
          </h3>
        </div>
        <span className="text-[10px] px-1.5 py-0.5 bg-black-secondary text-white font-bold rounded-md">
          VAULT
        </span>
      </div>

      {/* Menu links list */}
      <nav className="flex flex-col gap-2">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isCurrentRoute =
            item.href === '/'
              ? pathname === '/' || pathname === '/overview'
              : pathname.startsWith(item.href);

          const isSelected = selectedMenu
            ? selectedMenu.toUpperCase() === item.name
            : isCurrentRoute;

          const badgeDisplay = item.badgeCount
            ? item.badgeCount(assets.length, articles.length)
            : item.tag || 'OK';

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => onSelectMenu?.(item.name)}
              className={`w-full py-2.5 px-3 border rounded-md text-xs font-mono font-bold transition-all flex items-center justify-between text-left group ${
                isSelected
                  ? 'bg-primary border-black-primary pixel-shadow-sm font-black scale-103'
                  : 'bg-surface border-black-primary text-black-primary hover:bg-[#e4e4e7] hover:border-black-primary'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isSelected ? 'text-black-primary' : 'text-black-secondary group-hover:text-black-primary'
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </div>

              <span
                className={`text-[10px] px-2 py-0.5 rounded border font-mono font-bold shrink-0 ml-2 ${
                  isSelected
                    ? 'bg-green-500 border-green-600 text-black-primary'
                    : 'bg-white text-black-secondary border-border group-hover:border-black-primary'
                }`}
              >
                {badgeDisplay}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Info / Account Telemetry Box */}
      <div className="border border-black-primary p-3 rounded-md flex flex-col mt-auto bg-border gap-3 text-xs text-black-secondary font-mono">
        <div className="flex items-center justify-between text-[11px] font-bold text-black-primary border-b border-border pb-1.5">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            DEV USER
          </span>
          <span className="px-1.5 py-0.2 bg-surface text-black-primary text-[9px] rounded font-bold">
            ROOT
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-text-muted">Dev Name:</span>
          <span className="font-bold text-black-primary">Brandon</span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-text-muted">Vault Host:</span>
          <span className="font-bold text-black-primary flex items-center gap-1">
            <Activity className="w-3 h-3 text-white animate-pulse" />
            pixlape-vault
          </span>
        </div>
      </div>
    </aside>
  );
}
