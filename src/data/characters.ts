import type { AvatarConfig } from '../state/types';
import { registerNames } from '../engine/grammar';

export interface Npc { name: string; avatar: AvatarConfig; vibe: string }

export const NPCS: Npc[] = [
  { name: 'Maya', avatar: { base: 'astro', color: '#1fd1b2', acc: 'none' }, vibe: 'artist' },
  { name: 'Alex', avatar: { base: 'hood', color: '#22e3ff', acc: 'headphones' }, vibe: 'gamer' },
  { name: 'Jordan', avatar: { base: 'bot', color: '#ff8a1f', acc: 'cap' }, vibe: 'chef' },
  { name: 'Noa', avatar: { base: 'fox', color: '#ff4fd8', acc: 'shades' }, vibe: 'leader' },
  { name: 'Omer', avatar: { base: 'ninja', color: '#7cff6b', acc: 'none' }, vibe: 'athlete' },
  { name: 'Lia', avatar: { base: 'alien', color: '#9b5cff', acc: 'crown' }, vibe: 'singer' },
  { name: 'Sam', avatar: { base: 'bot', color: '#ffd23f', acc: 'mohawk' }, vibe: 'joker' },
  { name: 'Eden', avatar: { base: 'astro', color: '#ff3d6e', acc: 'headphones' }, vibe: 'runner' },
  { name: 'Kai', avatar: { base: 'ninja', color: '#3d8bff', acc: 'halo' }, vibe: 'calm' },
  { name: 'Tamar', avatar: { base: 'hood', color: '#ff8a1f', acc: 'none' }, vibe: 'coder' },
  { name: 'Yuval', avatar: { base: 'fox', color: '#22e3ff', acc: 'cap' }, vibe: 'swimmer' },
  { name: 'Ravi', avatar: { base: 'alien', color: '#1fd1b2', acc: 'shades' }, vibe: 'dancer' },
];
export const NPC = Object.fromEntries(NPCS.map((n) => [n.name, n])) as Record<string, Npc>;
registerNames(NPCS.map((n) => n.name));
