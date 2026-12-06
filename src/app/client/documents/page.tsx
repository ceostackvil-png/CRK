import type { Metadata } from 'next';
import { PortalShell } from '@/components/portal/PortalShell';
import { DocumentVaultClient } from '@/components/portal/DocumentVaultClient';
import { requireClientPortalContext } from '@/lib/client-portal-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Document Vault | Client Portal',
  robots: { index: false, follow: false },
};

export default async function ClientDocumentsPage() {
  const { user, clientProfile, cases } = await requireClientPortalContext();

  const docs = cases.flatMap((c) =>
    c.documents.map((d) => ({
      id: d.id,
      caseId: c.id,
      caseReference: c.caseReference,
      title: d.title,
      category: d.category,
      mimeType: d.mimeType,
      fileSize: d.fileSize,
      currentVersion: d.currentVersion,
      updatedAt: d.updatedAt.toISOString(),
      versions: d.versions.map((v) => ({
        versionNumber: v.versionNumber,
        fileSize: v.fileSize,
        checksumSha256: v.checksumSha256,
        changeNote: v.changeNote,
        createdAt: v.createdAt.toISOString(),
      })),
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
            Encrypted Storage · Expiring Signed URLs
          </p>
          <h1 className="mt-2 font-serif text-4xl text-obsidian">Document Vault</h1>
        </div>
        <DocumentVaultClient
          initialDocs={docs}
          cases={cases.map((c) => ({
            id: c.id,
            caseReference: c.caseReference,
            caseTitle: c.caseTitle,
          }))}
        />
      </div>
    </PortalShell>
  );
}
