import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { MissionId, Mode, SaveData } from './types';
import type { ActivityId } from '../data/activities';
import type { Structure } from '../engine/grammar';
import { ACH } from '../data/achievements';
import { allRewards, rewardKey, type Reward } from '../data/collectibles';
import { configureSpeech } from '../audio/speech';
import { setSfxMuted, sfx } from '../audio/sfx';

const KEY = 'unlock-your-world-save-v1';

export const XP_FIRST_TRY = 15;
export const XP_RETRY = 10;
export const XP_MISSION = 100;
export const XP_PER_LEVEL = 250;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

const reducedDefault = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function freshSave(): SaveData {
  return {
    version: 1,
    started: false,
    nickname: '',
    avatar: { base: 'hood', color: '#22e3ff', acc: 'none' },
    mode: 'explorer',
    modesTried: [],
    xp: 0,
    missions: {},
    badges: [],
    collectibles: [],
    boxesOpened: 0,
    pendingBoxes: 0,
    profile: { likes: [], dislikes: [], can: [], cant: [], title: '' },
    stats: { correct: 0, firstTry: 0, wrong: 0, built: 0, written: 0, skips: 0, comebacks: 0, structures: {}, abilities: [], prefs: [] },
    settings: { muted: false, reducedMotion: !!reducedDefault, hebrew: true, autoRead: true, slowVoice: false },
    eggs: [],
    createdAt: Date.now(),
  };
}

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSave();
    const d = JSON.parse(raw);
    const base = freshSave();
    return { ...base, ...d, settings: { ...base.settings, ...d.settings }, stats: { ...base.stats, ...d.stats }, profile: { ...base.profile, ...d.profile } };
  } catch {
    return freshSave();
  }
}

export interface Toast { id: number; kind: 'xp' | 'badge' | 'level' | 'info'; text: string; icon?: string; sub?: string }

export interface Practice { s?: Structure[]; a?: ActivityId[]; p?: ActivityId[]; kind?: 'choice' | 'build' | 'write' }

interface Ctx {
  save: SaveData;
  update: (fn: (d: SaveData) => SaveData) => void;
  toasts: Toast[];
  pushToast: (t: Omit<Toast, 'id'>) => void;
  addXP: (n: number, why?: string) => void;
  award: (badge: string) => void;
  recordSolve: (attempts: number, practice?: Practice) => void;
  recordWrong: () => void;
  recordSkip: () => void;
  recordComeback: () => void;
  completeMission: (id: MissionId) => void;
  openBox: () => Reward | null;
  setMode: (m: Mode) => void;
  findEgg: (id: string) => void;
  reset: () => void;
}

