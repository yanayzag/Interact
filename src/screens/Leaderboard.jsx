import { useEffect, useState } from 'react';
import Avatar from '../components/Avatar.jsx';
import { COLORS } from '../config.js';
import { distinctCount, rankPlayers } from '../backend/logic.js';

export default function Leaderboard({ me, backend }) {
  const [players, setPlayers] = useState([]);
  useEffect(() => backend.watchPlayers(setPlayers), [backend]);
  const ranked = rankPlayers(players);
  const myRank = ranked.findIndex((p) => p.uid === me.uid) + 1;
  const totalSwaps = Math.round(players.reduce((s, p) => s + (p.swaps || 0), 0) / 2);
  const podium = ranked.slice(0, 3);
  return (
    <div className="screen lb-screen">
      <div className="screen-head"><span className="kicker">מי אסף הכי הרבה?</span><h2 className="screen-title">לוח <em>הישגים</em></h2></div>
      <div className="lb-summary">
        <div><b>{players.length}</b><span>משתתפים</span></div>
        <div><b>{totalSwaps}</b><span>החלפות בכנס</span></div>
        <div><b>{myRank || '–'}</b><span>המקום שלך</span></div>
      </div>
      <div className="podium">
        {[1, 0, 2].map((k) => podium[k] && (
          <div key={podium[k].uid} className={`pod pod-${k + 1}`}>
            <Avatar name={podium[k].name} photo={podium[k].photo} color={podium[k].homeColor} size={k ? 52 : 68} />
            <b>{podium[k].name.split(' ')[0]}</b>
            <span>{distinctCount(podium[k].ducks)}/10</span>
            <div className="pod-base">{k + 1}</div>
          </div>
        ))}
      </div>
      <ol className="lb-list">
        {ranked.slice(3, 100).map((p, i) => (
          <li key={p.uid} className={p.uid === me.uid ? 'me' : ''}>
            <span className="rank">{i + 4}</span>
            <Avatar name={p.name} photo={p.photo} color={p.homeColor} size={36} />
            <div className="lb-main">
              <b>{p.name}</b>
              <div className="mini-bar">{COLORS.map((c) => <i key={c.id} style={{ background: p.ducks[c.id] ? c.base : undefined }} />)}</div>
            </div>
            <span className="lb-score">{distinctCount(p.ducks)}<small>/10</small></span>
          </li>
        ))}
      </ol>
    </div>
  );
}
