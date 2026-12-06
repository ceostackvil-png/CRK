'use client';

import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

export interface CalendarHearing {
  id: string;
  caseId: string;
  caseReference: string;
  caseTitle: string;
  courtName: string;
  hearingDate: string;
  courtRoom: string | null;
  bench: string | null;
  purpose: string;
  outcome: string | null;
}

export function HearingCalendarClient({
  hearings,
}: {
  hearings: CalendarHearing[];
}) {
  const [view, setView] = useState<'month' | 'week' | 'list'>('list');
  const [cursor, setCursor] = useState(() => new Date());

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const monthDays = useMemo(() => {
    const first = new Date(year, month, 1);
    const startOffset = first.getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [year, month]);

  const weekDays = useMemo(() => {
    const start = new Date(cursor);
    start.setDate(cursor.getDate() - cursor.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursor]);

  const hearingsByDay = useMemo(() => {
    const map = new Map<string, CalendarHearing[]>();
    for (const h of hearings) {
      const key = new Date(h.hearingDate).toISOString().slice(0, 10);
      const arr = map.get(key) || [];
      arr.push(h);
      map.set(key, arr);
    }
    return map;
  }, [hearings]);

  const shiftPeriod = (dir: -1 | 1) => {
    const next = new Date(cursor);
    if (view === 'month') next.setMonth(cursor.getMonth() + dir);
    else next.setDate(cursor.getDate() + dir * 7);
    setCursor(next);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border border-black/15 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {(['list', 'week', 'month'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`px-4 py-2 text-xs uppercase tracking-widecaps ${
                view === mode
                  ? 'bg-obsidian text-white'
                  : 'border border-black/15 text-deepblack hover:border-royalpurple'
              }`}
            >
              {mode} View
            </button>
          ))}
        </div>

        {view !== 'list' && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => shiftPeriod(-1)}
              className="border border-black/20 p-2 hover:border-royalpurple"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-serif text-lg text-obsidian min-w-[160px] text-center">
              {cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={() => shiftPeriod(1)}
              className="border border-black/20 p-2 hover:border-royalpurple"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {view === 'list' && (
        <div className="divide-y divide-black/10 border border-black/15 bg-white">
          {hearings.map((h) => (
            <div
              key={h.id}
              className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12 md:items-center"
            >
              <div className="md:col-span-3 flex items-center gap-3">
                <CalendarDays className="h-5 w-5 text-royalpurple shrink-0" />
                <div>
                  <p className="font-mono text-sm font-semibold text-obsidian">
                    {new Date(h.hearingDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                  <p className="text-xs text-deepblack/60">{h.courtRoom || 'Court Hall'}</p>
                </div>
              </div>
              <div className="md:col-span-5">
                <p className="font-mono text-xs text-royalpurple">{h.caseReference}</p>
                <p className="font-medium text-obsidian">{h.purpose}</p>
                <p className="text-xs text-deepblack/65">{h.courtName}</p>
              </div>
              <div className="md:col-span-4 text-xs text-deepblack/75">
                {h.outcome ? `Outcome: ${h.outcome}` : 'Scheduled · Reminder Active'}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'week' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
          {weekDays.map((day) => {
            const key = day.toISOString().slice(0, 10);
            const items = hearingsByDay.get(key) || [];
            return (
              <div key={key} className="min-h-[180px] border border-black/15 bg-white p-3">
                <p className="border-b border-black/10 pb-2 text-xs font-semibold text-obsidian">
                  {day.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}
                </p>
                <div className="mt-2 space-y-2">
                  {items.map((h) => (
                    <div key={h.id} className="bg-darkplum p-2 text-[11px] text-white">
                      <p className="font-mono text-softlavender">{h.caseReference}</p>
                      <p className="mt-0.5">{h.purpose}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'month' && (
        <div className="grid grid-cols-7 border-l border-t border-black/15 bg-white">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div
              key={d}
              className="border-b border-r border-black/15 bg-pearl p-2 text-center text-[11px] font-semibold uppercase tracking-widecaps text-deepblack/70"
            >
              {d}
            </div>
          ))}
          {monthDays.map((day, idx) => {
            if (!day) {
              return <div key={`empty-${idx}`} className="min-h-[96px] border-b border-r border-black/10 bg-pearl/40" />;
            }
            const key = day.toISOString().slice(0, 10);
            const items = hearingsByDay.get(key) || [];
            return (
              <div key={key} className="min-h-[96px] border-b border-r border-black/15 p-2">
                <p className="font-mono text-xs text-deepblack/70">{day.getDate()}</p>
                <div className="mt-1 space-y-1">
                  {items.map((h) => (
                    <div key={h.id} className="bg-royalpurple px-1.5 py-1 text-[10px] text-white truncate">
                      {h.caseReference}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
