import { useEffect, useRef, useState } from 'react';
import Duck from '../components/Duck.jsx';
import { COMMUNITY_URL, EVENT, HASHTAGS, LOGO_URL } from '../config.js';
import { duckDataUrl } from '../duck.js';

const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
async function duckImg(color, flip) {
  try { return await loadImg(`/ducks/duck-${color}.png`).then((i) => ({ i, flip })); } catch { return { i: await loadImg(duckDataUrl(color, { flip })), flip: false }; }
}

async function compose(source, { gave, got, withName }) {
  const W = 1080, H = 1350, BAR = 260;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const sw = source.videoWidth || source.naturalWidth || source.width, sh = source.videoHeight || source.naturalHeight || source.height;
  const scale = Math.max(W / sw, (H - BAR) / sh);
  const dw = sw * scale, dh = sh * scale;
  ctx.save();
  if (source.tagName === 'VIDEO') { ctx.translate(W, 0); ctx.scale(-1, 1); }
  ctx.drawImage(source, (W - dw) / 2, (H - BAR - dh) / 2, dw, dh);
  ctx.restore();
  const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#1B4DDB';
  const grad = ctx.createLinearGradient(0, 0, 0, 220); grad.addColorStop(0, 'rgba(0,0,0,.45)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 220);
  try { const logo = await loadImg(LOGO_URL); const lh = 80; ctx.drawImage(logo, 56, 50, (logo.width / logo.height) * lh, lh); } catch { /* no logo */ }
  ctx.fillStyle = brand; ctx.fillRect(0, H - BAR, W, BAR);
  const [a, b] = await Promise.all([duckImg(gave, false), duckImg(got, true)]);
  const drawDuck = ({ i, flip }, x, y, w) => {
    const h = w * 0.78; ctx.save();
    if (flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(i, 0, 0, w, h); } else ctx.drawImage(i, x, y, w, h);
    ctx.restore();
  };
  drawDuck(a, 40, H - BAR - 120, 230);
  drawDuck(b, W - 270, H - BAR - 120, 230);
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.font = '800 64px Rubik, Arial, sans-serif';
  ctx.fillText(`החלפנו ברווזים! 🦆`, W / 2, H - BAR + 110);
  ctx.font = '500 40px Rubik, Arial, sans-serif';
  ctx.fillText(`עם ${withName} · ${EVENT.dateLabel} ${EVENT.place}`, W / 2, H - BAR + 178);
  ctx.font = '500 32px Rubik, Arial, sans-serif'; ctx.globalAlpha = 0.8; ctx.direction = 'ltr';
  ctx.fillText(HASHTAGS, W / 2, H - BAR + 230);
  return new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.9));
}

export default function Selfie({ swap, onClose }) {
  const video = useRef(null);
  const fileRef = useRef(null);
  const [camOk, setCamOk] = useState(true);
  const [shot, setShot] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let stream;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false })
      .then((s) => { stream = s; video.current.srcObject = s; video.current.play(); })
      .catch(() => setCamOk(false));
    if (!navigator.mediaDevices) setCamOk(false);
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, []);

  const take = async (src) => {
    setBusy(true);
    const blob = await compose(src, swap);
    setShot({ blob, url: URL.createObjectURL(blob) });
    setBusy(false);
  };
  const fromFile = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    take(await loadImg(URL.createObjectURL(f)));
  };
  const caption = `פגשתי את ${swap.withName} בכנס LearnIN והחלפנו ברווזים 🦆 ${HASHTAGS}`;
  const share = async () => {
    const file = new File([shot.blob], 'learnin-ducks.jpg', { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], text: caption }); return; } catch { /* cancelled */ }
    }
    const a = document.createElement('a'); a.href = shot.url; a.download = 'learnin-ducks.jpg'; a.click();
  };

  return (
    <div className="selfie">
      <button className="icon-btn close" onClick={onClose} aria-label="סגירה">✕</button>
      {!shot ? (
        <>
          <div className="viewfinder">
            {camOk ? <video ref={video} playsInline muted /> : <div className="nocam">📷<p>אין גישה למצלמה</p></div>}
            <div className="vf-overlay">
              <Duck color={swap.gave} size={92} className="vf-l" />
              <Duck color={swap.got} size={92} flip className="vf-r" />
              <div className="vf-bar">החלפנו ברווזים! · {EVENT.dateLabel}</div>
            </div>
          </div>
          <p className="selfie-hint">תצטופפו, תחייכו, ו… קוואק!</p>
          <div className="selfie-actions">
            {camOk && <button className="shutter" disabled={busy} onClick={() => take(video.current)} aria-label="צילום" />}
            <button className="btn btn-ghost light" onClick={() => fileRef.current.click()}>מהגלריה</button>
            <input ref={fileRef} type="file" accept="image/*" capture="user" hidden onChange={fromFile} />
          </div>
        </>
      ) : (
        <>
          <img className="shot" src={shot.url} alt="סלפי" />
          <div className="selfie-actions col">
            <button className="btn btn-light" onClick={share}>שיתוף / שמירה</button>
            <a className="btn btn-ghost light" href={COMMUNITY_URL} target="_blank" rel="noreferrer"
              onClick={() => navigator.clipboard?.writeText(caption)}>להעלות לקהילת LearnIN בלינקדאין</a>
            <button className="btn-link light" onClick={() => setShot(null)}>צילום מחדש</button>
          </div>
        </>
      )}
    </div>
  );
}
