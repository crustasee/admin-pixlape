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
} from 'lucide-react';
import {
  useAssets,
  deleteAssetFromStore,
  saveStoredAssets,
  ExtendedAsset,
} from '@/lib/assetStore';
import { CardCategory, BadgeVariant } from '@/data/card';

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
  const assets = useAssets();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CardCategory>('ALL');
  const [selectedBadge, setSelectedBadge] = useState<'ALL' | BadgeVariant>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [previewAsset, setPreviewAsset] = useState<ExtendedAsset | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const { toasts, addToast, dismissToast } = useToast();

  const filteredAssets = useMemo(() => {
    return assets.filter((item) => {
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
    addToast('info', 'ASSET REMOVED', `Asset ${id} was deleted from vault catalog.`);
  };

  const handleToggleBadge = (id: string) => {
    const updated = assets.map((a) => {
      if (a.id === id) {
        const nextBadge: BadgeVariant =
          a.badge === 'free' ? 'paid' : a.badge === 'paid' ? 'premium' : 'free';
        return { ...a, badge: nextBadge };
      }
      return a;
    });
    saveStoredAssets(updated);
    addToast('success', 'TIER UPDATED', 'Asset tier updated.');
  };

  return (
    <AdminLayout
      title="DIGITAL ASSET CATALOG"
      subtitle="Browse, filter, edit access tiers, and manage binary assets published to pixlape-vault."
      breadcrumbs={[{ label: 'ASSET LIST' }]}
      actionSlot={
        <Link
          href="/add-asset"
          className="flex items-center gap-2 px-6 py-2 bg-green-300 pixel-shadow-sm text-green-700 border border-green-700 rounded-md text-xs font-mono font-black hover:text-green-700 hover:bg-green-300 hover:scale-96 transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <PlusCircle className="w-4 h-4" />
          <span>ADD ASSET</span>
        </Link>
      }
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Filter and Search Bar */}
      <div className="bg-surface border border-black-primary rounded-md p-4 mb-3 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full md:max-w-2xl pixel-shadow-sm rounded">
            <Search className="w-4 h-4 text-black-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets by name, ID, or keywords..."
              className="w-full pl-10 pr-4 py-2 border border-black-primary rounded bg-white text-xs font-mono focus:bg-green-100 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-black-primary transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* View Mode Toggle & Total Count */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            <span className="text-xs font-bold text-black-primary font-mono">
              SHOWING <span className="text-black-secondary font-black">{filteredAssets.length}</span> OF{' '}
              {assets.length}
            </span>

            <div className="flex items-center border border-black-primary rounded-md bg-green-200 p-1">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1 rounded-md text-xs transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-primary text-green-700 border border-green-700'
                    : 'text-black-secondary hover:text-black-primary'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded-md text-xs transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-primary text-green-700 border border-green-700'
                    : 'text-black-secondary hover:text-black-primary'
                }`}
                title="Grid Cards View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-black-secondary">
          <span className="text-[11px] font-bold text-black-secondary uppercase mr-1">CATEGORY:</span>
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-0.5 text-[10px] font-mono font-bold rounded-md border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-green-300 text-green-700 border-green-700'
                  : 'bg-border text-black-secondary border-black-secondary hover:bg-surface'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Badge / Pricing Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-text-muted uppercase mr-1">TIER:</span>
          {BADGES.map((b) => (
            <button
              type="button"
              key={b}
              onClick={() => setSelectedBadge(b)}
              className={`px-3 py-0.5 text-[10px] font-mono font-bold uppercase rounded-md border transition-all cursor-pointer ${
                selectedBadge === b
                  ? 'bg-green-300 text-green-700 border-green-700'
                  : 'bg-border text-black-secondary border-black-secondary hover:bg-surface'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Main Asset View (Table or Grid) */}
      {filteredAssets.length === 0 ? (
        <div className="bg-pink-100 border border-red-500 rounded-md p-12 text-center">
          <Boxes className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold uppercase text-red-500">
            NO MATCHING ASSETS FOUND
          </h3>
          <p className="text-sm text-red-500 mt-1 mb-4">
            Try adjusting your search criteria or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
              setSelectedBadge('ALL');
            }}
            className="px-4 py-2 bg-red-300 text-white rounded-md text-xs font-bold font-mono"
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
                {filteredAssets.map((asset) => (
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
                          <span className="text-[10px] text-text-muted font-mono">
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
                    <td className="py-3.5 px-3 text-text-muted">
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
          {filteredAssets.map((asset) => (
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
                    <span className="text-[10px] text-text-muted font-mono">{asset.id}</span>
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
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="p-1.5 bg-[#fee2e2] hover:bg-rose-200 border border-rose-400 text-rose-700 rounded transition-colors cursor-pointer"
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
          <div className="bg-white border-3 border-black-primary rounded-lg max-w-lg w-full pixel-shadow overflow-hidden animate-in zoom-in-95">
            <div className="flex items-center justify-between bg-black-primary text-primary p-3 px-4">
              <span className="text-xs font-pixel font-bold uppercase tracking-wider">
                ++ ASSET PREVIEW: {previewAsset.id} ++
              </span>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="text-white hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded border-2 border-black-primary bg-surface p-2 flex items-center justify-center">
                  <Image
                    src={previewAsset.thumbnail || '/img/minicard001.svg'}
                    alt={previewAsset.title}
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-pixel text-black-primary">
                    {previewAsset.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                      {previewAsset.badge}
                    </span>
                    <span className="text-xs text-text-muted">
                      Format: {previewAsset.fileFormat || 'ZIP'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-text-muted uppercase mb-1">Description</h4>
                <p className="text-xs text-black-primary bg-surface p-3 rounded border border-border">
                  {previewAsset.description}
                </p>
              </div>

              {previewAsset.requirements && previewAsset.requirements.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-text-muted uppercase mb-1">
                    Requirements
                  </h4>
                  <ul className="text-xs text-black-secondary list-disc list-inside space-y-1">
                    {previewAsset.requirements.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setPreviewAsset(null)}
                  className="px-4 py-2 bg-[#e4e4e7] hover:bg-border text-black-primary rounded text-xs font-bold cursor-pointer"
                >
                  CLOSE
                </button>
                <Link
                  href="/add-asset"
                  className="px-4 py-2 bg-black-primary text-primary rounded text-xs font-bold hover:bg-border-dark transition-colors"
                >
                  EDIT ASSET
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
