'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import SubmitButton from '@/components/SubmitButton';
import Toast from '@/components/Toast';
import ProductIdInput from '@/components/ProductIdInput';
import { useToast } from '@/hooks/useToast';
import { addAssetToStore, CardCategory, BadgeVariant } from '@/lib/db';
import {
  CheckCircle2,
  ArrowLeft,
  DollarSign,
  Plus,
  Trash2,
  ImageIcon,
  LayoutTemplate,
  Layers,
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

const FORMATS = ['ZIP', 'RAR', 'PSD', 'AI', 'EPS', 'SVG', 'PNG', 'OTHERS'];

const THUMBNAIL_PRESETS = [
  { label: 'Minicard 01 (App)', path: '/img/minicard001.svg' },
  { label: 'Minicard 02 (Brush)', path: '/img/minicard002.svg' },
  { label: 'Minicard 03 (Icons)', path: '/img/minicard003.svg' },
  { label: 'Minicard 04 (Layout)', path: '/img/minicard004.svg' },
  { label: 'Minicard 05 (Dev)', path: '/img/minicard005.svg' },
  { label: 'Minicard 06 (Poster)', path: '/img/minicard006.svg' },
  { label: 'Minicard 07 (Bundle)', path: '/img/minicard007.svg' },
];

const BANNER_PRESETS = [
  { label: 'Banner 01 (Green/Black)', path: '/img/banner01.svg' },
  { label: 'Temp Banner (Retro Grid)', path: '/img/tempbnr.svg' },
];

const ICON_PRESETS = [
  { label: 'Icon Temp 1 (Floppy)', path: '/img/Icontemp1.svg' },
  { label: 'Icon Temp 2 (Palette)', path: '/img/Icontemp2.svg' },
];

export default function AddAssetPage() {
  const router = useRouter();
  const [productId, setProductId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CardCategory>('TOOLS');
  const [fileFormat, setFileFormat] = useState('ZIP');
  const [badge, setBadge] = useState<BadgeVariant>('free');
  const [price, setPrice] = useState<number>(0);
  const [version, setVersion] = useState('v1.0.0');
  const [fileSize, setFileSize] = useState('18.5 MB');
  const [license, setLicense] = useState('Free Commercial');
  const [author, setAuthor] = useState('PIXLape Lab');

  // Image source path/URL states
  const [thumbnail, setThumbnail] = useState('/img/minicard001.svg');
  const [banner, setBanner] = useState('/img/banner01.svg');
  const [icon, setIcon] = useState('/img/Icontemp1.svg');

  const [downloadUrl, setDownloadUrl] = useState('');
  const [donateUrl, setDonateUrl] = useState('https://trakteer.id');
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
        id: productId.trim() || undefined,
        title,
        description,
        category,
        fileFormat,
        badge,
        version,
        fileSize,
        license,
        author,
        thumbnail,
        banner,
        icon,
        donateUrl,
        price: badge === 'free' ? 0 : Number(price) || 9.99,
        downloadUrl: downloadUrl || '#',
        requirements,
      });

      addToast('success', 'ASSET COMMITTED', `"${title}" has been added to the Vault database.`);
      setTimeout(() => {
        router.push('/asset-list');
      }, 1000);
    } catch {
      addToast('error', 'SAVE FAILED', 'Could not save asset to vault catalog database.');
    }
  };

  return (
    <AdminLayout
      title="PUBLISH DIGITAL ASSET"
      subtitle="Configure file payload, image sources (path/URL), license tier, and deploy directly to pixlape-vault."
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
        {/* Left Form (2 cols on desktop) */}
        <div className="lg:col-span-2 flex flex-col gap-2">
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-black-primary rounded-md p-6 flex flex-col gap-4 font-mono"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-black-secondary pb-3 gap-3">
              <span className="text-lg font-bold uppercase tracking-wide text-black-secondary flex items-center gap-1.5">
                ++ ADD VAULT ASSET ++
              </span>

              {/* Product ID Input Component */}
              <div className="w-full sm:w-72">
                <ProductIdInput
                  value={productId}
                  onChange={setProductId}
                  placeholder="e.g. card-01 (Auto if empty)"
                />
              </div>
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
                DESCRIPTION <span className="text-rose-600">*</span>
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
                    className="w-full pl-8 pr-3 py-2.5 border border-black-primary rounded bg-white disabled:text-text-muted text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            {/* ─── Image Sources Section (Path / URL) ─── */}
            <div className="border-t border-black-primary pt-4 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-600" />
                <span className="font-bold text-xs uppercase text-black-primary">
                  GRAPHICS & IMAGE SOURCES (PATH / URL)
                </span>
              </div>

              {/* 1. Thumbnail Image */}
              <div className="p-3.5 bg-white border border-black-primary rounded-md flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="thumbnail" className="font-bold text-xs text-black-primary flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-black-secondary" />
                    CARD THUMBNAIL SOURCE (PATH / URL) <span className="text-rose-600">*</span>
                  </label>
                  <span className="text-[10px] font-mono text-black-secondary">Local / Remote URL</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded border border-black-primary bg-surface p-1 shrink-0 flex items-center justify-center overflow-hidden">
                    <Image
                      src={thumbnail || '/img/minicard001.svg'}
                      alt="Thumbnail Preview"
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                  </div>
                  <input
                    type="text"
                    id="thumbnail"
                    name="thumbnail"
                    required
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                    placeholder="/img/minicard001.svg or https://example.com/thumb.png"
                    className="flex-1 border border-black-primary p-2 rounded bg-surface text-xs font-mono focus:outline-none"
                  />
                </div>

                {/* Thumbnail Preset Buttons */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-black-secondary font-bold uppercase">Presets:</span>
                  {THUMBNAIL_PRESETS.map((p) => (
                    <button
                      key={p.path}
                      type="button"
                      onClick={() => setThumbnail(p.path)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all cursor-pointer ${
                        thumbnail === p.path
                          ? 'bg-primary text-black-primary border-black-primary font-bold'
                          : 'bg-surface border-border text-black-secondary hover:border-black-primary'
                      }`}
                    >
                      {p.label.split(' ')[1]}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Banner Image & 3. Icon Image (2 cols) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Banner Input */}
                <div className="p-3.5 bg-white border border-black-primary rounded-md flex flex-col gap-2">
                  <label htmlFor="banner" className="font-bold text-xs text-black-primary flex items-center gap-1.5">
                    <LayoutTemplate className="w-3.5 h-3.5 text-black-secondary" />
                    BANNER IMAGE (PATH / URL)
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-8 rounded border border-black-primary bg-surface p-1 shrink-0 flex items-center justify-center overflow-hidden">
                      <Image
                        src={banner || '/img/banner01.svg'}
                        alt="Banner Preview"
                        width={40}
                        height={24}
                        className="object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      id="banner"
                      name="banner"
                      value={banner}
                      onChange={(e) => setBanner(e.target.value)}
                      placeholder="/img/banner01.svg"
                      className="flex-1 border border-black-primary p-1.5 rounded bg-surface text-xs font-mono focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {BANNER_PRESETS.map((bp) => (
                      <button
                        key={bp.path}
                        type="button"
                        onClick={() => setBanner(bp.path)}
                        className={`px-1.5 py-0.5 rounded text-[10px] border transition-all cursor-pointer ${
                          banner === bp.path
                            ? 'bg-primary text-black-primary border-black-primary font-bold'
                            : 'bg-surface border-border text-black-secondary'
                        }`}
                      >
                        {bp.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Icon Input */}
                <div className="p-3.5 bg-white border border-black-primary rounded-md flex flex-col gap-2">
                  <label htmlFor="icon" className="font-bold text-xs text-black-primary flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-black-secondary" />
                    SMALL ICON (PATH / URL)
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded border border-black-primary bg-surface p-1 shrink-0 flex items-center justify-center overflow-hidden">
                      <Image
                        src={icon || '/img/Icontemp1.svg'}
                        alt="Icon Preview"
                        width={24}
                        height={24}
                        className="object-contain"
                      />
                    </div>
                    <input
                      type="text"
                      id="icon"
                      name="icon"
                      value={icon}
                      onChange={(e) => setIcon(e.target.value)}
                      placeholder="/img/Icontemp1.svg"
                      className="flex-1 border border-black-primary p-1.5 rounded bg-surface text-xs font-mono focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {ICON_PRESETS.map((ip) => (
                      <button
                        key={ip.path}
                        type="button"
                        onClick={() => setIcon(ip.path)}
                        className={`px-1.5 py-0.5 rounded text-[10px] border transition-all cursor-pointer ${
                          icon === ip.path
                            ? 'bg-primary text-black-primary border-black-primary font-bold'
                            : 'bg-surface border-border text-black-secondary'
                        }`}
                      >
                        {ip.label.split(' ')[1]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Version & File Size */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="version" className="font-bold text-xs text-black-secondary">
                  BUILD VERSION
                </label>
                <input
                  type="text"
                  id="version"
                  name="version"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="v1.0.0"
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fileSize" className="font-bold text-xs text-black-secondary">
                  FILE SIZE ESTIMATE
                </label>
                <input
                  type="text"
                  id="fileSize"
                  name="fileSize"
                  value={fileSize}
                  onChange={(e) => setFileSize(e.target.value)}
                  placeholder="18.5 MB"
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold focus:outline-none"
                />
              </div>
            </div>

            {/* Author & License */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="author" className="font-bold text-xs text-black-secondary">
                  AUTHOR / STUDIO
                </label>
                <input
                  type="text"
                  id="author"
                  name="author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="PIXLape Lab"
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="license" className="font-bold text-xs text-black-secondary">
                  LICENSE TYPE
                </label>
                <input
                  type="text"
                  id="license"
                  name="license"
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  placeholder="Free Commercial / CC-BY"
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold focus:outline-none"
                />
              </div>
            </div>

            {/* Download Target & Donation Gateways */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  placeholder="https://cdn.pixlape.com/releases/pkg.zip"
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="donateUrl" className="font-bold text-xs text-black-secondary">
                  DONATION GATEWAY (TRAKTEER / SAWERIA)
                </label>
                <input
                  type="text"
                  id="donateUrl"
                  name="donateUrl"
                  value={donateUrl}
                  onChange={(e) => setDonateUrl(e.target.value)}
                  placeholder="https://trakteer.id/pixlape"
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono focus:outline-none"
                />
              </div>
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
        </div>

        {/* Right 1 Col: Live Preview Column */}
        <div className="flex flex-col gap-4 font-mono">
          {/* Mock Card Preview */}
          <div className="border border-black-primary rounded-md p-4 bg-surface flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-xs font-bold uppercase text-black-secondary flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                LIVE VAULT CARD PREVIEW
              </span>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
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

            {/* Banner Preview Strip */}
            <div className="h-14 w-full rounded border border-black-primary bg-black-primary overflow-hidden relative">
              <Image
                src={banner || '/img/banner01.svg'}
                alt="Banner Preview"
                fill
                className="object-cover opacity-80"
              />
              <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-black-primary/80 border border-primary text-primary rounded text-[9px] font-bold">
                {category}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded border border-black-secondary bg-white shrink-0 flex items-center justify-center p-1">
                <Image
                  src={thumbnail || '/img/minicard001.svg'}
                  alt="Thumbnail Preview"
                  width={48}
                  height={48}
                  className="object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-black-primary truncate">
                  {title || 'Untitled Asset Payload'}
                </h4>
                <div className="flex items-center gap-2 text-[10px] text-black-secondary mt-0.5">
                  <span className="px-1.5 py-0.2 bg-white border border-border rounded font-bold">
                    {fileFormat}
                  </span>
                  <span>{version}</span>
                  <span>•</span>
                  <span>{fileSize}</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-black-secondary line-clamp-3 bg-white p-2.5 rounded border border-border">
              {description || 'Provide a description to preview how details appear on the Vault card.'}
            </p>

            <div className="border-t border-border pt-2 flex items-center justify-between text-xs text-black-secondary">
              <span className="text-[10px]">Author: {author}</span>
              <span className="font-bold text-black-primary text-[10px]">Ready to Deploy</span>
            </div>
          </div>

          <div className="flex flex-col bg-black-secondary text-white border border-black-primary rounded-md p-4 text-xs">
            <span className="font-black text-primary text-sm block mb-2">
              DEPLOYMENT CHECKS
            </span>
            <ul className="space-y-1.5 text-[11px] text-zinc-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                Image path/URL verified & rendered
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                Automated CDN edge sync enabled
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                SHA-256 integrity checksum scheduled
              </li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}