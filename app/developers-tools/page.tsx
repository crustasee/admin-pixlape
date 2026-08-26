'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import { getStoredAssets } from '@/lib/assetStore';
import {
  Terminal,
  Download,
  Zap,
  Play,
} from 'lucide-react';

export default function DeveloperToolsPage() {
  const [webhookEvent, setWebhookEvent] = useState('asset.created');
  const [webhookPayload, setWebhookPayload] = useState(`{
  "event": "asset.created",
  "timestamp": "2026-08-25T15:00:00.000Z",
  "data": {
    "id": "card-999",
    "title": "Retro Shaders Pack",
    "category": "TOOLS",
    "tier": "free"
  }
}`);
  const [webhookLog, setWebhookLog] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const { toasts, addToast, dismissToast } = useToast();

  const handleExportJson = () => {
    const assets = getStoredAssets();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(assets, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `pixlape-vault-backup-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast('success', 'CATALOG EXPORTED', `${assets.length} assets exported to JSON.`);
  };

  const handleSendWebhook = () => {
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      const timestamp = new Date().toLocaleTimeString();
      setWebhookLog((prev) => [
        `[${timestamp}] HTTP 200 POST -> https://pixlape-vault.site/api/webhook (${webhookEvent}) SUCCESS`,
        ...prev,
      ]);
      addToast('success', 'WEBHOOK DISPATCHED', `Event "${webhookEvent}" sent to receiver.`);
    }, 900);
  };

  return (
    <AdminLayout
      title="DEVELOPER TOOLS & API SANDBOX"
      subtitle="Export & backup catalog data, test webhook receivers, simulate API payloads, and inspect schema contracts."
      breadcrumbs={[{ label: 'DEVELOPER TOOLS' }]}
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 font-mono">
        {/* Box 1: Data Backup & Catalog JSON Export */}
        <div className="bg-white border border-black-primary rounded-md p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-black-primary pb-2 mb-4">
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-black-primary" />
                <h3 className="text-sm font-bold font-bold uppercase">
                  VAULT CATALOG DATA EXPORT
                </h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 bg-green-200 border border-green-600 text-green-600 font-bold rounded-md">
                JSON FORMAT
              </span>
            </div>

            <p className="text-xs text-black-secondary mb-4 leading-relaxed">
              Export all currently stored digital assets, requirements, download endpoints, and pricing metadata into a portable JSON document.
            </p>

            <div className="p-3 bg-surface border border-border rounded text-xs space-y-1 mb-4">
              <div className="flex justify-between">
                <span className="text-text-muted">Schema Version:</span>
                <span className="font-bold text-black-primary">v2.1.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Compression:</span>
                <span className="font-bold text-black-primary">Uncompressed Raw JSON</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportJson}
            className="w-full py-2 bg-green-200 pixel-shadow-sm text-black-primary hover:bg-green-300 hover:scale-99 rounded-md border border-black-primary font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>DOWNLOAD CATALOG JSON</span>
          </button>
        </div>

        {/* Box 2: Webhook Simulator */}
        <div className="bg-white border border-black-primary rounded-md p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-black-primary pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold uppercase">
                  WEBHOOK EVENT DISPATCHER
                </h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded-md font-bold">
                MOCK SENDER
              </span>
            </div>

            <div className="flex flex-col gap-3 text-xs mb-4">
              <div className="flex items-center gap-2">
                <label className="font-bold text-text-muted uppercase text-[11px]">Event Type:</label>
                <select
                  value={webhookEvent}
                  onChange={(e) => setWebhookEvent(e.target.value)}
                  className="flex-1 p-1 border border-black-primary rounded-md bg-white font-bold text-xs"
                >
                  <option value="asset.created">asset.created</option>
                  <option value="asset.updated">asset.updated</option>
                  <option value="vault.sync">vault.sync</option>
                  <option value="license.issued">license.issued</option>
                </select>
              </div>

              <textarea
                rows={5}
                value={webhookPayload}
                onChange={(e) => setWebhookPayload(e.target.value)}
                className="w-full p-3 border border-black-primary rounded-md bg-black-primary text-primary text-[11px] font-mono focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendWebhook}
            disabled={isSending}
            className="w-full py-2 bg-green-200 pixel-shadow-sm text-black-primary hover:bg-green-300 hover:scale-99 rounded-md border border-black-primary font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Play className={`w-4 h-4 ${isSending ? 'animate-spin' : ''}`} />
            <span>{isSending ? 'SENDING EVENT...' : 'DISPATCH TEST WEBHOOK'}</span>
          </button>
        </div>

        {/* Live Webhook Log */}
        <div className="lg:col-span-2 bg-surface text-white border border-black-primary rounded-md p-5">
          <div className="flex items-center justify-between border-b border-[#3f3f46] pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-black-secondary" />
              <h3 className="text-sm font-bold text-black-secondary uppercase">
                WEBHOOK EXECUTION STREAM
              </h3>
            </div>
            {webhookLog.length > 0 && (
              <button
                type="button"
                onClick={() => setWebhookLog([])}
                className="text-[10px] text-surface hover:text-white underline cursor-pointer"
              >
                Clear Log
              </button>
            )}
          </div>

          <div className="h-48 overflow-y-auto bg-black-secondary p-3 rounded-md border border-border-dark text-xs font-mono space-y-1.5">
            {webhookLog.length === 0 ? (
              <span className="text-border italic">No events dispatched yet. Click above to trigger a mock event.</span>
            ) : (
              webhookLog.map((log, i) => (
                <div key={i} className="text-primary">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
