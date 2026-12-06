import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { DisclaimerGate } from '@/components/compliance/DisclaimerGate';
import { getPublicChambersData } from '@/lib/chambers-data';
import type { Locale } from '@/lib/i18n';

interface PublicShellProps {
  locale: Locale;
  transparentHeader?: boolean;
  children: React.ReactNode;
}

export async function PublicShell({
  locale,
  transparentHeader = false,
  children,
}: PublicShellProps) {
  const { config, practiceAreas, resources } = await getPublicChambersData();

  const address =
    locale === 'te'
      ? config?.officeAddressTe || 'విజయవాడ, ఆంధ్రప్రదేశ్, భారతదేశం'
      : config?.officeAddressEn || 'Vijayawada, Andhra Pradesh, India';
  const telephone = config?.telephone || '[Verified Telephone Pending]';
  const email = config?.email || 'chambers@crklawchambers.example';
  const disclaimerText =
    locale === 'te'
      ? config?.disclaimerTe || ''
      : config?.disclaimerEn ||
        'The information contained on this website is provided for informational purposes only and is not intended to constitute advertising, solicitation or legal advice.';

  return (
    <div lang={locale} className="flex min-h-screen flex-col bg-ivory text-obsidian">
      <DisclaimerGate locale={locale} disclaimerText={disclaimerText} />
      <SiteHeader
        locale={locale}
        transparentAtTop={transparentHeader}
        practiceAreas={practiceAreas.map((p) => ({
          slug: p.slug,
          code: p.code,
          titleEn: p.titleEn,
          titleTe: p.titleTe,
        }))}
        resources={resources.map((r) => ({
          slug: r.slug,
          titleEn: r.titleEn,
          titleTe: r.titleTe,
          externalUrl: r.externalUrl,
        }))}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        locale={locale}
        address={address}
        telephone={telephone}
        email={email}
      />
    </div>
  );
}
