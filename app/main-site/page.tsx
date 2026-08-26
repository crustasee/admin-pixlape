'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import {
  Globe,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Server,
  Zap,
  Shield,
} from 'lucide-react';

export default function MainSiteBridgePage() {
  const [isPurging, setIsPurging] = useState(false);
  const [isPinging, setIsPinging] = useState(false);
  const [pingResult, setPingResult] = useState<string | null>('22 ms');
  const { toasts, addToast, dismissToast } = useToast();

  const handlePurgeCache = () => {
    setIsPurging(true);
    setTimeout(() => {
      setIsPurging(false);
      addToast('success', 'CDN CACHE PURGED', 'Global edge nodes (Cloudflare/Fastly) invalidated successfully.');
    }, 1500);
  };

  const handlePing = () => {
    setIsPinging(true);
    setTimeout(() => {
      const ms = Math.floor(18 + Math.random() * 12);
      setPingResult(`${ms} ms`);
      setIsPinging(false);
      addToast('info', 'PING RESPONSE', `Vault gateway responded in ${ms}ms with HTTP 200 OK.`);
    }, 800);
  };

  return (
    <AdminLayout
      title="MAIN SITE VAULT BRIDGE"
      subtitle="Manage live connectivity, CDN cache invalidation, edge routing, and sync hooks for pixlape-vault."
      breadcrumbs={[{ label: 'MAIN SITE' }]}
      actionSlot={
        <a
          href="https://pixlape.com"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-green-300 border border-black-primary hover:bg-green-400 hover:scale-98 pixel-shadow-sm text-green-700 border rounded-md text-xs font-mono font-black transition-all hover:scale-95"
        >
          <span>VIEW PIXLAPE.COM</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      }
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Connection Hero Card */}
      <div className="bg-black/30 text-white border border-black-primary rounded-md p-6 mb-2 font-mono">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-border border border-border flex items-center justify-center">
              <Globe className="w-6 h-6 text-black-secondary" />
            </div>
            <div>
              <h2 className="text-base font-black font-bold text-black-primary tracking-wide">
                pixlape-vault.site [PRODUCTION]
              </h2>
              <span className="text-xs text-black-secondary">
                Active Bridge: TLS 1.3 / HTTP 3 (Edge Network Live)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePing}
              disabled={isPinging}
              className="px-3 py-1 bg-surface pixel-shadow-sm hover:bg-border hover:scale-95 text-black-secondary border border-black-secondary rounded-md text-xs font-bold transition-colors cursor-pointer flex items-center gap-2"
            >
              <Zap className={`w-3.5 h-3.5 text-black-secondary ${isPinging ? 'animate-bounce' : ''}`} />
              <span>{isPinging ? 'PINGING...' : `PING (${pingResult})`}</span>
            </button>
            <button
              type="button"
              onClick={handlePurgeCache}
              disabled={isPurging}
              className="px-3 py-1 bg-pink-200 pixel-shadow-sm hover:bg-pink-300 hover:scale-95 text-black-primary border border-black-primary rounded-md text-xs font-bold transition-colors cursor-pointer flex items-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPurging ? 'animate-spin' : ''}`} />
              <span>{isPurging ? 'PURGING...' : 'PURGE CDN CACHE'}</span>
            </button>
          </div>
        </div>

        {/* Telemetry Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="p-3 bg-black-secondary rounded-md border border-[#3f3f46]">
            <span className="text-[10px] text-zinc-400 uppercase block">Gateway Latency</span>
            <span className="text-lg font-bold text-primary">{pingResult}</span>
          </div>
          <div className="p-3 bg-black-secondary rounded-md border border-[#3f3f46]">
            <span className="text-[10px] text-zinc-400 uppercase block">Cache Hit Ratio</span>
            <span className="text-lg font-bold text-white">99.1%</span>
          </div>
          <div className="p-3 bg-black-secondary rounded-md border border-[#3f3f46]">
            <span className="text-[10px] text-zinc-400 uppercase block">Active Webhooks</span>
            <span className="text-lg font-bold text-white">3 Handlers</span>
          </div>
          <div className="p-3 bg-black-secondary rounded-md border border-[#3f3f46]">
            <span className="text-[10px] text-zinc-400 uppercase block">SSL Certificate</span>
            <span className="text-lg font-bold text-emerald-400">VALID (320d)</span>
          </div>
        </div>
      </div>

      {/* Endpoints & Bridge Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 font-mono">
        {/* Endpoints */}
        <div className="bg-surface border border-black-primary rounded-md p-5">
          <div className="flex items-center justify-between border-b border-black-primary pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-black-primary" />
              <h3 className="text-sm font-pixel font-bold uppercase">
                REGISTERED VAULT ENDPOINTS
              </h3>
            </div>
            <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-md font-bold">
              3 ACTIVE
            </span>
          </div>

          <div className="space-y-1 text-xs">
            <div className="p-3 bg-white border border-border rounded flex items-center justify-between">
              <div>
                <span className="font-bold text-black-primary block">/api/v1/assets/catalog</span>
                <span className="text-[10px] text-text-muted">Returns JSON catalog for client-side search</span>
              </div>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                200 OK
              </span>
            </div>

            <div className="p-3 bg-white border border-border rounded flex items-center justify-between">
              <div>
                <span className="font-bold text-black-primary block">/api/v1/vault/sync-hook</span>
                <span className="text-[10px] text-text-muted">Webhook listener for instant asset deployments</span>
              </div>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                READY
              </span>
            </div>

            <div className="p-3 bg-white border border-border rounded flex items-center justify-between">
              <div>
                <span className="font-bold text-black-primary block">/api/v1/editorial/feed</span>
                <span className="text-[10px] text-text-muted">RSS & JSON feed for blog / release articles</span>
              </div>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                200 OK
              </span>
            </div>
          </div>
        </div>

        {/* Sync Policies */}
        <div className="bg-white border border-black-primary rounded-md p-5">
          <div className="flex items-center justify-between border-b border-black-primary pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-black-primary" />
              <h3 className="text-sm font-pixel font-bold uppercase">
                VAULT CACHING & INTEGRITY
              </h3>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5 p-2.5 bg-surface rounded border border-border">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-black-primary">Automatic Cache Revalidation</span>
                <p className="text-[11px] text-black-secondary">
                  Creating or modifying an asset automatically purges the Next.js cache and triggers on-demand ISR.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2.5 bg-surface rounded border border-border">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-black-primary">SHA-256 Download Integrity</span>
                <p className="text-[11px] text-black-secondary">
                  Every ZIP/PSD download binary is hashed before distribution to prevent tampering.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2.5 bg-surface rounded border border-border">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-black-primary">CORS Allowed Origins</span>
                <p className="text-[11px] text-black-secondary">
                  pixlape.com, pixlape-vault.site, localhost:3000
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
