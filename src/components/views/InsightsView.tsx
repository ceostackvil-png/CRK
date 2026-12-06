'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, BookOpen, ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ReadingProgressBar } from '@/components/motion/MotionSystem';
import { dictionary, localePath, type Locale } from '@/lib/i18n';

export interface ArticleViewItem {
  id: string;
  slug: string;
  category: string;
  titleEn: string;
  titleTe: string;
  excerptEn: string;
  excerptTe: string;
  authorNameDisplay: string;
  publishedAt: string | null;
  readingTimeMin: number;
  isFeatured: boolean;
}

export function InsightsIndexView({
  locale,
  articles,
}: {
  locale: Locale;
  articles: ArticleViewItem[];
}) {
  const t = dictionary[locale];
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const categories = useMemo(() => {
    const set = new Set(articles.map((a) => a.category));
    return ['ALL', ...Array.from(set)];
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const catMatch = selectedCategory === 'ALL' || a.category === selectedCategory;
      const textMatch =
        !q ||
        a.titleEn.toLowerCase().includes(q) ||
        a.titleTe.toLowerCase().includes(q) ||
        a.excerptEn.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [articles, query, selectedCategory]);

  return (
    <div className="bg-white pt-20 text-obsidian min-h-screen">
      <section className="bg-ivory py-20 border-b border-plum/15 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.insights, href: localePath(locale, '/insights') },
            ]}
          />
          <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
            {t.sections.insightsEyebrow}
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-normal text-plum">
            {t.sections.insightsTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-xs uppercase tracking-widecaps text-charcoal">
            {t.labels.educationalOnly}
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          {/* Search & Category Masthead Bar */}
          <div className="flex flex-col gap-4 border-y border-plum/15 py-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-[11px] uppercase tracking-widecaps transition-colors ${
                    selectedCategory === cat
                      ? 'bg-plum text-ivory'
                      : 'border border-plum/20 text-charcoal hover:border-royalpurple hover:text-royalpurple'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.labels.searchPlaceholder}
                className="w-full border border-plum/20 bg-ivory py-2.5 pl-10 pr-4 text-sm text-obsidian focus:border-royalpurple focus:outline-none"
              />
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((art) => (
                <article
                  key={art.id}
                  className="flex flex-col justify-between border border-plum/15 bg-ivory p-7 transition-colors hover:border-royalpurple"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                      <span>{art.category}</span>
                      <span>{art.readingTimeMin} min</span>
                    </div>
                    <h2 className="mt-4 font-serif text-2xl font-medium text-plum">
                      <Link href={localePath(locale, `/insights/${art.slug}`)}>
                        {locale === 'te' ? art.titleTe : art.titleEn}
                      </Link>
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-charcoal">
                      {locale === 'te' ? art.excerptTe : art.excerptEn}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-plum/10 pt-4 text-xs text-charcoal">
                    <span>{art.authorNameDisplay}</span>
                    <Link
                      href={localePath(locale, `/insights/${art.slug}`)}
                      className="inline-flex items-center gap-1 font-semibold uppercase tracking-widecaps text-plum hover:text-royalpurple"
                    >
                      <span>{t.labels.readMore}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-8 border border-plum/15 bg-ivory p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-4 relative aspect-[4/3] w-full overflow-hidden border border-plum/15">
                <Image
                  src="/images/chamber-desk.jpg"
                  alt="Legal research digest on travertine desk at CRK Law Chambers"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="lg:col-span-8">
                <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                  <BookOpen className="h-4 w-4" />
                  <span>Editorial Compliance Gate Active</span>
                </div>
                <h2 className="mt-4 font-serif text-3xl text-plum">
                  {locale === 'te'
                    ? 'ప్రచురణకు ముందు న్యాయవాది సమీక్ష తప్పనిసరి'
                    : 'Publications Awaiting Advocate Compliance Sign-Off'}
                </h2>
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-charcoal">
                  {t.labels.noPublishedArticles}
                </p>
                <div className="mt-8 border-t border-plum/10 pt-6 text-xs text-charcoal">
                  {locale === 'te'
                    ? 'అధీకృత సంపాదకులు /admin/dashboard ద్వారా వ్యాస నమూనాలను సమీక్షించి మరియు ఆమోదించగలరు.'
                    : 'Authorised chamber editors and advocates can review, edit, preview, and approve the 15 bilingual statutory guides inside the Chambers Administration CMS.'}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function ArticleDetailView({
  locale,
  article,
}: {
  locale: Locale;
  article: {
    slug: string;
    category: string;
    titleEn: string;
    titleTe: string;
    contentEn: string;
    contentTe: string;
    authorNameDisplay: string;
    publishedAt: Date | null;
    lastUpdatedAt: Date;
    readingTimeMin: number;
    officialReferences: unknown;
    tableOfContentsEn: unknown;
    tableOfContentsTe: unknown;
  };
}) {
  const t = dictionary[locale];
  const toc = (
    locale === 'te' ? article.tableOfContentsTe : article.tableOfContentsEn
  ) as string[];
  const refs = (Array.isArray(article.officialReferences)
    ? article.officialReferences
    : []) as string[];
  const body = locale === 'te' ? article.contentTe : article.contentEn;

  return (
    <div className="bg-white pt-20 text-obsidian min-h-screen">
      <ReadingProgressBar />
      <section className="bg-plum py-20 text-ivory">
        <div className="mx-auto max-w-[1080px] px-4 sm:px-8">
          <Breadcrumbs
            dark
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.insights, href: localePath(locale, '/insights') },
              {
                label: locale === 'te' ? article.titleTe : article.titleEn,
                href: localePath(locale, `/insights/${article.slug}`),
              },
            ]}
          />
          <p className="text-[11px] font-semibold uppercase tracking-widecaps text-lavender">
            {article.category} · {article.readingTimeMin} min read
          </p>
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-ivory leading-tight">
            {locale === 'te' ? article.titleTe : article.titleEn}
          </h1>
          <div className="mt-6 flex flex-wrap gap-6 text-xs text-lavender/80">
            <span>{article.authorNameDisplay}</span>
            {article.publishedAt && (
              <span>
                Published: {new Date(article.publishedAt).toLocaleDateString('en-IN')}
              </span>
            )}
            <span>
              Updated: {new Date(article.lastUpdatedAt).toLocaleDateString('en-IN')}
            </span>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1080px] px-4 sm:px-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-4 space-y-6">
            {Array.isArray(toc) && toc.length > 0 && (
              <div className="border border-plum/15 bg-ivory p-6">
                <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple mb-3">
                  Table of Contents
                </p>
                <ol className="space-y-2 text-sm text-plum list-decimal list-inside">
                  {toc.map((heading) => (
                    <li key={heading}>{heading}</li>
                  ))}
                </ol>
              </div>
            )}

            {refs.length > 0 && (
              <div className="border border-plum/15 p-6">
                <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple mb-3">
                  Official Statutory References
                </p>
                <ul className="space-y-2 text-xs leading-relaxed text-charcoal">
                  {refs.map((r) => (
                    <li key={r}>· {r}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="border border-royalpurple/30 bg-ivory p-5 text-xs leading-relaxed text-charcoal">
              {t.labels.educationalOnly}
            </div>
          </aside>

          <article className="lg:col-span-8 space-y-6 whitespace-pre-line text-base leading-relaxed text-obsidian">
            {body}
          </article>
        </div>
      </section>
    </div>
  );
}
