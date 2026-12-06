'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  X,
  ArrowUpRight,
  ChevronDown,
  Lock,
  Menu,
  Globe,
} from 'lucide-react';
import { CrkMonogram } from '@/components/brand/CrkMonogram';
import { dictionary, localePath, type Locale } from '@/lib/i18n';

interface NavPracticeItem {
  slug: string;
  code: string;
  titleEn: string;
  titleTe: string;
}

interface NavResourceItem {
  slug: string;
  titleEn: string;
  titleTe: string;
  externalUrl: string | null;
}

interface SiteHeaderProps {
  locale: Locale;
  practiceAreas: NavPracticeItem[];
  resources: NavResourceItem[];
  transparentAtTop?: boolean;
}

interface SearchResultsPayload {
  practiceAreas?: Array<{ slug: string; titleEn: string; titleTe: string; summaryEn: string }>;
  resources?: Array<{ slug: string; titleEn: string; titleTe: string; externalUrl: string | null }>;
  articles?: Array<{ slug: string; titleEn: string; titleTe: string; category: string }>;
}

export function SiteHeader({
  locale,
  practiceAreas,
  resources,
}: SiteHeaderProps) {
  const pathname = usePathname() || '/';
  const t = dictionary[locale];

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [fullMenuOpen, setFullMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<'practice' | 'resources' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultsPayload | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setFullMenuOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setFullMenuOpen(false);
        setMobileMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        const data = (await res.json()) as SearchResultsPayload;
        setSearchResults(data);
      } catch {
        setSearchResults(null);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const switchLocaleHref = (() => {
    if (locale === 'en') {
      return pathname === '/' ? '/te' : `/te${pathname}`;
    }
    const stripped = pathname.replace(/^\/te/, '') || '/';
    return stripped;
  })();

  const navLinks = [
    { num: '01', label: t.nav.home, href: localePath(locale, '/') },
    { num: '02', label: t.nav.chambers, href: localePath(locale, '/about') },
    { num: '03', label: t.nav.advocates, href: localePath(locale, '/advocates') },
    { num: '04', label: t.nav.practiceAreas, href: localePath(locale, '/practice-areas'), hasMega: true },
    { num: '05', label: t.nav.insights, href: localePath(locale, '/insights') },
    { num: '06', label: t.nav.resources, href: localePath(locale, '/legal-library') },
    { num: '07', label: t.nav.contact, href: localePath(locale, '/contact') },
  ];

  return (
    <>
      <header
        className={`fixed left-0 top-0 z-40 w-full transition-all duration-300 ease-editorial bg-ivory text-plum ${
          scrolled || megaOpen
            ? 'border-b border-plum/15 shadow-sm'
            : 'border-b border-plum/10'
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1440px] items-center justify-between px-3.5 sm:px-8 lg:px-12 transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Left: Prominent CRK Architectural Monogram + Wordmark */}
          <Link
            href={localePath(locale, '/')}
            className="group flex shrink-0 items-center gap-3 sm:gap-4 focus-visible:outline-royalpurple"
          >
            <CrkMonogram
              tone="dark"
              size={scrolled ? 36 : 42}
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] text-plum whitespace-nowrap">
                CRK
              </span>
              <span className="text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.22em] sm:tracking-[0.26em] text-charcoal whitespace-nowrap">
                Law Chambers
              </span>
            </div>
          </Link>

          {/* Center: Desktop Primary Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-6 2xl:gap-8"
          >
            {navLinks.map((item) => {
              const active = pathname === item.href;
              if (item.hasMega) {
                return (
                  <div
                    key={item.href}
                    className="relative shrink-0"
                    onMouseEnter={() => setMegaOpen(true)}
                  >
                    <button
                      type="button"
                      onClick={() => setMegaOpen((prev) => !prev)}
                      aria-expanded={megaOpen}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                        active || megaOpen
                          ? 'text-royalpurple'
                          : 'text-plum/85 hover:text-royalpurple'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          megaOpen ? 'rotate-180 text-royalpurple' : ''
                        }`}
                      />
                    </button>
                  </div>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`editorial-link whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    active ? 'text-royalpurple' : 'text-plum/85 hover:text-royalpurple'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Language Switch, Restrained Client Login, Menu */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.nav.search}
              className="flex h-10 w-10 items-center justify-center border border-plum/15 bg-white text-plum transition-colors hover:border-royalpurple hover:text-royalpurple"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href={switchLocaleHref}
              hrefLang={locale === 'en' ? 'te' : 'en'}
              className="inline-flex h-10 items-center gap-1.5 border border-plum/15 bg-white px-3 text-[11px] font-medium tracking-wider text-plum transition-colors hover:border-royalpurple hover:text-royalpurple"
              aria-label="Switch Language"
            >
              <Globe className="h-3.5 w-3.5 text-royalpurple" />
              <span>{locale === 'en' ? 'తెలుగు' : 'EN'}</span>
            </Link>

            <Link
              href="/client/login"
              className="hidden sm:inline-flex h-10 items-center gap-2 border border-plum bg-plum px-4 text-[11px] font-medium uppercase tracking-[0.15em] text-ivory transition-colors hover:bg-royalpurple hover:border-royalpurple"
            >
              <Lock className="h-3.5 w-3.5 text-lavender" />
              <span>{t.nav.clientLogin}</span>
            </Link>

            {/* Desktop Full-Screen Menu Button */}
            <button
              type="button"
              onClick={() => setFullMenuOpen((prev) => !prev)}
              aria-expanded={fullMenuOpen}
              aria-label={t.nav.menu}
              className="hidden md:inline-flex h-10 items-center gap-2 border border-plum/20 px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-plum transition-colors hover:border-royalpurple hover:text-royalpurple"
            >
              <span>{fullMenuOpen ? t.nav.close : t.nav.menu}</span>
            </button>

            {/* Mobile-Dedicated Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={t.nav.menu}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center border border-plum/20 bg-white text-plum"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu (Warm Ivory & Royal Purple Editorial Grid) */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onMouseLeave={() => setMegaOpen(false)}
              className="hidden xl:block border-t border-plum/10 bg-white text-obsidian shadow-xl"
            >
              <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-8 px-12 py-10">
                <div className="col-span-7 border-r border-plum/10 pr-8">
                  <div className="flex items-center justify-between border-b border-plum/10 pb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                      {t.sections.practiceEyebrow}
                    </span>
                    <Link
                      href={localePath(locale, '/practice-areas')}
                      className="text-[11px] uppercase tracking-widecaps text-charcoal hover:text-royalpurple"
                    >
                      {t.labels.viewAll} →
                    </Link>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2.5">
                    {practiceAreas.map((area) => (
                      <Link
                        key={area.slug}
                        href={localePath(locale, `/practice-areas/${area.slug}`)}
                        className="group flex items-baseline gap-3 border-b border-plum/5 py-2 text-sm text-obsidian transition-colors hover:text-royalpurple"
                      >
                        <span className="font-mono text-[11px] text-royalpurple">
                          {area.code}
                        </span>
                        <span className="transition-transform duration-200 group-hover:translate-x-1">
                          {locale === 'te' ? area.titleTe : area.titleEn}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="col-span-5">
                  <div className="flex items-center justify-between border-b border-plum/10 pb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple">
                      {t.sections.resourcesEyebrow}
                    </span>
                    <Link
                      href={localePath(locale, '/court-directory')}
                      className="text-[11px] uppercase tracking-widecaps text-charcoal hover:text-royalpurple"
                    >
                      {t.nav.courtDirectory} →
                    </Link>
                  </div>
                  <div className="mt-5 space-y-2.5">
                    {resources.slice(0, 6).map((res) => (
                      <a
                        key={res.slug}
                        href={res.externalUrl || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between border-b border-plum/5 py-2 text-sm text-obsidian/85 transition-colors hover:text-royalpurple"
                      >
                        <span>{locale === 'te' ? res.titleTe : res.titleEn}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-royalpurple shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Desktop Full-Screen Editorial Navigation Menu (Deep Royal Plum Signature) */}
      <AnimatePresence>
        {fullMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 hidden md:flex flex-col justify-between bg-plum px-8 py-8 text-ivory lg:px-16"
            role="dialog"
            aria-modal="true"
            aria-label="Full Screen Navigation"
          >
            <div className="flex items-center justify-between border-b border-ivory/15 pb-6">
              <div className="flex items-center gap-4">
                <CrkMonogram tone="light" size={44} animateDraw />
                <span className="font-serif text-xl tracking-[0.16em] text-ivory">
                  CRK LAW CHAMBERS
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFullMenuOpen(false)}
                className="inline-flex h-11 items-center gap-2 border border-ivory/25 px-5 text-xs uppercase tracking-widecaps text-ivory transition-colors hover:border-lavender hover:text-lavender"
              >
                <X className="h-4 w-4" />
                <span>{t.nav.close}</span>
              </button>
            </div>

            <div className="grid grid-cols-12 gap-12 py-8">
              <div className="col-span-7 flex flex-col justify-center space-y-3">
                {navLinks.map((item, idx) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.href}
                      className="group flex items-baseline gap-6 py-1.5"
                    >
                      <span className="font-mono text-xs text-lavender">
                        {item.num}
                      </span>
                      <span className="font-serif text-4xl lg:text-5xl font-normal tracking-tight text-ivory transition-all duration-300 group-hover:translate-x-3 group-hover:text-lavender">
                        {item.label}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>

              <div className="col-span-5 flex flex-col justify-between border-l border-ivory/15 pl-10">
                <div>
                  <p className="text-[11px] uppercase tracking-widecaps text-lavender">
                    {t.concept}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/75">
                    {t.location}
                  </p>
                  <div className="mt-8 space-y-3">
                    <Link
                      href={localePath(locale, '/court-directory')}
                      className="block text-sm text-ivory/90 hover:text-lavender"
                    >
                      {t.nav.courtDirectory} →
                    </Link>
                    <Link
                      href={localePath(locale, '/legal-updates')}
                      className="block text-sm text-ivory/90 hover:text-lavender"
                    >
                      {t.nav.legalUpdates} →
                    </Link>
                    <Link
                      href="/client/login"
                      className="inline-flex items-center gap-2 border border-royalpurple bg-royalpurple px-5 py-3 text-xs uppercase tracking-widecaps text-white hover:bg-deepviolet"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>{t.nav.clientLogin}</span>
                    </Link>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-ivory/70">
                  {t.disclaimer.footerNotice}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-ivory/15 pt-5 text-xs text-ivory/70">
              <span>{t.brandName}</span>
              <div className="flex items-center gap-6">
                <Link href={localePath(locale, '/disclaimer')} className="hover:text-ivory">
                  {t.labels.websiteDisclaimer}
                </Link>
                <Link href={localePath(locale, '/privacy-policy')} className="hover:text-ivory">
                  {t.labels.privacyPolicy}
                </Link>
                <Link href={localePath(locale, '/terms')} className="hover:text-ivory">
                  {t.labels.termsOfUse}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Mobile Navigation Sheet (Deep Royal Plum + Ivory) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-0 ${
              scrolled ? 'top-16' : 'top-20'
            } z-40 flex flex-col justify-between overflow-y-auto bg-plum px-5 pb-8 pt-6 text-ivory md:hidden`}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <div className="space-y-2">
              {navLinks.map((item) => {
                if (item.hasMega) {
                  const expanded = mobileSection === 'practice';
                  return (
                    <div key={item.href} className="border-b border-ivory/15 pb-2">
                      <button
                        type="button"
                        onClick={() =>
                          setMobileSection(expanded ? null : 'practice')
                        }
                        aria-expanded={expanded}
                        className="flex min-h-[48px] w-full items-center justify-between py-2 text-left"
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="font-mono text-xs text-lavender">
                            {item.num}
                          </span>
                          <span className="font-serif text-2xl text-ivory">
                            {item.label}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            expanded ? 'rotate-180 text-lavender' : ''
                          }`}
                        />
                      </button>
                      {expanded && (
                        <div className="space-y-1 pl-7 pb-3">
                          <Link
                            href={item.href}
                            className="block py-2 text-xs uppercase tracking-widecaps text-lavender"
                          >
                            {t.labels.viewAll} →
                          </Link>
                          {practiceAreas.map((area) => (
                            <Link
                              key={area.slug}
                              href={localePath(locale, `/practice-areas/${area.slug}`)}
                              className="block py-2 text-sm text-ivory/85"
                            >
                              {area.code} · {locale === 'te' ? area.titleTe : area.titleEn}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex min-h-[48px] items-baseline gap-3 border-b border-ivory/15 py-3"
                  >
                    <span className="font-mono text-xs text-lavender">
                      {item.num}
                    </span>
                    <span className="font-serif text-2xl text-ivory">
                      {item.label}
                    </span>
                  </Link>
                );
              })}

              <Link
                href={localePath(locale, '/court-directory')}
                className="flex min-h-[48px] items-baseline gap-3 border-b border-ivory/15 py-3"
              >
                <span className="font-mono text-xs text-lavender">08</span>
                <span className="font-serif text-2xl text-ivory">
                  {t.nav.courtDirectory}
                </span>
              </Link>
            </div>

            <div className="mt-8 space-y-4 border-t border-ivory/15 pt-6">
              <Link
                href="/client/login"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-royalpurple px-5 text-xs font-semibold uppercase tracking-widecaps text-white"
              >
                <Lock className="h-4 w-4" />
                <span>{t.nav.clientLogin}</span>
              </Link>
              <div className="flex items-center justify-between text-xs text-ivory/75">
                <span>{t.location}</span>
                <Link href={switchLocaleHref} className="text-lavender underline">
                  {locale === 'en' ? 'తెలుగులోకి మార్చండి' : 'Switch to English'}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay (Ivory & Deep Royal Plum Editorial Modal) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-plum/85 px-4 pt-24 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Search CRK Law Chambers"
          >
            <div className="w-full max-w-3xl border border-plum/15 bg-ivory p-6 sm:p-10 text-obsidian shadow-2xl">
              <div className="flex items-center justify-between border-b border-plum/15 pb-4">
                <div className="flex flex-1 items-center gap-3">
                  <Search className="h-5 w-5 text-royalpurple" />
                  <input
                    type="search"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.labels.searchPlaceholder}
                    className="w-full bg-transparent text-base sm:text-lg text-obsidian placeholder:text-charcoal/60 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close Search"
                  className="ml-4 flex h-10 w-10 items-center justify-center border border-plum/20 text-plum hover:border-royalpurple"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 max-h-[55vh] overflow-y-auto space-y-6">
                {searching && (
                  <p className="text-xs uppercase tracking-widecaps text-charcoal">
                    Searching chambers records...
                  </p>
                )}

                {searchResults && (
                  <>
                    {searchResults.practiceAreas && searchResults.practiceAreas.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple mb-3">
                          {t.nav.practiceAreas}
                        </p>
                        <div className="space-y-2">
                          {searchResults.practiceAreas.map((p) => (
                            <Link
                              key={p.slug}
                              href={localePath(locale, `/practice-areas/${p.slug}`)}
                              className="block border border-plum/15 bg-white p-4 hover:border-royalpurple"
                            >
                              <div className="font-serif text-xl text-plum">
                                {locale === 'te' ? p.titleTe : p.titleEn}
                              </div>
                              <div className="text-xs text-charcoal mt-1">{p.summaryEn}</div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.resources && searchResults.resources.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple mb-3">
                          {t.nav.resources}
                        </p>
                        <div className="space-y-2">
                          {searchResults.resources.map((r) => (
                            <a
                              key={r.slug}
                              href={r.externalUrl || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between border border-plum/15 bg-white p-4 hover:border-royalpurple"
                            >
                              <span className="text-sm text-plum">
                                {locale === 'te' ? r.titleTe : r.titleEn}
                              </span>
                              <ArrowUpRight className="h-4 w-4 text-royalpurple" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.articles && searchResults.articles.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple mb-3">
                          {t.nav.insights}
                        </p>
                        <div className="space-y-2">
                          {searchResults.articles.map((a) => (
                            <Link
                              key={a.slug}
                              href={localePath(locale, `/insights/${a.slug}`)}
                              className="block border border-plum/15 bg-white p-4 hover:border-royalpurple"
                            >
                              <span className="text-[10px] uppercase tracking-widecaps text-royalpurple">
                                {a.category}
                              </span>
                              <div className="font-serif text-lg text-plum">
                                {locale === 'te' ? a.titleTe : a.titleEn}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {!searchResults.practiceAreas?.length &&
                      !searchResults.resources?.length &&
                      !searchResults.articles?.length && (
                        <p className="text-sm text-charcoal">
                          {locale === 'te'
                            ? 'ఫలితాలు కనుగొనబడలేదు.'
                            : 'No matching verified public records found.'}
                        </p>
                      )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
