import type { ActivityId } from '../data/activities';
import type { Structure } from '../engine/grammar';

export type Mode = 'explorer' | 'challenger' | 'legend';
export type MissionId = 'identity' | 'team' | 'glitch' | 'wyr' | 'chat' | 'escape';
export type AvatarBase = 'bot' | 'ninja' | 'hood' | 'astro' | 'fox' | 'alien' | 'cat';
export type Accessory = 'none' | 'headphones' | 'cap' | 'shades' | 'crown' | 'halo' | 'horns' | 'mohawk';

export interface AvatarConfig { base: AvatarBase; color: string; acc: Accessory }

export interface Profile {
  likes: ActivityId[];
  dislikes: ActivityId[];
  can: ActivityId[];
  cant: ActivityId[];
  title: string;
}

export interface MissionRecord { done: boolean; modes: Mode[]; plays: number }

export interface Settings {
  muted: boolean;
  reducedMotion: boolean;
  hebrew: boolean;
  autoRead: boolean;
  slowVoice: boolean;
}

export interface Stats {
  correct: number;
  firstTry: number;
  wrong: number;
  built: number;
  written: number;
  skips: number;
  comebacks: number;
  structures: Partial<Record<Structure, number>>;
  abilities: ActivityId[];
  prefs: ActivityId[];
}

export interface SaveData {
  version: 1;
  started: boolean;
  nickname: string;
  avatar: AvatarConfig;
  mode: Mode;
  modesTried: Mode[];
  xp: number;
  missions: Partial<Record<MissionId, MissionRecord>>;
  badges: string[];
  collectibles: string[];
  boxesOpened: number;
  pendingBoxes: number;
  profile: Profile;
  stats: Stats;
  settings: Settings;
  eggs: string[];
  createdAt: number;
}
