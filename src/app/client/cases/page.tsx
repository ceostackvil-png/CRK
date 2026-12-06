import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PortalShell } from '@/components/portal/PortalShell';
import { requireClientPortalContext } from '@/lib/client-portal-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Assigned Cases | Client Portal',
  robots: { index: false, follow: false },
};

export default async function ClientCasesPage() {
  const { user, clientProfile, cases } = await requireClientPortalContext();

  return (
    <PortalShell
      userName={user.name}
      clientCode={clientProfile.clientCode}
      isDemoData={clientProfile.isDemoData}
    >
      <div className="space-y-8">
        <div className="border-b border-black/15 pb-6">
          <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
            Case Management
          </p>
          <h1 className="mt-2 font-serif text-4xl text-obsidian">Assigned Matters</h1>
        </div>

        <div className="space-y-4">
          {cases.map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between gap-4 border border-black/15 bg-white p-6 md:flex-row md:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-widecaps">
                  <span className="font-mono font-semibold text-royalpurple">
                    {c.caseReference}
                  </span>
                  <span className="border border-black/15 px-2 py-0.5 text-deepblack/70">
                    {c.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-deepblack/60">{c.caseType}</span>
                </div>
                <h2 className="font-serif text-2xl text-obsidian">{c.caseTitle}</h2>
                <p className="text-xs text-deepblack/70">
                  {c.courtName} · Assigned Advocate:{' '}
                  {c.assignedAdvocate?.fullNameEn || 'Chambers Desk'}
                </p>
              </div>

              <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                {c.nextHearingDate && (
                  <p className="font-mono text-xs text-obsidian">
                    Next Hearing:{' '}
                    {new Date(c.nextHearingDate).toLocaleDateString('en-IN')}
                  </p>
                )}
                <Link
                  href={`/client/cases/${c.id}`}
                  className="inline-flex items-center gap-2 bg-obsidian px-5 py-2.5 text-xs uppercase tracking-widecaps text-white hover:bg-royalpurple"
                >
                  <span>Open Case Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}
