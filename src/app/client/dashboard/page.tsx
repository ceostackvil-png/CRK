import Link from 'next/link';
import type { Metadata } from 'next';
import { Briefcase, CalendarDays, FolderLock, MessageSquareLock, Bell } from 'lucide-react';
import { PortalShell } from '@/components/portal/PortalShell';
import { requireClientPortalContext } from '@/lib/client-portal-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Client Dashboard | CRK Law Chambers',
  robots: { index: false, follow: false },
};

export default async function ClientDashboardPage() {
  const { user, clientProfile, cases, notifications, threads } =
    await requireClientPortalContext();

  const upcomingHearings = cases
    .flatMap((c) =>
      c.hearings.map((h) => ({ ...h, caseReference: c.caseReference, caseTitle: c.caseTitle }))
    )
    .filter((h) => new Date(h.hearingDate) >= new Date())
    .sort((a, b) => new Date(a.hearingDate).getTime() - new Date(b.hearingDate).getTime());

  const recentUpdates = cases
    .flatMap((c) => c.updates.map((u) => ({ ...u, caseReference: c.caseReference })))
    .sort((a, b) => new Date(b.updateDate).getTime() - new Date(a.updateDate).getTime())
    .slice(0, 5);

  const totalDocuments = cases.reduce((acc, c) => acc + c.documents.length, 0);
  const unreadMessages = threads.reduce(
    (acc, t) => acc + t.messages.filter((m) => !m.isReadByClient).length,
    0
  );

  return (
    <PortalShell
      userName={user.name}
      clientCode={clientProfile.clientCode}
      isDemoData={clientProfile.isDemoData}
    >
      <div className="space-y-8">
        <div className="border-b border-black/15 pb-6">
          <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
            Private Client Dashboard
          </p>
          <h1 className="mt-2 font-serif text-4xl text-obsidian">
            Welcome, {user.name}
          </h1>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link href="/client/cases" className="border border-black/15 bg-white p-6 hover:border-royalpurple">
            <Briefcase className="h-5 w-5 text-royalpurple" />
            <p className="mt-4 font-serif text-4xl text-obsidian">{cases.length}</p>
            <p className="mt-1 text-xs uppercase tracking-widecaps text-deepblack/60">
              Assigned Cases
            </p>
          </Link>
          <Link href="/client/calendar" className="border border-black/15 bg-white p-6 hover:border-royalpurple">
            <CalendarDays className="h-5 w-5 text-royalpurple" />
            <p className="mt-4 font-serif text-4xl text-obsidian">{upcomingHearings.length}</p>
            <p className="mt-1 text-xs uppercase tracking-widecaps text-deepblack/60">
              Upcoming Hearings
            </p>
          </Link>
          <Link href="/client/documents" className="border border-black/15 bg-white p-6 hover:border-royalpurple">
            <FolderLock className="h-5 w-5 text-royalpurple" />
            <p className="mt-4 font-serif text-4xl text-obsidian">{totalDocuments}</p>
            <p className="mt-1 text-xs uppercase tracking-widecaps text-deepblack/60">
              Vault Documents
            </p>
          </Link>
          <Link href="/client/messages" className="border border-black/15 bg-white p-6 hover:border-royalpurple">
            <MessageSquareLock className="h-5 w-5 text-royalpurple" />
            <p className="mt-4 font-serif text-4xl text-obsidian">{unreadMessages}</p>
            <p className="mt-1 text-xs uppercase tracking-widecaps text-deepblack/60">
              Unread Communications
            </p>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Assigned Cases & Updates */}
          <div className="lg:col-span-7 space-y-6">
            <div className="border border-black/15 bg-white p-6">
              <div className="flex items-center justify-between border-b border-black/10 pb-3 mb-4">
                <h2 className="font-serif text-2xl text-obsidian">Verified Case Updates</h2>
                <Link href="/client/cases" className="text-xs uppercase tracking-widecaps text-royalpurple">
                  View All Cases →
                </Link>
              </div>
              <div className="divide-y divide-black/10">
                {recentUpdates.map((upd) => (
                  <div key={upd.id} className="py-4">
                    <div className="flex items-center justify-between text-[11px] text-deepblack/60">
                      <span className="font-mono text-royalpurple">{upd.caseReference}</span>
                      <span>{new Date(upd.updateDate).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p className="mt-1 font-medium text-obsidian">{upd.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-deepblack/75">
                      {upd.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Upcoming Hearings & Notifications */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-black/15 bg-white p-6">
              <h2 className="font-serif text-2xl text-obsidian border-b border-black/10 pb-3 mb-4">
                Next Hearing Dates
              </h2>
              <div className="space-y-4">
                {upcomingHearings.slice(0, 4).map((h) => (
                  <div key={h.id} className="border-l-2 border-royalpurple pl-4">
                    <p className="font-mono text-xs text-royalpurple">
                      {new Date(h.hearingDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {h.caseReference}
                    </p>
                    <p className="mt-1 text-sm font-medium text-obsidian">{h.purpose}</p>
                    <p className="text-xs text-deepblack/65">{h.courtRoom || ''}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-black/15 bg-white p-6">
              <div className="flex items-center gap-2 border-b border-black/10 pb-3 mb-4">
                <Bell className="h-4 w-4 text-royalpurple" />
                <h2 className="font-serif text-2xl text-obsidian">Notifications</h2>
              </div>
              <div className="space-y-3">
                {notifications.slice(0, 5).map((n) => (
                  <Link
                    key={n.id}
                    href={n.linkUrl || '/client/dashboard'}
                    className="block border border-black/10 p-3 hover:border-royalpurple"
                  >
                    <p className="text-xs font-semibold text-obsidian">{n.title}</p>
                    <p className="mt-1 text-xs text-deepblack/70">{n.body}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
