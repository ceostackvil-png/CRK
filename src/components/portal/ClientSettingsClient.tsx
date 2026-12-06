'use client';

import { useState } from 'react';
import { ShieldCheck, KeyRound } from 'lucide-react';

export function ClientSettingsClient({
  initialPhone,
  initialMfaEnabled,
}: {
  initialPhone: string;
  initialMfaEnabled: boolean;
}) {
  const [phone, setPhone] = useState(initialPhone);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [mfaEnabled, setMfaEnabled] = useState(initialMfaEnabled);
  const [setupSecret, setSetupSecret] = useState('');
  const [setupUri, setSetupUri] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/client/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setFeedback('Account settings updated securely.');
      setCurrentPassword('');
      setNewPassword('');
    } else {
      setFeedback(data.error || 'Update failed.');
    }
  };

  const handleStartMfa = async () => {
    const res = await fetch('/api/auth/mfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'setup' }),
    });
    const data = await res.json();
    if (res.ok) {
      setSetupSecret(data.secret);
      setSetupUri(data.otpauthUri);
    }
  };

  const handleEnableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/mfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enable', code: mfaCode }),
    });
    const data = await res.json();
    if (res.ok) {
      setMfaEnabled(true);
      setSetupSecret('');
      setSetupUri('');
      setMfaCode('');
      setFeedback('Multi-Factor Authentication enabled.');
    } else {
      setFeedback(data.error || 'Invalid MFA code.');
    }
  };

  const handleDisableMfa = async () => {
    const res = await fetch('/api/auth/mfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disable' }),
    });
    if (res.ok) {
      setMfaEnabled(false);
      setFeedback('Multi-Factor Authentication disabled.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <form onSubmit={handleSaveProfile} className="border border-black/15 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-black/10 pb-3">
          <KeyRound className="h-4 w-4 text-royalpurple" />
          <h2 className="font-serif text-2xl text-obsidian">Credentials & Contact</h2>
        </div>
        {feedback && (
          <p className="border border-royalpurple/40 bg-pearl px-4 py-2 text-xs text-obsidian">
            {feedback}
          </p>
        )}
        <div>
          <label className="block text-[11px] uppercase tracking-widecaps text-deepblack/60 mb-1.5">
            Registered Telephone
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-black/20 px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-widecaps text-deepblack/60 mb-1.5">
            Current Password (required to change password)
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full border border-black/20 px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-widecaps text-deepblack/60 mb-1.5">
            New Password (min 10 chars)
          </label>
          <input
            type="password"
            minLength={10}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border border-black/20 px-4 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="bg-obsidian px-6 py-3 text-xs font-semibold uppercase tracking-widecaps text-white hover:bg-royalpurple"
        >
          Save Settings
        </button>
      </form>

      <div className="border border-black/15 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-black/10 pb-3">
          <ShieldCheck className="h-4 w-4 text-royalpurple" />
          <h2 className="font-serif text-2xl text-obsidian">
            Multi-Factor Authentication (TOTP)
          </h2>
        </div>

        <p className="text-sm text-deepblack/75">
          Status:{' '}
          <strong className={mfaEnabled ? 'text-royalpurple' : 'text-obsidian'}>
            {mfaEnabled ? 'Enabled (Protected)' : 'Optional — Not Enabled'}
          </strong>
        </p>

        {!mfaEnabled && !setupSecret && (
          <button
            type="button"
            onClick={handleStartMfa}
            className="bg-royalpurple px-6 py-3 text-xs font-semibold uppercase tracking-widecaps text-white hover:bg-deepviolet"
          >
            Configure Authenticator MFA
          </button>
        )}

        {setupSecret && (
          <form onSubmit={handleEnableMfa} className="space-y-4 border border-black/15 bg-pearl p-4">
            <p className="text-xs text-deepblack/80">
              Add this setup key to Google Authenticator / 1Password / Authy:
            </p>
            <p className="font-mono text-sm font-semibold text-obsidian break-all">
              {setupSecret}
            </p>
            <p className="font-mono text-[11px] text-deepblack/60 break-all">{setupUri}</p>
            <input
              type="text"
              required
              placeholder="Enter 6-digit verification code"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              className="w-full border border-black/20 bg-white px-4 py-2.5 font-mono text-sm"
            />
            <button
              type="submit"
              className="bg-obsidian px-5 py-2.5 text-xs uppercase tracking-widecaps text-white"
            >
              Verify & Enable MFA
            </button>
          </form>
        )}

        {mfaEnabled && (
          <button
            type="button"
            onClick={handleDisableMfa}
            className="border border-black/25 px-5 py-2.5 text-xs uppercase tracking-widecaps text-obsidian hover:border-red-600 hover:text-red-700"
          >
            Disable MFA
          </button>
        )}
      </div>
    </div>
  );
}
