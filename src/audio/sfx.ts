// Tiny synthesized sound effects (no audio files needed).
let ctx: AudioContext | null = null;
let muted = false;
export const setSfxMuted = (m: boolean) => { muted = m; };

function ac() {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.12, slideTo?: number) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + start + dur);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

export type Sfx = 'click' | 'good' | 'soft' | 'unlock' | 'xp' | 'level' | 'box' | 'glitch' | 'key' | 'whoosh' | 'msg';

export function sfx(name: Sfx) {
  if (muted) return;
  try {
    switch (name) {
      case 'click': tone(660, 0, 0.06, 'triangle', 0.06); break;
      case 'good': [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.18, 'triangle', 0.1)); break;
      case 'soft': tone(330, 0, 0.18, 'sine', 0.08, 260); break;
      case 'xp': tone(880, 0, 0.08, 'square', 0.04); tone(1320, 0.06, 0.1, 'square', 0.04); break;
      case 'unlock': [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.08, 0.3, 'sawtooth', 0.05)); break;
      case 'level': [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.09, 0.35, 'triangle', 0.09)); break;
      case 'box': tone(200, 0, 0.5, 'sawtooth', 0.05, 1200); tone(1500, 0.45, 0.4, 'triangle', 0.08); break;
      case 'glitch': for (let i = 0; i < 6; i++) tone(100 + Math.random() * 900, i * 0.03, 0.04, 'square', 0.03); break;
      case 'key': tone(1200, 0, 0.15, 'triangle', 0.1); tone(1800, 0.1, 0.3, 'triangle', 0.08); tone(150, 0, 0.4, 'sawtooth', 0.05, 60); break;
      case 'whoosh': tone(120, 0, 0.35, 'sawtooth', 0.04, 900); break;
      case 'msg': tone(988, 0, 0.07, 'sine', 0.07); tone(1318, 0.06, 0.09, 'sine', 0.06); break;
    }
  } catch { /* ignore audio errors */ }
}
