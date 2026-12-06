import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PracticeDirectoryInteractive } from '@/components/home/PracticeDirectoryInteractive';
import { dictionary, localePath, type Locale } from '@/lib/i18n';
import type { PracticeArea } from '@prisma/client';

export function PracticeAreasListView({
  locale,
  practiceAreas,
}: {
  locale: Locale;
  practiceAreas: PracticeArea[];
}) {
  const t = dictionary[locale];

  return (
    <div className="bg-plum pt-20 text-ivory min-h-screen">
      <section className="bg-ivory py-20 border-b border-plum/15 text-obsidian">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.practiceAreas, href: localePath(locale, '/practice-areas') },
            ]}
          />
          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-plum">
            {t.sections.practiceTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-charcoal">
            {t.sections.practiceNote}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <PracticeDirectoryInteractive
            locale={locale}
            areas={practiceAreas.map((a) => ({
              id: a.id,
              slug: a.slug,
              code: a.code,
              titleEn: a.titleEn,
              titleTe: a.titleTe,
              summaryEn: a.summaryEn,
              summaryTe: a.summaryTe,
              imageUrl: a.imageUrl,
            }))}
          />
        </div>
      </section>
    </div>
  );
}

export function PracticeAreaDetailView({
  locale,
  area,
  allAreas,
}: {
  locale: Locale;
  area: PracticeArea;
  allAreas: PracticeArea[];
}) {
  const t = dictionary[locale];

  return (
    <div className="bg-white pt-20 text-obsidian min-h-screen">
      <section className="bg-plum py-20 text-ivory">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Breadcrumbs
            dark
            items={[
              { label: t.nav.home, href: localePath(locale, '/') },
              { label: t.nav.practiceAreas, href: localePath(locale, '/practice-areas') },
              {
                label: locale === 'te' ? area.titleTe : area.titleEn,
                href: localePath(locale, `/practice-areas/${area.slug}`),
              },
            ]}
          />
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-sm text-lavender">{area.code}</span>
            <h1 className="font-serif text-4xl sm:text-6xl font-normal text-ivory">
              {locale === 'te' ? area.titleTe : area.titleEn}
            </h1>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <p className="font-serif text-2xl sm:text-3xl leading-snug text-plum">
              {locale === 'te' ? area.summaryTe : area.summaryEn}
            </p>
            <div className="border-t border-plum/15 pt-6 text-base leading-relaxed text-charcoal">
              {locale === 'te' ? area.descriptionTe : area.descriptionEn}
            </div>
            <div className="border border-plum/15 bg-ivory p-6 text-xs leading-relaxed text-charcoal">
              {t.disclaimer.footerNotice}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-plum/15">
              <Image
                src={area.imageUrl || '/images/chamber-desk.jpg'}
                alt={locale === 'te' ? area.titleTe : area.titleEn}
                fill
                sizes="(max-width: 1024px) 95vw, 480px"
                className="object-cover"
              />
            </div>

            <div className="border border-plum/15 bg-ivory p-6">
              <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold mb-4">
                {t.nav.practiceAreas}
              </p>
              <div className="divide-y divide-plum/10">
                {allAreas.map((other) => (
                  <Link
                    key={other.id}
                    href={localePath(locale, `/practice-areas/${other.slug}`)}
                    className={`flex items-center justify-between py-3 text-sm ${
                      other.id === area.id
                        ? 'font-semibold text-royalpurple'
                        : 'text-charcoal hover:text-plum'
                    }`}
                  >
                    <span>
                      {other.code} · {locale === 'te' ? other.titleTe : other.titleEn}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
