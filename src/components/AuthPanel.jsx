import React, { useState } from 'react';
import { signInHost, signUpHost, requestPasswordReset, signInWithGoogle } from '../lib/access';

export default function AuthPanel({ onAuthChanged }) {
  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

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
          setNotice(`Verification sent to ${email.trim()}. Confirm your inbox, then sign in below.`);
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
    setError('');
    setNotice('');
    try {
      await signInWithGoogle();
    } catch (err) {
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
                className="lp-btn lp-google"
              >
                Continue with Google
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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (6 characters or more)" aria-label="Password" autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                className="lp-input"
              />
            )}
            <button
              type="submit"
              disabled={busy}
              className="lp-btn lp-primary"
            >
              {busy ? 'Please wait...' : authTab === 'forgot' ? 'Send reset link' : authTab === 'signup' ? 'Create Account' : 'Sign In'}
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
      {error && <p className="lp-error" role="alert">{error}</p>}
      {notice && <p className="lp-notice" role="status">{notice}</p>}
    </div>
  );
}
