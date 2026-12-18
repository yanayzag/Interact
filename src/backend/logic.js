import { START_DUCKS } from '../config.js';

export const distinctCount = (ducks = []) => ducks.filter((n) => n > 0).length;

export function newDucks(homeColor) {
  const d = Array(10).fill(0);
  d[homeColor] = START_DUCKS;
  return d;
}

// Code alphabet without look-alike characters
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function randomCode(len = 5) {
  let s = '';
  for (let i = 0; i < len; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return s;
}

export function pickLeastUsedColor(counts = []) {
  const c = Array.from({ length: 10 }, (_, i) => counts[i] || 0);
  const min = Math.min(...c);
  const options = c.map((v, i) => (v === min ? i : -1)).filter((i) => i >= 0);
  return options[Math.floor(Math.random() * options.length)];
}

/** Which duck should `giver` hand to `receiver`? Prefer a spare duck of a colour the receiver is missing. */
export function pickDuckToGive(giver, receiver) {
  const g = giver.ducks, r = receiver.ducks;
  const colors = [...Array(10).keys()];
  const prefHome = (list) => (list.includes(giver.homeColor) ? giver.homeColor : list.sort((a, b) => g[b] - g[a])[0]);
  let list = colors.filter((c) => g[c] > 1 && r[c] === 0);
  if (list.length) return prefHome(list);
  list = colors.filter((c) => g[c] > 1);
  if (list.length) return prefHome(list);
  list = colors.filter((c) => g[c] > 0 && r[c] === 0);
  if (list.length) return list[0];
  return colors.find((c) => g[c] > 0);
}

export class SwapError extends Error {}

/** Validates and computes a 1-for-1 swap. Returns the new state of both players. */
export function computeSwap(me, them) {
  if (!me || !them) throw new SwapError('המשתמש לא נמצא');
  if (me.uid === them.uid) throw new SwapError('אי אפשר להחליף עם עצמך 🙂');
  if (me.homeColor === them.homeColor)
    throw new SwapError('לשניכם אותו צבע בית – חפשו חבר/ת קהילה עם צבע אחר!');
  if ((me.partners || []).includes(them.uid)) throw new SwapError(`כבר החלפת ברווז עם ${them.name} – פגשו מישהו חדש!`);

  const meGave = pickDuckToGive(me, them);
  const themGave = pickDuckToGive(them, me);
  const meDucks = [...me.ducks];
  const themDucks = [...them.ducks];
  meDucks[meGave]--; themDucks[meGave]++;
  themDucks[themGave]--; meDucks[themGave]++;

  const now = Date.now();
  const finish = (p, ducks) => (p.completedAt || distinctCount(ducks) < 10 ? p.completedAt || null : now);
  return {
    meGave,
    meGot: themGave,
    me: { ducks: meDucks, swaps: (me.swaps || 0) + 1, partners: [...(me.partners || []), them.uid], completedAt: finish(me, meDucks) },
    them: { ducks: themDucks, swaps: (them.swaps || 0) + 1, partners: [...(them.partners || []), me.uid], completedAt: finish(them, themDucks) },
    at: now,
  };
}

export function rankPlayers(players) {
  return [...players].sort((a, b) => {
    const ca = a.completedAt || Infinity, cb = b.completedAt || Infinity;
    if (ca !== cb) return ca - cb;
    const d = distinctCount(b.ducks) - distinctCount(a.ducks);
    if (d) return d;
    return (b.swaps || 0) - (a.swaps || 0);
  });
}

export function parseSwapCode(text = '') {
  const t = String(text).trim();
  const m = t.match(/swap=([A-Z0-9]{4,8})/i) || t.match(/^LEARNIN-DUCK:([A-Z0-9]{4,8})$/i) || t.match(/^([A-Z0-9]{4,8})$/i);
  return m ? m[1].toUpperCase() : null;
}
