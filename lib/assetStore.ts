'use client';

import { useSyncExternalStore } from 'react';
import { CardDetail, CardCategory, BadgeVariant, CARDS } from '@/data/card';
import { ArticleItem, ARTICLES } from '@/data/article';

const ASSETS_STORAGE_KEY = 'pixlape_admin_assets_v1';
const ARTICLES_STORAGE_KEY = 'pixlape_admin_articles_v1';

export interface ExtendedAsset extends CardDetail {
  createdAt?: string;
  fileFormat?: string;
  price?: number;
  downloads?: number;
}

const DEFAULT_ASSETS: ExtendedAsset[] = CARDS.map((c, i) => ({
  ...c,
  fileFormat: ['ZIP', 'PSD', 'AI', 'SVG', 'CLI'][i % 5],
  price: c.badge === 'free' ? 0 : c.badge === 'paid' ? 14.99 : 29.99,
  downloads: 120 + i * 45,
  createdAt: '2026-08-15',
}));

const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function subscribeToStore(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === ASSETS_STORAGE_KEY || e.key === ARTICLES_STORAGE_KEY) {
      cachedAssetsRaw = null;
      cachedArticlesRaw = null;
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

let cachedAssetsRaw: string | null = null;
let cachedAssets: ExtendedAsset[] = DEFAULT_ASSETS;

let cachedArticlesRaw: string | null = null;
let cachedArticles: ArticleItem[] = ARTICLES;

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

export function useAssets(): ExtendedAsset[] {
  return useSyncExternalStore(subscribeToStore, getAssetsSnapshot, () => DEFAULT_ASSETS);
}

export function useArticles(): ArticleItem[] {
  return useSyncExternalStore(subscribeToStore, getArticlesSnapshot, () => ARTICLES);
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
  title: string;
  description: string;
  category: CardCategory;
  fileFormat: string;
  price: number;
  badge: BadgeVariant;
  downloadUrl?: string;
  requirements?: string[];
}): ExtendedAsset {
  const assets = getStoredAssets();
  const index = assets.length + 1;
  const newAsset: ExtendedAsset = {
    id: `card-${Math.random().toString(36).slice(2, 6)}`,
    title: assetData.title,
    thumbnail: `/img/minicard00${(index % 7) + 1}.svg`,
    banner: index % 2 === 0 ? '/img/banner01.svg' : '/img/tempbnr.svg',
    icon: index % 2 === 0 ? '/img/Icontemp1.svg' : '/img/Icontemp2.svg',
    badge: assetData.badge,
    categories: [assetData.category],
    description: assetData.description || 'No description provided.',
    requirements: assetData.requirements?.length
      ? assetData.requirements
      : ['Compatible with modern operating systems', 'Standard graphic suite required'],
    downloadUrl: assetData.downloadUrl || '#',
    fileFormat: assetData.fileFormat,
    price: assetData.price,
    downloads: 0,
    createdAt: new Date().toISOString().split('T')[0],
  };

  const updated = [newAsset, ...assets];
  saveStoredAssets(updated);
  return newAsset;
}

export function deleteAssetFromStore(id: string): ExtendedAsset[] {
  const assets = getStoredAssets();
  const updated = assets.filter((a) => a.id !== id);
  saveStoredAssets(updated);
  return updated;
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
  subtitle: string;
  excerpt: string;
  category: string;
  author: string;
  readTime?: string;
  image?: string;
  featured?: boolean;
}): ArticleItem {
  const articles = getStoredArticles();
  const nextId = (articles.length + 1).toString();
  const newArticle: ArticleItem = {
    id: nextId,
    title: articleData.title,
    subtitle: articleData.subtitle,
    excerpt: articleData.excerpt,
    date: 'AUG 25, 2026',
    readTime: articleData.readTime || '4 MIN READ',
    author: articleData.author || 'Brandon Herera',
    image: articleData.image || '/img/article1.svg',
    category: articleData.category || 'DEV',
    likes: 0,
    featured: articleData.featured ?? false,
  };
  const updated = [newArticle, ...articles];
  saveStoredArticles(updated);
  return newArticle;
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


