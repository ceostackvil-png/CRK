import type { Metadata } from 'next';
import { PortalShell } from '@/components/portal/PortalShell';
import { SecureMessagesClient } from '@/components/portal/SecureMessagesClient';
import { requireClientPortalContext } from '@/lib/client-portal-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Secure Messaging | Client Portal',
  robots: { index: false, follow: false },
};

export default async function ClientMessagesPage() {
  const { user, clientProfile, threads } = await requireClientPortalContext();

  const serialized = threads.map((t) => ({
    id: t.id,
    subject: t.subject,
    caseReference: t.case?.caseReference || null,
    messages: t.messages.map((m) => ({
      id: m.id,
      body: m.body,
      createdAt: m.createdAt.toISOString(),
      senderName: m.sender?.name || 'Chambers Staff',
      senderRole: m.sender?.role || 'LEGAL_STAFF',
    })),
  }));

  return (
    <PortalShell
      userName={user.name}
      clientCode={clientProfile.clientCode}
      isDemoData={clientProfile.isDemoData}
    >
      <div className="space-y-6">
        <div className="border-b border-black/15 pb-6">
          <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
            Confidential Chambers Correspondence
          </p>
          <h1 className="mt-2 font-serif text-4xl text-obsidian">Secure Messaging</h1>
        </div>
        <SecureMessagesClient initialThreads={serialized} />
      </div>
    </PortalShell>
  );
}
