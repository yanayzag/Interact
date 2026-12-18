import Duck from '../components/Duck.jsx';
import { COLORS } from '../config.js';
import { distinctCount } from '../backend/logic.js';

export default function Ducks({ me, onSwap }) {
  const owned = me.ducks.flatMap((n, c) => Array(n).fill(c));
  const distinct = distinctCount(me.ducks);
  const done = distinct === 10;
  return (
    <div className="screen ducks-screen">
      <section className="pond">
        <span className="kicker">הבריכה שלך</span>
        <div className="pond-ducks">
          {owned.map((c, i) => (
            <Duck key={i} color={c} size={60} flip={i % 2 === 1} className="bob" style={{ animationDelay: `${(i * 0.37) % 2}s` }} />
          ))}
        </div>
        <svg className="waves" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 Q 25 8 50 20 T 100 20 T 150 20 T 200 20 T 250 20 T 300 20 T 350 20 T 400 20 V40 H0Z" /></svg>
      </section>

      <section className="stats">
        <div className="stat"><b>{me.swaps || 0}</b><span>החלפות</span></div>
        <div className="stat"><b>{distinct}<small>/10</small></b><span>צבעים</span></div>
        <div className="stat"><b>{owned.length}</b><span>ברווזים</span></div>
      </section>

      <section className="card sh-m">
        <div className="card-head">
          <h3>{done ? 'השלמת את הקשת!' : 'הקשת שלך'}</h3>
          <span className="muted">צבע בית: <i className="dot" style={{ background: COLORS[me.homeColor].base }} /> <b>{COLORS[me.homeColor].name}</b></span>
        </div>
        <div className="colorbar">
          {COLORS.map((c) => (
            <span key={c.id} className={me.ducks[c.id] > 0 ? 'on' : ''} style={{ '--c': c.base }} title={c.name} />
          ))}
        </div>
      </section>

      <section className="card sh-b">
        <div className="card-head"><h3>האוסף</h3><span className="muted">{10 - distinct ? `חסרים ${10 - distinct} צבעים` : 'מושלם'}</span></div>
        <div className="collection">
          {COLORS.map((c) => {
            const n = me.ducks[c.id];
            return (
              <div key={c.id} className={`slot ${n ? '' : 'empty'}`}>
                <Duck color={c.id} size={56} silhouette={!n} />
                {n > 0 && <span className="count">{n}</span>}
                <small>{c.name}</small>
              </div>
            );
          })}
        </div>
      </section>

      {!done && <button className="btn btn-yellow wide" onClick={onSwap}>להחלפה הבאה ←</button>}
    </div>
  );
}
