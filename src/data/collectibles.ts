import type { Accessory, AvatarBase } from '../state/types';
import type { ActivityId } from './activities';

export const COLORS: { id: string; hex: string; name: string; free: boolean }[] = [
  { id: 'cyan', hex: '#22e3ff', name: 'Electric Blue', free: true },
  { id: 'purple', hex: '#9b5cff', name: 'Hyper Purple', free: true },
  { id: 'orange', hex: '#ff8a1f', name: 'Blaze Orange', free: true },
  { id: 'teal', hex: '#1fd1b2', name: 'Turquoise', free: true },
  { id: 'pink', hex: '#ff4fd8', name: 'Neon Pink', free: false },
  { id: 'lime', hex: '#7cff6b', name: 'Toxic Lime', free: false },
  { id: 'gold', hex: '#ffd23f', name: 'Legend Gold', free: false },
  { id: 'red', hex: '#ff3d6e', name: 'Laser Red', free: false },
];

export const ACCESSORIES: { id: Accessory; name: string; free: boolean }[] = [
  { id: 'none', name: 'Nothing', free: true },
  { id: 'headphones', name: 'Headphones', free: true },
  { id: 'cap', name: 'Cap', free: true },
  { id: 'shades', name: 'Cyber Shades', free: false },
  { id: 'crown', name: 'Crown', free: false },
  { id: 'halo', name: 'Halo', free: false },
  { id: 'horns', name: 'Devil Horns', free: false },
  { id: 'mohawk', name: 'Neon Mohawk', free: false },
];

export const AVATARS: { id: AvatarBase; name: string; xp: number; secret?: boolean }[] = [
  { id: 'hood', name: 'Hacker', xp: 0 },
  { id: 'ninja', name: 'Ninja', xp: 0 },
  { id: 'bot', name: 'Robot', xp: 0 },
  { id: 'astro', name: 'Astronaut', xp: 300 },
  { id: 'fox', name: 'Fox Agent', xp: 700 },
  { id: 'alien', name: 'Alien', xp: 1200 },
  { id: 'cat', name: 'Glitch Cat', xp: 0, secret: true },
];

export const RELICS: { id: string; name: string; icon: ActivityId; desc: string }[] = [
  { id: 'relic_gamepad', name: 'Golden Gamepad', icon: 'games', desc: 'Never loses. Never charges.' },
  { id: 'relic_mic', name: 'Neon Microphone', icon: 'sing', desc: 'Makes every voice sound epic.' },
  { id: 'relic_sneakers', name: 'Cyber Sneakers', icon: 'run', desc: '+100 speed. Probably.' },
  { id: 'relic_popcorn', name: 'Hologram Popcorn', icon: 'movies', desc: 'Zero calories. Zero taste.' },
  { id: 'relic_brush', name: 'Pixel Paintbrush', icon: 'draw', desc: 'Paints in 16 million colors.' },
  { id: 'relic_ball', name: 'Plasma Basketball', icon: 'basketball', desc: 'Always finds the net.' },
  { id: 'relic_pan', name: 'Rocket Frying Pan', icon: 'cook', desc: 'Pancakes reach orbit.' },
  { id: 'relic_fins', name: 'Turbo Flippers', icon: 'swim', desc: 'Dolphins are jealous.' },
];

export type Reward =
  | { type: 'acc'; id: Accessory; name: string }
  | { type: 'color'; id: string; name: string; hex: string }
  | { type: 'relic'; id: string; name: string; icon: ActivityId; desc: string }
  | { type: 'xp'; amount: number; name: string };

export function allRewards(): Reward[] {
  return [
    ...ACCESSORIES.filter((a) => !a.free).map((a): Reward => ({ type: 'acc', id: a.id, name: a.name })),
    ...COLORS.filter((c) => !c.free).map((c): Reward => ({ type: 'color', id: c.id, name: c.name, hex: c.hex })),
    ...RELICS.map((r): Reward => ({ type: 'relic', ...r })),
  ];
}
export const rewardKey = (r: Reward) => (r.type === 'acc' ? 'acc_' + r.id : r.type === 'color' ? 'color_' + r.id : r.type === 'relic' ? r.id : 'xp');
