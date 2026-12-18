import { useEffect, useState } from 'react';
import Duck from '../components/Duck.jsx';
import Logo from '../components/Logo.jsx';
import { EVENT } from '../config.js';

function useCountdown(iso) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return ms > -12 * 3600e3 ? <>זה<b>היום!</b></> : null;
  const d = Math.floor(ms / 86400e3), h = Math.floor((ms % 86400e3) / 3600e3);
  return d > 0 ? <>עוד<b>{d}</b>ימים</> : <>עוד<b>{h}</b>שעות</>;
}

export default function Splash({ onSignIn, demo, busy, error }) {
  const countdown = useCountdown(EVENT.dateISO);
  return (
    <div className="splash">
      <svg className="splash-wave top" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V40C300 110 140 120 0 70Z" fill="#0F69C0" /></svg>
      <svg className="splash-wave bot" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C120 10 260 20 400 60V90H0Z" fill="#FFDD09" /></svg>
      <div className="splash-top"><Logo height={64} /></div>
      {countdown && <div className="burst"><span>{countdown}</span></div>}
      <div className="splash-ducks">
        {[0, 4, 7, 2, 5].map((c, i) => (
          <Duck key={c} color={c} size={i === 2 ? 118 : 74} flip={i > 2} className={`float f${i}`} />
        ))}
      </div>
      <span className="kicker">משחק הקהילה בכנס</span>
      <h1 className="splash-title">ברווזי<span className="wm">Learn<em>IN</em></span></h1>
      <p className="splash-sub">פוגשים. מחליפים. אוספים 10 צבעים.</p>
      <div className="event-chip">
        <strong className="num">{EVENT.dateLabel}</strong>
        <span>{EVENT.place}</span>
      </div>
      <button className="btn btn-google" onClick={onSignIn} disabled={busy}>
        <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        {busy ? 'מתחבר…' : 'התחברות עם Google'}
      </button>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {demo && <p className="demo-note">מצב הדגמה – ללא Firebase, הנתונים נשמרים במכשיר בלבד</p>}
    </div>
  );
}
