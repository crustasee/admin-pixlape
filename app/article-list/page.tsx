'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import {
  Search,
  PlusCircle,
  Trash2,
  Star,
  Clock,
  User,
  Heart,
  Eye,
  X,
} from 'lucide-react';
import {
  useArticles,
  deleteArticleFromStore,
  toggleArticleFeatured,
} from '@/lib/assetStore';
import { ArticleItem } from '@/data/article';

export default function ArticleListPage() {
  const articles = useArticles();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [previewArticle, setPreviewArticle] = useState<ArticleItem | null>(null);
  const { toasts, addToast, dismissToast } = useToast();

  const categories = ['ALL', ...Array.from(new Set(articles.map((a) => a.category)))];

  const filteredArticles = articles.filter((article) => {
    const matchSearch =
      searchQuery.trim() === '' ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.author.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCategory =
      selectedCategory === 'ALL' || article.category === selectedCategory;

    return matchSearch && matchCategory;
  });

  const handleDelete = (id: string) => {
    deleteArticleFromStore(id);
    if (previewArticle?.id === id) setPreviewArticle(null);
    addToast('info', 'ARTICLE REMOVED', `Article ${id} deleted from vault editorial.`);
  };

  const handleToggleFeatured = (id: string) => {
    toggleArticleFeatured(id);
    addToast('success', 'FEATURED STATUS UPDATED', 'Hero showcase display status updated.');
  };

  return (
    <AdminLayout
      title="VAULT EDITORIAL & ARTICLES"
      subtitle="Manage technical documentation, tutorials, release notes, and dev articles published to PIXLApe."
      breadcrumbs={[{ label: 'ARTICLE LIST' }]}
      actionSlot={
        <Link
          href="/add-article"
          className="flex items-center gap-2 px-4 py-2 bg-green-300 text-black-primary border border-black-primary pixel-shadow-sm rounded-md text-xs font-mono font-black hover:bg-green-400 hover:scale-96 transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>ADD ARTICLE</span>
        </Link>
      }
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Filter and Search */}
      <div className="bg-surface border border-black-primary rounded-md p-4 mb-2 flex flex-col md:flex-row gap-4 items-center justify-between font-mono">
        <div className="relative w-full md:max-w-xl pixel-shadow-sm rounded-md">
          <Search className="w-4 h-4 text-black-secondary absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles by title, author, or excerpt..."
            className="w-full pl-9 pr-4 py-2 border border-black-primary rounded-md bg-white text-xs font-mono focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-bold text-black-secondary uppercase mr-1">TOPIC:</span>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 text-xs font-mono font-bold rounded-md border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-green-300 text-green-700 border-green-600'
                  : 'bg-border text-black-secondary border-black-primary hover:bg-green-100 hover:text-green-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
        {filteredArticles.map((article) => (
          <div
            key={article.id}
            className="bg-surface border border-black-primary rounded-md p-5 flex flex-col justify-between group hover:-translate-y-0.5 transition-transform"
          >
            <div>
              {/* Header tags */}
              <div className="flex items-center justify-between mb-3 border-b border-border pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-black-primary text-white rounded">
                    {article.category}
                  </span>
                  <span className="text-[11px] text-text-muted">{article.date}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFeatured(article.id)}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                    article.featured
                      ? 'bg-amber-100 text-amber-900 border-amber-400'
                      : 'bg-surface text-text-muted border-border'
                  }`}
                  title="Toggle Featured on Vault Hero"
                >
                  <Star className={`w-3 h-3 ${article.featured ? 'fill-amber-500 text-amber-600' : ''}`} />
                  <span>{article.featured ? 'FEATURED' : 'STANDARD'}</span>
                </button>
              </div>

              {/* Title & Subtitle */}
              <h3 className="font-bold text-sm text-black-primary group-hover:text-emerald-700 leading-snug mb-1">
                {article.title}
              </h3>
              <p className="text-xs text-black-secondary font-medium mb-2 italic">
                {article.subtitle}
              </p>
              <p className="text-xs text-text-muted line-clamp-2 mb-4 bg-surface p-2.5 rounded border border-border">
                {article.excerpt}
              </p>
            </div>

            {/* Footer details */}
            <div className="border-t border-border pt-3 flex items-center justify-between text-[11px] text-black-secondary">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-text-muted" />
                  {article.author}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-text-muted" />
                  {article.readTime}
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                  {article.likes}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewArticle(article)}
                  className="p-1.5 bg-surface hover:bg-border border border-black-primary rounded text-black-primary cursor-pointer"
                  title="Preview Article"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(article.id)}
                  className="p-1.5 bg-[#fee2e2] hover:bg-rose-200 border border-rose-400 text-rose-700 rounded cursor-pointer"
                  title="Delete Article"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Modal */}
      {previewArticle && (
        <div className="fixed inset-0 z-50 bg-black-primary/70 backdrop-blur-xs flex items-center justify-center p-4 font-mono">
          <div className="bg-surface border border-black-primary rounded-md max-w-xl w-full overflow-hidden">
            <div className="flex items-center justify-between bg-black-primary text-primary p-3 px-4">
              <span className="text-xs font-pixel font-bold uppercase tracking-wider">
                ARTICLE PREVIEW: #{previewArticle.id}
              </span>
              <button
                type="button"
                onClick={() => setPreviewArticle(null)}
                className="text-white hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono px-2 py-0.5 bg-black-secondary text-white rounded-md">
                  {previewArticle.category}
                </span>
                <span className="text-xs text-black-secondary">◉ {previewArticle.date}</span>
                <span className="text-xs text-black-secondary">◉ {previewArticle.readTime}</span>
              </div>

              <h2 className="text-xl font-black text-black-primary tracking-wide leading-snug">
                {previewArticle.title}
              </h2>
              <h4 className="text-xs font-semibold text-black-secondary">
               ▦ {previewArticle.subtitle}
              </h4>

              <div className="p-4 bg-white border border-border rounded text-xs leading-relaxed text-black-secondary">
                {previewArticle.excerpt}
              </div>

              <div className="flex items-center justify-between text-xs text-black-secondary border-t border-border pt-3">
                <span>Author: {previewArticle.author}</span>
                <span>Likes: {previewArticle.likes}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
