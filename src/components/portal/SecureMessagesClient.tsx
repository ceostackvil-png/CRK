'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

export interface ThreadItem {
  id: string;
  subject: string;
  caseReference: string | null;
  messages: Array<{
    id: string;
    body: string;
    createdAt: string;
    senderName: string;
    senderRole: string;
  }>;
}

export function SecureMessagesClient({
  initialThreads,
}: {
  initialThreads: ThreadItem[];
}) {
  const [threads, setThreads] = useState<ThreadItem[]>(initialThreads);
  const [activeId, setActiveId] = useState(initialThreads[0]?.id || '');
  const [reply, setReply] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newBody, setNewBody] = useState('');
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !reply.trim()) return;
    setSending(true);
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ threadId: activeThread.id, body: reply }),
    });
    if (res.ok) {
      const data = await res.json();
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: data.message.id,
                    body: data.message.body,
                    createdAt: data.message.createdAt,
                    senderName: 'You',
                    senderRole: 'CLIENT',
                  },
                ],
              }
            : t
        )
      );
      setReply('');
    }
    setSending(false);
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newBody.trim()) return;
    setSending(true);
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject: newSubject, body: newBody }),
    });
    if (res.ok) {
      const data = await res.json();
      const created: ThreadItem = {
        id: data.thread.id,
        subject: data.thread.subject,
        caseReference: null,
        messages: data.thread.messages.map((m: { id: string; body: string; createdAt: string }) => ({
          id: m.id,
          body: m.body,
          createdAt: m.createdAt,
          senderName: 'You',
          senderRole: 'CLIENT',
        })),
      };
      setThreads((prev) => [created, ...prev]);
      setActiveId(created.id);
      setNewSubject('');
      setNewBody('');
      setCreating(false);
    }
    setSending(false);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Thread List */}
      <div className="lg:col-span-4 border border-black/15 bg-white">
        <div className="flex items-center justify-between border-b border-black/10 p-4">
          <span className="text-xs font-semibold uppercase tracking-widecaps text-obsidian">
            Confidential Threads
          </span>
          <button
            type="button"
            onClick={() => setCreating((p) => !p)}
            className="bg-royalpurple px-3 py-1.5 text-[11px] uppercase tracking-widecaps text-white"
          >
            {creating ? 'Cancel' : 'New Message'}
          </button>
        </div>
        <div className="divide-y divide-black/10">
          {threads.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setCreating(false);
                setActiveId(t.id);
              }}
              className={`w-full p-4 text-left transition-colors ${
                t.id === activeThread?.id && !creating
                  ? 'bg-pearl border-l-4 border-l-royalpurple'
                  : 'hover:bg-pearl/60'
              }`}
            >
              {t.caseReference && (
                <p className="font-mono text-[10px] text-royalpurple">{t.caseReference}</p>
              )}
              <p className="mt-1 text-sm font-medium text-obsidian">{t.subject}</p>
              <p className="mt-1 text-xs text-deepblack/60">
                {t.messages.length} message(s)
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Pane */}
      <div className="lg:col-span-8 border border-black/15 bg-white p-6 flex flex-col justify-between min-h-[460px]">
        {creating ? (
          <form onSubmit={handleCreateThread} className="space-y-4">
            <h2 className="font-serif text-2xl text-obsidian">
              New Confidential Communication
            </h2>
            <input
              type="text"
              required
              placeholder="Subject"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="w-full border border-black/20 px-4 py-3 text-sm"
            />
            <textarea
              rows={6}
              required
              placeholder="Write your confidential inquiry to chambers staff..."
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              className="w-full border border-black/20 px-4 py-3 text-sm"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 bg-royalpurple px-6 py-3 text-xs font-semibold uppercase tracking-widecaps text-white"
            >
              <Send className="h-4 w-4" />
              <span>Send Confidential Message</span>
            </button>
          </form>
        ) : activeThread ? (
          <>
            <div>
              <div className="border-b border-black/10 pb-4">
                <h2 className="font-serif text-2xl text-obsidian">{activeThread.subject}</h2>
                {activeThread.caseReference && (
                  <p className="font-mono text-xs text-royalpurple mt-1">
                    Case Ref: {activeThread.caseReference}
                  </p>
                )}
              </div>

              <div className="mt-6 space-y-4 max-h-[360px] overflow-y-auto pr-2">
                {activeThread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`border p-4 ${
                      m.senderRole === 'CLIENT'
                        ? 'border-royalpurple/30 bg-pearl ml-6'
                        : 'border-black/15 bg-white mr-6'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-deepblack/60 mb-1.5">
                      <span className="font-semibold text-obsidian">{m.senderName}</span>
                      <span>{new Date(m.createdAt).toLocaleString('en-IN')}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-deepblack">{m.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendReply} className="mt-6 border-t border-black/10 pt-4 flex gap-3">
              <input
                type="text"
                required
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 border border-black/20 px-4 py-3 text-sm focus:border-royalpurple focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 bg-obsidian px-6 py-3 text-xs font-semibold uppercase tracking-widecaps text-white hover:bg-royalpurple"
              >
                <Send className="h-4 w-4" />
                <span>Send</span>
              </button>
            </form>
          </>
        ) : (
          <p className="text-sm text-deepblack/60">Select or create a message thread.</p>
        )}
      </div>
    </div>
  );
}
