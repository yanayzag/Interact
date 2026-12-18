// Demo backend: everything lives in localStorage, with simulated community members.
// Used automatically when no Firebase config is present (see .env.example).
import { computeSwap, newDucks, pickLeastUsedColor, randomCode, SwapError } from './logic.js';

const KEY = 'learnin-ducks-demo-v1';
const BOT_NAMES = ['נועה לוי', 'איתי כהן', 'מיכל אברהם', 'דניאל פרץ', 'שירה מזרחי', 'עומר ביטון', 'יעל שפירא',
  'רון גולן', 'תמר אוחיון', 'אורי דהן', 'הילה רוזן', 'גיא חדד', 'ליאור נחום', 'מאיה אלון', 'עידו ברק', 'רותם שלום'];
const BOT_QUACKS = [
  ['מישהו עם ברווז סגול? אני ליד עמדת הקפה ☕', 4],
  ['חסר לי רק ירוק! מי בא להחליף?', 7],
  ['מחלקת ברווזים צהובים בכניסה לאולם 🦆', null],
  ['יש פה ברווז שחור? מחפשת כבר שעה 😅', 8],
];

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
function seed() {
  const counts = Array(10).fill(0);
  const players = BOT_NAMES.map((name, i) => {
    const homeColor = pickLeastUsedColor(counts); counts[homeColor]++;
    return { uid: 'bot' + i, name, photo: '', homeColor, ducks: newDucks(homeColor), swaps: 0, partners: [], code: randomCode(), completedAt: null, lastSwap: null, createdAt: Date.now(), bot: true };
  });
  const st = { me: null, players, counts, quacks: [] };
  // let the bots trade a bit so the leaderboard is alive
  for (let k = 0; k < 40; k++) {
    const a = players[Math.floor(Math.random() * players.length)], b = players[Math.floor(Math.random() * players.length)];
    try { const r = computeSwap(a, b); Object.assign(a, r.me); Object.assign(b, r.them); } catch { /* skip invalid pairs */ }
  }
  st.quacks = BOT_QUACKS.map(([text, want], i) => {
    const p = players[i * 3];
    return { id: 'q' + i, uid: p.uid, name: p.name, photo: '', homeColor: p.homeColor, text, want, at: Date.now() - (i + 1) * 7 * 60000 };
  });
  return st;
}

export function createDemoBackend() {
  let st = load() || seed();
  const subs = new Set();
  const save = () => { localStorage.setItem(KEY, JSON.stringify(st)); subs.forEach((f) => f()); };
  const sub = (fn) => { subs.add(fn); fn(); return () => subs.delete(fn); };
  const all = () => (st.me ? [st.me, ...st.players] : st.players);

  return {
    mode: 'demo',
    onAuth(cb) {
      return sub(() => cb(st.me ? { uid: st.me.uid, name: st.me.name, photo: st.me.photo } : null));
    },
    async signIn() {
      const name = (prompt('מצב הדגמה – איך קוראים לך?', 'אני') || 'אני').trim();
      const homeColor = pickLeastUsedColor(st.counts); st.counts[homeColor]++;
      st.me = { uid: 'me', name, photo: '', homeColor, ducks: newDucks(homeColor), swaps: 0, partners: [], code: randomCode(), completedAt: null, lastSwap: null, createdAt: Date.now() };
      save();
    },
    async signOut() { localStorage.removeItem(KEY); st = seed(); save(); },
    watchMe(uid, cb) { return sub(() => st.me && cb({ ...st.me })); },
    watchPlayers(cb) { return sub(() => cb(all().map((p) => ({ ...p })))); },
    async swapWith(code) {
      await new Promise((r) => setTimeout(r, 400));
      const them = st.players.find((p) => p.code === code);
      if (!them) throw new SwapError('הקוד לא נמצא – בדקו שוב');
      return this._swap(them);
    },
    _swap(them) {
      const res = computeSwap(st.me, them);
      const id = 's' + res.at;
      Object.assign(st.me, res.me, { lastSwap: { id, withUid: them.uid, withName: them.name, withPhoto: '', gave: res.meGave, got: res.meGot, at: res.at } });
      Object.assign(them, res.them);
      save();
      return res;
    },
    /** demo only: swap with a random community member that is a valid partner */
    async demoRandomSwap() {
      const ok = st.players.filter((p) => p.homeColor !== st.me.homeColor && !st.me.partners.includes(p.uid));
      if (!ok.length) throw new SwapError('החלפת עם כל המשתתפים בהדגמה 🎉');
      return this._swap(ok[Math.floor(Math.random() * ok.length)]);
    },
    watchQuacks(cb) { return sub(() => cb([...st.quacks].sort((a, b) => b.at - a.at))); },
    async postQuack(me, { text, want }) {
      st.quacks.push({ id: 'q' + Date.now(), uid: me.uid, name: me.name, photo: me.photo, homeColor: me.homeColor, text: text.slice(0, 140), want: want ?? null, at: Date.now() });
      save();
    },
    async deleteQuack(id) { st.quacks = st.quacks.filter((q) => q.id !== id); save(); },
  };
}
