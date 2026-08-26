'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import SubmitButton from '@/components/SubmitButton';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import { addAssetToStore } from '@/lib/assetStore';
import { CardCategory, BadgeVariant } from '@/data/card';
import {
  CheckCircle2,
  ArrowLeft,
  DollarSign,
  Plus,
  Trash2,
} from 'lucide-react';

const CATEGORIES: CardCategory[] = [
  'APPS',
  'TOOLS',
  'BRUSH',
  'TEMPLATE',
  'ICON',
  'ART FOR SELL',
  'OTHERS',
];

const FORMATS = ['ZIP', 'RAR' , 'PSD', 'AI', 'EPS', 'SVG', 'PNG', 'OTHERS'];

export default function AddAssetPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CardCategory>('TOOLS');
  const [fileFormat, setFileFormat] = useState('ZIP');
  const [badge, setBadge] = useState<BadgeVariant>('free');
  const [price, setPrice] = useState<number>(0);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [requirements, setRequirements] = useState<string[]>([
    'Compatible with Windows 10/11 & macOS',
    'Standard design editor required',
  ]);
  const [newReq, setNewReq] = useState('');
  const { toasts, addToast, dismissToast } = useToast();

  const handleAddRequirement = () => {
    if (!newReq.trim()) return;
    setRequirements([...requirements, newReq.trim()]);
    setNewReq('');
  };

  const handleRemoveRequirement = (idx: number) => {
    setRequirements(requirements.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || title.length < 3) {
      addToast('error', 'VALIDATION ERROR', 'Asset title must be at least 3 characters.');
      return;
    }

    try {
      addAssetToStore({
        title,
        description,
        category,
        fileFormat,
        badge,
        price: badge === 'free' ? 0 : Number(price) || 9.99,
        downloadUrl: downloadUrl || '#',
        requirements,
      });

      addToast('success', 'ASSET COMMITTED', `"${title}" has been added to the Vault.`);
      setTimeout(() => {
        router.push('/asset-list');
      }, 1000);
    } catch {
      addToast('error', 'SAVE FAILED', 'Could not save asset to vault catalog.');
    }
  };

  return (
    <AdminLayout
      title="PUBLISH DIGITAL ASSET"
      subtitle="Configure file payload, license tier, system requirements, and deploy to pixlape-vault."
      breadcrumbs={[
        { label: 'ASSET LIST', href: '/asset-list' },
        { label: 'ADD ASSET' },
      ]}
      actionSlot={
        <Link
          href="/asset-list"
          className="flex items-center gap-2 px-3 py-2 bg-border border border-black-primary rounded-md text-xs font-mono font-bold pixel-shadow-sm hover:scale-95 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>BACK TO LIST</span>
        </Link>
      }
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left 2 Cols: Form Inputs */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-black-primary rounded-md p-6 flex flex-col gap-4 font-mono"
          >
            <div className="flex items-center justify-between border-b border-black-secondary pb-3">
              <span className="text-lg font-bold uppercase tracking-wide text-black-secondary flex items-center gap-1.5">
                ++ ADD VAULT ASSET ++     
              </span>
              <span className="text-xs px-2 py-0.5 bg-border text-black-secondary font-bold rounded-md">
                DRAFT
              </span>
            </div>

            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="title" className="font-bold text-xs text-black-primary">
                ASSET TITLE / PRODUCT NAME <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. PixelForge Retro UI Kit v2.0"
                className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="description" className="font-bold text-xs text-black-primary">
                DESCRIPTION & SPECS <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail the layer structure, supported resolutions, and licensing terms..."
                className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
              />
            </div>

            {/* Category & Format */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="category" className="font-bold text-xs text-black-secondary">
                  CATEGORY
                </label>
                <select
                  id="category"
                  name="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CardCategory)}
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fileFormat" className="font-bold text-xs text-black-secondary">
                  FILE FORMAT
                </label>
                <select
                  id="fileFormat"
                  name="fileFormat"
                  value={fileFormat}
                  onChange={(e) => setFileFormat(e.target.value)}
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold cursor-pointer"
                >
                  {FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pricing Tier & USD Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="badge" className="font-bold text-xs text-black-secondary">
                  LICENSING TIER
                </label>
                <select
                  id="badge"
                  name="badge"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value as BadgeVariant)}
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold cursor-pointer uppercase"
                >
                  <option value="free">FREE ACCESS</option>
                  <option value="paid">PAID COMMERCIAL</option>
                  <option value="premium">PREMIUM VAULT EXCLUSIVE</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="price" className="font-bold text-xs text-black-secondary">
                  PRICE (USD)
                </label>
                <div className="relative">
                  <DollarSign className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="number"
                    id="price"
                    name="price"
                    step="0.01"
                    min="0"
                    disabled={badge === 'free'}
                    value={badge === 'free' ? '0' : price}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    placeholder="29.99"
                    className="w-full pl-8 pr-3 py-2.5 border border-black-primary rounded bg-white bg-white disabled:text-text-muted text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Download / Storage Target */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="downloadUrl" className="font-bold text-xs text-black-primary">
                CDN / STORAGE TARGET URL *
              </label>
              <input
                type="text"
                id="downloadUrl"
                name="downloadUrl"
                value={downloadUrl}
                onChange={(e) => setDownloadUrl(e.target.value)}
                placeholder="https://cdn.pixlape.com/vault/releases/package.zip"
                className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono focus:outline-none"
              />
            </div>

            {/* Requirements Builder */}
            <div className="flex flex-col gap-2 border-t border-black-primary pt-4">
              <label className="font-bold text-xs text-black-primary">
                SYSTEM REQUIREMENTS / COMPATIBILITY
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newReq}
                  onChange={(e) => setNewReq(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddRequirement();
                    }
                  }}
                  placeholder="e.g. Node.js 18+ or Photoshop CS6+"
                  className="flex-1 border border-black-primary p-2 rounded bg-white text-xs font-mono focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddRequirement}
                  className="px-3 py-2 bg-border text-black-primary rounded-md border pixel-shadow-sm text-xs font-bold font-mono cursor-pointer flex items-center gap-1 hover:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD</span>
                </button>
              </div>

              <div className="space-y-1.5 mt-1">
                {requirements.map((req, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 bg-white border border-black-secondary rounded text-xs"
                  >
                    <span>{req}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRequirement(idx)}
                      className="text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Action Button */}
            <div className="mt-2 pt-4 border-t border-black-primary flex items-center justify-between">
              <span className="text-xs text-black-secondary font-mono">
                * Asset will be indexed on pixlape-vault
              </span>
              <SubmitButton label="DEPLOY TO VAULT" loadingLabel="COMMITTING..." />
            </div>
          </form>

          {/* Mock Card Preview */}
          <div className="border border-black-primary rounded-md p-4 bg-surface font-mono flex flex-col gap-3 px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono px-2 py-0.5 bg-white border border-black-secondary rounded text-black-secondary">
                {category}
              </span>
              <span
                className={`text-xs font-bold uppercase px-2 py-0.5 rounded border ${
                  badge === 'free'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : badge === 'paid'
                    ? 'bg-blue-100 text-blue-800 border-blue-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}
              >
                {badge} {badge !== 'free' && price ? `$${price}` : ''}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-30 h-16 rounded border border-black-secondary bg-white flex items-center justify-center">
                <Image
                  src="/img/minicard001.svg"
                  alt="Preview"
                  width={100}
                  height={100}
                  className="object-contain"
                />
              </div>
              <div>
                <h4 className="font-bold text-sm text-black-primary">
                  {title || 'Untitled Asset Payload'}
                </h4>
                <span className="text-xs text-text-muted">FORMAT: {fileFormat}</span>
              </div>
            </div>

            <p className="text-sm text-black-secondary line-clamp-3">
              {description || 'Provide a description to preview how details appear on the Vault card.'}
            </p>

            <div className="border-t border-border pt-2 flex items-center justify-between text-xs text-black-secondary">
              <span>Status: Ready to deploy</span>
              <span className="font-bold text-black-primary">0 downloads</span>
            </div>
          </div>

          <div className="flex flex-col bg-black-secondary text-white border border-black-primary rounded-md p-4 text-xs">
            <span className="font-black text-primary text-sm block mb-2">
              DEPLOYMENT CHECKS
            </span>
            <ul className="space-y-1.5 text-[11px] text-zinc-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                Schema format validated
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                Automated CDN edge sync enabled
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                SHA-256 integrity checksum scheduled
              </li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}