import { useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../supabase';
import Popup from './Popup';
import './feedback.css';

export default function Feedback() {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.rpc('send_feedback', { p_message: message, p_rating: rating || null });
    setBusy(false);
    if (error) return setResult({ type: 'error', text: error.message });
    setOpen(false);
    setMessage('');
    setRating(0);
    setResult({ type: 'success', title: 'Thank you!', text: 'Your suggestion has been sent.' });
  }

  return (
    <>
      <button type="button" className="fb-open" onClick={() => setOpen(true)}>Suggest an improvement</button>
      {open && createPortal(
        <div className="tk-pop-back">
          <form className="tk-pop fb-form" onSubmit={send} role="dialog" aria-modal="true" aria-label="Suggest an improvement">
            <h3>How can we improve?</h3>
            <div className="fb-stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} aria-label={`${n} stars`} aria-pressed={n === rating} className={n <= rating ? 'is-on' : ''} onClick={() => setRating(n)}>★</button>
              ))}
            </div>
            <textarea required minLength={5} maxLength={1000} rows={5} aria-label="Your suggestion" placeholder="Tell us what to fix or add" value={message} onChange={(e) => setMessage(e.target.value)} />
            <button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send'}</button>
            <button type="button" className="fb-cancel" onClick={() => setOpen(false)}>Cancel</button>
          </form>
        </div>,
        document.body,
      )}
      <Popup type={result?.type} title={result?.title} message={result?.text} onClose={() => setResult(null)} />
    </>
  );
}
