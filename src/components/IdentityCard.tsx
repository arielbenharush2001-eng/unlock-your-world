import { forwardRef } from 'react';
import { useGame, levelOf } from '../state/GameContext';
import { Avatar } from './Avatar';
import { groupSentence, type Kind } from '../engine/grammar';
import type { Profile } from '../state/types';
import type { ActivityId } from '../data/activities';

export function identityLines(p: Profile) {
  const k: [Kind, ActivityId[]][] = [['like', p.likes], ['dontlike', p.dislikes], ['can', p.can], ['cant', p.cant]];
  return k.map(([kind, ids]) => ({ kind, text: groupSentence(kind, ids.slice(0, 4)) })).filter((x) => x.text);
}

const GLYPH: Record<Kind, { c: string; t: string }> = {
  like: { c: '#ff4fd8', t: '♥' }, dontlike: { c: '#8a90b0', t: '✕♥' }, can: { c: '#3dffa8', t: '✔' }, cant: { c: '#ff5c7a', t: '✖' },
};

/** The printable / downloadable English identity card (pure SVG so it can be saved as an image). */
export const IdentityCard = forwardRef<SVGSVGElement>(function IdentityCard(_p, ref) {
  const { save } = useGame();
  const lines = identityLines(save.profile);
  const date = new Date().toLocaleDateString('en-GB');
  return (
    <svg ref={ref} className="id-card" viewBox="0 0 640 400" width="640" height="400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="My English identity card">
      <defs>
        <linearGradient id="idbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#120f2e" />
          <stop offset="1" stopColor="#05060f" />
        </linearGradient>
        <linearGradient id="idline" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#22e3ff" />
          <stop offset=".5" stopColor="#9b5cff" />
          <stop offset="1" stopColor="#ff8a1f" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="636" height="396" rx="22" fill="url(#idbg)" stroke="url(#idline)" strokeWidth="3" />
      <rect x="20" y="20" width="600" height="4" rx="2" fill="url(#idline)" opacity=".8" />
      <text x="30" y="58" fill="#22e3ff" fontFamily="Orbitron, Arial Black, sans-serif" fontSize="24" fontWeight="900" letterSpacing="2">MY ENGLISH IDENTITY</text>
      <text x="610" y="58" textAnchor="end" fill="#8a90b0" fontFamily="Rubik, Arial, sans-serif" fontSize="13">UNLOCK YOUR WORLD • {date}</text>
      <g transform="translate(30 82)">
        <rect width="150" height="150" rx="18" fill="#0b0d1f" stroke={save.avatar.color} strokeWidth="2" />
        <g transform="translate(5 5)"><Avatar cfg={save.avatar} size={140} mood="happy" /></g>
      </g>
      <text x="105" y="262" textAnchor="middle" fill="#fff" fontFamily="Orbitron, Arial Black, sans-serif" fontSize="17" fontWeight="800">{save.nickname || 'Player'}</text>
      <text x="105" y="284" textAnchor="middle" fill="#ff8a1f" fontFamily="Rubik, Arial, sans-serif" fontSize="13" fontWeight="700">{save.profile.title || 'Rising Legend'}</text>
      <text x="105" y="310" textAnchor="middle" fill="#9b5cff" fontFamily="Rubik, Arial, sans-serif" fontSize="13">LEVEL {levelOf(save.xp)} • {save.xp} XP</text>
      <text x="105" y="330" textAnchor="middle" fill="#8a90b0" fontFamily="Rubik, Arial, sans-serif" fontSize="12">{save.badges.length} badges</text>

      {lines.length === 0 && (
        <text x="210" y="160" fill="#c8cbe6" fontFamily="Rubik, Arial, sans-serif" fontSize="18">Play Mission 1 to fill your identity card!</text>
      )}
      {lines.map((l, i) => (
        <g key={l.kind} transform={`translate(210 ${110 + i * 62})`}>
          <rect width="400" height="48" rx="12" fill="#ffffff08" stroke={GLYPH[l.kind].c} strokeOpacity=".5" />
          <text x="18" y="31" fill={GLYPH[l.kind].c} fontFamily="Arial, sans-serif" fontSize="18" fontWeight="700">{GLYPH[l.kind].t}</text>
          <text x="54" y="31" fill="#fff" fontFamily="Rubik, Arial, sans-serif" fontSize={l.text.length > 38 ? 15 : 18} fontWeight="500">{l.text}</text>
        </g>
      ))}
      <text x="320" y="382" textAnchor="middle" fill="#5a5f80" fontFamily="Rubik, Arial, sans-serif" fontSize="12">Everyone is good at something. Everyone likes different things.</text>
    </svg>
  );
});

export async function downloadSvgAsPng(svg: SVGSVGElement, filename: string) {
  const xml = new XMLSerializer().serializeToString(svg);
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
  const img = new Image();
  img.width = 1280;
  img.height = 800;
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('image')); img.src = src; });
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, 1280, 800);
  const a = document.createElement('a');
  a.download = filename;
  a.href = canvas.toDataURL('image/png');
  document.body.appendChild(a);
  a.click();
  a.remove();
}
