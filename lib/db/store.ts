'use client';

import { useSyncExternalStore } from 'react';
import {
  CardDetail,
  CardCategory,
  BadgeVariant,
  ExtendedAsset,
  DEFAULT_ASSETS,
} from './card';
import { ArticleItem, ARTICLES } from './article';
import { TeamMember, TEAM_MEMBERS } from './team';

export const ASSETS_STORAGE_KEY = 'pixlape_admin_assets_v2';
export const ARTICLES_STORAGE_KEY = 'pixlape_admin_articles_v2';
export const TEAM_STORAGE_KEY = 'pixlape_admin_team_v2';

const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch (e) {
      console.error('Error executing store listener:', e);
    }
  });
}

export function subscribeToStore(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (
      e.key === ASSETS_STORAGE_KEY ||
      e.key === ARTICLES_STORAGE_KEY ||
      e.key === TEAM_STORAGE_KEY
    ) {
      cachedAssetsRaw = null;
      cachedArticlesRaw = null;
      cachedTeamRaw = null;
      callback();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    listeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

// ────────────────────────────────────────── Assets Store ──────────────────────────────────────────

let cachedAssetsRaw: string | null = null;
let cachedAssets: ExtendedAsset[] = DEFAULT_ASSETS;

export function getAssetsSnapshot(): ExtendedAsset[] {
  if (typeof window === 'undefined') {
    return DEFAULT_ASSETS;
  }
  try {
    const raw = localStorage.getItem(ASSETS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(DEFAULT_ASSETS));
      cachedAssetsRaw = JSON.stringify(DEFAULT_ASSETS);
      cachedAssets = DEFAULT_ASSETS;
      return cachedAssets;
    }
    if (raw === cachedAssetsRaw) {
      return cachedAssets;
    }
    cachedAssetsRaw = raw;
    cachedAssets = JSON.parse(raw);
    return cachedAssets;
  } catch {
    return DEFAULT_ASSETS;
  }
}

export function useAssets(): ExtendedAsset[] {
  return useSyncExternalStore(subscribeToStore, getAssetsSnapshot, () => DEFAULT_ASSETS);
}

export function getStoredAssets(): ExtendedAsset[] {
  return getAssetsSnapshot();
}

export function saveStoredAssets(assets: ExtendedAsset[]): void {
  if (typeof window !== 'undefined') {
    cachedAssetsRaw = JSON.stringify(assets);
    cachedAssets = assets;
    localStorage.setItem(ASSETS_STORAGE_KEY, cachedAssetsRaw);
    notifyListeners();
  }
}

export function addAssetToStore(assetData: {
  id?: string;
  title: string;
  description?: string;
  category: CardCategory;
  thumbnail?: string;
  banner?: string;
  icon?: string;
  fileFormat?: string;
  price?: number;
  badge: BadgeVariant;
  downloadUrl?: string;
  donateUrl?: string;
  version?: string;
  fileSize?: string;
  fileType?: string;
  license?: string;
  author?: string;
  checksum?: string;
  requirements?: string[];
  features?: string[];
  specs?: Record<string, string>;
  changelog?: string | string[];
}): ExtendedAsset {
  const assets = getStoredAssets();
  const index = assets.length + 1;
  const newAsset: ExtendedAsset = {
    id: assetData.id?.trim() || `card-${Math.random().toString(36).slice(2, 7)}`,
    title: assetData.title,
    thumbnail: assetData.thumbnail || `/img/minicard00${(index % 7) + 1}.svg`,
    banner: assetData.banner || (index % 2 === 0 ? '/img/banner01.svg' : '/img/tempbnr.svg'),
    icon: assetData.icon || (index % 2 === 0 ? '/img/Icontemp1.svg' : '/img/Icontemp2.svg'),
    badge: assetData.badge,
    categories: [assetData.category],
    description: assetData.description || 'No description provided.',
    requirements: assetData.requirements?.length
      ? assetData.requirements
      : ['Compatible with modern operating systems', 'Standard graphic suite required'],
    features: assetData.features || [
      'High-performance optimized digital package',
      'Lossless pixel assets and vector components',
    ],
    specs: assetData.specs || {
      'App Version': assetData.version || 'v1.0.0',
      'License': assetData.license || (assetData.badge === 'free' ? 'Free Commercial' : 'Commercial License'),
    },
    changelog: assetData.changelog,
    downloadUrl: assetData.downloadUrl || '#',
    donateUrl: assetData.donateUrl || 'https://trakteer.id',
    version: assetData.version || 'v1.0.0',
    fileSize: assetData.fileSize || '15.0 MB',
    fileType: assetData.fileType || `.${assetData.fileFormat || 'ZIP'}`,
    fileFormat: assetData.fileFormat || 'ZIP',
    license: assetData.license || (assetData.badge === 'free' ? 'Free Commercial' : 'Commercial License'),
    author: assetData.author || 'PIXLape Lab',
    checksum: assetData.checksum || `sha256: ${Math.random().toString(36).substring(2, 10)}...`,
    price: assetData.price ?? (assetData.badge === 'free' ? 0 : 14.99),
    downloads: 0,
    createdAt: new Date().toISOString().split('T')[0],
  };

  const updated = [newAsset, ...assets];
  saveStoredAssets(updated);
  return newAsset;
}

export function updateAssetInStore(id: string, updates: Partial<ExtendedAsset>): ExtendedAsset | null {
  const assets = getStoredAssets();
  let updatedAsset: ExtendedAsset | null = null;
  const updated = assets.map((a) => {
    if (a.id === id) {
      updatedAsset = { ...a, ...updates, updatedAt: new Date().toISOString().split('T')[0] };
      return updatedAsset;
    }
    return a;
  });
  if (updatedAsset) {
    saveStoredAssets(updated);
  }
  return updatedAsset;
}

export function deleteAssetFromStore(id: string): ExtendedAsset[] {
  const assets = getStoredAssets();
  const updated = assets.filter((a) => a.id !== id);
  saveStoredAssets(updated);
  return updated;
}

// ────────────────────────────────────────── Articles Store ──────────────────────────────────────────

let cachedArticlesRaw: string | null = null;
let cachedArticles: ArticleItem[] = ARTICLES;

export function getArticlesSnapshot(): ArticleItem[] {
  if (typeof window === 'undefined') {
    return ARTICLES;
  }
  try {
    const raw = localStorage.getItem(ARTICLES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(ARTICLES));
      cachedArticlesRaw = JSON.stringify(ARTICLES);
      cachedArticles = ARTICLES;
      return cachedArticles;
    }
    if (raw === cachedArticlesRaw) {
      return cachedArticles;
    }
    cachedArticlesRaw = raw;
    cachedArticles = JSON.parse(raw);
    return cachedArticles;
  } catch {
    return ARTICLES;
  }
}

