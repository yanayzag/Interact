import { useEffect, useState } from 'react';
import Duck from '../components/Duck.jsx';
import { COLORS } from '../config.js';
import { quack, buzz } from '../sound.js';

// Phases: enter (ducks slide in from both sides) → spin (they twirl around each other and swap places) → reveal
export default function SwapAnimation({ swap, me, onSelfie, onClose }) {
  const [phase, setPhase] = useState('enter');
  useEffect(() => {
    const t = [
      setTimeout(() => { setPhase('spin'); quack(); buzz(); }, 1100),
      setTimeout(() => setPhase('swapped'), 2700),
      setTimeout(() => { setPhase('reveal'); quack(); }, 3500),
    ];
    return () => t.forEach(clearTimeout);
  }, []);
  const got = COLORS[swap.got];
  const first = me.ducks[swap.got] === 1;
  return (
    <div className={`swap-anim phase-${phase}`} onClick={() => phase !== 'reveal' && setPhase('reveal')}>
      <div className="bubbles">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--d': `${(i % 5) * 0.4}s` }} />)}</div>
      <div className="stage">
        <div className="orbit">
          <div className="slot-l"><div className="mover"><Duck color={swap.gave} size={130} /></div></div>
          <div className="slot-r"><div className="mover"><Duck color={swap.got} size={130} flip /></div></div>
        </div>
        <div className="hearts">✦</div>
      </div>
      <div className="reveal">
        <div className="reveal-duck"><Duck color={swap.got} size={170} /></div>
        <h2>קיבלת ברווז {got.name}!</h2>
        <p>{first ? 'צבע חדש לאוסף 🎉' : 'עוד אחד לאוסף'} · מ{swap.withName}</p>
        <button className="btn btn-light" onClick={onSelfie}>📸 סלפי ביחד לקהילה</button>
        <button className="btn-link light" onClick={onClose}>אחר כך</button>
      </div>
    </div>
  );
}
