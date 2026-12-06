'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import gsap from 'gsap';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { dictionary, localePath, type Locale } from '@/lib/i18n';

interface HeroCinematicProps {
  locale: Locale;
}

export function HeroCinematic({ locale }: HeroCinematicProps) {
  const heroRef = useRef<HTMLElement>(null);
  const t = dictionary[locale];

  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const isMobile = window.innerWidth < 768;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.hero-stagger',
        { opacity: 0, y: isMobile ? 12 : 22 },
        { opacity: 1, y: 0, duration: isMobile ? 0.5 : 0.85, stagger: 0.08 }
      );
      tl.fromTo(
        '.hero-accent-rule',
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.75, ease: 'power3.out' },
        0.1
      );
      tl.fromTo(
        '.hero-image-mask',
        { clipPath: 'inset(0% 0% 14% 0%)', opacity: 0.85 },
        { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.0, ease: 'power3.out' },
        0.15
      );
      if (!isMobile) {
        gsap.to('.hero-parallax-img', {
          scale: 1.035,
          duration: 16,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[78vh] lg:min-h-[84vh] items-center overflow-hidden bg-ivory pt-24 pb-12 sm:pt-32 sm:pb-20 text-obsidian"
    >
      {/* Subtle architectural vertical frame lines */}
      <div
        className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px] border-x border-plum/[0.08]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-8 sm:gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
        {/* Left: Oversized Luxury Editorial Typography */}
        <div className="lg:col-span-7 space-y-5 sm:space-y-7">
          <div className="hero-stagger flex items-center gap-4">
            <span className="hero-accent-rule h-px w-12 bg-royalpurple" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-royalpurple">
              {t.hero.eyebrow}
            </p>
          </div>

          <h1 className="hero-stagger font-serif font-normal tracking-[-0.03em] text-plum leading-[0.95] text-[42px] sm:text-[66px] md:text-[78px] lg:text-[90px] xl:text-[106px] break-words">
            <span className="block">{t.hero.titleLine1}</span>
            <span className="block text-obsidian">{t.hero.titleLine2}</span>
          </h1>

          <p className="hero-stagger max-w-xl text-base sm:text-lg font-normal leading-relaxed text-charcoal">
            {t.hero.subtitle}
          </p>

          <div className="hero-stagger flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
            <Link
              href={localePath(locale, '/about')}
              className="group inline-flex min-h-[48px] items-center justify-between gap-4 bg-plum px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors duration-300 hover:bg-royalpurple"
            >
              <span>{t.hero.ctaChambers}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href={localePath(locale, '/practice-areas')}
              className="group inline-flex min-h-[48px] items-center justify-between gap-4 border border-charcoal/40 bg-transparent px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-colors duration-300 hover:border-royalpurple hover:text-royalpurple"
            >
              <span>{t.hero.ctaPractice}</span>
              <ArrowRight className="h-4 w-4 text-royalpurple transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Restrained Scroll Indicator */}
          <div className="hero-stagger pt-4 hidden sm:flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-charcoal/80">
            <span className="inline-flex h-8 w-8 items-center justify-center border border-plum/20 bg-white">
              <ArrowDown className="h-3.5 w-3.5 text-royalpurple" />
            </span>
            <span>{t.hero.scrollLabel}</span>
          </div>
        </div>

        {/* Right: Warm Full-Colour Law Chamber Interior Composition */}
        <div className="lg:col-span-5">
          <div className="hero-image-mask relative aspect-[4/3] sm:aspect-[3/4] w-full max-w-[500px] mx-auto border border-plum/15 bg-warmwhite overflow-hidden shadow-sm">
            <Image
              src="/images/chamber-hero.jpg"
              alt="Sunlit modern Indian senior advocate chamber with walnut desk, cream plaster walls, and bespoke architectural detailing in Vijayawada"
              fill
              priority
              sizes="(max-width: 768px) 95vw, (max-width: 1200px) 44vw, 500px"
              className="hero-parallax-img object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t border-plum/15 bg-ivory/95 px-5 py-3.5 backdrop-blur-sm">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-royalpurple">
                {t.concept}
              </span>
              <span className="font-mono text-[10px] text-charcoal">
                Vijayawada · Andhra Pradesh
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
