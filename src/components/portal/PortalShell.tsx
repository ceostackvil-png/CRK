'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  FolderLock,
  CalendarDays,
  MessageSquareLock,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { CrkMonogram } from '@/components/brand/CrkMonogram';

interface PortalShellProps {
  userName: string;
  clientCode: string;
  isDemoData: boolean;
  children: React.ReactNode;
}

const LINKS = [
  { href: '/client/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/client/cases', label: 'Assigned Cases', icon: Briefcase },
  { href: '/client/documents', label: 'Document Vault', icon: FolderLock },
  { href: '/client/calendar', label: 'Hearing Calendar', icon: CalendarDays },
  { href: '/client/messages', label: 'Secure Messages', icon: MessageSquareLock },
  { href: '/client/settings', label: 'Security & Settings', icon: Settings },
];

export function PortalShell({
  userName,
  clientCode,
  isDemoData,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/client/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-pearl text-deepblack flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:justify-between bg-obsidian text-white border-r border-white/10 p-6 shrink-0">
        <div>
          <Link href="/" className="flex items-center gap-3 pb-6 border-b border-white/10">
            <CrkMonogram size={34} />
            <div>
              <p className="font-serif text-lg tracking-wider text-white">CRK CHAMBERS</p>
              <p className="text-[10px] uppercase tracking-widecaps text-softlavender">
                Private Client Portal
              </p>
            </div>
          </Link>

          <div className="mt-6 border border-white/10 bg-deepblack p-4">
            <p className="text-[10px] uppercase tracking-widecaps text-mutedgrey">
              Authorised Client
            </p>
            <p className="mt-1 text-sm font-medium text-white truncate">{userName}</p>
            <p className="mt-0.5 font-mono text-[11px] text-softlavender">{clientCode}</p>
          </div>

          <nav aria-label="Client Portal Navigation" className="mt-6 space-y-1">
            {LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-widecaps transition-colors ${
                    active
                      ? 'bg-royalpurple text-white font-semibold'
                      : 'text-white/75 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-4 border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 border border-white/15 px-4 py-3 text-xs uppercase tracking-widecaps text-white/80 hover:border-royalpurple hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
          <Link
            href="/"
            className="block text-center text-[11px] uppercase tracking-widecaps text-mutedgrey hover:text-white"
          >
            ← Public Chambers Site
          </Link>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="flex lg:hidden items-center justify-between bg-obsidian px-4 py-4 text-white border-b border-white/10">
        <div className="flex items-center gap-3">
          <CrkMonogram size={30} />
          <div>
            <p className="font-serif text-base">CRK CLIENT PORTAL</p>
            <p className="font-mono text-[10px] text-softlavender">{clientCode}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((p) => !p)}
          aria-label="Toggle Portal Menu"
          className="flex h-10 w-10 items-center justify-center border border-white/20"
        >
          {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {mobileNavOpen && (
        <div className="lg:hidden bg-obsidian text-white px-4 pb-6 pt-2 border-b border-white/10 space-y-1">
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center gap-3 px-3 py-2 text-xs uppercase tracking-widecaps text-white/85"
              >
                <Icon className="h-4 w-4 text-softlavender" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex min-h-[44px] w-full items-center gap-3 border border-white/20 px-3 text-xs uppercase tracking-widecaps text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 lg:p-10">
        {isDemoData && (
          <div className="mb-6 border border-royalpurple/40 bg-darkplum px-5 py-3 text-xs text-softlavender">
            <strong className="uppercase tracking-widecaps text-white">
              Demonstration Environment:
            </strong>{' '}
            Cases, hearings, and documents shown in this demo account are clearly marked fictional records for private portal testing and are never exposed publicly.
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
