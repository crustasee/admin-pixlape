'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import AdminLayout from '@/components/AdminLayout';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import {
  Boxes,
  Search,
  PlusCircle,
  Trash2,
  Eye,
  LayoutGrid,
  List,
  Check,
  X,
  Pencil,
} from 'lucide-react';
import {
  useAssets,
  deleteAssetFromStore,
  saveStoredAssets,
  ExtendedAsset,
  CardCategory,
  BadgeVariant,
} from '@/lib/db';

const CATEGORIES: ('ALL' | CardCategory)[] = [
  'ALL',
  'APPS',
  'TOOLS',
  'BRUSH',
  'TEMPLATE',
  'ICON',
  'ART FOR SELL',
  'OTHERS',
];

const BADGES: ('ALL' | BadgeVariant)[] = ['ALL', 'free', 'paid', 'premium'];

export default function AssetListPage() {
  const assets: ExtendedAsset[] = useAssets();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CardCategory>('ALL');
  const [selectedBadge, setSelectedBadge] = useState<'ALL' | BadgeVariant>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [previewAsset, setPreviewAsset] = useState<ExtendedAsset | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const { toasts, addToast, dismissToast } = useToast();

  const filteredAssets = useMemo(() => {
    return assets.filter((item: ExtendedAsset) => {
      const matchSearch =
        searchQuery.trim() === '' ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategory =
        selectedCategory === 'ALL' || item.categories?.includes(selectedCategory);

      const matchBadge = selectedBadge === 'ALL' || item.badge === selectedBadge;

      return matchSearch && matchCategory && matchBadge;
    });
  }, [assets, searchQuery, selectedCategory, selectedBadge]);

  const handleDelete = (id: string) => {
    deleteAssetFromStore(id);
    setDeleteConfirmId(null);
    if (previewAsset?.id === id) setPreviewAsset(null);
    addToast('info', 'ASSET REMOVED', `Asset ${id} was deleted from vault catalog database.`);
  };

  const handleToggleBadge = (id: string) => {
    const updated = assets.map((a: ExtendedAsset) => {
      if (a.id === id) {
        const nextBadge: BadgeVariant =
          a.badge === 'free' ? 'paid' : a.badge === 'paid' ? 'premium' : 'free';
        return { ...a, badge: nextBadge };
      }
      return a;
    });
    saveStoredAssets(updated);
    addToast('success', 'TIER UPDATED', 'Asset tier updated in database.');
  };

  return (
    <AdminLayout
      title="DIGITAL ASSET CATALOG"
      subtitle="Browse, filter, edit access tiers, and manage binary assets synchronized with lib/db."
      breadcrumbs={[{ label: 'ASSET LIST' }]}
      actionSlot={
        <Link
          href="/add-asset"
          className="flex items-center gap-2 px-6 py-2 bg-green-300 pixel-shadow-sm text-green-700 border border-green-700 rounded-md text-xs font-mono font-black hover:text-green-700 hover:bg-green-300 hover:scale-96 transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer disabled:opacity-60"
        >
          <PlusCircle className="w-4 h-4" />
          <span>ADD ASSET</span>
        </Link>
      }
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Control Bar: Search + Category Filters + View Mode */}
      <div className="bg-surface border border-black-primary rounded-md p-4 mb-4 flex flex-col gap-4 font-mono">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-black-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets by title, ID, or keywords..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-black-primary rounded-md text-xs placeholder:text-black-secondary focus:outline-none focus:ring-1 focus:ring-black-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black-secondary hover:text-black-primary text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-1 border border-black-primary rounded-md p-1 bg-white shrink-0 self-end md:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'table' ? 'bg-primary text-black-primary font-bold' : 'text-black-secondary hover:text-black-primary'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'grid' ? 'bg-primary text-black-primary font-bold' : 'text-black-secondary hover:text-black-primary'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters Row: Category Pills + Badge Dropdown */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-border">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-bold text-black-secondary mr-1 uppercase">
              CATEGORY:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-primary text-black-primary border border-black-primary pixel-shadow-sm scale-103'
                    : 'bg-white border border-border text-black-secondary hover:border-black-primary hover:text-black-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-black-secondary uppercase">
              TIER:
            </span>
            {BADGES.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBadge(b)}
                className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border transition-all cursor-pointer ${
                  selectedBadge === b
                    ? 'bg-black-secondary text-white border-black-secondary'
                    : 'bg-white text-black-secondary border-border hover:border-black-secondary'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Asset View (Table or Grid) */}
      {filteredAssets.length === 0 ? (
        <div className="bg-surface border border-black-primary rounded-md p-12 text-center font-mono">
          <Boxes className="w-10 h-10 text-black-secondary mx-auto mb-3" />
          <h3 className="text-sm font-bold uppercase text-black-primary">
            NO MATCHING ASSETS FOUND
          </h3>
          <p className="text-xs text-black-secondary mt-1 mb-4">
            Try adjusting your search criteria or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
              setSelectedBadge('ALL');
            }}
            className="px-4 py-2 bg-primary text-black-primary border border-black-primary rounded-md text-xs font-bold font-mono cursor-pointer hover:bg-emerald-400 pixel-shadow-sm transition-all"
          >
            RESET FILTERS
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="bg-surface border border-black-primary rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-black-secondary border-b text-surface font-bold">
                <tr>
                  <th className="py-3 px-4">ASSET DETAILS</th>
                  <th className="py-3 px-3">CATEGORY</th>
                  <th className="py-3 px-3">FORMAT</th>
                  <th className="py-3 px-3">TIER / PRICE</th>
                  <th className="py-3 px-3">DOWNLOADS</th>
                  <th className="py-3 px-4 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAssets.map((asset: ExtendedAsset) => (
                  <tr key={asset.id} className="hover:bg-green-100 transition-colors group">
                    {/* Thumbnail & Title */}
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-10 rounded border border-border bg-white p-1 shrink-0 flex items-center justify-center">
                          <Image
                            src={asset.thumbnail || '/img/minicard001.svg'}
                            alt={asset.title}
                            width={100}
                            height={100}
                            className="object-contain"
                          />
                        </div>
                        <div>
                          <span className="font-bold text-black-primary text-sm block group-hover:text-emerald-700">
                            {asset.title}
                          </span>
                          <span className="text-[10px] text-black-secondary font-mono">
                            ID: {asset.id}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 bg-surface border border-border rounded text-[10px] font-bold text-black-secondary">
                        {asset.categories?.[0] || 'GENERAL'}
                      </span>
                    </td>

                    {/* Format */}
                    <td className="py-3.5 px-3">
                      <span className="font-bold text-black-primary px-2 py-0.5 bg-[#e4e4e7] rounded text-[10px]">
                        {asset.fileFormat || 'ZIP'}
                      </span>
                    </td>

                    {/* Badge / Price */}
                    <td className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleBadge(asset.id)}
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border cursor-pointer hover:opacity-80 transition-opacity ${
                          asset.badge === 'free'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : asset.badge === 'paid'
                            ? 'bg-blue-100 text-blue-800 border-blue-300'
                            : 'bg-amber-100 text-amber-800 border-amber-300'
                        }`}
                        title="Click to cycle tier (Free -> Paid -> Premium)"
                      >
                        {asset.badge} {asset.price ? `($${asset.price})` : ''}
                      </button>
                    </td>

                    {/* Downloads */}
                    <td className="py-3.5 px-3 text-black-secondary">
                      <span className="font-bold text-black-primary">
                        {asset.downloads || 140}
                      </span>{' '}
                      hits
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewAsset(asset)}
                          className="p-1.5 bg-surface hover:bg-border border border-black-primary rounded text-black-primary transition-colors cursor-pointer"
                          title="Preview Detail Card"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <Link
                          href={`/edit-asset/${asset.id}`}
                          className="p-1.5 bg-blue-100 hover:bg-blue-200 border border-blue-400 text-blue-800 rounded transition-colors"
                          title="Edit Asset"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Link>

                        {deleteConfirmId === asset.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(asset.id)}
                              className="p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-bold cursor-pointer"
                              title="Confirm Delete"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="p-1.5 bg-[#e4e4e7] hover:bg-border text-black-primary rounded text-xs font-bold cursor-pointer"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(asset.id)}
                            className="p-1.5 bg-[#fee2e2] hover:bg-rose-200 border border-rose-400 text-rose-700 rounded transition-colors cursor-pointer"
                            title="Delete Asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {filteredAssets.map((asset: ExtendedAsset) => (
            <div
              key={asset.id}
              className="bg-surface border border-black-primary rounded-md p-4 flex flex-col justify-between group hover:-translate-y-0.5 hover:bg-green-100 transition-transform"
            >
              <div>
                {/* Header Row */}
                <div className="flex items-center justify-between mb-3 border-b border-border pb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-surface border border-border rounded text-black-secondary">
                    {asset.categories?.[0] || 'APPS'}
                  </span>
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
                </div>

                {/* Card Thumbnail & Info */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded border border-black-primary bg-surface p-1 shrink-0 flex items-center justify-center">
                    <Image
                      src={asset.thumbnail || '/img/minicard001.svg'}
                      alt={asset.title}
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-black-primary group-hover:text-emerald-700">
                      {asset.title}
                    </h3>
                    <span className="text-[10px] text-black-secondary font-mono">{asset.id}</span>
                  </div>
                </div>

                <p className="text-xs text-black-secondary line-clamp-2 mb-3">
                  {asset.description || 'No description available for this item.'}
                </p>
              </div>

              {/* Footer Actions */}
              <div className="border-t border-border pt-3 flex items-center justify-between text-xs">
                <span className="font-bold text-black-primary">{asset.fileFormat || 'ZIP'}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewAsset(asset)}
                    className="p-1.5 bg-surface hover:bg-border border border-black-primary rounded text-black-primary transition-colors cursor-pointer"
                    title="Preview Detail Card"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <Link
                    href={`/edit-asset/${asset.id}`}
                    className="p-1.5 bg-blue-100 hover:bg-blue-200 border border-blue-400 text-blue-800 rounded transition-colors"
                    title="Edit Asset"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="p-1.5 bg-[#fee2e2] hover:bg-rose-200 border border-rose-400 text-rose-700 rounded transition-colors cursor-pointer"
                    title="Delete Asset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewAsset && (
        <div className="fixed inset-0 z-50 bg-black-primary/70 backdrop-blur-xs flex items-center justify-center p-4 font-mono">
          <div className="bg-surface border border-black-primary rounded-md max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between bg-black-primary text-primary p-3 px-4 shrink-0">
              <span className="text-xs font-pixel font-bold uppercase tracking-wider">
                ++ VAULT ASSET INSPECTOR: {previewAsset.id} ++
              </span>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="text-white hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded border-2 border-black-primary bg-white p-2 shrink-0 flex items-center justify-center">
                  <Image
                    src={previewAsset.thumbnail || '/img/minicard001.svg'}
                    alt={previewAsset.title}
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                      {previewAsset.badge}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-surface border border-border rounded text-black-secondary">
                      {previewAsset.categories?.[0] || 'GENERAL'}
                    </span>
                    <span className="text-[10px] text-black-secondary font-mono">
                      v{previewAsset.version || '1.0.0'}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-black-primary mt-1">
                    {previewAsset.title}
                  </h2>
                  <span className="text-[10px] text-black-secondary block">
                    Author: {previewAsset.author || 'PIXLape Lab'} • Size: {previewAsset.fileSize || '15 MB'} • License: {previewAsset.license || 'Free'}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold text-black-secondary uppercase mb-1">Database Description</h4>
                <p className="text-xs text-black-primary bg-white p-3 rounded border border-border leading-relaxed whitespace-pre-line">
                  {previewAsset.description}
                </p>
              </div>

              {/* Features */}
              {previewAsset.features && previewAsset.features.length > 0 && (
                <div className="p-3 bg-white border border-border rounded">
                  <h4 className="text-xs font-bold uppercase text-black-primary mb-2">
                    Key Features
                  </h4>
                  <ul className="text-xs text-black-secondary list-disc list-inside space-y-1">
                    {previewAsset.features.map((feat: string, i: number) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Specs Grid */}
              {previewAsset.specs && Object.keys(previewAsset.specs).length > 0 && (
                <div className="p-3 bg-white border border-border rounded">
                  <h4 className="text-xs font-bold uppercase text-black-primary mb-2">
                    Technical Specifications
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {Object.entries(previewAsset.specs).map(([k, v]) => (
                      <div key={k} className="p-2 bg-surface rounded border border-border">
                        <span className="text-[10px] text-black-secondary block">{k}:</span>
                        <span className="font-bold text-black-primary">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Requirements */}
              {previewAsset.requirements && previewAsset.requirements.length > 0 && (
                <div className="p-3 bg-white border border-border rounded">
                  <h4 className="text-xs font-bold uppercase text-black-primary mb-1">
                    System Requirements
                  </h4>
                  <ul className="text-xs text-black-secondary list-disc list-inside space-y-1">
                    {previewAsset.requirements.map((req: string, i: number) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Checksum & Download */}
              <div className="p-3 bg-surface border border-black-primary rounded text-xs flex flex-col gap-1.5 font-mono">
                <div className="flex justify-between items-center text-[10px] text-black-secondary">
                  <span>Checksum:</span>
                  <span className="font-bold text-black-primary truncate max-w-70">{previewAsset.checksum || 'sha256: verified'}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-black-secondary">
                  <span>Download Target:</span>
                  <span className="text-emerald-700 font-bold truncate max-w-70">{previewAsset.downloadUrl || '#'}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setPreviewAsset(null)}
                  className="px-4 py-2 bg-[#e4e4e7] hover:bg-border text-black-primary rounded text-xs font-bold cursor-pointer"
                >
                  CLOSE
                </button>
                <Link
                  href={`/edit-asset/${previewAsset.id}`}
                  className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-900 border border-blue-400 rounded text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>EDIT ASSET</span>
                </Link>
                <Link
                  href="/add-asset"
                  className="px-4 py-2 bg-black-primary text-primary rounded text-xs font-bold hover:bg-border-dark transition-colors"
                >
                  NEW ASSET
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
