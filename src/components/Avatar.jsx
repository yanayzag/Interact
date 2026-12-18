import { COLORS } from '../config.js';
export default function Avatar({ name = '', photo, color, size = 40 }) {
  const ring = color != null ? COLORS[color].base : 'transparent';
  return (
    <span className="avatar" style={{ width: size, height: size, boxShadow: `0 0 0 3px ${ring}` }}>
      {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" /> : <b style={{ fontSize: size * 0.42 }}>{name.trim().slice(0, 1)}</b>}
    </span>
  );
}
