import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './popup.css';

export function friendlyError(message = '') {
  if (/password should/i.test(message)) return 'Use at least 8 characters, with a capital letter, a small letter and a number.';
  return message;
}

export default function Popup({ type = 'success', message, title, onClose }) {
  const ok = useRef(null);
  useEffect(() => {
    if (!message) return undefined;
    ok.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [message]);
  if (!message) return null;
  const good = type === 'success';
  return createPortal(
    <div className="tk-pop-back" onClick={onClose}>
      <div className={`tk-pop ${good ? 'is-good' : 'is-bad'}`} role="alertdialog" aria-modal="true" aria-labelledby="tk-pop-title" aria-describedby="tk-pop-text" onClick={(e) => e.stopPropagation()}>
        <svg viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="23" pathLength="1" />
          <path d={good ? 'M15 27l8 8 15-17' : 'M26 15v15M26 37v.5'} pathLength="1" />
        </svg>
        <h3 id="tk-pop-title">{title || (good ? 'Check your email' : 'Something’s not right')}</h3>
        <p id="tk-pop-text">{message}</p>
        <button type="button" ref={ok} onClick={onClose}>OK</button>
      </div>
    </div>,
    document.body,
  );
}
