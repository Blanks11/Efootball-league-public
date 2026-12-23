import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './guidedTour.css';

const PREFIX = 'efh_tour_v1:';
const read = (k) => { try { return localStorage.getItem(PREFIX + k) === '1'; } catch { return false; } };
const save = (k) => { try { localStorage.setItem(PREFIX + k, '1'); } catch { /* private mode */ } };
const Guide = ({ tilt = 0 }) => (
  <span className="tg-guide" style={{ transform: 'rotate(' + tilt + 'deg)' }} aria-hidden="true"><img src="/logo-mark.svg" alt="" /></span>
);

// scope limits the search to an open popup, since closed popups stay in the page.
export default function GuidedTour({ tourKey, userId, tour, scope = '' }) {
  const key = userId + ':' + tourKey;
  const off = userId + ':off';
  const [stage, setStage] = useState(() => (read(off) || read(key) ? 'off' : 'ask'));
  const [steps, setSteps] = useState([]);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const [cardH, setCardH] = useState(200);
  const card = useRef(null);
  const step = steps[index];
  const find = (name) => document.querySelector(scope + ' [data-tour="' + name + '"]');

  function done() { save(key); setStage('off'); setRect(null); }
  function skip() { save(off); done(); }
  function start() {
    const available = tour.steps.filter((x) => find(x.target));
    if (!available.length) return setStage('empty');
    setSteps(available);
    setIndex(0);
    setRect(null);
    setStage('on');
  }
  function next() {
    if (index + 1 >= steps.length) return done();
    setIndex(index + 1);
  }

  useEffect(() => {
    if (stage !== 'on' || !step) return undefined;
    const element = find(step.target);
    if (!element) return undefined;
    element.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const measure = () => {
      const r = element.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      if (card.current) setCardH(card.current.offsetHeight);
    };
    measure();
    // Popups animate and pages load late, so keep the highlight in step.
    const timer = setInterval(measure, 100);
    return () => clearInterval(timer);
  }, [stage, step]);

  if (!tour.steps.length) return null;

  if (stage === 'off') {
    return createPortal(
      <button type="button" className="tg-tab" onClick={start}><img src="/logo-mark.svg" alt="" />Tutorial</button>,
      document.body
    );
  }

  if (stage === 'ask' || stage === 'empty') {
    const empty = stage === 'empty';
    return createPortal(
      <div className="tg-layer tg-dim">
        <div className="tg-card tg-center" role="dialog" aria-modal="true" aria-label={tour.title}>
          <Guide />
          <h3>{empty ? 'Nothing to show yet' : tour.title}</h3>
          <p>{empty ? 'Add some data here, then tap Tutorial again.' : 'Want me to show you around? If you skip, I will stop popping up. The Tutorial tab is always there.'}</p>
          <div className="tg-actions">
            {empty ? <span /> : <button type="button" className="tg-skip" onClick={skip}>Skip</button>}
            <button type="button" className="tg-next" onClick={empty ? () => setStage('off') : start}>{empty ? 'OK' : 'Show me'}</button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  if (!step || !rect) return createPortal(<div className="tg-layer tg-dim" />, document.body);

  const vh = window.innerHeight;
  const below = vh - rect.top - rect.height >= rect.top;
  const wanted = below ? rect.top + rect.height + 76 : rect.top - cardH - 52;
  const top = Math.max(60, Math.min(wanted, vh - cardH - 12));
  const x = rect.left + rect.width / 2;
  const tilt = Math.max(-14, Math.min(14, (x - window.innerWidth / 2) / 12));

  return createPortal(
    <div className="tg-layer">
      <div className="tg-spot" style={{ top: rect.top - 6, left: rect.left - 6, width: rect.width + 12, height: rect.height + 12 }} />
      <div className={below ? 'tg-point is-up' : 'tg-point'} style={{ top: below ? rect.top + rect.height + 10 : rect.top - 34, left: x - 11 }} aria-hidden="true"><i /></div>
      <div ref={card} className="tg-card tg-move" style={{ top }} role="dialog" aria-modal="true" aria-label={step.title}>
        <Guide tilt={tilt} />
        <div key={index} className="tg-text">
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </div>
        <div className="tg-dots" aria-label={'Step ' + (index + 1) + ' of ' + steps.length}>
          {steps.map((item, i) => <i key={item.target} className={i === index ? 'is-on' : ''} />)}
        </div>
        <div className="tg-actions">
          <button type="button" className="tg-skip" onClick={skip}>Skip</button>
          <button type="button" className="tg-next" onClick={next}>{index + 1 === steps.length ? 'Done' : 'Continue'}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
