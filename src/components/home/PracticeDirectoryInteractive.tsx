'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { dictionary, localePath, type Locale } from '@/lib/i18n';

export interface PracticeAreaItem {
  id: string;
  slug: string;
  code: string;
  titleEn: string;
  titleTe: string;
  summaryEn: string;
  summaryTe: string;
  imageUrl: string;
}

interface PracticeDirectoryInteractiveProps {
  locale: Locale;
  areas: PracticeAreaItem[];
}

export function PracticeDirectoryInteractive({
  locale,
  areas,
}: PracticeDirectoryInteractiveProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileOpenIndex, setMobileOpenIndex] = useState<number | null>(0);
  const t = dictionary[locale];
  const active = areas[activeIndex] || areas[0];

  if (!areas.length) {
    return (
      <div className="border border-ivory/20 p-8 text-sm text-lavender">
        Practice areas are currently awaiting advocate verification.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
      {/* Left: Numbered Editorial List (Deep Royal Plum backdrop + Ivory & Lavender text) */}
      <div className="lg:col-span-7 divide-y divide-ivory/15 border-y border-ivory/15">
        {areas.map((area, idx) => {
          const title = locale === 'te' ? area.titleTe : area.titleEn;
          const summary = locale === 'te' ? area.summaryTe : area.summaryEn;
          const isActiveDesktop = idx === activeIndex;
          const isOpenMobile = idx === mobileOpenIndex;

          return (
            <div
              key={area.id}
              onMouseEnter={() => setActiveIndex(idx)}
              className="group transition-colors"
            >
              {/* Desktop interactive row */}
              <div className="hidden lg:flex items-center justify-between py-6 pr-4">
                <Link
                  href={localePath(locale, `/practice-areas/${area.slug}`)}
                  onFocus={() => setActiveIndex(idx)}
                  className="flex flex-1 items-baseline gap-6"
                >
                  <span
                    className={`font-mono text-xs transition-colors ${
                      isActiveDesktop ? 'text-lavender' : 'text-ivory/55'
                    }`}
                  >
                    {area.code}
                  </span>
                  <span
                    className={`font-serif text-3xl transition-all duration-300 ease-editorial ${
                      isActiveDesktop
                        ? 'translate-x-2 text-ivory'
                        : 'text-ivory/80 group-hover:text-ivory'
                    }`}
                  >
                    {title}
                  </span>
                </Link>
                <ArrowRight
                  className={`h-4 w-4 transition-all duration-300 ${
                    isActiveDesktop
                      ? 'translate-x-1 text-lavender opacity-100'
                      : 'text-ivory/40 opacity-50'
                  }`}
                />
              </div>

              {/* Mobile accessible expandable panel */}
              <div className="lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileOpenIndex(isOpenMobile ? null : idx)}
                  aria-expanded={isOpenMobile}
                  className="flex min-h-[56px] w-full items-center justify-between py-4 text-left"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-lavender">
                      {area.code}
                    </span>
                    <span className="font-serif text-2xl text-ivory">{title}</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-lavender transition-transform duration-200 ${
                      isOpenMobile ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpenMobile && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden pb-5 pl-8"
                    >
                      <p className="text-sm leading-relaxed text-lavender/90">
                        {summary}
                      </p>
                      <Link
                        href={localePath(locale, `/practice-areas/${area.slug}`)}
                        className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-widecaps text-ivory underline underline-offset-4"
                      >
                        <span>{t.labels.readMore}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right: Desktop Full-Colour Chamber Preview & Factual Summary */}
      <div className="hidden lg:block lg:col-span-5">
        <div className="sticky top-24 border border-ivory/20 bg-ivory p-6 text-obsidian shadow-xl">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-warmwhite">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="relative h-full w-full"
              >
                <Image
                  src={active.imageUrl || '/images/chamber-desk.jpg'}
                  alt={locale === 'te' ? active.titleTe : active.titleEn}
                  fill
                  sizes="420px"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-ivory/95 px-3.5 py-2 border border-plum/15">
              <span className="font-mono text-xs font-semibold text-royalpurple">
                {active.code}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widecaps text-plum">
                Verified Practice Scope
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <h3 className="font-serif text-2xl text-plum">
              {locale === 'te' ? active.titleTe : active.titleEn}
            </h3>
            <p className="text-sm leading-relaxed text-charcoal">
              {locale === 'te' ? active.summaryTe : active.summaryEn}
            </p>
            <Link
              href={localePath(locale, `/practice-areas/${active.slug}`)}
              className="editorial-link inline-flex items-center gap-2 pt-2 text-xs font-semibold uppercase tracking-widecaps text-royalpurple hover:text-plum"
            >
              <span>{t.labels.readMore}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
