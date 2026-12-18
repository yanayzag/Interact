import { useId, useMemo, useState } from 'react';
import { duckSvg } from '../duck.js';

// Codex-generated PNGs (public/ducks/duck-<id>.png) are used when present; otherwise the vector duck.
const pngStatus = {};

export default function Duck({ color, flip = false, silhouette = false, size = 64, className = '', style }) {
  const uid = useId().replace(/[^a-z0-9]/gi, '');
  const svg = useMemo(() => duckSvg(color, { flip, uid, silhouette }), [color, flip, uid, silhouette]);
  const src = `/ducks/duck-${color}.png`;
  const [png, setPng] = useState(pngStatus[color] === true);
  const tryPng = !silhouette && pngStatus[color] !== false;
  return (
    <span className={`duck ${className}`} style={{ width: size, height: size * 0.78, ...style }}>
      {tryPng && (
        <img
          src={src}
          alt=""
          style={{ display: png ? 'block' : 'none', transform: flip ? 'scaleX(-1)' : undefined }}
          onLoad={() => { pngStatus[color] = true; setPng(true); }}
          onError={() => { pngStatus[color] = false; setPng(false); }}
        />
      )}
      {!png && <span className="duck-svg" dangerouslySetInnerHTML={{ __html: svg }} />}
    </span>
  );
}
