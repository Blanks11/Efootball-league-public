import React, { useState } from 'react';
import { signOutHost } from '../lib/access';
import './landing.css';

export default function HostAndJoinBar({ user, ownedSession, mode, onChangeMode, onHome, onAuthChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSignOut() {
    setError('');
    setBusy(true);
    try {
      await signOutHost();
      if (onAuthChanged) await onAuthChanged();
    } catch (err) {
      setError(err?.message || 'Could not sign out.');
    } finally {
      setBusy(false);
    }
  }

  function goToSignIn() {
    onHome();
    setTimeout(() => document.getElementById('host')?.scrollIntoView({ behavior: 'smooth' }), 50);
  }

  return (
    <header className="lp-bar">
      <button type="button" className="lp-brand" onClick={onHome}>eFootball Hub</button>
      <nav>
        <button type="button" aria-label="Switch theme" onClick={() => document.querySelector('.theme-toggle')?.click()}>◐</button>
        {user ? (
          <>
            <button type="button" className={mode === 'view' ? 'is-on' : ''} onClick={() => onChangeMode('view')}>View</button>
            <button type="button" className={mode === 'studio' ? 'is-on' : ''} onClick={() => onChangeMode('studio')}>{ownedSession ? 'My studio' : 'Create'}</button>
            <button type="button" onClick={handleSignOut} disabled={busy}>Sign out</button>
          </>
        ) : (
          <button type="button" onClick={goToSignIn}>Host sign in</button>
        )}
      </nav>
      {error && <p className="lp-error" role="alert">{error}</p>}
    </header>
  );
}
