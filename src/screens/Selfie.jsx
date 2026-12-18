import { useEffect, useRef, useState } from 'react';
import Duck from '../components/Duck.jsx';
import { IconClose } from '../components/Icons.jsx';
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
  // top: logo on a white plate with a magenta offset block (LearnIN card style)
  try {
    const logo = await loadImg(LOGO_URL); const lh = 120, lw = (logo.width / logo.height) * lh, pad = 18;
    ctx.fillStyle = '#E8399E'; ctx.fillRect(48 - 12, 48 + 12, lw + pad * 2, lh + pad * 2);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(48, 48, lw + pad * 2, lh + pad * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = '#0B0B10'; ctx.strokeRect(48, 48, lw + pad * 2, lh + pad * 2);
    ctx.drawImage(logo, 48 + pad, 48 + pad, lw, lh);
  } catch { /* no logo */ }
  // bottom bar: near-black with a yellow rule, as in the LearnIN deck
  ctx.fillStyle = '#0B0B10'; ctx.fillRect(0, H - BAR, W, BAR);
  ctx.fillStyle = '#FFDD09'; ctx.fillRect(0, H - BAR, W, 12);
  const [a, b] = await Promise.all([duckImg(gave, false), duckImg(got, true)]);
  const drawDuck = ({ i, flip }, x, y, w) => {
    ctx.save();
    if (flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(i, 0, 0, w, w); } else ctx.drawImage(i, x, y, w, w);
    ctx.restore();
  };
  drawDuck(a, 30, H - BAR - 190, 250);
  drawDuck(b, W - 280, H - BAR - 190, 250);
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.font = '900 70px Heebo, Rubik, Arial, sans-serif';
  ctx.fillText('החלפנו ברווזים!', W / 2, H - BAR + 105);
  ctx.font = '700 40px Heebo, Rubik, Arial, sans-serif'; ctx.fillStyle = '#B4B4C6';
  ctx.fillText(`עם ${withName} · ${EVENT.dateLabel} ${EVENT.place}`, W / 2, H - BAR + 170);
  ctx.font = '700 32px Heebo, Rubik, Arial, sans-serif'; ctx.fillStyle = '#FFDD09'; ctx.direction = 'ltr';
  ctx.fillText(HASHTAGS, W / 2, H - BAR + 228);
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
      <button className="icon-btn close" onClick={onClose} aria-label="סגירה"><IconClose /></button>
      {!shot ? (
        <>
          <div className="viewfinder">
            {camOk ? <video ref={video} playsInline muted /> : <div className="nocam"><p>אין גישה למצלמה</p></div>}
            <div className="vf-overlay">
              <Duck color={swap.gave} size={100} className="vf-l" />
              <Duck color={swap.got} size={100} flip className="vf-r" />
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
            <button className="btn btn-yellow" onClick={share}>שיתוף / שמירה</button>
            <a className="btn btn-ghost light" href={COMMUNITY_URL} target="_blank" rel="noreferrer"
              onClick={() => navigator.clipboard?.writeText(caption)}>להעלות לקהילת LearnIN בלינקדאין</a>
            <button className="btn-link light" onClick={() => setShot(null)}>צילום מחדש</button>
          </div>
        </>
      )}
    </div>
  );
}
