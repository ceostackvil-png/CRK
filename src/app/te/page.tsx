import { getHomeMetadata, renderHomePage } from '@/lib/public-pages';

export const dynamic = 'force-dynamic';
export const metadata = getHomeMetadata('te');

export default function TeluguHomePage() {
  return renderHomePage('te');
}
