import type { ActivityId } from '../data/activities';
import { ACT } from '../data/activities';

const P = (d: string) => <path d={d} />;

const ACTIVITY_PATHS: Record<ActivityId, JSX.Element> = {
  games: (
    <>
      {P('M6.5 8h11a4.5 4.5 0 0 1 4.4 5.4l-.6 3a2.6 2.6 0 0 1-4.5 1.2L15 15.5H9l-1.8 2.1a2.6 2.6 0 0 1-4.5-1.2l-.6-3A4.5 4.5 0 0 1 6.5 8z')}
      {P('M7.5 10.5v3.5M5.75 12.25h3.5')}
      <circle cx="16" cy="11" r=".9" fill="currentColor" />
      <circle cx="18" cy="13.2" r=".9" fill="currentColor" />
    </>
  ),
  basketball: (
    <>
      <circle cx="12" cy="12" r="9" />
      {P('M3 12h18M12 3v18M5.8 5.5c3.3 3.4 3.3 9.6 0 13M18.2 5.5c-3.3 3.4-3.3 9.6 0 13')}
    </>
  ),
  music: (
    <>
      {P('M4 15v-3a8 8 0 0 1 16 0v3')}
      {P('M4 14h3v6.5H5.2A1.2 1.2 0 0 1 4 19.3zM20 14h-3v6.5h1.8a1.2 1.2 0 0 0 1.2-1.2z')}
    </>
  ),
  dance: (
    <>
      <circle cx="13" cy="3.8" r="2" />
      {P('M12.5 7l-1.8 6.2 3 3.3V22M10.7 13.2L7.5 15l-1.5 5M7 9.5l5.5-2.5 4 1.5 2.5-3.5')}
    </>
  ),
  sing: (
    <>
      {P('M12 2.5a3 3 0 0 1 3 3V11a3 3 0 0 1-6 0V5.5a3 3 0 0 1 3-3z')}
      {P('M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21.5M8.5 21.5h7')}
    </>
  ),
  swim: (
    <>
      <circle cx="16.5" cy="6.5" r="2" />
      {P('M3.5 13l5-4 3 2.8 3.5-2.3')}
      {P('M2 16.5c2 0 2-1.4 4-1.4s2 1.4 4 1.4 2-1.4 4-1.4 2 1.4 4 1.4 2-1.4 4-1.4M2 20.5c2 0 2-1.4 4-1.4s2 1.4 4 1.4 2-1.4 4-1.4 2 1.4 4 1.4 2-1.4 4-1.4')}
    </>
  ),
  cook: (
    <>
      <circle cx="9" cy="14" r="6" />
      {P('M15 14h7M7 3.5c1.2 1.2-1.2 2.3 0 3.5M11 3.5c1.2 1.2-1.2 2.3 0 3.5')}
    </>
  ),
  draw: (
    <>
      {P('M4 20l1.2-4.8L16 4.4a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.8 18.8z')}
      {P('M14.2 6.2l3.6 3.6M4 20l4.8-1.2')}
    </>
  ),
  run: (
    <>
      <circle cx="15.5" cy="4" r="2" />
      {P('M14 7.5l-3 6M11 13.5l-4 1.8-2 4.2M11 13.5l4 3v5M7.5 9.5l4-2.2 3 3 3.5.2')}
    </>
  ),
  movies: (
    <>
      {P('M3 10h18v9.5A1.5 1.5 0 0 1 19.5 21h-15A1.5 1.5 0 0 1 3 19.5z')}
      {P('M3 10l1-4.8 16.6 3-.6 1.8M8.5 5.8l1.2 3.4M13.6 6.7l1.2 3.3')}
    </>
  ),
};

export function ActivityIcon({ id, size = 40, color, glow = true }: { id: ActivityId; size?: number; color?: string; glow?: boolean }) {
  const c = color ?? ACT[id].color;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={c}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={glow ? { filter: `drop-shadow(0 0 6px ${c}aa)` } : undefined}
      aria-hidden="true"
    >
      {ACTIVITY_PATHS[id]}
    </svg>
  );
}

