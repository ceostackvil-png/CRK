import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { PortalShell } from '@/components/portal/PortalShell';
import { requireClientPortalContext } from '@/lib/client-portal-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Case Dossier | Client Portal',
  robots: { index: false, follow: false },
};

export default async function ClientCaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user, clientProfile, cases } = await requireClientPortalContext();
  const c = cases.find((item) => item.id === id);
  if (!c) notFound();

  return (
    <PortalShell
      userName={user.name}
      clientCode={clientProfile.clientCode}
      isDemoData={clientProfile.isDemoData}
    >
      <div className="space-y-8">
        <div>
          <Link
            href="/client/cases"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widecaps text-deepblack/70 hover:text-obsidian"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Assigned Cases</span>
          </Link>
          <div className="mt-4 border-b border-black/15 pb-6">
            <p className="font-mono text-xs text-royalpurple">{c.caseReference}</p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl text-obsidian">
              {c.caseTitle}
            </h1>
            <p className="mt-2 text-sm text-deepblack/75">{c.summary}</p>
          </div>
        </div>

        {/* Metadata Table */}
        <div className="grid grid-cols-1 gap-4 border border-black/15 bg-white p-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[10px] uppercase tracking-widecaps text-deepblack/55">Court</p>
            <p className="mt-1 text-sm font-medium text-obsidian">{c.courtName}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widecaps text-deepblack/55">Assigned Advocate</p>
            <p className="mt-1 text-sm font-medium text-obsidian">
              {c.assignedAdvocate?.fullNameEn || 'Chambers Desk'}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widecaps text-deepblack/55">Current Status</p>
            <p className="mt-1 text-sm font-medium text-royalpurple">
              {c.status.replace(/_/g, ' ')}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widecaps text-deepblack/55">Next Hearing Date</p>
            <p className="mt-1 font-mono text-sm font-medium text-obsidian">
              {c.nextHearingDate
                ? new Date(c.nextHearingDate).toLocaleDateString('en-IN')
                : 'To be notified'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Case Timeline & Advocate Updates */}
          <div className="lg:col-span-7 border border-black/15 bg-white p-6 space-y-5">
            <h2 className="font-serif text-2xl text-obsidian border-b border-black/10 pb-3">
              Verified Advocate Timeline & Updates
            </h2>
            <div className="space-y-6">
              {c.updates.map((upd) => (
                <div key={upd.id} className="border-l-2 border-royalpurple pl-4">
                  <p className="font-mono text-xs text-deepblack/60">
                    {new Date(upd.updateDate).toLocaleDateString('en-IN')} · Staff Verified
                  </p>
                  <p className="mt-1 font-medium text-obsidian">{upd.title}</p>
                  <p className="mt-1 text-sm text-deepblack/75">{upd.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hearing History & Documents */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-black/15 bg-white p-6">
              <h2 className="font-serif text-2xl text-obsidian border-b border-black/10 pb-3 mb-4">
                Hearing History
              </h2>
              <div className="space-y-4">
                {c.hearings.map((h) => (
                  <div key={h.id} className="border-b border-black/10 pb-3 last:border-b-0">
                    <p className="font-mono text-xs text-royalpurple">
                      {new Date(h.hearingDate).toLocaleDateString('en-IN')}
                    </p>
                    <p className="text-sm font-medium text-obsidian">{h.purpose}</p>
                    {h.outcome && (
                      <p className="mt-1 text-xs text-deepblack/70">Outcome: {h.outcome}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-black/15 bg-white p-6">
              <div className="flex items-center justify-between border-b border-black/10 pb-3 mb-4">
                <h2 className="font-serif text-2xl text-obsidian">Case Documents</h2>
                <Link href="/client/documents" className="text-xs text-royalpurple">
                  Open Vault →
                </Link>
              </div>
              <ul className="space-y-2 text-sm">
                {c.documents.map((d) => (
                  <li key={d.id} className="flex items-center justify-between py-1">
                    <span>{d.title}</span>
                    <span className="font-mono text-xs text-deepblack/60">v{d.currentVersion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
