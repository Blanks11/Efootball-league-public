import Feedback from './Feedback';
import React, { useState } from 'react';
import { extractInviteCode } from '../lib/access';
import AuthPanel from './AuthPanel';
import { APP_NAME } from '../brand';
import TkLoader from './TkLoader';

export default function Landing({ loading, error, user, ownedSession, onJoinInvite, onOpenStudio, onAuthChanged }) {
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const code = extractInviteCode(input);
    setInputError(code ? '' : 'Paste an invite link or tournament code first.');
    if (code) onJoinInvite(code);
  }

  return (
    <main className="lp">
      <img src="/logo-mark.svg" alt="" className="lp-brandmark" />
      <p className="lp-brandname">{APP_NAME}</p>
      <h1>Follow your tournament</h1>
      <form className="lp-card lp-join lp-form" onSubmit={handleSubmit}>
        <label htmlFor="join-code">Got an invite? Paste the link or code.</label>
        <input id="join-code" className="lp-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Invite link or code" autoCapitalize="none" autoCorrect="off" />
        <button type="submit" className="lp-btn lp-primary" disabled={loading} aria-busy={loading || undefined}>{loading ? <><TkLoader /> Opening…</> : 'Open Tournament'}</button>
        {(inputError || error) && <p className="lp-error" role="alert">{inputError || error}</p>}
      </form>
      <section id="host" className="lp-card">
        <h2>Host your own tournament</h2>
        {user ? (
          <button type="button" className="lp-btn lp-primary" onClick={onOpenStudio}>{ownedSession ? 'Open my studio' : 'Create my tournament'}</button>
        ) : (
          <AuthPanel onAuthChanged={onAuthChanged} />
        )}
      </section>
      <section>
        <h2>How hosting works</h2>
        <ol className="lp-steps">
          <li><b>Create it.</b> Sign in and set up your tournament.</li>
          <li><b>Invite people.</b> Share the link, plus the passcode if it’s private.</li>
          <li><b>Enter results.</b> Visitors can follow along but can’t edit.</li>
        </ol>
      </section>
      <Feedback />
      <p className="lp-legal"><a href="/privacy.html">Privacy policy</a><a href="/terms.html">Terms of service</a></p>
    </main>
  );
}
