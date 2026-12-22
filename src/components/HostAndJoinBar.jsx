import React, { useState } from 'react';
import { extractInviteCode, signInHost, signUpHost, signOutHost, requestPasswordReset, signInWithGoogle } from '../lib/access';

export default function HostAndJoinBar({
  user,
  ownedSession,
  mode,
  onChangeMode,
  onJoinInvite,
  onAuthChanged,
}) {
  const [inviteInput, setInviteInput] = useState('');
  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function handleJoinSubmit(e) {
    e.preventDefault();
    setError('');
    const code = extractInviteCode(inviteInput);
    if (!code) {
      setError('Paste an invite link or tournament code first.');
      return;
    }
    onJoinInvite(code);
  }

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
        } else {
          setShowAuthModal(false);
        }
      } else {
        await signInHost(email, password);
        setShowAuthModal(false);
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

  return (
    <section className="border-b border-zinc-800 bg-zinc-950/95 px-4 py-3 text-zinc-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleJoinSubmit} className="flex flex-1 flex-wrap items-center gap-2">
          <input
            type="text"
            value={inviteInput}
            onChange={(e) => setInviteInput(e.target.value)}
            placeholder="Paste invite link or tournament code..."
            className="min-w-[220px] flex-1 rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-red-500"
          />
          <button
            type="submit"
            className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
          >
            Open Tournament
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => onChangeMode('view')}
                className={`rounded px-3 py-2 text-sm font-medium ${
                  mode === 'view' ? 'bg-white text-zinc-950' : 'bg-zinc-800 text-zinc-200'
                }`}
              >
                Tournament View
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('studio')}
                className={`rounded px-3 py-2 text-sm font-medium ${
                  mode === 'studio' ? 'bg-white text-zinc-950' : 'bg-zinc-800 text-zinc-200'
                }`}
              >
                {ownedSession ? 'My Host Studio' : 'Create My Tournament'}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={busy}
                className="rounded border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setError('');
                setNotice('');
                setShowAuthModal((v) => !v);
              }}
              className="rounded border border-zinc-600 bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
            >
              Host Sign In / Sign Up
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="mx-auto mt-2 max-w-6xl text-xs text-red-400">{error}</p>
      )}
      {notice && (
        <p className="mx-auto mt-2 max-w-6xl text-xs text-emerald-400">{notice}</p>
      )}

      {!user && showAuthModal && (
        <div className="mx-auto mt-3 max-w-md rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <div className="mb-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthTab('signin');
                setError('');
              }}
              className={`flex-1 rounded py-1.5 text-sm font-medium ${
                authTab === 'signin' ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setError('');
              }}
              className={`flex-1 rounded py-1.5 text-sm font-medium ${
                authTab === 'signup' ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              Create Host Account
            </button>
          </div>

          {authTab !== 'forgot' && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                className="w-full rounded bg-white py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-200"
              >
                Continue with Google
              </button>
              <p className="my-3 text-center text-xs text-zinc-500">or use email</p>
            </>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Host email"
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
            />
            {authTab !== 'forgot' && (
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded bg-red-600 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-60"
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
                className="w-full py-1 text-sm text-zinc-400 underline"
              >
                {authTab === 'forgot' ? 'Back to sign in' : 'Forgot password?'}
              </button>
            )}
          </form>
        </div>
      )}
    </section>
  );
}
