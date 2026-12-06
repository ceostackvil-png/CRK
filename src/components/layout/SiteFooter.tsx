'use client';

import Link from 'next/link';
import { ArrowUp, Lock } from 'lucide-react';
import { CrkMonogram } from '@/components/brand/CrkMonogram';
import { dictionary, localePath, type Locale } from '@/lib/i18n';

interface SiteFooterProps {
  locale: Locale;
  address: string;
  telephone: string;
  email: string;
}

export function SiteFooter({ locale, address, telephone, email }: SiteFooterProps) {
  const t = dictionary[locale];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-plum/20 bg-plum text-ivory">
      <div className="mx-auto max-w-[1440px] px-4 pt-20 pb-12 sm:px-8 lg:px-12">
        {/* Oversized Editorial Wordmark */}
        <div className="flex flex-col justify-between gap-8 border-b border-ivory/15 pb-14 lg:flex-row lg:items-end">
          <div className="flex items-start gap-5">
            <CrkMonogram tone="light" size={56} className="shrink-0 mt-2" />
            <div>
              <p className="text-[11px] uppercase tracking-widecaps text-lavender">
                {t.concept} · {t.location}
              </p>
              <p className="mt-2 font-serif text-3xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-ivory">
                CRK LAW CHAMBERS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex h-12 items-center gap-3 self-start border border-ivory/25 px-6 text-xs uppercase tracking-widecaps text-ivory transition-colors hover:border-lavender hover:bg-royalpurple/40 lg:self-end"
          >
            <span>{t.nav.backToTop}</span>
            <ArrowUp className="h-4 w-4 text-lavender" />
          </button>
        </div>

        {/* Navigation & Verified Contact Grid */}
        <div className="grid grid-cols-1 gap-12 border-b border-ivory/15 py-14 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <p className="text-[11px] uppercase tracking-widecaps text-lavender">
              {t.labels.officeAddress}
            </p>
            <p className="text-sm leading-relaxed text-ivory/90">{address}</p>
            <div className="pt-2 space-y-1 text-sm text-ivory/85">
              <p>
                <span className="text-lavender/80">{t.labels.telephone}: </span>
                {telephone}
              </p>
              <p>
                <span className="text-lavender/80">{t.labels.email}: </span>
                {email}
              </p>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="text-[11px] uppercase tracking-widecaps text-lavender mb-4">
              Chambers Directory
            </p>
            <ul className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm text-ivory/85">
              <li>
                <Link href={localePath(locale, '/')} className="editorial-link hover:text-lavender">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, '/about')} className="editorial-link hover:text-lavender">
                  {t.nav.chambers}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, '/advocates')} className="editorial-link hover:text-lavender">
                  {t.nav.advocates}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, '/practice-areas')} className="editorial-link hover:text-lavender">
                  {t.nav.practiceAreas}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, '/insights')} className="editorial-link hover:text-lavender">
                  {t.nav.insights}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, '/legal-library')} className="editorial-link hover:text-lavender">
                  {t.nav.legalLibrary}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, '/court-directory')} className="editorial-link hover:text-lavender">
                  {t.nav.courtDirectory}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, '/contact')} className="editorial-link hover:text-lavender">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <p className="text-[11px] uppercase tracking-widecaps text-lavender">
              Compliance & Private Access
            </p>
            <div className="flex flex-col space-y-2.5 text-sm text-ivory/85">
              <Link href={localePath(locale, '/disclaimer')} className="editorial-link w-fit hover:text-lavender">
                {t.labels.websiteDisclaimer}
              </Link>
              <Link href={localePath(locale, '/privacy-policy')} className="editorial-link w-fit hover:text-lavender">
                {t.labels.privacyPolicy}
              </Link>
              <Link href={localePath(locale, '/terms')} className="editorial-link w-fit hover:text-lavender">
                {t.labels.termsOfUse}
              </Link>
              <Link
                href="/client/login"
                className="inline-flex w-fit items-center gap-2 pt-2 text-xs uppercase tracking-widecaps text-lavender hover:text-white"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{t.nav.clientLogin}</span>
              </Link>
              <Link
                href="/admin/login"
                className="inline-flex w-fit items-center gap-2 text-xs uppercase tracking-widecaps text-ivory/65 hover:text-ivory"
              >
                <span>{t.labels.adminPortal}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Regulatory Line */}
        <div className="flex flex-col justify-between gap-4 pt-8 text-xs text-ivory/70 sm:flex-row sm:items-center">
          <p className="max-w-3xl leading-relaxed">{t.disclaimer.footerNotice}</p>
          <p className="shrink-0">
            © {new Date().getFullYear()} CRK Law Chambers. {t.labels.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
