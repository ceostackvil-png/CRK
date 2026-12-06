import Link from 'next/link';
import { CrkMonogram } from '@/components/brand/CrkMonogram';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 text-center text-obsidian">
      <CrkMonogram tone="dark" size={56} className="mb-8" />
      <p className="font-mono text-xs uppercase tracking-widecaps text-royalpurple">
        404 · Record Not Found
      </p>
      <h1 className="mt-4 font-serif text-4xl sm:text-6xl font-normal text-plum">
        Page Unavailable
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-charcoal">
        The requested record is either unavailable, unpublished pending compliance review, or has moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="bg-plum px-6 py-3 text-xs font-semibold uppercase tracking-widecaps text-ivory hover:bg-royalpurple"
        >
          Return to Chambers Home
        </Link>
        <Link
          href="/te"
          className="border border-plum/30 px-6 py-3 text-xs uppercase tracking-widecaps text-plum hover:border-royalpurple"
        >
          తెలుగు హోమ్
        </Link>
      </div>
    </div>
  );
}
