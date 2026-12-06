import { getHomeMetadata, renderHomePage } from '@/lib/public-pages';

export const dynamic = 'force-dynamic';
export const metadata = getHomeMetadata('en');

export default function HomePage() {
  return renderHomePage('en');
}
