// English text-to-speech using the browser's built-in voices (free, works offline in Chrome).
let voice: SpeechSynthesisVoice | null = null;
let muted = false;
let slow = false;

function pickVoice() {
  if (typeof speechSynthesis === 'undefined') return;
  const voices = speechSynthesis.getVoices();
  const prefs = ['Google US English', 'Samantha', 'Microsoft Aria', 'Microsoft Jenny', 'Google UK English Female', 'Daniel'];
  voice =
    prefs.map((p) => voices.find((v) => v.name.includes(p))).find(Boolean) ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en')) ??
    null;
}
if (typeof speechSynthesis !== 'undefined') {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

export function configureSpeech(opts: { muted: boolean; slow: boolean }) {
  muted = opts.muted;
  slow = opts.slow;
  if (muted) stopSpeaking();
}

export const speechSupported = () => typeof speechSynthesis !== 'undefined';

export function speak(text: string, opts: { rate?: number; force?: boolean } = {}) {
  if (!speechSupported() || (muted && !opts.force)) return;
  const clean = text.replace(/[_]{2,}/g, ' blank ').replace(/[^\p{L}\p{N}\s.,!?'’-]/gu, ' ');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  if (!voice) pickVoice();
  if (voice) u.voice = voice;
  u.lang = 'en-US';
  u.rate = opts.rate ?? (slow ? 0.72 : 0.92);
  u.pitch = 1;
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (speechSupported()) speechSynthesis.cancel();
}
