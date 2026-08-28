'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import SubmitButton from '@/components/SubmitButton';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import { addArticleToStore } from '@/lib/db';
import {
  ArrowLeft,
  User,
  Clock,
  Heart,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';

const CATEGORIES = [
  'DEV',
  'SYSTEMS',
  'DESIGN',
  'ASSETS',
  'UX',
  'TUTORIAL',
  'NEWS',
];

const ARTICLE_IMAGES = [
  { label: 'Article Preset 1 (Isometric Cyber)', path: '/img/article1.svg' },
  { label: 'Article Preset 2 (Retro Vector)', path: '/img/article2.svg' },
  { label: 'Article Preset 3 (Grid Matrix)', path: '/img/article3.svg' },
];

export default function AddArticlePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('DEV');
  const [author, setAuthor] = useState('Brandon Herera');
  const [readTime, setReadTime] = useState('4 MIN READ');
  const [image, setImage] = useState('/img/article1.svg');
  const [featured, setFeatured] = useState(false);
  const { toasts, addToast, dismissToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || title.length < 3) {
      addToast('error', 'VALIDATION ERROR', 'Article title must be at least 3 characters.');
      return;
    }

    if (!excerpt.trim()) {
      addToast('error', 'VALIDATION ERROR', 'Article excerpt / summary is required.');
      return;
    }

    try {
      addArticleToStore({
        title,
        subtitle: subtitle.trim() || 'Internal guidelines on digital asset deployment',
        excerpt,
        category,
        author: author.trim() || 'Brandon Herera',
        readTime: readTime.trim() || '4 MIN READ',
        image,
        featured,
      });

      addToast('success', 'ARTICLE PUBLISHED', `"${title}" has been added to Vault Editorial.`);
      setTimeout(() => {
        router.push('/article-list');
      }, 1000);
    } catch {
      addToast('error', 'SAVE FAILED', 'Could not save article to editorial store.');
    }
  };

  return (
    <AdminLayout
      title="PUBLISH EDITORIAL ARTICLE"
      subtitle="Draft technical documentation, dev tutorials, and changelog updates to PIXLApe Vault."
      breadcrumbs={[
        { label: 'ARTICLE LIST', href: '/article-list' },
        { label: 'ADD ARTICLE' },
      ]}
      actionSlot={
        <Link
          href="/article-list"
          className="flex items-center pixel-shadow-sm gap-2 px-3 py-2 bg-border border border-black-primary rounded-md text-xs font-mono font-bold hover:scale-95 transition-all"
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
              <span className="text-md font-bold uppercase tracking-wide text-black-secondary flex items-center gap-1.5">
                ++ ARTICLE EDITORIAL SPECIFICATION ++
              </span>
              <span className="text-xs px-2 py-0.5 bg-border text-black-secondary font-bold rounded-md">
                DRAFT
              </span>
            </div>

            {/* BANNER IMAGE url/patch */}
              <div className="flex flex-col border-black-secondary">
              <label htmlFor="image" className="font-bold text-xs text-black-primary">BANNER IMAGE <span className="text-rose-600">*</span></label>
              </div>
              <input
                type="text"
                id="image"
                name="image"
                required
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="e.g. /img/banner.jpg"
                className="border border-black-primary p-2 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
              />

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
                className="border border-black-primary p-2 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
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
                className="border border-black-primary p-2 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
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
                  className="border border-black-primary p-2 rounded bg-white text-xs font-mono font-bold cursor-pointer"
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
                  className="border border-black-primary p-2 rounded bg-white text-xs font-mono font-bold focus:outline-none"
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
                  className="border border-black-primary p-2 rounded bg-white text-xs font-mono font-bold focus:outline-none"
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
                  className="border border-black-primary p-2 rounded bg-white text-xs font-mono font-bold cursor-pointer"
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
                className="border border-black-primary p-2 rounded bg-white text-xs font-mono focus:outline-none transition-colors"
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
                * Published articles immediately syndicate to PIXLApe Vault feed
              </span>
              <SubmitButton label="PUBLISH" loadingLabel="PUBLISHING..." />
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
                    : 'bg-surface text-text-muted border-border'
                }`}
              >
                {featured ? '★ FEATURED' : 'STANDARD'}
              </span>
            </div>

            {/* Card Content */}
            <div className="bg-surface border border-black-primary rounded-md p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2 border-b border-border pb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-black-primary text-white rounded">
                    {category}
                  </span>
                  <span className="text-[11px] text-text-muted">AUG 25, 2026</span>
                </div>

                <h3 className="font-bold text-sm text-black-primary leading-snug mb-1">
                  {title || 'Untitled Article Documentation'}
                </h3>
                <p className="text-xs text-black-secondary font-medium mb-2 italic">
                  {subtitle || 'Article tagline or secondary overview'}
                </p>
                <p className="text-xs text-text-muted line-clamp-3 mb-3 bg-surface p-2.5 rounded border border-border">
                  {excerpt || 'Write an excerpt in the form on the left to see how your article will display in the vault catalog.'}
                </p>
              </div>

              <div className="border-t border-border pt-2 flex items-center justify-between text-[11px] text-black-secondary">
                <div className="flex items-center gap-2.5">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-text-muted" />
                    {author || 'Brandon Herera'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-text-muted" />
                    {readTime || '4 MIN READ'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    0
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
                <span className="text-[11px] text-text-muted font-mono">
                  Cover Art: {image}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col bg-black-secondary text-white border border-black-primary rounded-md p-4 text-xs font-mono">
            <span className="font-bold text-primary text-xs uppercase block mb-2">
              EDITORIAL GUIDELINES
            </span>
            <ul className="space-y-1.5 text-[11px] text-zinc-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                Keep code samples modular and annotated
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                Provide clear prerequisites in the excerpt
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                Featured posts appear on the Pixlape Hero header
              </li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
