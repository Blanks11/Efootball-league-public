import { useState } from 'react';
import { verifyViewerAccess } from '../lib/access';

export default function InviteGate({ initialInviteCode = '', sessionId = '', onUnlock }) {
  const [inviteCode, setInviteCode] = useState(initialInviteCode);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!inviteCode.trim()) {
      setError('Enter an invite code.');
      return;
    }

    setLoading(true);
    try {
      const cleanPasscode = passcode.trim();
      const allowed = await verifyViewerAccess(inviteCode, cleanPasscode);
      if (!allowed) {
        setError('Incorrect passcode.');
      } else {
        onUnlock(sessionId, inviteCode.trim(), cleanPasscode);
      }
    } catch (err) {
      setError(err?.message || 'Could not verify access.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '64px auto', padding: 24, borderRadius: 12, background: '#111827', color: '#f9fafb' }}>
      <h2 style={{ marginTop: 0 }}>Join Tournament</h2>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
        <input
          type="text"
          placeholder="Invite code"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          readOnly={Boolean(initialInviteCode)}
          style={{ padding: 10, borderRadius: 8, border: '1px solid #374151', background: '#1f2937', color: '#fff' }}
        />
        <input
          type="password"
          placeholder="Passcode (if private)"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: '1px solid #374151', background: '#1f2937', color: '#fff' }}
        />
        {error && <p style={{ color: '#f87171', margin: 0, fontSize: 14 }}>{error}</p>}
        <button
          type="submit"
          disabled={loading}
          style={{ padding: 10, borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
        >
          {loading ? 'Checking...' : 'Unlock'}
        </button>
      </form>
    </div>
  );
}
