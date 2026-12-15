import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { MISSIONS, ESCAPE_UNLOCK, type MissionMeta } from '../data/missions';
import type { MissionId } from '../state/types';
import { Icon } from '../components/Icons';
import { Btn, He, Speak } from '../components/ui';
import { MysteryBox } from '../components/MysteryBox';
import { sfx } from '../audio/sfx';
import { speak } from '../audio/speech';

const PATHS: [MissionId, MissionId][] = [['identity', 'team'], ['team', 'glitch'], ['identity', 'wyr'], ['wyr', 'chat'], ['team', 'chat'], ['chat', 'escape'], ['glitch', 'escape']];

export default function WorldMap({ onPlay }: { onPlay: (id: MissionId) => void }) {
  const { save, findEgg } = useGame();
  const [sel, setSel] = useState<MissionMeta | null>(null);
  const [sat, setSat] = useState(0);
  const doneCount = MISSIONS.filter((m) => m.id !== 'escape' && save.missions[m.id]?.done).length;
  const escapeOpen = doneCount >= ESCAPE_UNLOCK;
  const pos = (id: MissionId) => MISSIONS.find((m) => m.id === id)!;

  return (
    <div className="map-screen">
      <div className="map-head">
        <div>
          <h1 className="h-title">WORLD MAP</h1>
          <He>בחרו משימה — בכל סדר שרוצים</He>
        </div>
        <div className="map-progress">
          <span className="small-cap">ZONES UNLOCKED</span>
          <span className="big-num">{Object.values(save.missions).filter((m) => m?.done).length}<small>/6</small></span>
        </div>
      </div>

      <div className="map" role="group" aria-label="Mission zones">
        <svg className="map-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
              <path d="M5 0H0V5" fill="none" stroke="#22e3ff" strokeWidth=".08" opacity=".35" />
            </pattern>
            <radialGradient id="land" cx="50%" cy="50%" r="60%">
              <stop offset="0" stopColor="#1a1440" />
              <stop offset="1" stopColor="#070814" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#land)" />
          <rect width="100" height="100" fill="url(#grid)" />
          <path d="M8 40 Q 15 10 40 12 T 75 15 Q 95 25 92 55 T 85 92 Q 60 98 35 90 T 6 70 Q 2 55 8 40 Z" fill="#9b5cff10" stroke="#9b5cff" strokeWidth=".25" strokeDasharray="1 1" />
          {PATHS.map(([a, b]) => {
            const A = pos(a), B = pos(b);
            const lit = save.missions[a]?.done || save.missions[b]?.done;
            return <line key={a + b} x1={A.x} y1={A.y} x2={B.x} y2={B.y} className={`map-path ${lit ? 'lit' : ''}`} />;
          })}
        </svg>

        <button
          className="satellite"
          aria-label="A strange satellite"
          onClick={() => {
            sfx('glitch');
            const n = sat + 1;
            setSat(n);
            if (n >= 3) findEgg('satellite');
          }}
        >
          🛰️
        </button>

        {MISSIONS.map((m) => {
          const done = save.missions[m.id]?.done;
          const locked = m.id === 'escape' && !escapeOpen;
          return (
            <button
              key={m.id}
              className={`zone ${done ? 'done' : ''} ${locked ? 'locked' : ''} ${sel?.id === m.id ? 'sel' : ''}`}
              style={{ left: `${m.x}%`, top: `${m.y}%`, ['--c' as string]: m.color }}
              onClick={() => { sfx('click'); setSel(m); if (save.settings.autoRead) speak(`Mission ${m.num}. ${m.title}.`); }}
              aria-label={`Mission ${m.num}: ${m.title}${done ? ', complete' : ''}${locked ? ', locked' : ''}`}
            >
              <span className="zone-core">{locked ? <Icon name="lock" size={26} /> : <span className="zone-glyph">{m.glyph}</span>}{done && <span className="zone-done"><Icon name="check" size={14} /></span>}</span>
              <span className="zone-label"><small>M{m.num}</small> {m.title}</span>
            </button>
          );
        })}
      </div>

      {!sel && <div className="map-box"><MysteryBox /></div>}

      {sel && (
        <div className="briefing" style={{ ['--c' as string]: sel.color }} role="dialog" aria-label={`Mission ${sel.num} briefing`}>
          <button className="icon-btn brief-close" onClick={() => setSel(null)} aria-label="Close"><Icon name="close" /></button>
          <div className="brief-num">MISSION {sel.num} • {sel.zone.toUpperCase()}</div>
          <h2 className="brief-title">{sel.title}</h2>
          <p className="brief-story"><Speak text={sel.story} size="sm" /> <span lang="en">{sel.story}</span></p>
          <He>{sel.storyHe}</He>
          <div className="brief-meta">⏱ 3–5 min {save.missions[sel.id]?.done && <span className="brief-done">✓ Completed — play again for bonus XP</span>}</div>
          {sel.id === 'escape' && !escapeOpen ? (
            <div className="brief-lock">
              <Icon name="lock" /> The exit portal needs power. Complete {ESCAPE_UNLOCK - doneCount} more mission{ESCAPE_UNLOCK - doneCount === 1 ? '' : 's'} to open it.
              <He force>צריך להשלים עוד {ESCAPE_UNLOCK - doneCount} משימות כדי לפתוח</He>
            </div>
          ) : (
            <Btn big onClick={() => { sfx('whoosh'); onPlay(sel.id); }}>START MISSION <Icon name="next" size={18} /></Btn>
          )}
        </div>
      )}
    </div>
  );
}
