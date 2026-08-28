'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import SubmitButton from '@/components/SubmitButton';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import { useArticles, updateArticleInStore } from '@/lib/db';
import {
  ArrowLeft,
  BookOpen,
  User,
  Clock,
  Heart,
  Save,
} from 'lucide-react';

const CATEGORIES = ['DEV', 'SECURITY', 'CASE STUDY', 'RELEASE', 'COMMUNITY'];

const ARTICLE_IMAGES = [
  { label: 'Article 1 (Code Pattern)', path: '/img/article1.svg' },
  { label: 'Article 2 (Server/Storage)', path: '/img/article2.svg' },
  { label: 'Article 3 (Security Shield)', path: '/img/article3.svg' },
];

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const rawId = params?.id;
  const articleId = Array.isArray(rawId) ? rawId[0] : (rawId as string);

  const articles = useArticles();
  const currentArticle = articles.find((a) => a.id === articleId);

  const [isLoaded, setIsLoaded] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('DEV');
  const [author, setAuthor] = useState('Brandon Herera');
  const [readTime, setReadTime] = useState('4 MIN READ');
  const [image, setImage] = useState('/img/article1.svg');
  const [excerpt, setExcerpt] = useState('');
  const [featured, setFeatured] = useState(false);
  const { toasts, addToast, dismissToast } = useToast();

  useEffect(() => {
    if (currentArticle && !isLoaded) {
      setTitle(currentArticle.title || '');
      setSubtitle(currentArticle.subtitle || '');
      setCategory(currentArticle.category || 'DEV');
      setAuthor(currentArticle.author || 'Brandon Herera');
      setReadTime(currentArticle.readTime || '4 MIN READ');
      setImage(currentArticle.image || '/img/article1.svg');
      setExcerpt(currentArticle.excerpt || '');
      setFeatured(Boolean(currentArticle.featured));
      setIsLoaded(true);
    }
  }, [currentArticle, isLoaded]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || title.length < 3) {
      addToast('error', 'VALIDATION ERROR', 'Article title must be at least 3 characters.');
      return;
    }

    if (!excerpt.trim() || excerpt.length < 5) {
      addToast('error', 'VALIDATION ERROR', 'Excerpt must be at least 5 characters.');
      return;
    }

    if (!currentArticle) {
      addToast('error', 'NOT FOUND', 'Article not found in database.');
      return;
    }

    try {
      updateArticleInStore(currentArticle.id, {
        title,
        subtitle,
        category,
        author,
        readTime,
        image,
        excerpt,
        featured,
        leadParagraph: currentArticle.leadParagraph || excerpt,
      });

      addToast('success', 'ARTICLE UPDATED', `Changes to "${title}" saved to Vault database.`);
      setTimeout(() => {
        router.push('/article-list');
      }, 900);
    } catch {
      addToast('error', 'UPDATE FAILED', 'Could not update article in database.');
    }
  };

  if (!currentArticle && isLoaded) {
    return (
      <AdminLayout
        title="ARTICLE NOT FOUND"
        subtitle="The requested editorial article could not be located in the database."
        breadcrumbs={[
          { label: 'ARTICLE LIST', href: '/article-list' },
          { label: 'EDIT ARTICLE' },
        ]}
      >
        <div className="bg-surface border border-black-primary rounded-md p-12 text-center font-mono">
          <h3 className="text-sm font-bold uppercase text-black-primary mb-2">
            {`ARTICLE ID: ${articleId} NOT FOUND`}
          </h3>
          <p className="text-xs text-black-secondary mb-4">
            This article may have been deleted or the ID in the URL is invalid.
          </p>
          <Link
            href="/article-list"
            className="px-4 py-2 bg-primary text-black-primary border border-black-primary rounded-md text-xs font-bold font-mono"
          >
            RETURN TO ARTICLE LIST
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const pageTitle = currentArticle ? `EDIT ARTICLE #${currentArticle.id}` : `EDIT ARTICLE #${articleId}`;
  const breadcrumbLabel = currentArticle ? `EDIT (#${currentArticle.id})` : `EDIT (#${articleId})`;

  return (
    <AdminLayout
      title={pageTitle}
      subtitle="Modify editorial copy, manage featured hero pin status, and sync changes to lib/db."
      breadcrumbs={[
        { label: 'ARTICLE LIST', href: '/article-list' },
        { label: breadcrumbLabel },
      ]}
      actionSlot={
        <Link
          href="/article-list"
          className="flex items-center gap-2 px-3 py-2 bg-border border border-black-primary rounded-md text-xs font-mono font-bold pixel-shadow-sm hover:scale-95 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>BACK TO LIST</span>
        </Link>
      }
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left Form (2 cols) */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-black-primary rounded-md p-6 flex flex-col gap-4 font-mono"
          >
            <div className="flex items-center justify-between border-b border-black-secondary pb-3">
              <span className="text-lg font-bold uppercase tracking-wide text-black-secondary flex items-center gap-1.5">
                <Save className="w-4 h-4 text-emerald-600" />
                {`++ EDIT ARTICLE SPECIFICATION: #${currentArticle?.id || ''} ++`}
              </span>
              <span className="text-xs px-2 py-0.5 bg-border text-black-secondary font-bold rounded-md uppercase">
                {category}
              </span>
            </div>

            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="title" className="font-bold text-xs text-black-primary">
                ARTICLE TITLE <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Modern High-Performance Asset Distribution Architectures"
                className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
              />
            </div>

            {/* Subtitle */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="subtitle" className="font-bold text-xs text-black-primary">
                SUBTITLE / TAGLINE
              </label>
              <input
                type="text"
                id="subtitle"
                name="subtitle"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Deep dive into lossless compression pipelines and edge caching"
                className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
              />
            </div>

            {/* Category & Read Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="category" className="font-bold text-xs text-black-secondary">
                  TOPIC / CATEGORY
                </label>
                <select
                  id="category"
                  name="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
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
                <label htmlFor="readTime" className="font-bold text-xs text-black-secondary">
                  ESTIMATED READ TIME
                </label>
                <input
                  type="text"
                  id="readTime"
                  name="readTime"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="e.g. 5 MIN READ"
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold focus:outline-none"
                />
              </div>
            </div>

            {/* Author & Image Preset */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="author" className="font-bold text-xs text-black-secondary">
                  AUTHOR NAME
                </label>
                <input
                  type="text"
                  id="author"
                  name="author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Brandon Herera"
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="image" className="font-bold text-xs text-black-secondary">
                  COVER IMAGE PRESET
                </label>
                <select
                  id="image"
                  name="image"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono font-bold cursor-pointer"
                >
                  {ARTICLE_IMAGES.map((img) => (
                    <option key={img.path} value={img.path}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Excerpt / Summary */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="excerpt" className="font-bold text-xs text-black-primary">
                ARTICLE EXCERPT & CONTENT SUMMARY <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="excerpt"
                name="excerpt"
                rows={4}
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Write an informative overview of the technical document or tutorial..."
                className="border border-black-primary p-2.5 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
              />
            </div>

            {/* Featured Showcase Option */}
            <div className="flex items-center gap-3 p-3 bg-white border border-border rounded-md">
              <input
                type="checkbox"
                id="featured"
                name="featured"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded border-black-primary cursor-pointer accent-green-600"
              />
              <label htmlFor="featured" className="text-xs font-bold text-black-primary cursor-pointer select-none">
                Pin to Vault Hero Showcase (Featured Article)
              </label>
            </div>

            {/* Submit Action Button */}
            <div className="mt-2 pt-4 border-t border-black-primary flex items-center justify-between">
              <span className="text-xs text-black-secondary font-mono">
                * Changes will immediately syndicate to PIXLApe Vault feed
              </span>
              <SubmitButton label="SAVE ARTICLE CHANGES" loadingLabel="SAVING..." />
            </div>
          </form>
        </div>

        {/* Right Preview Column (1 col) */}
        <div className="flex flex-col gap-4">
          <div className="border border-black-primary rounded-md p-5 bg-surface font-mono flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-black-secondary flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                LIVE ARTICLE CARD PREVIEW
              </span>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                  featured
                    ? 'bg-amber-100 text-amber-900 border-amber-400'
                    : 'bg-surface text-black-secondary border-border'
                }`}
              >
                {featured ? '★ FEATURED' : 'STANDARD'}
              </span>
            </div>

            {/* Card Content */}
            <div className="bg-white border border-black-primary rounded-md p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2 border-b border-border pb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-black-primary text-white rounded">
                    {category}
                  </span>
                  <span className="text-[11px] text-black-secondary">{currentArticle?.date || 'AUG 25, 2026'}</span>
                </div>

                <h3 className="font-bold text-sm text-black-primary leading-snug mb-1">
                  {title || 'Untitled Article Documentation'}
                </h3>
                <p className="text-xs text-black-secondary font-medium mb-2 italic">
                  {subtitle || 'Article tagline or secondary overview'}
                </p>
                <p className="text-xs text-black-secondary line-clamp-3 mb-3 bg-surface p-2.5 rounded border border-border">
                  {excerpt || 'Write an excerpt in the form on the left to see how your article will display in the vault catalog.'}
                </p>
              </div>

              <div className="border-t border-border pt-2 flex items-center justify-between text-[11px] text-black-secondary">
                <div className="flex items-center gap-2.5">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-black-secondary" />
                    {author || 'Brandon Herera'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-black-secondary" />
                    {readTime || '4 MIN READ'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    {currentArticle?.likes ?? 0}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-center p-2 rounded bg-white border border-border">
              <div className="flex items-center gap-2">
                <Image
                  src={image}
                  alt="Cover Preview"
                  width={36}
                  height={36}
                  className="rounded object-contain shrink-0"
                />
                <span className="text-[11px] text-black-secondary font-mono">
                  Cover Art: {image}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col bg-black-secondary text-white border border-black-primary rounded-md p-4 text-xs font-mono">
            <span className="font-bold text-primary text-xs uppercase block mb-2">
              ARTICLE STATUS
            </span>
            <div className="space-y-1 text-[11px] text-zinc-300">
              <div className="flex justify-between">
                <span>Article ID:</span>
                <span className="text-primary font-bold">#{currentArticle?.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Sections Attached:</span>
                <span className="text-white">{currentArticle?.sections?.length ?? 1} blocks</span>
              </div>
              <div className="flex justify-between">
                <span>Community Likes:</span>
                <span className="text-white">{currentArticle?.likes ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
