import { useEffect, useState } from 'react';
import Avatar from '../components/Avatar.jsx';
import Duck from '../components/Duck.jsx';
import { COLORS } from '../config.js';

function ago(t) {
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (m < 1) return 'עכשיו';
  if (m < 60) return `לפני ${m} ד׳`;
  return `לפני ${Math.round(m / 60)} ש׳`;
}

export default function QuackBoard({ me, backend }) {
  const [quacks, setQuacks] = useState([]);
  const [text, setText] = useState('');
  const [want, setWant] = useState(null);
  useEffect(() => backend.watchQuacks(setQuacks), [backend]);
  const missing = COLORS.filter((c) => !me.ducks[c.id]);
  const post = async (e) => {
    e.preventDefault();
    const t = text.trim() || (want != null ? `מחפש/ת ברווז ${COLORS[want].name}!` : '');
    if (!t) return;
    await backend.postQuack(me, { text: t, want });
    setText(''); setWant(null);
  };
  return (
    <div className="screen board-screen">
      <div className="screen-head"><span className="kicker">מי מחפש מה?</span><h2 className="screen-title">קווק <em>בורד</em></h2></div>
      <form className="card compose sh-b" onSubmit={post}>
        <div className="want-row">
          <span className="muted">מחפש/ת:</span>
          {missing.map((c) => (
            <button type="button" key={c.id} className={`chip ${want === c.id ? 'on' : ''}`} style={{ '--c': c.base }} onClick={() => setWant(want === c.id ? null : c.id)}>
              <Duck color={c.id} size={36} />
            </button>
          ))}
          {!missing.length && <span className="muted">יש לך את כל הצבעים</span>}
        </div>
        <div className="compose-row">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={140} placeholder="איפה את/ה? מה חסר לך?" />
          <button className="btn btn-primary" disabled={!text.trim() && want == null}>קוואק</button>
        </div>
      </form>
      <ul className="quacks">
        {quacks.map((q) => (
          <li key={q.id} className="card quack">
            <Avatar name={q.name} photo={q.photo} color={q.homeColor} size={42} />
            <div className="quack-body">
              <div className="quack-head"><b>{q.name}</b><span className="muted">{ago(q.at)}</span></div>
              <p>{q.text}</p>
              <div className="quack-tags">
                {q.want != null && <span className="tag want" style={{ '--c': COLORS[q.want].base }}>מחפש/ת {COLORS[q.want].name}</span>}
                <span className="tag" style={{ '--c': COLORS[q.homeColor].base }}>מחלק/ת {COLORS[q.homeColor].name}</span>
              </div>
            </div>
            {q.uid === me.uid && <button className="icon-btn small" onClick={() => backend.deleteQuack(q.id)} aria-label="מחיקה">✕</button>}
          </li>
        ))}
        {!quacks.length && <li className="empty-state">עוד אין קוואקים. תהיו הראשונים!</li>}
      </ul>
    </div>
  );
}
