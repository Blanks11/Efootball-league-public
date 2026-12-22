import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import './guidedTour.css';

const PREFIX = 'efh_tour_v1:';
const seen = (key) => { try { return localStorage.getItem(PREFIX + key) === '1'; } catch { return false; } };
const markSeen = (key) => { try { localStorage.setItem(PREFIX + key, '1'); } catch { /* private mode */ } };

export function resetTours() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch { /* private mode */ }
}

// scope limits the search to an open popup, since closed popups stay in the page.
export default function GuidedTour({ tourKey, userId, tour, scope = '' }) {
  const key = `${userId}:${tourKey}`;
  const [stage, setStage] = useState(() => (seen(key) ? 'off' : 'ask')); // ask | on | off
  const [steps, setSteps] = useState([]);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const step = steps[index];
  const find = (name) => document.querySelector(`${scope} [data-tour="${name}"]`);

  function close() {
    markSeen(key);
    setStage('off');
  }

  function start() {
    const available = tour.steps.filter((s) => find(s.target));
    if (!available.length) return close();
    setSteps(available);
    setIndex(0);
    setStage('on');
  }

  function next() {
    if (index + 1 >= steps.length) return close();
    setRect(null);
    setIndex(index + 1);
  }

  useEffect(() => {
    if (stage !== 'on' || !step) return undefined;
    const element = find(step.target);
    if (!element) return undefined;
    element.scrollIntoView({ block: 'center' });
    const measure = () => {
      const r = element.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    measure();
    // Popups animate and pages load late, so keep the highlight in step.
    const timer = setInterval(measure, 200);
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      clearInterval(timer);
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [stage, step]);

  if (stage === 'off' || !tour.steps.length) return null;

  if (stage === 'ask') {
    return createPortal(
      <div className="tour-layer tour-dim">
        <div className="tour-card tour-ask" role="dialog" aria-modal="true" aria-label={tour.title}>
          <h3>{tour.title}</h3>
          <p>Want a quick guided tour? Skip it if you already know your way around.</p>
          <div className="tour-actions">
            <button type="button" className="tour-skip" onClick={close}>Skip</button>
            <button type="button" className="tour-next" onClick={start}>Start tour</button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  if (!step || !rect) return createPortal(<div className="tour-layer" />, document.body);

  const height = window.innerHeight;
  const below = height - (rect.top + rect.height);
  const placeBelow = below >= rect.top;
  const cardStyle = placeBelow
    ? { top: Math.min(rect.top + rect.height + 40, height - 230) }
    : { bottom: Math.min(height - rect.top + 40, height - 230) };

  return createPortal(
    <div className="tour-layer">
      <div className="tour-spot" style={{ top: rect.top - 6, left: rect.left - 6, width: rect.width + 12, height: rect.height + 12 }} />
      <div
        className={`tour-arrow ${placeBelow ? 'is-up' : 'is-down'}`}
        style={{ top: placeBelow ? rect.top + rect.height + 8 : rect.top - 38, left: rect.left + rect.width / 2 - 14 }}
        aria-hidden="true"
      >
        {placeBelow ? '▲' : '▼'}
      </div>
      <div className="tour-card" style={cardStyle} role="dialog" aria-modal="true" aria-label={step.title}>
        <small>Step {index + 1} of {steps.length}</small>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        <div className="tour-actions">
          <button type="button" className="tour-skip" onClick={close}>Skip</button>
          <button type="button" className="tour-next" onClick={next}>Continue</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
