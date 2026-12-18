import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { parseSwapCode } from '../backend/logic.js';

export default function Scanner({ onCode }) {
  const video = useRef(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let stream, raf, stopped = false;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const detector = 'BarcodeDetector' in window ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;
    const tick = async () => {
      if (stopped) return;
      const v = video.current;
      if (v && v.readyState >= 2) {
        let text = null;
        try {
          if (detector) {
            const r = await detector.detect(v);
            text = r[0]?.rawValue;
          } else {
            const w = 360, h = Math.round((v.videoHeight / v.videoWidth) * w) || 360;
            canvas.width = w; canvas.height = h;
            ctx.drawImage(v, 0, 0, w, h);
            text = jsQR(ctx.getImageData(0, 0, w, h).data, w, h)?.data;
          }
        } catch { /* keep scanning */ }
        const code = text && parseSwapCode(text);
        if (code) { stopped = true; onCode(code); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((s) => { stream = s; if (video.current) { video.current.srcObject = s; video.current.play(); } tick(); })
      .catch(() => setErr('אין גישה למצלמה – אפשר להקליד את הקוד למטה'));
    return () => { stopped = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); };
  }, [onCode]);
  return (
    <div className="scanner">
      {err ? <div className="scanner-err">{err}</div> : <video ref={video} playsInline muted />}
      <div className="scanner-frame"><i /><i /><i /><i /></div>
    </div>
  );
}
