import { useCallback, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import Scanner from '../components/Scanner.jsx';
import Duck from '../components/Duck.jsx';
import { COLORS } from '../config.js';
import { parseSwapCode } from '../backend/logic.js';

export function swapLink(code) {
  return `${location.origin}${location.pathname}#swap=${code}`;
}

export default function Swap({ me, backend, onSwapCode, busy, error }) {
  const [tab, setTab] = useState('show');
  const [qr, setQr] = useState('');
  const [manual, setManual] = useState('');
  useEffect(() => {
    QRCode.toDataURL(swapLink(me.code), { margin: 1, width: 520, color: { dark: '#0B1F5C', light: '#FFFFFF' } }).then(setQr);
  }, [me.code]);
  const onCode = useCallback((c) => onSwapCode(c), [onSwapCode]);

  return (
    <div className="screen swap-screen">
      <div className="tabs">
        <button className={tab === 'show' ? 'on' : ''} onClick={() => setTab('show')}>הקוד שלי</button>
        <button className={tab === 'scan' ? 'on' : ''} onClick={() => setTab('scan')}>סריקה</button>
      </div>

      {tab === 'show' ? (
        <div className="qr-card">
          <span className="kicker">צבע הבית: {COLORS[me.homeColor].name}</span>
          <div className="qr-ducks"><Duck color={me.homeColor} size={64} /></div>
          {qr && <img src={qr} alt="קוד החלפה" className="qr" />}
          <div className="code">{me.code}</div>
          <p className="muted">תנו לחבר/ת הקהילה לסרוק</p>
        </div>
      ) : (
        <div className="scan-wrap">
          {!busy && <Scanner onCode={onCode} />}
          {busy && <div className="scanner busy"><div className="spinner" /></div>}
          <form className="manual" onSubmit={(e) => { e.preventDefault(); const c = parseSwapCode(manual); if (c) onSwapCode(c); }}>
            <input value={manual} onChange={(e) => setManual(e.target.value.toUpperCase())} placeholder="או הקלידו קוד" maxLength={8} dir="ltr" />
            <button className="btn btn-primary" disabled={busy || manual.length < 4}>החלפה</button>
          </form>
        </div>
      )}

      {error && <div className="toast-err">{error}</div>}

      {backend.mode === 'demo' && (
        <button className="btn btn-ghost wide" disabled={busy} onClick={() => onSwapCode('__demo__')}>
          הדגמה: החלפה עם משתתף אקראי
        </button>
      )}
    </div>
  );
}
