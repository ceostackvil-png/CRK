'use client';

import { useState } from 'react';
import { Upload, Download, Eye, History, X, FileText } from 'lucide-react';

export interface VaultDocument {
  id: string;
  caseId: string;
  caseReference: string;
  title: string;
  category: string;
  mimeType: string;
  fileSize: number;
  currentVersion: number;
  updatedAt: string;
  versions: Array<{
    versionNumber: number;
    fileSize: number;
    checksumSha256: string;
    changeNote: string | null;
    createdAt: string;
  }>;
}

export function DocumentVaultClient({
  initialDocs,
  cases,
}: {
  initialDocs: VaultDocument[];
  cases: Array<{ id: string; caseReference: string; caseTitle: string }>;
}) {
  const [docs, setDocs] = useState<VaultDocument[]>(initialDocs);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [uploading, setUploading] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState(cases[0]?.id || '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('PLEADING');
  const [file, setFile] = useState<File | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    url: string;
    mimeType: string;
    expiresAt: string;
  } | null>(null);
  const [historyDoc, setHistoryDoc] = useState<VaultDocument | null>(null);
  const [message, setMessage] = useState('');

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedCaseId) return;
    setUploading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('caseId', selectedCaseId);
    formData.append('title', title || file.name);
    formData.append('category', category);

    const res = await fetch('/api/documents/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (res.ok && data.document) {
      const targetCase = cases.find((c) => c.id === selectedCaseId);
      setDocs((prev) => [
        {
          id: data.document.id,
          caseId: selectedCaseId,
          caseReference: targetCase?.caseReference || '',
          title: data.document.title,
          category: data.document.category,
          mimeType: data.document.mimeType,
          fileSize: data.document.fileSize,
          currentVersion: data.document.currentVersion,
          updatedAt: data.document.updatedAt,
          versions: data.document.versions || [],
        },
        ...prev,
      ]);
      setTitle('');
      setFile(null);
      setMessage('Document encrypted and stored in private vault.');
    } else {
      setMessage(data.error || 'Upload failed.');
    }
    setUploading(false);
  };

  const requestSignedUrl = async (documentId: string, versionNumber?: number) => {
    const res = await fetch('/api/documents/sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentId, versionNumber }),
    });
    if (!res.ok) return null;
    return (await res.json()) as { url: string; expiresAt: string };
  };

  const handleDownload = async (docId: string, versionNumber?: number) => {
    const signed = await requestSignedUrl(docId, versionNumber);
    if (signed) {
      window.open(signed.url, '_blank', 'noopener');
    }
  };

  const handlePreview = async (doc: VaultDocument) => {
    const signed = await requestSignedUrl(doc.id, doc.currentVersion);
    if (signed) {
      setPreviewDoc({
        title: doc.title,
        url: `${signed.url}&preview=1`,
        mimeType: doc.mimeType,
        expiresAt: signed.expiresAt,
      });
    }
  };

  const filtered = docs.filter(
    (d) => categoryFilter === 'ALL' || d.category === categoryFilter
  );

  return (
    <div className="space-y-8">
      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="border border-black/15 bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-black/10 pb-3">
          <h2 className="font-serif text-2xl text-obsidian">
            Secure Document Upload
          </h2>
          <span className="text-[11px] uppercase tracking-widecaps text-royalpurple">
            Private Vault · Max 20 MB
          </span>
        </div>

        {message && (
          <p className="border border-royalpurple/40 bg-pearl px-4 py-2 text-xs text-obsidian">
            {message}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="border border-black/20 px-3 py-2.5 text-sm bg-white"
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.caseReference}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-black/20 px-3 py-2.5 text-sm bg-white"
          >
            <option value="PLEADING">Pleading</option>
            <option value="ORDER">Court Order</option>
            <option value="EVIDENCE">Evidence</option>
            <option value="CORRESPONDENCE">Correspondence</option>
            <option value="NOTICE">Legal Notice</option>
            <option value="CONTRACT">Contract / Deed</option>
            <option value="OTHER">Other</option>
          </select>

          <input
            type="text"
            placeholder="Document Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-black/20 px-3 py-2.5 text-sm"
          />

          <input
            type="file"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="border border-black/20 px-3 py-2 text-xs file:mr-3 file:border-0 file:bg-obsidian file:px-3 file:py-1.5 file:text-xs file:text-white"
          />
        </div>

        <button
          type="submit"
          disabled={uploading || !file}
          className="inline-flex items-center gap-2 bg-royalpurple px-6 py-3 text-xs font-semibold uppercase tracking-widecaps text-white hover:bg-deepviolet disabled:opacity-50"
        >
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Encrypting & Uploading...' : 'Upload to Private Vault'}</span>
        </button>
      </form>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'PLEADING', 'ORDER', 'EVIDENCE', 'CORRESPONDENCE', 'NOTICE', 'CONTRACT', 'OTHER'].map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 text-[11px] uppercase tracking-widecaps ${
                categoryFilter === cat
                  ? 'bg-obsidian text-white'
                  : 'border border-black/15 bg-white text-deepblack/70 hover:border-royalpurple'
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {/* Document Table */}
      <div className="border border-black/15 bg-white divide-y divide-black/10">
        {filtered.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center"
          >
            <div className="flex items-start gap-4">
              <FileText className="h-5 w-5 text-royalpurple mt-1 shrink-0" />
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-widecaps text-deepblack/60">
                  <span className="font-mono text-royalpurple">{doc.caseReference}</span>
                  <span>· {doc.category}</span>
                  <span>· v{doc.currentVersion}</span>
                  <span>· {(doc.fileSize / 1024).toFixed(1)} KB</span>
                </div>
                <p className="mt-1 font-medium text-obsidian">{doc.title}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handlePreview(doc)}
                className="inline-flex items-center gap-1.5 border border-black/20 px-3 py-2 text-xs text-obsidian hover:border-royalpurple"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload(doc.id)}
                className="inline-flex items-center gap-1.5 bg-obsidian px-3.5 py-2 text-xs text-white hover:bg-royalpurple"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Signed Download</span>
              </button>
              <button
                type="button"
                onClick={() => setHistoryDoc(doc)}
                className="inline-flex items-center gap-1.5 border border-black/20 px-3 py-2 text-xs text-obsidian hover:border-royalpurple"
              >
                <History className="h-3.5 w-3.5" />
                <span>Versions ({doc.versions.length})</span>
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="p-8 text-sm text-deepblack/60">No documents in this category.</p>
        )}
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4">
          <div className="w-full max-w-4xl bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black/15 pb-3">
              <div>
                <h3 className="font-serif text-xl text-obsidian">{previewDoc.title}</h3>
                <p className="text-[11px] text-deepblack/60">
                  Expiring signed link valid until{' '}
                  {new Date(previewDoc.expiresAt).toLocaleTimeString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="border border-black/20 p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title={previewDoc.title}
              src={previewDoc.url}
              className="h-[65vh] w-full border border-black/10 bg-pearl"
            />
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {historyDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4">
          <div className="w-full max-w-2xl bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black/15 pb-3">
              <h3 className="font-serif text-2xl text-obsidian">
                Version History — {historyDoc.title}
              </h3>
              <button
                type="button"
                onClick={() => setHistoryDoc(null)}
                className="border border-black/20 p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="divide-y divide-black/10">
              {historyDoc.versions.map((v) => (
                <div key={v.versionNumber} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-obsidian">
                      Version {v.versionNumber}
                    </p>
                    <p className="text-xs text-deepblack/65">
                      {v.changeNote || 'Uploaded'} · SHA-256: {v.checksumSha256.slice(0, 14)}…
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownload(historyDoc.id, v.versionNumber)}
                    className="border border-obsidian px-3 py-1.5 text-xs hover:bg-obsidian hover:text-white"
                  >
                    Download v{v.versionNumber}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
