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
  Pencil,
} from 'lucide-react';
import {
  useArticles,
  deleteArticleFromStore,
  toggleArticleFeatured,
  ArticleItem,
} from '@/lib/db';

export default function ArticleListPage() {
  const articles: ArticleItem[] = useArticles();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [previewArticle, setPreviewArticle] = useState<ArticleItem | null>(null);
  const { toasts, addToast, dismissToast } = useToast();

  const categories: string[] = ['ALL', ...Array.from(new Set(articles.map((a: ArticleItem) => a.category)))];

  const filteredArticles = articles.filter((article: ArticleItem) => {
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
    addToast('info', 'ARTICLE REMOVED', `Article ${id} deleted from vault editorial database.`);
  };

  const handleToggleFeatured = (id: string) => {
    toggleArticleFeatured(id);
    addToast('success', 'FEATURED STATUS UPDATED', 'Hero showcase display status updated in database.');
  };

  return (
    <AdminLayout
      title="VAULT EDITORIAL & ARTICLES"
      subtitle="Manage technical documentation, tutorials, release notes, and dev articles synchronized with lib/db."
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
          {categories.map((cat: string) => (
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

      {/* Articles Grid / Empty State */}
      {filteredArticles.length === 0 ? (
        <div className="bg-surface border border-black-primary rounded-md p-12 text-center font-mono">
          <Search className="w-10 h-10 text-black-secondary mx-auto mb-3" />
          <h3 className="text-sm font-bold uppercase text-black-primary">
            NO MATCHING ARTICLES FOUND
          </h3>
          <p className="text-xs text-black-secondary mt-1 mb-4">
            Try adjusting your search query or topic filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
            }}
            className="px-4 py-2 bg-primary text-black-primary border border-black-primary rounded-md text-xs font-bold font-mono cursor-pointer hover:bg-emerald-400 pixel-shadow-sm transition-all"
          >
            RESET FILTERS
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
          {filteredArticles.map((article: ArticleItem) => (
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
                  <span className="text-[11px] text-black-secondary">{article.date}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFeatured(article.id)}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                    article.featured
                      ? 'bg-amber-100 text-amber-900 border-amber-400'
                      : 'bg-surface text-black-secondary border-border'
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
              <p className="text-xs text-black-secondary line-clamp-2 mb-4 bg-white p-2.5 rounded border border-border">
                {article.excerpt}
              </p>
            </div>

            {/* Footer details */}
            <div className="border-t border-border pt-3 flex items-center justify-between text-[11px] text-black-secondary">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-black-secondary" />
                  {article.author}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-black-secondary" />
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
                <Link
                  href={`/edit-article/${article.id}`}
                  className="p-1.5 bg-blue-100 hover:bg-blue-200 border border-blue-400 text-blue-800 rounded cursor-pointer transition-colors"
                  title="Edit Article"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Link>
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
      )}

      {/* Preview Modal */}
      {previewArticle && (
        <div className="fixed inset-0 z-50 bg-black-primary/70 backdrop-blur-xs flex items-center justify-center p-4 font-mono">
          <div className="bg-surface border border-black-primary rounded-md max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between bg-black-primary text-primary p-3 px-4 shrink-0">
              <span className="text-xs font-pixel font-bold uppercase tracking-wider">
                ++ VAULT EDITORIAL INSPECTOR: #{previewArticle.id} ++
              </span>
              <button
                type="button"
                onClick={() => setPreviewArticle(null)}
                className="text-white hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-mono px-2 py-0.5 bg-black-secondary text-white rounded font-bold">
                  {previewArticle.category}
                </span>
                <span className="text-xs text-black-secondary">◉ {previewArticle.date}</span>
                <span className="text-xs text-black-secondary">◉ {previewArticle.readTime}</span>
                {previewArticle.featured && (
                  <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded font-bold">
                    ★ FEATURED HERO
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-xl font-black text-black-primary tracking-wide leading-snug">
                  {previewArticle.title}
                </h2>
                {previewArticle.subtitle && (
                  <h4 className="text-xs font-semibold text-black-secondary mt-1">
                    ▦ {previewArticle.subtitle}
                  </h4>
                )}
              </div>

              {/* Author Row */}
              <div className="flex items-center gap-3 p-2.5 bg-white rounded border border-border">
                <div className="w-8 h-8 rounded bg-surface border border-border flex items-center justify-center font-bold text-xs">
                  {previewArticle.author.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <span className="text-xs font-bold text-black-primary block">{previewArticle.author}</span>
                  <span className="text-[10px] text-black-secondary">{previewArticle.authorRole || 'Contributor'}</span>
                </div>
              </div>

              {/* Lead Paragraph / Excerpt */}
              <div className="p-3.5 bg-white border border-border rounded text-xs leading-relaxed text-black-primary font-medium">
                {previewArticle.leadParagraph || previewArticle.excerpt}
              </div>

              {/* Sections from Database */}
              {previewArticle.sections && previewArticle.sections.length > 0 && (
                <div className="space-y-3">
                  {previewArticle.sections.map((section, sIdx) => (
                    <div key={sIdx} className="p-3.5 bg-surface border border-black-primary rounded">
                      {section.title && (
                        <h4 className="text-xs font-bold uppercase text-black-primary mb-2 border-b border-border pb-1">
                          {section.title}
                        </h4>
                      )}
                      <div className="space-y-2 text-xs text-black-secondary leading-relaxed">
                        {section.paragraphs.map((p, pIdx) => (
                          <p key={pIdx}>{p}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quote from Database */}
              {previewArticle.quote && (
                <div className="p-3 bg-amber-50 border-l-4 border-amber-500 rounded-r text-xs italic text-black-primary">
                  &ldquo;{previewArticle.quote.text}&rdquo;
                  <span className="block not-italic font-bold text-[10px] text-black-secondary mt-1">
                    — {previewArticle.quote.author}
                  </span>
                </div>
              )}

              {/* Checklist from Database */}
              {previewArticle.checklist && (
                <div className="p-3.5 bg-white border border-border rounded">
                  <h4 className="text-xs font-bold uppercase text-black-primary mb-2">
                    ✓ {previewArticle.checklist.title || 'Checklist & Rules'}
                  </h4>
                  <div className="space-y-2 text-xs">
                    {previewArticle.checklist.items.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="font-bold text-emerald-700 shrink-0">[{idx + 1}]</span>
                        <div>
                          <strong className="text-black-primary">{item.label}:</strong>{' '}
                          <span className="text-black-secondary">{item.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Code Snippet from Database */}
              {previewArticle.codeSnippet && (
                <div className="p-3 bg-black-primary text-emerald-400 rounded text-xs font-mono">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5 mb-2 text-[10px] text-zinc-400">
                    <span>{previewArticle.codeSnippet.label || 'TERMINAL'}</span>
                    <span className="text-amber-300 font-bold">{previewArticle.codeSnippet.lang || 'BASH'}</span>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap">{previewArticle.codeSnippet.code}</pre>
                </div>
              )}

              {/* Conclusion from Database */}
              {previewArticle.conclusion && (
                <div className="p-3 bg-white border border-border rounded text-xs">
                  <strong className="block text-black-primary font-bold mb-1">
                    {previewArticle.conclusion.title || 'Conclusion'}
                  </strong>
                  <p className="text-black-secondary leading-relaxed">{previewArticle.conclusion.text}</p>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-black-secondary border-t border-border pt-3">
                <span>Likes: {previewArticle.likes}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewArticle(null)}
                    className="px-4 py-1.5 bg-[#e4e4e7] hover:bg-border text-black-primary rounded text-xs font-bold cursor-pointer"
                  >
                    CLOSE
                  </button>
                  <Link
                    href={`/edit-article/${previewArticle.id}`}
                    className="px-4 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-900 border border-blue-400 rounded text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>EDIT ARTICLE</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
