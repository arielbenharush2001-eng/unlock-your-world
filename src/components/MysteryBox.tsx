import { useState } from 'react';
import { useGame } from '../state/GameContext';
import type { Reward } from '../data/collectibles';
import { Avatar } from './Avatar';
import { ActivityIcon } from './Icons';
import { Burst } from './ui';
import { sfx } from '../audio/sfx';

export function RewardVisual({ r, size = 80 }: { r: Reward; size?: number }) {
  const { save } = useGame();
  if (r.type === 'acc') return <Avatar cfg={{ ...save.avatar, acc: r.id }} size={size} />;
  if (r.type === 'color') return <Avatar cfg={{ ...save.avatar, color: r.hex }} size={size} />;
  if (r.type === 'relic') return <ActivityIcon id={r.icon} size={size * 0.7} color="#ffd23f" />;
  return <span style={{ fontSize: size * 0.5 }}>✨</span>;
}

export function MysteryBox() {
  const { save, openBox } = useGame();
  const [state, setState] = useState<'closed' | 'opening' | 'open'>('closed');
  const [reward, setReward] = useState<Reward | null>(null);
  const open = () => {
    if (state !== 'closed') return;
    const r = openBox();
    if (!r) return;
    sfx('box');
    setReward(r);
    setState('opening');
    setTimeout(() => setState('open'), 900);
  };
  if (save.pendingBoxes <= 0 && state === 'closed') return null;
  return (
    <div className="mbox-wrap">
      {state !== 'open' && (
        <button className={`mbox ${state}`} onClick={open} aria-label="Open the mystery box">
          <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
            <defs>
              <linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#9b5cff" />
                <stop offset="1" stopColor="#22e3ff" />
              </linearGradient>
            </defs>
            <g className="mbox-lid">
              <rect x="14" y="30" width="92" height="22" rx="5" fill="url(#mbg)" />
              <rect x="54" y="30" width="12" height="22" fill="#ff8a1f" />
            </g>
            <rect x="20" y="52" width="80" height="54" rx="6" fill="#141833" stroke="url(#mbg)" strokeWidth="3" />
            <rect x="54" y="52" width="12" height="54" fill="#ff8a1f" />
            <text x="60" y="90" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily="Orbitron, sans-serif">?</text>
          </svg>
          <span className="mbox-label">{state === 'closed' ? `Mystery box${save.pendingBoxes > 1 ? ` ×${save.pendingBoxes}` : ''} — tap to open` : 'Opening…'}</span>
        </button>
      )}
      {state === 'open' && reward && (
        <div className="reward-card">
          <Burst color="#ffd23f" />
          <div className="reward-visual"><RewardVisual r={reward} size={90} /></div>
          <div className="reward-kind">{reward.type === 'acc' ? 'NEW GEAR' : reward.type === 'color' ? 'NEW COLOR' : reward.type === 'relic' ? 'RARE ITEM' : 'BONUS'}</div>
          <div className="reward-name">{reward.name}</div>
          {reward.type === 'relic' && <div className="reward-desc">{reward.desc}</div>}
          {(reward.type === 'acc' || reward.type === 'color') && <div className="reward-desc">Equip it in your character editor.</div>}
          {save.pendingBoxes > 0 && (
            <button className="chip-btn" onClick={() => { setState('closed'); setReward(null); }}>Another box is waiting →</button>
          )}
        </div>
      )}
    </div>
  );
}
