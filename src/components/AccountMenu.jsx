import React, { useEffect, useRef, useState } from 'react';
import './accountMenu.css';

// "Gabriel Divine" -> GD, "gabriel.divine@x.com" -> GD, "gabrieldivine@x.com" -> G
function initialsFor(user) {
  const meta = user.user_metadata || {};
  const name = String(meta.full_name || meta.name || '').trim();
  const source = name || String(user.email || '').split('@')[0].replace(/\+.*$/, '').replace(/\d+/g, ' ');
  const words = source.split(/[\s._-]+/).filter(Boolean);
  return words.slice(0, 2).map((w) => Array.from(w)[0]).join('').toUpperCase() || '?';
}

export default function AccountMenu({ user, busy, onSignOut }) {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState('');
  const box = useRef(null);
  const trigger = useRef(null);
  const meta = user.user_metadata || {};
  const photo = meta.avatar_url || meta.picture || '';

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const escape = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="lp-end acct" ref={box}>
      <button ref={trigger} type="button" className="acct-avatar" aria-label="Account menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {photo && broken !== photo
          ? <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setBroken(photo)} />
          : initialsFor(user)}
      </button>
      {open && (
        <div className="acct-menu">
          {user.email && <p>{user.email}</p>}
          <button type="button" className="acct-out" onClick={onSignOut} disabled={busy}>
            {busy ? <><span className="spin" /> Signing out…</> : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  );
}
