import { useState } from 'react';
import Duck from '../components/Duck.jsx';
import { COLORS } from '../config.js';

export default function Rules({ me, onDone }) {
  const home = me?.homeColor ?? 0;
  const steps = [
    { art: <div className="rule-art stack sh-m">{[0, 1, 2].map((i) => <Duck key={i} color={home} size={110} style={{ '--i': i }} />)}</div>,
      title: <>קיבלת 10 ברווזים <em>{COLORS[home].plural}</em></>, text: 'זה צבע הבית שלך. לחברים אחרים בקהילה יש צבעים אחרים.' },
    { art: <div className="rule-art meet sh-b"><Duck color={home} size={110} /><span className="spark" /><Duck color={(home + 3) % 10} size={110} flip /></div>,
      title: <>פוגשים <em>חבר/ת קהילה</em></>, text: 'עם צבע בית שונה משלך. לכל אדם – החלפה אחת.' },
    { art: <div className="rule-art qr-art sh-y"><div className="qr-fake" /></div>,
      title: <>סורקים <em>ומחליפים</em></>, text: 'אחד מציג קוד, השני סורק. כל אחד נותן ברווז ומקבל ברווז.' },
    { art: <div className="rule-art rainbow sh-m">{COLORS.map((c) => <Duck key={c.id} color={c.id} size={54} />)}</div>,
      title: <>אוספים <em>10 צבעים</em></>, text: '= פגשת לפחות 9 אנשים חדשים. ואל תשכחו סלפי משותף לקהילה.' },
  ];
  const [i, setI] = useState(0);
  const s = steps[i];
  return (
    <div className="rules">
      <div className="rules-card" key={i}>
        {s.art}
        <span className="kicker">שלב {i + 1} מתוך {steps.length}</span>
        <h2>{s.title}</h2>
        <p>{s.text}</p>
      </div>
      <div className="dots">{steps.map((_, k) => <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`שלב ${k + 1}`} />)}</div>
      <button className="btn btn-primary" onClick={() => (i < steps.length - 1 ? setI(i + 1) : onDone())}>
        {i < steps.length - 1 ? 'הבא' : 'יאללה, מתחילים'}
      </button>
      {i < steps.length - 1 && <button className="btn-link" onClick={onDone}>דלג</button>}
    </div>
  );
}
