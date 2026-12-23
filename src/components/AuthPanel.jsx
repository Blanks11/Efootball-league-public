import React, { useState } from 'react';
import { signInHost, signUpHost, requestPasswordReset, signInWithGoogle } from '../lib/access';
import TkLoader from './TkLoader';
import Popup, { friendlyError } from './Popup';

export default function AuthPanel({ onAuthChanged }) {
  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [googleBusy, setGoogleBusy] = useState(false);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (authTab === 'forgot') {
        await requestPasswordReset(email);
        setNotice(`If ${email.trim()} has an account, a reset link is on its way. Check spam too.`);
        return;
      }
      if (authTab === 'signup') {
        const res = await signUpHost(email, password);
        if (!res?.session) {
          setNotice(`Verification sent to ${email.trim()}. Open the link to confirm, then sign in. Check spam too.`);
        }
      } else {
        await signInHost(email, password);
      }
      setPassword('');
      if (onAuthChanged) await onAuthChanged();
    } catch (err) {
      setError(err?.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    if (googleBusy) return;
    setError('');
    setNotice('');
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setGoogleBusy(false);
      setError(err?.message || 'Could not start Google sign-in.');
    }
  }

  return (
    <div>
      <div className="lp-tabs">
        <button type="button" className={authTab === 'signin' ? 'is-on' : ''} onClick={() => { setAuthTab('signin'); setError(''); setNotice(''); }}>Sign in</button>
        <button type="button" className={authTab === 'signup' ? 'is-on' : ''} onClick={() => { setAuthTab('signup'); setError(''); setNotice(''); }}>Create account</button>
      </div>
          {authTab !== 'forgot' && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={googleBusy}
                aria-busy={googleBusy || undefined}
                className="lp-btn lp-google"
              >
                {googleBusy ? <TkLoader /> : <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.25 5.47-4.73 7.16l7.66 5.94c4.47-4.13 7.14-10.2 7.14-17.57z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.88l-7.66-5.94c-2.13 1.43-4.86 2.28-8.24 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>}
                {googleBusy ? 'Connecting…' : 'Continue with Google'}
              </button>
              <p className="lp-or">or use email</p>
            </>
          )}

          <form onSubmit={handleAuthSubmit} className="lp-form">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email" aria-label="Email" autoComplete="email"
              className="lp-input"
            />
            {authTab !== 'forgot' && (
              <input
                type="password"
                required
                minLength={authTab === 'signup' ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={authTab === 'signup' ? 'Password (8+ with A, a and 1)' : 'Password'} aria-label="Password" autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                className="lp-input"
              />
            )}
            <button
              type="submit"
              disabled={busy}
              className="lp-btn lp-primary"
            >
              {busy ? <><TkLoader /> Please wait…</> : authTab === 'forgot' ? 'Send reset link' : authTab === 'signup' ? 'Create Account' : 'Sign In'}
            </button>
            {authTab !== 'signup' && (
              <button
                type="button"
                onClick={() => {
                  setAuthTab(authTab === 'forgot' ? 'signin' : 'forgot');
                  setError('');
                  setNotice('');
                }}
                className="lp-link"
              >
                {authTab === 'forgot' ? 'Back to sign in' : 'Forgot password?'}
              </button>
            )}
          </form>
      <Popup
        type={error ? 'error' : 'success'}
        message={friendlyError(error) || notice}
        onClose={() => { setError(''); setNotice(''); }}
      />
    </div>
  );
}
