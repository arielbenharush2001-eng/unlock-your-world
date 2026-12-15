import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useGame } from '../state/GameContext';
import type { MissionId } from '../state/types';
import { MISSIONS } from '../data/missions';
import { Icon } from './Icons';
import { ProgressBar, Btn, Burst, He } from './ui';
import { MysteryBox } from './MysteryBox';
import { sfx } from '../audio/sfx';
import { speak } from '../audio/speech';

/** Keeps the order of steps. Skipped steps go to the end and come back later. */
export function useStepQueue(count: number) {
  const { recordSkip, recordComeback } = useGame();
  const [order, setOrder] = useState<number[]>(() => Array.from({ length: count }, (_, i) => i));
  const [solved, setSolved] = useState<number[]>([]);
  const [skipped, setSkipped] = useState<number[]>([]);
  useEffect(() => {
    // number of steps changed (mode switch): keep progress, adjust the list
    setOrder((o) => {
      const kept = o.filter((i) => i < count && !solved.includes(i));
      for (let i = 0; i < count; i++) if (!kept.includes(i) && !solved.includes(i)) kept.push(i);
      return kept.sort((a, b) => (skipped.includes(a) ? 1 : 0) - (skipped.includes(b) ? 1 : 0) || a - b);
    });
  }, [count]); // eslint-disable-line react-hooks/exhaustive-deps
  const current = order[0];
  const next = useCallback(() => {
    const first = order[0];
    if (first === undefined) return;
    if (skipped.includes(first)) recordComeback();
    setSolved((s) => (s.includes(first) ? s : [...s, first]));
    setOrder((o) => o.filter((x) => x !== first));
  }, [order, skipped, recordComeback]);
  const skip = useCallback(() => {
    recordSkip();
    setOrder((o) => (o.length > 1 ? [...o.slice(1), o[0]] : o));
    setSkipped((s) => [...new Set([...s, order[0]])]);
  }, [order, recordSkip]);
  return {
    current,
    done: order.length === 0,
    solvedCount: solved.length,
    total: Math.max(count, solved.length),
    canSkip: order.length > 1,
    next,
    skip,
  };
}

export function MissionFrame({ id, step, total, onExit, children, accent }: { id: MissionId; step: number; total: number; onExit: () => void; children: ReactNode; accent?: string }) {
  const m = MISSIONS.find((x) => x.id === id)!;
  return (
    <div className="mission" style={{ ['--accent' as string]: accent ?? m.color }}>
      <div className="mission-head">
        <button className="icon-btn" onClick={onExit} aria-label="Back to map" title="Back to map">
          <Icon name="map" />
        </button>
        <div className="mission-title">
          <span className="mission-num">MISSION {m.num}</span>
          <span className="mission-name">{m.title}</span>
        </div>
        <div className="mission-progress">
          <ProgressBar value={step} max={total} color={m.color} />
          <span className="mission-count">{Math.min(step, total)}/{total}</span>
        </div>
      </div>
      <div className="mission-body">{children}</div>
    </div>
  );
}

export function MissionComplete({ id, onMap, onReplay, extra, title = 'MISSION COMPLETE' }: { id: MissionId; onMap: () => void; onReplay?: () => void; extra?: ReactNode; title?: string }) {
  const m = MISSIONS.find((x) => x.id === id)!;
  useEffect(() => {
    sfx('level');
    speak('Mission complete!');
  }, []);
  return (
    <div className="complete">
      <Burst color={m.color} count={26} />
      <div className="complete-title glitch-text" data-text={title}>{title}</div>
      <p className="complete-sub">{m.doneLine}</p>
      <He>{m.doneLineHe}</He>
      {extra}
      <MysteryBox />
      <div className="row-center">
        <Btn onClick={onMap} big>
          <Icon name="map" /> Back to the map
        </Btn>
        {onReplay && (
          <Btn variant="ghost" onClick={onReplay}>
            <Icon name="restart" size={18} /> Play again
          </Btn>
        )}
      </div>
    </div>
  );
}
