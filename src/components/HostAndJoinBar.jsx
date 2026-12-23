import React, { useEffect, useState } from 'react';
import NavIcon from '../NavIcons';
import { APP_NAME } from '../brand';
import { signOutHost } from '../lib/access';
import './landing.css';

export default function HostAndJoinBar({ user, ownedSession, mode, onChangeMode, onHome, onAuthChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const readDark = () => document.documentElement.dataset.theme === 'dark';
  const [dark, setDark] = useState(readDark);

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setDark(readDark()));
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  function toggleTheme() {
    window.dispatchEvent(new Event('efh-theme-toggle'));
  }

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
      <button type="button" className="lp-icon" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme}>
        <span key={dark ? 'sun' : 'moon'} className="lp-theme-ico"><NavIcon name={dark ? 'sun' : 'moon'} size={20} /></span>
      </button>
      <button type="button" className="lp-brand" onClick={onHome}>{APP_NAME}</button>
      {user ? (
        <button type="button" className="lp-end" onClick={handleSignOut} disabled={busy}>
          {busy ? <><span className="spin" /> Signing out…</> : 'Sign out'}
        </button>
      ) : (
        <button type="button" className="lp-end" onClick={goToSignIn}>Host sign in</button>
      )}
      {user && <nav aria-label="Host navigation">
        <button type="button" className={mode === 'view' ? 'is-on' : ''} onClick={() => onChangeMode('view')}>View</button>
        <button type="button" className={mode === 'studio' ? 'is-on' : ''} onClick={() => onChangeMode('studio')}>{ownedSession ? 'My studio' : 'Create'}</button>
      </nav>}
      {error && <p className="lp-error" role="alert">{error}</p>}
    </header>
  );
}
