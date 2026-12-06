import type { Metadata } from 'next';
import { PortalShell } from '@/components/portal/PortalShell';
import { ClientSettingsClient } from '@/components/portal/ClientSettingsClient';
import { requireClientPortalContext } from '@/lib/client-portal-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Security & Settings | Client Portal',
  robots: { index: false, follow: false },
};

export default async function ClientSettingsPage() {
  const { user, clientProfile } = await requireClientPortalContext();

  return (
    <PortalShell
      userName={user.name}
      clientCode={clientProfile.clientCode}
      isDemoData={clientProfile.isDemoData}
    >
      <div className="space-y-6">
        <div className="border-b border-black/15 pb-6">
          <p className="text-[11px] uppercase tracking-widecaps text-royalpurple font-semibold">
            Account Security & MFA
          </p>
          <h1 className="mt-2 font-serif text-4xl text-obsidian">Security & Settings</h1>
        </div>
        <ClientSettingsClient
          initialPhone={user.phone || ''}
          initialMfaEnabled={user.mfaEnabled}
        />
      </div>
    </PortalShell>
  );
}
