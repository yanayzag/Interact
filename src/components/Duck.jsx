import { useId, useMemo, useState } from 'react';
import { duckSvg } from '../duck.js';

// Duck art lives in public/ducks/duck-<id>.png (square, side profile facing right, transparent).
// If a file is missing, a vector duck is drawn instead.
const pngStatus = {};

export default function Duck({ color, flip = false, silhouette = false, size = 64, className = '', style }) {
  const uid = useId().replace(/[^a-z0-9]/gi, '');
  const [failed, setFailed] = useState(pngStatus[color] === false);
  const svg = useMemo(() => (failed ? duckSvg(color, { flip, uid, silhouette }) : ''), [failed, color, flip, uid, silhouette]);
  return (
    <span className={`duck ${silhouette ? 'sil' : ''} ${color === 8 ? 'dark' : ''} ${className}`} style={{ width: size, height: size, ...style }}>
      {failed ? (
        <span className="duck-svg" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <img
          src={`/ducks/duck-${color}.png`}
          alt=""
          draggable="false"
          style={{ transform: flip ? 'scaleX(-1)' : undefined }}
          onError={() => { pngStatus[color] = false; setFailed(true); }}
        />
      )}
    </span>
  );
}
