import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import Popup, { friendlyError } from './Popup';

const box = { maxWidth: 360, margin: '48px auto', padding: 24, borderRadius: 12, background: '#111827', color: '#f9fafb', display: 'grid', gap: 12 };
const field = { padding: 12, fontSize: 16, borderRadius: 8, border: '1px solid #374151', background: '#1f2937', color: '#fff' };
const button = { padding: 12, borderRadius: 8, border: 'none', background: '#dc2626', color: '#fff', fontWeight: 600 };

// Opened from the link in the password reset email.
export default function ResetPassword() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking'); // checking | ready | invalid | done
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    // getSession waits for Supabase to read the sign-in details from the email link.
    const linkFailed = window.location.hash.includes('error=');
    supabase.auth.getSession().then(({ data }) => {
      if (live) setStatus(!linkFailed && data?.session ? 'ready' : 'invalid');
    });
    return () => { live = false; };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('The passwords do not match.');
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(updateError.message);
    else setStatus('done');
  }

  return (
    <div style={box}>
      <h2 style={{ margin: 0 }}>Reset password</h2>
      {status === 'checking' && <p>Checking your link...</p>}
      {status === 'invalid' && <p role="alert">This link is invalid or has expired. Request a new one from Host Sign In.</p>}
      {status === 'done' && <p>Your password has been changed.</p>}
      {status === 'ready' && (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <input type="password" autoComplete="new-password" required minLength={8} placeholder="New password (8+ with A, a and 1)" value={password} onChange={(e) => setPassword(e.target.value)} style={field} />
          <input type="password" autoComplete="new-password" required minLength={8} placeholder="Repeat new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} style={field} />
          <Popup type="error" message={friendlyError(error)} onClose={() => setError('')} />
          <button type="submit" disabled={busy} style={button}>{busy ? 'Saving...' : 'Save new password'}</button>
        </form>
      )}
      {status !== 'checking' && (
        <button type="button" onClick={() => navigate('/')} style={{ ...button, background: '#374151' }}>Back to home</button>
      )}
    </div>
  );
}
