import Feedback from './Feedback';
import React, { useState } from 'react';
import { extractInviteCode } from '../lib/access';
import AuthPanel from './AuthPanel';
import { APP_NAME } from '../brand';
import TkLoader from './TkLoader';

const SHAPES = {
  crown: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8',
  pad: 'M7 8h10a5 5 0 0 1 4 8c-1 2-3 2-5-1H8c-2 3-4 3-5 1a5 5 0 0 1 4-8zM7 10v4M5 12h4M16 11h.01M18 13h.01',
};

// Faint decoration behind the landing page only.
function Floats() {
  return (
    <div className="lp-floats" aria-hidden="true">
      {['crown', 'pad', 'trophy', 'crown', 'pad', 'trophy'].map((name, i) => (
        <svg key={i} viewBox="0 0 24 24"><path d={SHAPES[name]} /></svg>
      ))}
    </div>
  );
}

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
      <Floats />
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
