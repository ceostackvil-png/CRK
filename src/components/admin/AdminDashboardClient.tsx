'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Scale,
  FileEdit,
  Briefcase,
  Settings,
  ShieldAlert,
  LogOut,
  CheckCircle2,
  Eye,
  Send,
} from 'lucide-react';
import { CrkMonogram } from '@/components/brand/CrkMonogram';

type AdminTab =
  | 'overview'
  | 'chambers'
  | 'advocates'
  | 'practices'
  | 'journal'
  | 'cases'
  | 'messages'
  | 'users'
  | 'audit';

interface AdminOverviewData {
  role: string;
  config: Record<string, unknown> | null;
  advocates: Array<Record<string, unknown>>;
  practiceAreas: Array<Record<string, unknown>>;
  articles: Array<Record<string, unknown>>;
  resources: Array<Record<string, unknown>>;
  clients: Array<Record<string, unknown>>;
  cases: Array<Record<string, unknown>>;
  hearings: Array<Record<string, unknown>>;
  documents: Array<Record<string, unknown>>;
  users: Array<Record<string, unknown>>;
  auditLogs: Array<Record<string, unknown>>;
}

export function AdminDashboardClient({
  userName,
  userRole,
}: {
  userName: string;
  userRole: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Editable states
  const [selectedArticleId, setSelectedArticleId] = useState<string>('');
  const [articleForm, setArticleForm] = useState({
    titleEn: '',
    titleTe: '',
    category: 'Civil Procedure',
    excerptEn: '',
    excerptTe: '',
    contentEn: '',
    contentTe: '',
    seoTitleEn: '',
    seoDescEn: '',
    isFeatured: false,
    publicationStatus: 'DRAFT',
  });
  const [articlePreviewOpen, setArticlePreviewOpen] = useState(false);

  const [configForm, setConfigForm] = useState({
    officeAddressEn: '',
    officeAddressTe: '',
    telephone: '',
    email: '',
    officeHoursEn: '',
    officeHoursTe: '',
    mapEmbedUrl: '',
    mapApproved: false,
    disclaimerEn: '',
    disclaimerTe: '',
    complianceStatus: 'APPROVED',
  });

  const [caseUpdateForm, setCaseUpdateForm] = useState({
    caseId: '',
    title: '',
    description: '',
    nextStatus: 'HEARING_SCHEDULED',
  });

  const [hearingForm, setHearingForm] = useState({
    caseId: '',
    hearingDate: '',
    courtRoom: '',
    bench: '',
    purpose: '',
  });

  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CLIENT',
    organizationName: '',
  });

  const [threads, setThreads] = useState<
    Array<{
      id: string;
      subject: string;
      client: { user: { name: string } };
      messages: Array<{ id: string; body: string; createdAt: string; sender?: { name: string } }>;
    }>
  >([]);
  const [staffReply, setStaffReply] = useState<Record<string, string>>({});

  const loadAll = async () => {
    const [ovRes, msgRes] = await Promise.all([
      fetch('/api/admin/overview'),
      fetch('/api/messages'),
    ]);
    if (ovRes.ok) {
      const ov = (await ovRes.json()) as AdminOverviewData;
      setData(ov);
      if (ov.config) {
        setConfigForm({
          officeAddressEn: String(ov.config.officeAddressEn || ''),
          officeAddressTe: String(ov.config.officeAddressTe || ''),
          telephone: String(ov.config.telephone || ''),
          email: String(ov.config.email || ''),
          officeHoursEn: String(ov.config.officeHoursEn || ''),
          officeHoursTe: String(ov.config.officeHoursTe || ''),
          mapEmbedUrl: String(ov.config.mapEmbedUrl || ''),
          mapApproved: Boolean(ov.config.mapApproved),
          disclaimerEn: String(ov.config.disclaimerEn || ''),
          disclaimerTe: String(ov.config.disclaimerTe || ''),
          complianceStatus: String(ov.config.complianceStatus || 'DRAFT'),
        });
      }
      if (ov.articles.length > 0 && !selectedArticleId) {
        selectArticle(ov.articles[0]);
      }
      if (ov.cases.length > 0 && !caseUpdateForm.caseId) {
        const firstId = String(ov.cases[0].id);
        setCaseUpdateForm((p) => ({ ...p, caseId: firstId }));
        setHearingForm((p) => ({ ...p, caseId: firstId }));
      }
    }
    if (msgRes.ok) {
      const m = await msgRes.json();
      setThreads(m.threads || []);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectArticle = (art: Record<string, unknown>) => {
    setSelectedArticleId(String(art.id));
    setArticleForm({
      titleEn: String(art.titleEn || ''),
      titleTe: String(art.titleTe || ''),
      category: String(art.category || ''),
      excerptEn: String(art.excerptEn || ''),
      excerptTe: String(art.excerptTe || ''),
      contentEn: String(art.contentEn || ''),
      contentTe: String(art.contentTe || ''),
      seoTitleEn: String(art.seoTitleEn || ''),
      seoDescEn: String(art.seoDescEn || ''),
      isFeatured: Boolean(art.isFeatured),
      publicationStatus: String(art.publicationStatus || 'DRAFT'),
    });
  };

  const runCmsAction = async (action: string, payload: Record<string, unknown>) => {
    setStatusBanner('');
    setErrorBanner('');
    const res = await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorBanner(json.error || 'Operation failed.');
      return false;
    }
    setStatusBanner(`Action "${action}" saved and audited.`);
    await loadAll();
    return true;
  };

  const insertRichSnippet = (snippet: string) => {
    setArticleForm((p) => ({ ...p, contentEn: `${p.contentEn}\n\n${snippet}` }));
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const canApproveCompliance = ['SUPER_ADMIN', 'ADVOCATE'].includes(userRole);

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'chambers', label: 'Chambers & SEO', icon: Settings },
    { id: 'advocates', label: 'Advocates', icon: Users },
    { id: 'practices', label: 'Practice Areas (14)', icon: Scale },
    { id: 'journal', label: 'Legal Journal CMS', icon: FileEdit },
    { id: 'cases', label: 'Cases & Calendar', icon: Briefcase },
    { id: 'messages', label: 'Client Messages', icon: Send },
    { id: 'users', label: 'Users & Roles', icon: Users },
    { id: 'audit', label: 'Audit Logs', icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen bg-pearl text-deepblack flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="lg:w-72 bg-obsidian text-white p-6 flex flex-col justify-between shrink-0 border-r border-white/10">
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <CrkMonogram size={34} />
            <div>
              <p className="font-serif text-lg">CRK ADMIN CMS</p>
              <p className="font-mono text-[10px] text-softlavender">{userRole}</p>
            </div>
          </div>

          <div className="mt-4 border border-white/10 bg-deepblack p-3.5 text-xs">
            <p className="text-mutedgrey">Signed in as</p>
            <p className="mt-0.5 font-medium text-white truncate">{userName}</p>
          </div>

          <nav className="mt-5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs uppercase tracking-widecaps transition-colors ${
                    tab === item.id
                      ? 'bg-royalpurple text-white font-semibold'
                      : 'text-white/75 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-4 mt-6">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 border border-white/20 px-4 py-2.5 text-xs uppercase tracking-widecaps text-white/80 hover:border-royalpurple"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
          <Link href="/" className="block text-center text-[11px] text-mutedgrey hover:text-white">
            View Public Website →
          </Link>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 space-y-6 overflow-x-hidden">
        {statusBanner && (
          <div className="flex items-center gap-2 border border-royalpurple/40 bg-white px-4 py-3 text-xs text-obsidian">
            <CheckCircle2 className="h-4 w-4 text-royalpurple" />
            <span>{statusBanner}</span>
          </div>
        )}
        {errorBanner && (
          <div className="border border-red-500/40 bg-red-50 px-4 py-3 text-xs text-red-900">
            {errorBanner}
          </div>
        )}

        {!data ? (
          <p className="text-sm text-deepblack/60">Loading chambers database...</p>
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-6">
                <h1 className="font-serif text-4xl text-obsidian">
                  Chambers Administration Overview
                </h1>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border border-black/15 bg-white p-6">
                    <p className="text-[11px] uppercase tracking-widecaps text-deepblack/60">
                      Practice Areas Verified
                    </p>
                    <p className="mt-2 font-serif text-4xl text-obsidian">
                      {data.practiceAreas.filter((p) => p.publicationStatus === 'APPROVED').length} / {data.practiceAreas.length}
                    </p>
                  </div>
                  <div className="border border-black/15 bg-white p-6">
                    <p className="text-[11px] uppercase tracking-widecaps text-deepblack/60">
                      Legal Journal Published
                    </p>
                    <p className="mt-2 font-serif text-4xl text-obsidian">
                      {data.articles.filter((a) => a.publicationStatus === 'APPROVED').length} / {data.articles.length}
                    </p>
                  </div>
                  <div className="border border-black/15 bg-white p-6">
                    <p className="text-[11px] uppercase tracking-widecaps text-deepblack/60">
                      Active Private Cases
                    </p>
                    <p className="mt-2 font-serif text-4xl text-obsidian">{data.cases.length}</p>
                  </div>
                  <div className="border border-black/15 bg-white p-6">
                    <p className="text-[11px] uppercase tracking-widecaps text-deepblack/60">
                      Upcoming Hearings
                    </p>
                    <p className="mt-2 font-serif text-4xl text-obsidian">{data.hearings.length}</p>
                  </div>
                </div>

                <div className="border border-black/15 bg-white p-6 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widecaps text-royalpurple">
                    Bar Council of India Rule 36 Compliance Workflow
                  </p>
                  <p className="text-sm leading-relaxed text-deepblack/80">
                    All advocate particulars, practice areas, and Legal Journal drafts remain isolated from public display until explicitly marked <strong>APPROVED</strong> by an authorised Advocate or Super Admin.
                  </p>
                </div>
              </div>
            )}

            {tab === 'chambers' && (
              <div className="border border-black/15 bg-white p-6 space-y-5">
                <h1 className="font-serif text-3xl text-obsidian">
                  Chambers Contact, Bilingual Config & Compliance Settings
                </h1>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-[11px] uppercase tracking-widecaps text-deepblack/60 mb-1">
                      Office Address (English)
                    </label>
                    <textarea
                      rows={2}
                      value={configForm.officeAddressEn}
                      onChange={(e) => setConfigForm({ ...configForm, officeAddressEn: e.target.value })}
                      className="w-full border border-black/20 p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-widecaps text-deepblack/60 mb-1">
                      Office Address (తెలుగు)
                    </label>
                    <textarea
                      rows={2}
                      value={configForm.officeAddressTe}
                      onChange={(e) => setConfigForm({ ...configForm, officeAddressTe: e.target.value })}
                      className="w-full border border-black/20 p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-widecaps text-deepblack/60 mb-1">
                      Telephone
                    </label>
                    <input
                      type="text"
                      value={configForm.telephone}
                      onChange={(e) => setConfigForm({ ...configForm, telephone: e.target.value })}
                      className="w-full border border-black/20 p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-widecaps text-deepblack/60 mb-1">
                      Official Email
                    </label>
                    <input
                      type="email"
                      value={configForm.email}
                      onChange={(e) => setConfigForm({ ...configForm, email: e.target.value })}
                      className="w-full border border-black/20 p-3 text-sm"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={configForm.mapApproved}
                    onChange={(e) => setConfigForm({ ...configForm, mapApproved: e.target.checked })}
                  />
                  <span>Approve Public Map Display (Compliance Checked)</span>
                </label>
                <button
                  type="button"
                  onClick={() => runCmsAction('updateConfig', configForm)}
                  className="bg-obsidian px-6 py-3 text-xs font-semibold uppercase tracking-widecaps text-white hover:bg-royalpurple"
                >
                  Save Chambers Configuration
                </button>
              </div>
            )}

            {tab === 'advocates' && (
              <div className="space-y-6">
                <h1 className="font-serif text-3xl text-obsidian">Advocate Management</h1>
                {data.advocates.map((adv) => (
                  <div key={String(adv.id)} className="border border-black/15 bg-white p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-serif text-2xl text-obsidian">{String(adv.fullNameEn)}</p>
                        <p className="text-xs text-deepblack/65">
                          Enrolment: {String(adv.enrolmentNumber)} · Status: {String(adv.publicationStatus)}
                        </p>
                      </div>
                      {canApproveCompliance && (
                        <button
                          type="button"
                          onClick={() =>
                            runCmsAction('updateAdvocate', {
                              ...adv,
                              publicationStatus:
                                adv.publicationStatus === 'APPROVED' ? 'PENDING_REVIEW' : 'APPROVED',
                            })
                          }
                          className="border border-royalpurple px-4 py-2 text-xs uppercase tracking-widecaps text-royalpurple hover:bg-royalpurple hover:text-white"
                        >
                          {adv.publicationStatus === 'APPROVED' ? 'Unpublish' : 'Approve & Publish'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'practices' && (
              <div className="space-y-4">
                <h1 className="font-serif text-3xl text-obsidian">
                  Configurable Practice Areas (14 Categories)
                </h1>
                <div className="border border-black/15 bg-white divide-y divide-black/10">
                  {data.practiceAreas.map((area) => {
                    const isPublished =
                      area.publicationStatus === 'APPROVED' && Boolean(area.isVerifiedPractice);
                    return (
                      <div
                        key={String(area.id)}
                        className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-mono text-xs text-royalpurple">{String(area.code)}</p>
                          <p className="font-serif text-xl text-obsidian">{String(area.titleEn)}</p>
                          <p className="text-xs text-deepblack/65">{String(area.titleTe)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 text-[10px] uppercase tracking-widecaps ${
                              isPublished
                                ? 'bg-royalpurple text-white'
                                : 'border border-black/20 text-deepblack/70'
                            }`}
                          >
                            {isPublished ? 'Published (Verified)' : String(area.publicationStatus)}
                          </span>
                          {canApproveCompliance && (
                            <button
                              type="button"
                              onClick={() =>
                                runCmsAction('updatePracticeArea', {
                                  id: area.id,
                                  isVerifiedPractice: !isPublished,
                                  publicationStatus: isPublished ? 'DRAFT' : 'APPROVED',
                                })
                              }
                              className="border border-obsidian px-4 py-2 text-xs uppercase tracking-widecaps hover:bg-obsidian hover:text-white"
                            >
                              {isPublished ? 'Set Draft' : 'Verify & Publish'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'journal' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4 border border-black/15 bg-white divide-y divide-black/10 max-h-[75vh] overflow-y-auto">
                  <div className="p-4 bg-obsidian text-white text-xs uppercase tracking-widecaps">
                    15 Legal Journal Templates
                  </div>
                  {data.articles.map((art) => (
                    <button
                      key={String(art.id)}
                      type="button"
                      onClick={() => selectArticle(art)}
                      className={`w-full p-4 text-left ${
                        selectedArticleId === String(art.id)
                          ? 'bg-pearl border-l-4 border-l-royalpurple'
                          : 'hover:bg-pearl/50'
                      }`}
                    >
                      <span className="text-[10px] uppercase tracking-widecaps text-royalpurple">
                        {String(art.publicationStatus)} · {String(art.category)}
                      </span>
                      <p className="mt-1 text-sm font-medium text-obsidian">
                        {String(art.titleEn)}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-8 border border-black/15 bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
                    <h2 className="font-serif text-2xl text-obsidian">
                      Bilingual Editorial & Citation Editor
                    </h2>
                    <button
                      type="button"
                      onClick={() => setArticlePreviewOpen(true)}
                      className="inline-flex items-center gap-1.5 border border-black/20 px-3 py-1.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => insertRichSnippet('## Statutory Section Heading')}
                      className="border border-black/15 px-3 py-1 text-xs"
                    >
                      + H2 Heading
                    </button>
                    <button
                      type="button"
                      onClick={() => insertRichSnippet('> Official Citation: [Act / Section / Judgment]')}
                      className="border border-black/15 px-3 py-1 text-xs"
                    >
                      + Legal Citation
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertRichSnippet('| Provision | Jurisdiction | Timeline |\n| --- | --- | --- |\n| Item | Court | Period |')
                      }
                      className="border border-black/15 px-3 py-1 text-xs"
                    >
                      + Table
                    </button>
                  </div>

                  <input
                    type="text"
                    value={articleForm.titleEn}
                    onChange={(e) => setArticleForm({ ...articleForm, titleEn: e.target.value })}
                    placeholder="Title (English)"
                    className="w-full border border-black/20 p-3 text-sm font-medium"
                  />
                  <input
                    type="text"
                    value={articleForm.titleTe}
                    onChange={(e) => setArticleForm({ ...articleForm, titleTe: e.target.value })}
                    placeholder="Title (తెలుగు)"
                    className="w-full border border-black/20 p-3 text-sm"
                  />
                  <textarea
                    rows={8}
                    value={articleForm.contentEn}
                    onChange={(e) => setArticleForm({ ...articleForm, contentEn: e.target.value })}
                    placeholder="Article body (English)"
                    className="w-full border border-black/20 p-3 font-mono text-xs"
                  />
                  <textarea
                    rows={5}
                    value={articleForm.contentTe}
                    onChange={(e) => setArticleForm({ ...articleForm, contentTe: e.target.value })}
                    placeholder="Article body (తెలుగు)"
                    className="w-full border border-black/20 p-3 text-xs"
                  />

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        runCmsAction('saveArticle', {
                          id: selectedArticleId,
                          ...articleForm,
                          publicationStatus: 'DRAFT',
                        })
                      }
                      className="border border-obsidian px-5 py-2.5 text-xs uppercase tracking-widecaps"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runCmsAction('saveArticle', {
                          id: selectedArticleId,
                          ...articleForm,
                          publicationStatus: 'PENDING_REVIEW',
                        })
                      }
                      className="border border-royalpurple px-5 py-2.5 text-xs uppercase tracking-widecaps text-royalpurple"
                    >
                      Submit for Advocate Review
                    </button>
                    {canApproveCompliance && (
                      <button
                        type="button"
                        onClick={() =>
                          runCmsAction('saveArticle', {
                            id: selectedArticleId,
                            ...articleForm,
                            publicationStatus: 'APPROVED',
                          })
                        }
                        className="bg-royalpurple px-5 py-2.5 text-xs font-semibold uppercase tracking-widecaps text-white"
                      >
                        Approve & Publish Publicly
                      </button>
                    )}
                  </div>
                </div>

                {articlePreviewOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4">
                    <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto bg-white p-8 space-y-4">
                      <div className="flex justify-between border-b border-black/15 pb-3">
                        <span className="text-xs uppercase tracking-widecaps text-royalpurple">
                          Editorial Preview ({articleForm.publicationStatus})
                        </span>
                        <button
                          type="button"
                          onClick={() => setArticlePreviewOpen(false)}
                          className="text-xs underline"
                        >
                          Close
                        </button>
                      </div>
                      <h3 className="font-serif text-3xl text-obsidian">{articleForm.titleEn}</h3>
                      <p className="text-sm text-deepblack/70">{articleForm.titleTe}</p>
                      <div className="whitespace-pre-line text-sm leading-relaxed text-deepblack">
                        {articleForm.contentEn}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'cases' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="border border-black/15 bg-white p-6 space-y-4">
                  <h2 className="font-serif text-2xl text-obsidian">
                    Publish Verified Case Update
                  </h2>
                  <select
                    value={caseUpdateForm.caseId}
                    onChange={(e) => setCaseUpdateForm({ ...caseUpdateForm, caseId: e.target.value })}
                    className="w-full border border-black/20 p-3 text-sm bg-white"
                  >
                    {data.cases.map((c) => (
                      <option key={String(c.id)} value={String(c.id)}>
                        {String(c.caseReference)} — {String(c.caseTitle)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Update Title"
                    value={caseUpdateForm.title}
                    onChange={(e) => setCaseUpdateForm({ ...caseUpdateForm, title: e.target.value })}
                    className="w-full border border-black/20 p-3 text-sm"
                  />
                  <textarea
                    rows={3}
                    placeholder="Verified description for client timeline..."
                    value={caseUpdateForm.description}
                    onChange={(e) =>
                      setCaseUpdateForm({ ...caseUpdateForm, description: e.target.value })
                    }
                    className="w-full border border-black/20 p-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => runCmsAction('createCaseUpdate', caseUpdateForm)}
                    className="bg-obsidian px-5 py-3 text-xs font-semibold uppercase tracking-widecaps text-white hover:bg-royalpurple"
                  >
                    Verify & Notify Client
                  </button>
                </div>

                <div className="border border-black/15 bg-white p-6 space-y-4">
                  <h2 className="font-serif text-2xl text-obsidian">
                    Schedule Hearing & Reminder
                  </h2>
                  <select
                    value={hearingForm.caseId}
                    onChange={(e) => setHearingForm({ ...hearingForm, caseId: e.target.value })}
                    className="w-full border border-black/20 p-3 text-sm bg-white"
                  >
                    {data.cases.map((c) => (
                      <option key={String(c.id)} value={String(c.id)}>
                        {String(c.caseReference)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="datetime-local"
                    value={hearingForm.hearingDate}
                    onChange={(e) => setHearingForm({ ...hearingForm, hearingDate: e.target.value })}
                    className="w-full border border-black/20 p-3 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Court Room / Hall"
                    value={hearingForm.courtRoom}
                    onChange={(e) => setHearingForm({ ...hearingForm, courtRoom: e.target.value })}
                    className="w-full border border-black/20 p-3 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Hearing Purpose"
                    value={hearingForm.purpose}
                    onChange={(e) => setHearingForm({ ...hearingForm, purpose: e.target.value })}
                    className="w-full border border-black/20 p-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => runCmsAction('scheduleHearing', hearingForm)}
                    className="bg-royalpurple px-5 py-3 text-xs font-semibold uppercase tracking-widecaps text-white hover:bg-deepviolet"
                  >
                    Schedule Hearing
                  </button>
                </div>
              </div>
            )}

            {tab === 'messages' && (
              <div className="space-y-4">
                <h1 className="font-serif text-3xl text-obsidian">
                  Client Communications Desk
                </h1>
                {threads.map((t) => (
                  <div key={t.id} className="border border-black/15 bg-white p-6 space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-widecaps text-royalpurple">
                        Client: {t.client?.user?.name}
                      </p>
                      <h2 className="font-serif text-2xl text-obsidian">{t.subject}</h2>
                    </div>
                    <div className="space-y-2 border-y border-black/10 py-3">
                      {t.messages.map((m) => (
                        <div key={m.id} className="text-sm">
                          <strong className="text-obsidian">{m.sender?.name || 'User'}:</strong>{' '}
                          <span className="text-deepblack/80">{m.body}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Reply to client..."
                        value={staffReply[t.id] || ''}
                        onChange={(e) =>
                          setStaffReply((p) => ({ ...p, [t.id]: e.target.value }))
                        }
                        className="flex-1 border border-black/20 px-4 py-2.5 text-sm"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const body = staffReply[t.id];
                          if (!body?.trim()) return;
                          await fetch('/api/messages', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ threadId: t.id, body }),
                          });
                          setStaffReply((p) => ({ ...p, [t.id]: '' }));
                          await loadAll();
                        }}
                        className="bg-obsidian px-5 py-2.5 text-xs uppercase tracking-widecaps text-white"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'users' && (
              <div className="space-y-6">
                <h1 className="font-serif text-3xl text-obsidian">
                  User & Role Management (RBAC)
                </h1>
                {userRole === 'SUPER_ADMIN' ? (
                  <>
                    <div className="border border-black/15 bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-5">
                      <input
                        type="text"
                        placeholder="Full Name"
                        value={newUserForm.name}
                        onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                        className="border border-black/20 p-2.5 text-sm"
                      />
                      <input
                        type="email"
                        placeholder="Email"
                        value={newUserForm.email}
                        onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                        className="border border-black/20 p-2.5 text-sm"
                      />
                      <input
                        type="password"
                        placeholder="Initial Password"
                        value={newUserForm.password}
                        onChange={(e) =>
                          setNewUserForm({ ...newUserForm, password: e.target.value })
                        }
                        className="border border-black/20 p-2.5 text-sm"
                      />
                      <select
                        value={newUserForm.role}
                        onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                        className="border border-black/20 p-2.5 text-sm bg-white"
                      >
                        <option value="CLIENT">CLIENT</option>
                        <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
                        <option value="LEGAL_STAFF">LEGAL_STAFF</option>
                        <option value="ADVOCATE">ADVOCATE</option>
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => runCmsAction('createUser', newUserForm)}
                        className="bg-royalpurple px-4 py-2.5 text-xs uppercase tracking-widecaps text-white"
                      >
                        Create Account
                      </button>
                    </div>

                    <div className="border border-black/15 bg-white divide-y divide-black/10">
                      {data.users.map((u) => (
                        <div key={String(u.id)} className="flex items-center justify-between p-4 text-sm">
                          <div>
                            <p className="font-medium text-obsidian">{String(u.name)}</p>
                            <p className="text-xs text-deepblack/65">{String(u.email)}</p>
                          </div>
                          <span className="font-mono text-xs text-royalpurple">
                            {String(u.role)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="border border-black/15 bg-white p-6 text-sm text-deepblack/70">
                    Strict RBAC boundary: User & Role creation is restricted to Super Administrators.
                  </p>
                )}
              </div>
            )}

            {tab === 'audit' && (
              <div className="space-y-4">
                <h1 className="font-serif text-3xl text-obsidian">Security & Compliance Audit Logs</h1>
                <div className="border border-black/15 bg-white divide-y divide-black/10">
                  {data.auditLogs.map((log) => (
                    <div key={String(log.id)} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 text-xs">
                      <div>
                        <span className="font-mono font-semibold text-royalpurple">
                          {String(log.action)}
                        </span>{' '}
                        <span className="text-deepblack/70">
                          on {String(log.resourceType)} {log.resourceId ? `(${String(log.resourceId)})` : ''}
                        </span>
                      </div>
                      <div className="font-mono text-deepblack/55">
                        {new Date(String(log.createdAt)).toLocaleString('en-IN')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
