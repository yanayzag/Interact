import { useCallback, useEffect, useRef, useState } from 'react';
import { backend } from './backend/index.js';
import { parseSwapCode } from './backend/logic.js';
import Logo from './components/Logo.jsx';
import Avatar from './components/Avatar.jsx';
import { IconBoard, IconDucks, IconInfo, IconSwap, IconTrophy } from './components/Icons.jsx';
import { EVENT } from './config.js';
import Splash from './screens/Splash.jsx';
import Rules from './screens/Rules.jsx';
import Ducks from './screens/Ducks.jsx';
import Swap from './screens/Swap.jsx';
import SwapAnimation from './screens/SwapAnimation.jsx';
import Selfie from './screens/Selfie.jsx';
import QuackBoard from './screens/QuackBoard.jsx';
import Leaderboard from './screens/Leaderboard.jsx';

const SEEN = 'learnin-ducks-seen-swaps';
const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN)) || []; } catch { return []; } };
const markSeen = (id) => localStorage.setItem(SEEN, JSON.stringify([...seen().slice(-50), id]));

// pending swap code from a scanned link (…#swap=CODE), kept across the Google sign-in
const pendingFromHash = parseSwapCode(location.hash);
if (pendingFromHash) { sessionStorage.setItem('pendingSwap', pendingFromHash); history.replaceState(null, '', location.pathname); }

export default function App() {
  const [user, setUser] = useState(undefined);
  const [me, setMe] = useState(null);
  const [tab, setTab] = useState('ducks');
  const [showRules, setShowRules] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [anim, setAnim] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [signing, setSigning] = useState(false);
  const lastErr = useRef({ code: '', at: 0 });

  const [authError, setAuthError] = useState('');
  useEffect(() => backend.onAuth(setUser, setAuthError), []);
  useEffect(() => {
    if (!user) { setMe(null); return; }
    return backend.watchMe(user.uid, setMe);
  }, [user]);
  useEffect(() => {
    if (me && !localStorage.getItem('rules-seen-' + me.uid)) setShowRules(true);
  }, [me?.uid]);

  // Both sides of a swap see the animation: it is driven by `lastSwap` on the player's own document.
  useEffect(() => {
    const ls = me?.lastSwap;
    if (!ls || seen().includes(ls.id)) return;
    markSeen(ls.id);
    if (Date.now() - ls.at < 120000) { setAnim(ls); setTab('ducks'); }
  }, [me?.lastSwap?.id]);

  const doSwap = useCallback(async (code) => {
    if (busy) return;
    if (code === lastErr.current.code && Date.now() - lastErr.current.at < 4000) return;
    setBusy(true); setError('');
    try {
      if (code === '__demo__') await backend.demoRandomSwap();
      else await backend.swapWith(code);
    } catch (e) {
      lastErr.current = { code, at: Date.now() };
      setError(e.message || 'משהו השתבש, נסו שוב');
      setTimeout(() => setError(''), 4500);
    } finally { setBusy(false); }
  }, [busy]);

  // run a swap that arrived via a scanned link
  useEffect(() => {
    const p = sessionStorage.getItem('pendingSwap');
    if (me && p) { sessionStorage.removeItem('pendingSwap'); setTab('swap'); doSwap(p); }
  }, [me?.uid]);

  if (user === undefined) return <div className="boot"><Logo height={40} /></div>;
  if (!user || !me) {
    return <Splash demo={backend.mode === 'demo'} error={authError} busy={signing || (user && !me)} onSignIn={async () => {
      setSigning(true); setAuthError('');
      try { await backend.signIn(); } catch (e) { setAuthError(e.message); } finally { setSigning(false); }
    }} />;
  }
  if (showRules) return <Rules me={me} onDone={() => { localStorage.setItem('rules-seen-' + me.uid, '1'); setShowRules(false); }} />;

  return (
    <div className="app">
      <header className="topbar">
        <Logo height={26} />
        <div className="event-mini"><b>{EVENT.dateLabel}</b> · {EVENT.place}</div>
        <button className="avatar-btn" onClick={() => confirm('להתנתק?') && backend.signOut()} aria-label="חשבון">
          <Avatar name={me.name} photo={me.photo} color={me.homeColor} size={32} />
        </button>
      </header>

      <main>
        {tab === 'ducks' && <Ducks me={me} onSwap={() => setTab('swap')} />}
        {tab === 'swap' && <Swap me={me} backend={backend} onSwapCode={doSwap} busy={busy} error={error} />}
        {tab === 'board' && <QuackBoard me={me} backend={backend} />}
        {tab === 'lb' && <Leaderboard me={me} backend={backend} />}
      </main>

      <nav className="bottomnav">
        <button className={tab === 'ducks' ? 'on' : ''} onClick={() => setTab('ducks')}><IconDucks /><span>ברווזים</span></button>
        <button className={tab === 'board' ? 'on' : ''} onClick={() => setTab('board')}><IconBoard /><span>קווק בורד</span></button>
        <button className={`swap-fab ${tab === 'swap' ? 'on' : ''}`} onClick={() => setTab('swap')} aria-label="החלפה"><IconSwap /></button>
        <button className={tab === 'lb' ? 'on' : ''} onClick={() => setTab('lb')}><IconTrophy /><span>הישגים</span></button>
        <button onClick={() => setShowRules(true)}><IconInfo /><span>חוקים</span></button>
      </nav>

      {anim && <SwapAnimation swap={anim} me={me} onClose={() => setAnim(null)} onSelfie={() => { setSelfie(anim); setAnim(null); }} />}
      {selfie && <Selfie swap={selfie} onClose={() => setSelfie(null)} />}
    </div>
  );
}
