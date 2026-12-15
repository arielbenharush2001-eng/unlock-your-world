import type { AvatarConfig } from '../state/types';

let uid = 0;

export function Avatar({ cfg, size = 96, mood = 'idle', className = '' }: { cfg: AvatarConfig; size?: number; mood?: 'idle' | 'happy' | 'think'; className?: string }) {
  const id = `av${uid++}`;
  const c = cfg.color;
  const dark = '#12152a';
  const eyeY = mood === 'happy' ? 50 : 52;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`avatar ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}g`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={c} stopOpacity="0.55" />
          <stop offset="70%" stopColor={c} stopOpacity="0.08" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}v`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c} />
          <stop offset="100%" stopColor="#0a0b18" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill={`url(#${id}g)`} />
      {/* shoulders */}
      {cfg.base !== 'hood' && <path d="M16 100c0-17 14-25 34-25s34 8 34 25z" fill={dark} stroke={c} strokeWidth="2" />}

      {cfg.base === 'hood' && (
        <g>
          <path d="M14 100c0-12 6-20 14-24C22 66 20 54 22 44 25 26 37 16 50 16s25 10 28 28c2 10 0 22-6 32 8 4 14 12 14 24z" fill={dark} stroke={c} strokeWidth="2.2" />
          <path d="M33 60c0-14 7-26 17-26s17 12 17 26-8 18-17 18-17-4-17-18z" fill="#04050b" />
          <rect x="39" y={eyeY - 1} width="8" height={mood === 'happy' ? 3 : 5} rx="2" fill={c} className="eye" />
          <rect x="53" y={eyeY - 1} width="8" height={mood === 'happy' ? 3 : 5} rx="2" fill={c} className="eye" />
          <path d="M50 78v22" stroke={c} strokeWidth="1.5" opacity=".6" />
        </g>
      )}
      {cfg.base === 'ninja' && (
        <g>
          <circle cx="50" cy="50" r="27" fill={dark} stroke={c} strokeWidth="2" />
          <rect x="23" y="42" width="54" height="15" fill={c} opacity=".9" />
          <path d="M76 46l13-7M76 51l13 5" stroke={c} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="41" cy="49.5" rx="5" ry={mood === 'happy' ? 1.4 : 2.6} fill="#fff" className="eye" />
          <ellipse cx="59" cy="49.5" rx="5" ry={mood === 'happy' ? 1.4 : 2.6} fill="#fff" className="eye" />
        </g>
      )}
      {cfg.base === 'bot' && (
        <g>
          <path d="M50 28V15" stroke={c} strokeWidth="2.5" />
          <circle cx="50" cy="13" r="4" fill={c} className="pulse" />
          <rect x="24" y="28" width="52" height="45" rx="13" fill={dark} stroke={c} strokeWidth="2.2" />
          <rect x="30" y="36" width="40" height="22" rx="8" fill="#05060c" />
          <circle cx="41" cy="47" r={mood === 'happy' ? 4 : 5} fill={c} className="eye" />
          <circle cx="59" cy="47" r={mood === 'happy' ? 4 : 5} fill={c} className="eye" />
          <path d="M40 65h20" stroke={c} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />
          <rect x="18" y="44" width="6" height="12" rx="2" fill={c} />
          <rect x="76" y="44" width="6" height="12" rx="2" fill={c} />
        </g>
      )}
      {cfg.base === 'astro' && (
        <g>
          <circle cx="50" cy="48" r="29" fill="#dfe6ff" stroke={c} strokeWidth="2" />
          <rect x="17" y="42" width="7" height="14" rx="3" fill={c} />
          <rect x="76" y="42" width="7" height="14" rx="3" fill={c} />
          <path d="M28 47c0-12 10-19 22-19s22 7 22 19-10 18-22 18-22-6-22-18z" fill={`url(#${id}v)`} />
          <path d="M34 40c3-5 9-7 14-7" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
          <circle cx="43" cy="50" r="2.6" fill="#fff" className="eye" />
          <circle cx="57" cy="50" r="2.6" fill="#fff" className="eye" />
          {mood === 'happy' && <path d="M44 57q6 4 12 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />}
        </g>
      )}
      {cfg.base === 'fox' && (
        <g>
          <path d="M24 22l14 14M76 22L62 36" stroke={c} strokeWidth="2" />
          <path d="M22 18l18 16-14 10zM78 18L60 34l14 10z" fill={c} />
          <path d="M23 40c0-6 12-10 27-10s27 4 27 10c0 14-11 32-27 34-16-2-27-20-27-34z" fill={dark} stroke={c} strokeWidth="2" />
          <path d="M30 44c6-3 14-3 18 2-2 5-12 7-18-2zM70 44c-6-3-14-3-18 2 2 5 12 7 18-2z" fill={c} opacity=".85" />
          <circle cx="40" cy="46" r="2.4" fill="#05060c" className="eye" />
          <circle cx="60" cy="46" r="2.4" fill="#05060c" className="eye" />
          <path d="M46 62l4 3 4-3z" fill={c} />
        </g>
      )}
      {cfg.base === 'alien' && (
        <g>
          <path d="M50 18c18 0 28 12 28 28 0 16-14 30-28 30S22 62 22 46c0-16 10-28 28-28z" fill={dark} stroke={c} strokeWidth="2.2" />
          <path d="M30 46c4-6 12-6 16 2-3 6-12 7-16-2zM70 46c-4-6-12-6-16 2 3 6 12 7 16-2z" fill="#04050b" stroke={c} strokeWidth="1.5" />
          <circle cx="37" cy="47" r="2" fill={c} className="eye" />
          <circle cx="63" cy="47" r="2" fill={c} className="eye" />
          <path d="M45 64q5 3 10 0" stroke={c} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
      {cfg.base === 'cat' && (
        <g>
          <g transform="translate(-2 0)" opacity=".55"><path d="M24 26l10 14h32l10-14 2 26c0 14-12 24-28 24S22 66 22 52z" fill="none" stroke="#ff4fd8" strokeWidth="2" /></g>
          <g transform="translate(2 0)" opacity=".55"><path d="M24 26l10 14h32l10-14 2 26c0 14-12 24-28 24S22 66 22 52z" fill="none" stroke="#22e3ff" strokeWidth="2" /></g>
          <path d="M24 26l10 14h32l10-14 2 26c0 14-12 24-28 24S22 66 22 52z" fill={dark} stroke={c} strokeWidth="2.2" />
          <rect x="35" y="48" width="9" height="6" fill={c} className="eye" />
          <rect x="56" y="48" width="9" height="6" fill={c} className="eye" />
          <path d="M47 60h6l-3 3zM30 60h-10M30 64h-9M70 60h10M70 64h9" stroke={c} strokeWidth="1.6" />
        </g>
      )}

      {/* accessories */}
      {cfg.acc === 'headphones' && (
        <g>
          <path d="M22 50a28 28 0 0 1 56 0" fill="none" stroke="#e9ecff" strokeWidth="4" />
          <rect x="15" y="44" width="11" height="18" rx="4" fill={c} stroke="#e9ecff" strokeWidth="2" />
          <rect x="74" y="44" width="11" height="18" rx="4" fill={c} stroke="#e9ecff" strokeWidth="2" />
        </g>
      )}
      {cfg.acc === 'cap' && (
        <g>
          <path d="M26 34a24 18 0 0 1 48 0z" fill={c} stroke="#0a0b18" strokeWidth="1.5" />
          <path d="M70 33c8 0 14 2 16 4H62z" fill={c} stroke="#0a0b18" strokeWidth="1.5" />
          <circle cx="50" cy="17" r="2" fill="#fff" />
        </g>
      )}
      {cfg.acc === 'shades' && (
        <g>
          <rect x="31" y="44" width="17" height="10" rx="3" fill="#05060c" stroke={c} strokeWidth="2" />
          <rect x="52" y="44" width="17" height="10" rx="3" fill="#05060c" stroke={c} strokeWidth="2" />
          <path d="M48 48h4" stroke={c} strokeWidth="2" />
          <path d="M34 46l5 0" stroke="#fff" strokeWidth="1.5" opacity=".8" />
        </g>
      )}
      {cfg.acc === 'crown' && <path d="M33 22l5-12 6 8 6-12 6 12 6-8 5 12z" fill="#ffd23f" stroke="#fff3" strokeWidth="1" style={{ filter: 'drop-shadow(0 0 4px #ffd23f)' }} />}
      {cfg.acc === 'halo' && <ellipse cx="50" cy="10" rx="18" ry="4.5" fill="none" stroke="#ffd23f" strokeWidth="3" style={{ filter: 'drop-shadow(0 0 5px #ffd23f)' }} />}
      {cfg.acc === 'horns' && <path d="M30 28c-6-6-6-14-2-20 0 8 6 12 10 14zM70 28c6-6 6-14 2-20 0 8-6 12-10 14z" fill="#ff3d6e" />}
      {cfg.acc === 'mohawk' && <path d="M38 24l4-14 4 10 4-14 4 14 4-10 4 14z" fill={c} style={{ filter: `drop-shadow(0 0 4px ${c})` }} />}
    </svg>
  );
}