export function useArticles(): ArticleItem[] {
  return useSyncExternalStore(subscribeToStore, getArticlesSnapshot, () => ARTICLES);
}

export function getStoredArticles(): ArticleItem[] {
  return getArticlesSnapshot();
}

export function saveStoredArticles(articles: ArticleItem[]): void {
  if (typeof window !== 'undefined') {
    cachedArticlesRaw = JSON.stringify(articles);
    cachedArticles = articles;
    localStorage.setItem(ARTICLES_STORAGE_KEY, cachedArticlesRaw);
    notifyListeners();
  }
}

export function addArticleToStore(articleData: {
  title: string;
  subtitle?: string;
  excerpt: string;
  category?: string;
  author?: string;
  authorAvatar?: string;
  authorRole?: string;
  readTime?: string;
  image?: string;
  featured?: boolean;
  leadParagraph?: string;
  sections?: ArticleItem['sections'];
  quote?: ArticleItem['quote'];
  checklist?: ArticleItem['checklist'];
  codeSnippet?: ArticleItem['codeSnippet'];
  conclusion?: ArticleItem['conclusion'];
}): ArticleItem {
  const articles = getStoredArticles();
  const nextId = (articles.length + 1).toString();
  const newArticle: ArticleItem = {
    id: nextId,
    title: articleData.title,
    subtitle: articleData.subtitle || 'Technical guidelines and asset vault publication',
    excerpt: articleData.excerpt,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase(),
    readTime: articleData.readTime || '4 MIN READ',
    author: articleData.author || 'Brandon Herera',
    authorAvatar: articleData.authorAvatar || '/img/Icontemp1.svg',
    authorRole: articleData.authorRole || 'Core Systems & Visual Architecture',
    image: articleData.image || '/img/article1.svg',
    category: articleData.category || 'DEV',
    likes: 0,
    featured: articleData.featured ?? false,
    leadParagraph: articleData.leadParagraph || articleData.excerpt,
    sections: articleData.sections || [
      {
        title: 'Core Implementation Overview',
        paragraphs: [
          articleData.excerpt,
          'Detailed technical documentation and reference architecture for PIXLApe Vault digital assets and distribution systems.',
        ],
      },
    ],
    quote: articleData.quote,
    checklist: articleData.checklist,
    codeSnippet: articleData.codeSnippet,
    conclusion: articleData.conclusion || {
      title: 'Conclusion',
      text: 'Following modular document standards ensures your web application stays fast, accessible, and easily maintainable.',
    },
  };

  const updated = [newArticle, ...articles];
  saveStoredArticles(updated);
  return newArticle;
}

