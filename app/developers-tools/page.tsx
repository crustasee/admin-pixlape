'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import {
  getStoredAssets,
  getStoredArticles,
  getStoredTeam,
  saveStoredAssets,
  saveStoredArticles,
  saveStoredTeam,
  resetDbToDefaults,
} from '@/lib/db';
import {
  Terminal,
  Download,
  Upload,
  Zap,
  Play,
  RotateCcw,
  Database,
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

  const handleExportFullDatabaseJson = () => {
    const assets = getStoredAssets();
    const articles = getStoredArticles();
    const team = getStoredTeam();

    const fullDbPayload = {
      version: '2.1.0',
      exportedAt: new Date().toISOString(),
      vault: 'pixlape-vault-db',
      data: {
        assets,
        articles,
        team,
      },
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullDbPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `pixlape-vault-database-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast('success', 'DATABASE EXPORTED', `Exported ${assets.length} assets, ${articles.length} articles, ${team.length} team members.`);
  };

  const handleImportDatabaseJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.data?.assets) saveStoredAssets(parsed.data.assets);
        if (parsed.data?.articles) saveStoredArticles(parsed.data.articles);
        if (parsed.data?.team) saveStoredTeam(parsed.data.team);
        addToast('success', 'DATABASE RESTORED', 'Imported JSON data successfully into lib/db store.');
      } catch {
        addToast('error', 'IMPORT FAILED', 'Invalid JSON backup format.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetToSeeds = () => {
    if (window.confirm('Reset all catalog and article data to lib/db seeds?')) {
      resetDbToDefaults();
      addToast('info', 'DATABASE RESET', 'Restored default seed data from lib/db.');
    }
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
    }, 800);
  };

  return (
    <AdminLayout
      title="DEVELOPER TOOLS & DATABASE SANDBOX"
      subtitle="Export & backup lib/db database records, restore snapshots, test webhook receivers, and inspect system telemetry."
      breadcrumbs={[{ label: 'DEVELOPER TOOLS' }]}
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 font-mono">
        {/* Box 1: Data Backup & Catalog JSON Export */}
        <div className="bg-white border border-black-primary rounded-md p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-black-primary pb-2 mb-4">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-black-primary" />
                <h3 className="text-sm font-bold uppercase">
                  LIB/DB FULL BACKUP & SYNC
                </h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 bg-green-200 border border-green-600 text-green-700 font-bold rounded-md">
                JSON v2.1
              </span>
            </div>

            <p className="text-xs text-black-secondary mb-4 leading-relaxed">
              Export and import all assets, articles, categories, requirements, and team member records synchronized from the <code className="bg-surface px-1.5 py-0.5 rounded">lib/db/</code> database.
            </p>

            <div className="p-3 bg-surface border border-border rounded text-xs space-y-1.5 mb-4">
              <div className="flex justify-between">
                <span className="text-black-secondary">Target Store:</span>
                <span className="font-bold text-black-primary">lib/db (LocalStorage Hydrated)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-black-secondary">Total Records:</span>
                <span className="font-bold text-black-primary">
                  {getStoredAssets().length} Assets • {getStoredArticles().length} Articles
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleExportFullDatabaseJson}
              className="flex-1 py-2 bg-green-200 pixel-shadow-sm text-black-primary hover:bg-green-300 rounded-md border border-black-primary font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>EXPORT BACKUP JSON</span>
            </button>

            <label className="flex-1 py-2 bg-surface pixel-shadow-sm text-black-primary hover:bg-border rounded-md border border-black-primary font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer text-center">
              <Upload className="w-4 h-4" />
              <span>RESTORE JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportDatabaseJson}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleResetToSeeds}
              className="p-2 bg-pink-100 hover:bg-pink-200 text-rose-800 rounded-md border border-black-primary cursor-pointer"
              title="Reset to default seed data"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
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
                <label className="font-bold text-black-secondary uppercase text-[11px]">Event Type:</label>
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
                className="text-[10px] text-black-secondary hover:text-black-primary underline cursor-pointer"
              >
                Clear Log
              </button>
            )}
          </div>

          <div className="h-44 overflow-y-auto bg-black-secondary p-3 rounded-md border border-border-dark text-xs font-mono space-y-1.5">
            {webhookLog.length === 0 ? (
              <span className="text-zinc-500 italic">No events dispatched yet. Click above to trigger a mock event.</span>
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
