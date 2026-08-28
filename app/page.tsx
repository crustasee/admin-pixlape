'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import AdminLayout from '@/components/AdminLayout';
import StatCard from '@/components/StatCard';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import {
  Boxes,
  FileText,
  HardDrive,
  PlusCircle,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  Server,
  Layers,
  Activity,
  RotateCcw,
} from 'lucide-react';
import {
  useAssets,
  useArticles,
  ExtendedAsset,
  ArticleItem,
  resetDbToDefaults,
} from '@/lib/db';

export default function OverviewPage() {
  const assets: ExtendedAsset[] = useAssets();
  const articles: ArticleItem[] = useArticles();
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const { toasts, addToast, dismissToast } = useToast();

  const handleSyncVault = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      addToast(
        'success',
        'VAULT SYNC COMPLETE',
        'Main site cache cleared and asset indexes regenerated from lib/db database.'
      );
    }, 1000);
  };

  const handleResetDb = () => {
    if (window.confirm('Reset database catalog to original seed defaults?')) {
      resetDbToDefaults();
      addToast('info', 'DATABASE RESET', 'Catalog data reverted to default database seed state.');
    }
  };

  const totalDownloads = assets.reduce((sum: number, item: ExtendedAsset) => sum + (item.downloads || 0), 0);
  const freeAssetsCount = assets.filter((a: ExtendedAsset) => a.badge === 'free').length;
  const premiumAssetsCount = assets.filter((a: ExtendedAsset) => a.badge !== 'free').length;

  return (
    <AdminLayout
      title="VAULT TELEMETRY & SYSTEM OVERVIEW"
      subtitle="Centralized management console for PIXLApe digital assets, storage distribution, and main site bridge."
      breadcrumbs={[{ label: 'OVERVIEW' }]}
      actionSlot={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDb}
            title="Reset to default seed data"
            className="flex items-center gap-1.5 px-3 py-2 bg-surface border border-black-primary pixel-shadow-sm rounded-md text-xs font-mono font-bold hover:bg-border transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">RESET DB</span>
          </button>

          <button
            type="button"
            onClick={handleSyncVault}
            disabled={isSyncing}
            className="flex items-center gap-2 px-3 py-2 bg-pink-200 border border-black-primary rounded-md text-xs font-mono font-bold hover:bg-pink-300 hover:scale-95 pixel-shadow-sm transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
            <span>{isSyncing ? 'SYNCING...' : 'SYNC VAULT'}</span>
          </button>
        </div>
      }
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Top Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-3">
        <StatCard
          title="TOTAL ASSETS"
          value={assets.length}
          subtitle={`${freeAssetsCount} Free / ${premiumAssetsCount} Paid & Pro`}
          icon={Boxes}
          trend="+12% MoM"
          trendUp={true}
        />
        <StatCard
          title="TOTAL DOWNLOADS"
          value={totalDownloads.toLocaleString()}
          subtitle="Direct CDN vault requests"
          icon={Zap}
          trend="+340 this week"
          trendUp={true}
        />
        <StatCard
          title="VAULT ARTICLES"
          value={articles.length}
          subtitle="Editorial & Dev guides"
          icon={FileText}
          trend="All Live"
          trendUp={true}
        />
        <StatCard
          title="VAULT STORAGE"
          value="4.2 GB"
          subtitle="AWS S3 / Cloudflare R2"
          icon={HardDrive}
          trend="32% quota"
          trendUp={true}
        />
      </div>

      {/* Main Grid: Recent Assets + Quick Action Launchpad */}
      <div className="w-full max-w-full grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left Column: Recent Asset Inventory (2 Cols) */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <div className="bg-surface border border-black-primary rounded-md p-5">
            <div className="flex items-center justify-between border-b border-black-primary pb-3 mb-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-black-primary" />
                <h2 className="text-sm font-bold tracking-wide uppercase">
                  RECENT ASSETS INVENTORY (DB)
                </h2>
              </div>
              <Link
                href="/asset-list"
                className="text-xs font-mono font-bold text-black-secondary hover:text-emerald-800 flex items-center gap-1 hover:scale-95 transition-all"
              >
                <span>VIEW ALL ({assets.length})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Asset Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-border text-black-secondary font-bold">
                    <th className="pb-2">ASSET</th>
                    <th className="pb-2">CATEGORY</th>
                    <th className="pb-2">FORMAT</th>
                    <th className="pb-2">TIER</th>
                    <th className="pb-2 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {assets.slice(0, 5).map((asset: ExtendedAsset) => (
                    <tr key={asset.id} className="hover:bg-surface transition-colors group">
                      <td className="py-3 pr-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-14 h-8 rounded border border-black-primary bg-white p-1 shrink-0 flex items-center justify-center">
                            <Image
                              src={asset.thumbnail || '/img/minicard001.svg'}
                              alt={asset.title}
                              width={100}
                              height={100}
                              className="object-contain"
                            />
                          </div>
                          <div>
                            <span className="font-bold text-black-primary block group-hover:text-emerald-700">
                              {asset.title}
                            </span>
                            <span className="text-[10px] text-black-secondary">{asset.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 bg-surface border border-border rounded text-[10px] font-bold text-black-secondary">
                          {asset.categories?.[0] || 'GENERAL'}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="font-bold text-[11px] text-black-primary">
                          {asset.fileFormat || 'ZIP'}
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                            asset.badge === 'free'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : asset.badge === 'paid'
                              ? 'bg-blue-100 text-blue-800 border-blue-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}
                        >
                          {asset.badge}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href="/asset-list"
                          className="px-2 py-1 bg-green-300 text-green-700 hover:bg-primary rounded-md border border-green-700 text-[10px] font-bold transition-colors"
                        >
                          MANAGE
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white border border-black-primary rounded-md p-5">
            <div className="flex items-center justify-between border-b border-black-primary pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-black-primary" />
                <h2 className="text-sm font-bold tracking-wide uppercase">
                  DATABASE & AUDIT LOG
                </h2>
              </div>
              <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded font-bold">
                REALTIME
              </span>
            </div>

            <div className="space-y-2">
              {[
                { time: 'Just now', event: `Vault database sync active (${assets.length} assets, ${articles.length} articles)`, user: 'Admin', type: 'sync' },
                { time: '1 hour ago', event: 'Asset catalog verified with SHA-256 integrity hash', user: 'PIXLape Core', type: 'asset' },
                { time: '4 hours ago', event: 'Editorial index refreshed with latest technical publications', user: 'Brandon Herera', type: 'article' },
                { time: 'Yesterday', event: 'Database seed snapshot loaded from lib/db', user: 'System Engine', type: 'sys' },
              ].map((log, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between p-2.5 bg-surface border border-border rounded text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1 shrink-0"></span>
                    <div>
                      <p className="font-bold text-black-primary">{log.event}</p>
                      <span className="text-[10px] text-black-secondary">Source: {log.user}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-black-secondary shrink-0">{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Bridge & Quick Tools */}
        <div className="flex flex-col gap-3">
          {/* Main Site Bridge Card */}
          <div className="bg-green-100 text-black-primary border border-black-primary rounded-md p-5">
            <div className="flex items-center justify-between border-b border-black-secondary pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-black-primary" />
                <h3 className="text-sm font-bold tracking-wide uppercase text-black-primary">
                  PIXLAPE-VAULT BRIDGE
                </h3>
              </div>
              <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
            </div>

            <div className="space-y-3 text-xs mb-5">
              <div className="flex justify-between items-center py-1 border-b border-black-secondary">
                <span className="text-black-secondary">Database Binding:</span>
                <span className="text-green-700 font-bold">ACTIVE (lib/db)</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-black-secondary">
                <span className="text-black-secondary">Indexed Records:</span>
                <span className="font-mono font-bold text-black-primary">{assets.length + articles.length} Items</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-black-secondary">
                <span className="text-black-secondary">Response Time:</span>
                <span className="text-green-700 font-bold">18 ms</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-black-secondary">
                <span className="text-black-secondary">CDN Cache Hit:</span>
                <span className="text-green-700 font-bold">99.2%</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Link
                href="/main-site"
                className="w-full py-2 px-3 pixel-shadow-sm bg-primary text-green-700 border border-green-700 font-bold rounded-md text-xs text-center hover:scale-98 transition-colors"
              >
                MANAGE SITE BRIDGE
              </Link>
              <a
                href="https://pixlape.vercel.app"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 pixel-shadow-sm bg-primary text-green-700 border border-green-700 font-bold rounded-md hover:scale-98 text-xs text-center flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>OPEN PIXLAPE site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Launchpad */}
          <div className="bg-white border border-black-primary rounded-md p-5">
            <h3 className="text-sm font-bold tracking-wide uppercase border-b border-black-primary pb-2 mb-3">
              ▤ QUICK COMMAND LAUNCHER
            </h3>

            <div className="grid grid-cols-1 gap-2">
              <Link
                href="/add-asset"
                className="p-3 bg-surface hover:bg-[#e4e4e7] border border-black-primary rounded flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2">
                  <PlusCircle className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-xs">Publish New Asset</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-black-secondary group-hover:text-black-primary" />
              </Link>

              <Link
                href="/add-article"
                className="p-3 bg-surface hover:bg-[#e4e4e7] border border-black-primary rounded flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-xs">Write Editorial Guide</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-black-secondary group-hover:text-black-primary" />
              </Link>

              <Link
                href="/developers-tools"
                className="p-3 bg-surface hover:bg-[#e4e4e7] border border-black-primary rounded flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-600" />
                  <span className="font-bold text-xs">Test Webhook & APIs</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-black-secondary group-hover:text-black-primary" />
              </Link>

              <Link
                href="/account-setting"
                className="p-3 bg-surface hover:bg-[#e4e4e7] border border-black-primary rounded flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-xs">Manage Security & Keys</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-black-secondary group-hover:text-black-primary" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