const UI: Record<string, JSX.Element> = {
  speaker: <>{P('M4 9.5h3.5L12 5.5v13l-4.5-4H4z')}{P('M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11')}</>,
  mute: <>{P('M4 9.5h3.5L12 5.5v13l-4.5-4H4z')}{P('M16 9.5l5 5M21 9.5l-5 5')}</>,
  book: <>{P('M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z')}{P('M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5')}</>,
  puzzle: <>{P('M5 8h3a2 2 0 1 1 4 0h3v3a2 2 0 1 1 0 4v3h-3a2 2 0 1 0-4 0H5v-3a2 2 0 1 0 0-4z')}</>,
  stats: <>{P('M4 20V10M10 20V4M16 20v-7M22 20H2')}</>,
  gear: <><circle cx="12" cy="12" r="3" />{P('M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1')}</>,
  bulb: <>{P('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z')}</>,
  skip: <>{P('M5 5l9 7-9 7zM18 5v14')}</>,
  map: <>{P('M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z')}{P('M9 3v15M15 6v15')}</>,
  close: <>{P('M6 6l12 12M18 6L6 18')}</>,
  check: <>{P('M4 12.5l5 5L20 6.5')}</>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" />{P('M8 11V8a4 4 0 0 1 8 0v3')}</>,
  back: <>{P('M15 5l-7 7 7 7')}</>,
  next: <>{P('M9 5l7 7-7 7')}</>,
  undo: <>{P('M9 14L4 9l5-5')}{P('M4 9h10a6 6 0 0 1 0 12h-3')}</>,
  print: <>{P('M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z')}</>,
  download: <>{P('M12 3v12M7 10l5 5 5-5M4 20h16')}</>,
  user: <><circle cx="12" cy="8" r="4" />{P('M4 21a8 8 0 0 1 16 0')}</>,
  key: <><circle cx="7.5" cy="15.5" r="4.5" />{P('M10.7 12.3L20 3M16 7l3 3M14 9l2 2')}</>,
  heart: <>{P('M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z')}</>,
  heartbreak: <>{P('M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z')}{P('M12 7.3l-1.5 4 3 2-1.5 3')}</>,
  thumbup: <>{P('M7 10v11H3V10zM7 10l4-7a2.5 2.5 0 0 1 2.5 3L13 10h6.2a2 2 0 0 1 2 2.4l-1.5 7A2 2 0 0 1 17.7 21H7')}</>,
  thumbdown: <>{P('M7 14V3H3v11zM7 14l4 7a2.5 2.5 0 0 0 2.5-3L13 14h6.2a2 2 0 0 0 2-2.4l-1.5-7A2 2 0 0 0 17.7 3H7')}</>,
  can: <>{P('M4 12.5l5 5L20 6.5')}</>,
  cant: <>{P('M6 6l12 12M18 6L6 18')}</>,
  shuffle: <>{P('M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3')}</>,
  restart: <>{P('M3 12a9 9 0 1 0 3-6.7L3 8')}{P('M3 3v5h5')}</>,
  chat: <>{P('M4 5h16v11H9l-5 4z')}</>,
  star: <>{P('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z')}</>,
};

export type UiIconName = keyof typeof UI;

export function Icon({ name, size = 22, color = 'currentColor', stroke = 2 }: { name: string; size?: number; color?: string; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {UI[name]}
    </svg>
  );
}

/** Small badge showing can / can't / like / don't like as a picture. */
export function KindGlyph({ kind, size = 22 }: { kind: 'can' | 'cant' | 'like' | 'dontlike'; size?: number }) {
  const map = {
    can: { n: 'can', c: '#3dffa8' },
    cant: { n: 'cant', c: '#ff5c7a' },
    like: { n: 'heart', c: '#ff4fd8' },
    dontlike: { n: 'heartbreak', c: '#8a90b0' },
  } as const;
  const m = map[kind];
  return <Icon name={m.n} size={size} color={m.c} stroke={2.4} />;
}
