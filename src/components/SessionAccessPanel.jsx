import { useState } from 'react';
import { supabase } from '../supabase';
import { setSessionViewerPasscode } from '../lib/access';

export default function SessionAccessPanel({ session, onUpdated }) {
  const [passcode, setPasscode] = useState('');
  const [isPrivate, setIsPrivate] = useState(Boolean(session?.is_private));
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  if (!session?.id) return null;

  const inviteCode = session.invite_code || '';
  const inviteUrl = inviteCode
    ? `${window.location.origin}/?join=${encodeURIComponent(inviteCode)}`
    : '';

  async function handleTogglePrivacy() {
    const nextVal = !isPrivate;
    setBusy(true);
    setStatus('');
    try {
      const { error } = await supabase
        .from('sessions')
        .update({ is_private: nextVal })
        .eq('id', session.id);
      if (error) throw error;
      setIsPrivate(nextVal);
      setStatus(nextVal ? 'Tournament is now Private.' : 'Tournament is now Public.');
      onUpdated?.({ ...session, is_private: nextVal });
    } catch (e) {
      setStatus(e?.message || 'Could not update privacy.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSavePasscode(e) {
    e.preventDefault();
    if (!passcode.trim()) {
      setStatus('Enter a passcode first.');
      return;
    }
    setBusy(true);
    setStatus('');
    try {
      await setSessionViewerPasscode(session.id, passcode.trim());
      setPasscode('');
      setStatus('Viewer passcode saved.');
    } catch (e) {
      setStatus(e?.message || 'Could not save passcode.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyLink() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setStatus('Invite link copied.');
    } catch {
      setStatus(inviteUrl);
    }
  }

  return (
    <div style={{ marginTop: 12, padding: 12, borderRadius: 10, border: '1px solid rgba(148,163,184,0.3)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong>Access &amp; Invite Link ({isPrivate ? 'Private' : 'Public'})</strong>
        <button type="button" disabled={busy} onClick={handleTogglePrivacy}>
          Switch to {isPrivate ? 'Public' : 'Private'}
        </button>
      </div>

      {inviteCode && (
        <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <code style={{ fontSize: 12, opacity: 0.9 }}>Invite code: {inviteCode}</code>
          <button type="button" data-tour="invite" onClick={handleCopyLink}>Copy invite link</button>
        </div>
      )}

      <form data-tour="passcode" onSubmit={handleSavePasscode} style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          type="password"
          placeholder="New viewer passcode"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
        />
        <button type="submit" disabled={busy}>
          {busy ? 'Saving...' : 'Save Passcode'}
        </button>
      </form>

      {status && <p className="muted" style={{ margin: '8px 0 0', fontSize: 13 }}>{status}</p>}
    </div>
  );
}
