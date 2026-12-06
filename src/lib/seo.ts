import type { Metadata } from 'next';
import type { Locale } from './i18n';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export function buildPageMetadata(params: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
}): Metadata {
  const cleanPath = params.path === '/' ? '' : params.path;
  const enUrl = `${SITE_URL}${cleanPath || '/'}`;
  const teUrl = `${SITE_URL}/te${cleanPath}`;
  const canonicalUrl = params.locale === 'te' ? teUrl : enUrl;

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en-IN': enUrl,
        'te-IN': teUrl,
        'x-default': enUrl,
      },
    },
    openGraph: {
      title: params.title,
      description: params.description,
      url: canonicalUrl,
      type: params.type ?? 'website',
      locale: params.locale === 'te' ? 'te_IN' : 'en_IN',
      siteName: 'CRK Law Chambers',
    },
  };
}