const GameCtx = createContext<Ctx | null>(null);
let toastId = 1;

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveData>(load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage full or blocked */ }
  }, [save]);

  useEffect(() => {
    configureSpeech({ muted: save.settings.muted, slow: save.settings.slowVoice });
    setSfxMuted(save.settings.muted);
    document.documentElement.classList.toggle('reduce-motion', save.settings.reducedMotion);
  }, [save.settings]);

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = toastId++;
    setToasts((ts) => [...ts.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), t.kind === 'badge' || t.kind === 'level' ? 4200 : 2200);
  }, []);

  // Every change goes through saveRef so changes made in the same moment never overwrite each other.
  const update = useCallback((fn: (d: SaveData) => SaveData) => {
    const next = fn(saveRef.current);
    saveRef.current = next;
    setSave(next);
  }, []);

  // Pure helpers that return a new save + side effects list
  const applyXP = (d: SaveData, n: number, effects: (() => void)[], why?: string): SaveData => {
    const before = levelOf(d.xp);
    const xp = d.xp + n;
    effects.push(() => pushToast({ kind: 'xp', text: `+${n} XP`, sub: why }));
    if (levelOf(xp) > before) {
      effects.push(() => { sfx('level'); pushToast({ kind: 'level', text: `Level up! Level ${levelOf(xp)}`, icon: '⬆️', sub: 'You’re getting stronger.' }); });
    }
    return { ...d, xp };
  };
  const applyBadge = (d: SaveData, b: string, effects: (() => void)[]): SaveData => {
    if (d.badges.includes(b)) return d;
    const a = ACH[b];
    effects.push(() => { sfx('unlock'); pushToast({ kind: 'badge', text: a?.name ?? b, icon: a?.icon, sub: 'Badge unlocked' }); });
    return { ...d, badges: [...d.badges, b] };
  };

  const run = useCallback((fn: (d: SaveData, fx: (() => void)[]) => SaveData) => {
    const fx: (() => void)[] = [];
    const next = fn(saveRef.current, fx);
    saveRef.current = next;
    setSave(next);
    fx.forEach((f, i) => setTimeout(f, i * 250));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const addXP = useCallback((n: number, why?: string) => run((d, fx) => applyXP(d, n, fx, why)), [run]); // eslint-disable-line react-hooks/exhaustive-deps
  const award = useCallback((b: string) => run((d, fx) => applyBadge(d, b, fx)), [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const recordSolve = useCallback((attempts: number, p: Practice = {}) => {
    run((d, fx) => {
      const st = { ...d.stats, structures: { ...d.stats.structures } };
      st.correct += 1;
      if (attempts <= 1) st.firstTry += 1;
      if (p.kind === 'build') st.built += 1;
      if (p.kind === 'write') st.written += 1;
      p.s?.forEach((s) => { st.structures[s] = (st.structures[s] ?? 0) + 1; });
      if (p.a?.length) st.abilities = [...new Set([...st.abilities, ...p.a])];
      if (p.p?.length) st.prefs = [...new Set([...st.prefs, ...p.p])];
      let n: SaveData = { ...d, stats: st };
      n = applyXP(n, attempts <= 1 ? XP_FIRST_TRY : XP_RETRY, fx);
      if (st.correct >= 25) n = applyBadge(n, 'english_hacker', fx);
      if (st.built + st.written >= 10) n = applyBadge(n, 'sentence_architect', fx);
      if (attempts >= 3) n = applyBadge(n, 'never_give_up', fx);
      return n;
    });
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const recordWrong = useCallback(() => update((d) => ({ ...d, stats: { ...d.stats, wrong: d.stats.wrong + 1 } })), [update]);
  const recordSkip = useCallback(() => update((d) => ({ ...d, stats: { ...d.stats, skips: d.stats.skips + 1 } })), [update]);
  const recordComeback = useCallback(() => run((d, fx) => applyBadge({ ...d, stats: { ...d.stats, comebacks: d.stats.comebacks + 1 } }, 'comeback', fx)), [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const completeMission = useCallback((id: MissionId) => {
    run((d, fx) => {
      const prev = d.missions[id] ?? { done: false, modes: [], plays: 0 };
      const rec = { done: true, modes: [...new Set([...prev.modes, d.mode])], plays: prev.plays + 1 };
      let n: SaveData = { ...d, missions: { ...d.missions, [id]: rec }, pendingBoxes: d.pendingBoxes + 1 };
      n = applyXP(n, prev.done ? XP_MISSION / 2 : XP_MISSION, fx, 'Mission complete!');
      n = applyBadge(n, 'first_mission', fx);
      const map: Record<MissionId, string> = { identity: 'identity', team: 'team_builder', glitch: 'master_detective', wyr: 'bold_choices', chat: 'chat_master', escape: 'world_unlocked' };
      n = applyBadge(n, map[id], fx);
      return n;
    });
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const openBox = useCallback((): Reward | null => {
    const d = saveRef.current;
    if (d.pendingBoxes <= 0) return null;
    const pool = allRewards().filter((r) => !d.collectibles.includes(rewardKey(r)));
    const reward: Reward = pool.length ? pool[Math.floor(Math.random() * pool.length)] : { type: 'xp', amount: 50, name: '+50 Bonus XP' };
    run((s, fx) => {
      let n: SaveData = { ...s, pendingBoxes: s.pendingBoxes - 1, boxesOpened: s.boxesOpened + 1 };
      if (reward.type === 'xp') n = applyXP(n, reward.amount, fx);
      else n = { ...n, collectibles: [...n.collectibles, rewardKey(reward)] };
      if (n.boxesOpened >= 3) n = applyBadge(n, 'collector', fx);
      return n;
    });
    return reward;
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const setMode = useCallback((m: Mode) => {
    run((d, fx) => {
      const tried = [...new Set([...d.modesTried, m])];
      let n: SaveData = { ...d, mode: m, modesTried: tried };
      if (m === 'explorer') n = { ...n, settings: { ...n.settings, hebrew: true, autoRead: true } };
      if (tried.length >= 2) n = applyBadge(n, 'shape_shifter', fx);
      return n;
    });
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const findEgg = useCallback((id: string) => {
    run((d, fx) => {
      if (d.eggs.includes(id)) return d;
      fx.push(() => pushToast({ kind: 'info', text: 'Secret found!', icon: '🛰️', sub: id === 'satellite' ? 'Glitch Cat avatar unlocked' : 'Hidden bonus' }));
      let n: SaveData = { ...d, eggs: [...d.eggs, id] };
      n = applyXP(n, 50, fx, 'Easter egg');
      n = applyBadge(n, 'secret_finder', fx);
      return n;
    });
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    const f = freshSave();
    saveRef.current = f;
    setSave(f);
  }, []);

  const value = useMemo<Ctx>(
    () => ({ save, update, toasts, pushToast, addXP, award, recordSolve, recordWrong, recordSkip, recordComeback, completeMission, openBox, setMode, findEgg, reset }),
    [save, update, toasts, pushToast, addXP, award, recordSolve, recordWrong, recordSkip, recordComeback, completeMission, openBox, setMode, findEgg, reset],
  );
  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame() {
  const c = useContext(GameCtx);
  if (!c) throw new Error('useGame outside provider');
  return c;
}
