import type { Metadata } from 'next';
import { PortalShell } from '@/components/portal/PortalShell';
import { HearingCalendarClient } from '@/components/portal/HearingCalendarClient';
import { requireClientPortalContext } from '@/lib/client-portal-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Hearing Calendar | Client Portal',
  robots: { index: false, follow: false },
};

export default async function ClientCalendarPage() {
  const { user, clientProfile, cases } = await requireClientPortalContext();

  const hearings = cases.flatMap((c) =>
    c.hearings.map((h) => ({
      id: h.id,
      caseId: c.id,
      caseReference: c.caseReference,
      caseTitle: c.caseTitle,
      courtName: c.courtName,
      hearingDate: h.hearingDate.toISOString(),
      courtRoom: h.courtRoom,
      bench: h.bench,
      purpose: h.purpose,
      outcome: h.outcome,
    }))
  );

  return (
    <PortalShell
      userName={user.name}
      clientCode={clientProfile.clientCode}
      isDemoData={clientProfile.isDemoData}
    >
      <div className="space-y-6">
        <div className="border-b border-black/15 pb-6">
          <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
            Monthly, Weekly & List Views
          </p>
          <h1 className="mt-2 font-serif text-4xl text-obsidian">Hearing Calendar</h1>
        </div>
        <HearingCalendarClient hearings={hearings} />
      </div>
    </PortalShell>
  );
}