export function updateArticleInStore(id: string, updates: Partial<ArticleItem>): ArticleItem | null {
  const articles = getStoredArticles();
  let updatedArt: ArticleItem | null = null;
  const updated = articles.map((a) => {
    if (a.id === id) {
      updatedArt = { ...a, ...updates };
      return updatedArt;
    }
    return a;
  });
  if (updatedArt) {
    saveStoredArticles(updated);
  }
  return updatedArt;
}

export function deleteArticleFromStore(id: string): ArticleItem[] {
  const articles = getStoredArticles();
  const updated = articles.filter((a) => a.id !== id);
  saveStoredArticles(updated);
  return updated;
}

export function toggleArticleFeatured(id: string): ArticleItem[] {
  const articles = getStoredArticles();
  const updated = articles.map((a) =>
    a.id === id ? { ...a, featured: !a.featured } : a
  );
  saveStoredArticles(updated);
  return updated;
}

export function incrementArticleLikes(id: string): number {
  const articles = getStoredArticles();
  let newLikes = 0;
  const updated = articles.map((a) => {
    if (a.id === id) {
      newLikes = (a.likes || 0) + 1;
      return { ...a, likes: newLikes };
    }
    return a;
  });
  saveStoredArticles(updated);
  return newLikes;
}

// ────────────────────────────────────────── Team Store ──────────────────────────────────────────

let cachedTeamRaw: string | null = null;
let cachedTeam: TeamMember[] = TEAM_MEMBERS;

export function getTeamSnapshot(): TeamMember[] {
  if (typeof window === 'undefined') {
    return TEAM_MEMBERS;
  }
  try {
    const raw = localStorage.getItem(TEAM_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(TEAM_MEMBERS));
      cachedTeamRaw = JSON.stringify(TEAM_MEMBERS);
      cachedTeam = TEAM_MEMBERS;
      return cachedTeam;
    }
    if (raw === cachedTeamRaw) {
      return cachedTeam;
    }
    cachedTeamRaw = raw;
    cachedTeam = JSON.parse(raw);
    return cachedTeam;
  } catch {
    return TEAM_MEMBERS;
  }
}

export function useTeam(): TeamMember[] {
  return useSyncExternalStore(subscribeToStore, getTeamSnapshot, () => TEAM_MEMBERS);
}

export function getStoredTeam(): TeamMember[] {
  return getTeamSnapshot();
}

export function saveStoredTeam(members: TeamMember[]): void {
  if (typeof window !== 'undefined') {
    cachedTeamRaw = JSON.stringify(members);
    cachedTeam = members;
    localStorage.setItem(TEAM_STORAGE_KEY, cachedTeamRaw);
    notifyListeners();
  }
}

// ────────────────────────────────────────── Reset & Sync Utilities ──────────────────────────────────────────

export function resetDbToDefaults(): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(DEFAULT_ASSETS));
    localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(ARTICLES));
    localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(TEAM_MEMBERS));
    cachedAssetsRaw = null;
    cachedArticlesRaw = null;
    cachedTeamRaw = null;
    notifyListeners();
  }
}
