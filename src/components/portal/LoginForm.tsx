'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Shield, ArrowLeft } from 'lucide-react';
import { CrkMonogram } from '@/components/brand/CrkMonogram';

interface LoginFormProps {
  portal: 'client' | 'admin';
}

export function LoginForm({ portal }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetToken = searchParams.get('reset');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>(
    resetToken ? 'reset' : 'login'
  );
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          totpCode: mfaRequired ? totpCode : undefined,
          portal,
        }),
      });
      const data = await res.json();

      if (data.mfaRequired) {
        setMfaRequired(true);
        setStatusMsg('Enter the 6-digit verification code from your authenticator app.');
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data.error || 'Authentication failed.');
        setLoading(false);
        return;
      }

      router.push(portal === 'admin' ? '/admin/dashboard' : '/client/dashboard');
      router.refresh();
    } catch {
      setErrorMsg('Unable to reach authentication server.');
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    const res = await fetch('/api/auth/password-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setStatusMsg(data.message || 'Password reset request processed.');
    setLoading(false);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    const res = await fetch('/api/auth/password-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: resetToken, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || 'Reset failed.');
      setLoading(false);
      return;
    }
    setStatusMsg('Password updated. You may now sign in.');
    setMode('login');
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12 text-obsidian">
      <div className="w-full max-w-md border border-plum/15 bg-white p-8 sm:p-10 shadow-sm">
        <div className="flex items-center justify-between border-b border-plum/15 pb-6">
          <div className="flex items-center gap-3.5">
            <CrkMonogram tone="dark" size={40} />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widecaps text-royalpurple">
                {portal === 'admin'
                  ? 'Chambers Administration'
                  : 'Confidential Access'}
              </p>
              <h1 className="font-serif text-2xl text-plum">
                {portal === 'admin' ? 'Staff & CMS Sign In' : 'Client Portal Sign In'}
              </h1>
            </div>
          </div>
          {portal === 'admin' ? (
            <Shield className="h-5 w-5 text-royalpurple" />
          ) : (
            <Lock className="h-5 w-5 text-royalpurple" />
          )}
        </div>

        {errorMsg && (
          <div className="mt-6 border border-red-300 bg-red-50 p-3 text-xs text-red-800">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="mt-6 border border-royalpurple/40 bg-ivory p-3 text-xs text-plum">
            {statusMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="mt-6 space-y-5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widecaps text-charcoal mb-2">
                Registered Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-plum/20 bg-ivory px-4 py-3 text-sm text-obsidian focus:border-royalpurple focus:outline-none"
                placeholder="name@domain.example"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widecaps text-charcoal mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-plum/20 bg-ivory px-4 py-3 text-sm text-obsidian focus:border-royalpurple focus:outline-none"
              />
            </div>

            {mfaRequired && (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widecaps text-royalpurple mb-2">
                  Authenticator MFA Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="6-digit code"
                  className="w-full border border-royalpurple bg-ivory px-4 py-3 font-mono text-sm text-obsidian focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-plum py-3.5 text-xs font-semibold uppercase tracking-widecaps text-ivory transition-colors hover:bg-royalpurple disabled:opacity-60"
            >
              {loading ? 'Verifying Credentials...' : 'Sign In Securely'}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs text-charcoal">
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="hover:text-royalpurple"
              >
                Reset Password
              </button>
              <Link
                href={portal === 'admin' ? '/client/login' : '/admin/login'}
                className="hover:text-royalpurple"
              >
                {portal === 'admin' ? 'Client Portal →' : 'Staff Admin →'}
              </Link>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="mt-6 space-y-5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widecaps text-charcoal mb-2">
                Account Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-plum/20 bg-ivory px-4 py-3 text-sm text-obsidian focus:border-royalpurple focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-plum py-3.5 text-xs font-semibold uppercase tracking-widecaps text-ivory hover:bg-royalpurple"
            >
              Send Reset Instructions
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className="text-xs text-charcoal hover:text-plum"
            >
              ← Return to Sign In
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleReset} className="mt-6 space-y-5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widecaps text-charcoal mb-2">
                New Password (minimum 10 characters)
              </label>
              <input
                type="password"
                minLength={10}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-plum/20 bg-ivory px-4 py-3 text-sm text-obsidian focus:border-royalpurple focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-plum py-3.5 text-xs font-semibold uppercase tracking-widecaps text-ivory hover:bg-royalpurple"
            >
              Update Password
            </button>
          </form>
        )}

        <div className="mt-8 border-t border-plum/15 pt-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-charcoal hover:text-royalpurple"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
