import { ACT, ACTIVITIES, type ActivityId } from '../data/activities';

export type Kind = 'can' | 'cant' | 'like' | 'dontlike';
export type Structure =
  | 'i_can' | 'i_cant' | 'can_you' | 'yes_i_can' | 'no_i_cant'
  | 'i_like' | 'i_dont_like' | 'do_you_like' | 'yes_i_do' | 'no_i_dont'
  | 'combined';

export const KIND_STRUCT: Record<Kind, Structure> = {
  can: 'i_can', cant: 'i_cant', like: 'i_like', dontlike: 'i_dont_like',
};

export const STRUCTURE_LABEL: Record<Structure, string> = {
  i_can: 'I can…', i_cant: "I can't…", can_you: 'Can you…?', yes_i_can: 'Yes, I can.', no_i_cant: "No, I can't.",
  i_like: 'I like…', i_dont_like: "I don't like…", do_you_like: 'Do you like…?', yes_i_do: 'Yes, I do.', no_i_dont: "No, I don't.",
  combined: 'like + can together (but / and)',
};

// ───────────────────────── sentence makers ─────────────────────────

export function phrase(kind: Kind, id: ActivityId, subject = 'I'): string {
  const a = ACT[id];
  const isI = subject === 'I';
  switch (kind) {
    case 'can': return `${subject} can ${a.base}`;
    case 'cant': return `${subject} can't ${a.base}`;
    case 'like': return `${subject} ${isI ? 'like' : 'likes'} ${a.noun}`;
    case 'dontlike': return `${subject} ${isI ? "don't" : "doesn't"} like ${a.noun}`;
  }
}
export const sentence = (kind: Kind, id: ActivityId, subject = 'I') => phrase(kind, id, subject) + '.';

export const question = (q: 'can' | 'like', id: ActivityId) =>
  q === 'can' ? `Can you ${ACT[id].base}?` : `Do you like ${ACT[id].noun}?`;

export const shortAnswer = (q: 'can' | 'like', yes: boolean) =>
  q === 'can' ? (yes ? 'Yes, I can.' : "No, I can't.") : yes ? 'Yes, I do.' : "No, I don't.";

export function joinList(items: string[], conj = 'and'): string {
  if (items.length <= 1) return items[0] ?? '';
  return items.slice(0, -1).join(', ') + ` ${conj} ` + items[items.length - 1];
}

/** "I like music and video games." */
export function groupSentence(kind: Kind, ids: ActivityId[]): string {
  if (!ids.length) return '';
  const words = ids.map((id) => (kind === 'like' || kind === 'dontlike' ? ACT[id].noun : ACT[id].base));
  const head = { can: 'I can', cant: "I can't", like: 'I like', dontlike: "I don't like" }[kind];
  // negatives use "or": I can't sing or swim.
  return `${head} ${joinList(words, kind === 'cant' || kind === 'dontlike' ? 'or' : 'and')}.`;
}

/** Hebrew meaning of a sentence pattern */
export function heSentence(kind: Kind, id: ActivityId): string {
  const a = ACT[id];
  switch (kind) {
    case 'can': return `אני יכול/ה ${a.he}`;
    case 'cant': return `אני לא יכול/ה ${a.he}`;
    case 'like': return `אני אוהב/ת ${a.heNoun}`;
    case 'dontlike': return `אני לא אוהב/ת ${a.heNoun}`;
  }
}

// ───────────────────────── checking typed answers ─────────────────────────

export function normalize(s: string): string {
  return (' ' + s.toLowerCase() + ' ')
    .replace(/[’‘`´]/g, "'")
    .replace(/[^a-z' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ can not /g, " can't ")
    .replace(/ cannot /g, " can't ")
    .replace(/ cant /g, " can't ")
    .replace(/ do not /g, " don't ")
    .replace(/ dont /g, " don't ")
    .replace(/ does not /g, " doesn't ")
    .replace(/ doesnt /g, " doesn't ")
    .replace(/ i m /g, ' im ')
    .replace(/ the (video games|basketball|music|movies) /g, ' $1 ')
    .trim();
}

export interface Clause { subject: string; kind: Kind; ids: (ActivityId | null)[]; raw: string }
export type Check = { ok: true; clauses: Clause[] } | { ok: false; msg: string; he?: string };

const NAMES = new Set<string>();
export function registerNames(names: string[]) { names.forEach((n) => NAMES.add(n.toLowerCase())); }

function matchLike(obj: string): ActivityId | null {
  for (const a of ACTIVITIES) if (a.likeForms.includes(obj)) return a.id;
  return null;
}
function matchCan(obj: string): ActivityId | null {
  for (const a of ACTIVITIES) if (a.canForms.includes(obj)) return a.id;
  return null;
}

const ERR = {
  canIng: (example: string) => ({ msg: `After "can" use the simple verb, no -ing. Example: ${example}`, he: 'אחרי can בא פועל רגיל, בלי ing' }),
  canTo: { msg: 'After "can" we don\'t write "to". Example: I can swim.', he: 'אחרי can לא כותבים to' },
  likeBase: (example: string) => ({ msg: `After "like" add -ing. Example: ${example}`, he: 'אחרי like מוסיפים ing לפועל' }),
  iLikes: { msg: 'With "I" we say like (not likes). Example: I like music.', he: 'עם I כותבים like בלי s' },
  nameLike: (n: string) => ({ msg: `With a name we add -s: ${n} likes music.`, he: 'עם שם של מישהו כותבים likes' }),
  iDoesnt: { msg: "With \"I\" we say don't. Example: I don't like running.", he: "עם I כותבים don't" },
  nameDont: (n: string) => ({ msg: `With a name we say doesn't: ${n} doesn't like running.`, he: "עם שם של מישהו כותבים doesn't" }),
  am: { msg: 'No "am" here. Try: I can dance. / I like dancing.', he: 'לא צריך am במשפט הזה' },
  start: { msg: 'Start with "I" — for example: I can swim. / I like music.', he: 'התחילו את המשפט ב-I' },
  unknown: { msg: 'Use words from the vocabulary list (📖). Example: I can draw.', he: 'השתמשו במילים מרשימת אוצר המילים' },
};

function parseObjects(kind: Kind, obj: string, subject: string, allowUnknown: boolean): { ids: (ActivityId | null)[] } | { msg: string; he?: string } {
  const parts = obj.split(/ and |, /).map((p) => p.trim()).filter(Boolean);
  if (!parts.length) return ERR.unknown;
  const ids: (ActivityId | null)[] = [];
  const subj = subject === 'i' ? 'I' : cap(subject);
  for (const p of parts) {
    if (kind === 'can' || kind === 'cant') {
      const id = matchCan(p);
      if (id) { ids.push(id); continue; }
      if (p.startsWith('to ')) return ERR.canTo;
      const asLike = matchLike(p);
      if (asLike) return ERR.canIng(`${subj} ${kind === 'can' ? 'can' : "can't"} ${ACT[asLike].base}.`);
      if (/ing$/.test(p.split(' ')[0])) return ERR.canIng(`${subj} can swim.`);
      if (allowUnknown && /^[a-z' ]{2,30}$/.test(p) && p.split(' ').length <= 4) { ids.push(null); continue; }
      return ERR.unknown;
    } else {
      const id = matchLike(p);
      if (id) { ids.push(id); continue; }
      const asCan = matchCan(p);
      if (asCan) return ERR.likeBase(`${subj} ${subject === 'i' ? (kind === 'like' ? 'like' : "don't like") : kind === 'like' ? 'likes' : "doesn't like"} ${ACT[asCan].noun}.`);
      if (allowUnknown && /^[a-z' ]{2,30}$/.test(p) && p.split(' ').length <= 4) { ids.push(null); continue; }
      return ERR.unknown;
    }
  }
  return { ids };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function parseClause(text: string, prevSubject: string | null, allowUnknown: boolean): Clause | { msg: string; he?: string } {
  let words = text.split(' ');
  let subject = words[0];
  const verbStart = ["can", "can't", 'like', 'likes', "don't", "doesn't"];
  if (prevSubject && verbStart.includes(subject)) {
    subject = prevSubject;
    words = [prevSubject, ...words];
  }
  if (subject === 'im' || (subject === 'i' && words[1] === 'am')) return ERR.am;
  const isI = subject === 'i';
  if (!isI && !NAMES.has(subject) && !['he', 'she', 'they'].includes(subject)) return ERR.start;
  const rest = words.slice(1).join(' ');
  const third = !isI && subject !== 'they';
  const tryKind = (kind: Kind, obj: string): Clause | { msg: string; he?: string } => {
    const r = parseObjects(kind, obj, subject, allowUnknown);
    if ('msg' in r) return r;
    return { subject, kind, ids: r.ids, raw: text };
  };
  let m: RegExpMatchArray | null;
  if ((m = rest.match(/^can't (.+)$/))) return tryKind('cant', m[1]);
  if ((m = rest.match(/^can (.+)$/))) return tryKind('can', m[1]);
  if ((m = rest.match(/^(?:is|am|are) /))) return ERR.am;
  if ((m = rest.match(/^(don't|doesn't) likes? (.+)$/))) {
    if (rest.match(/^(don't|doesn't) likes /)) return { msg: `After don't / doesn't write "like" (no s).`, he: "אחרי don't / doesn't כותבים like בלי s" };
    if (m[1] === "doesn't" && !third) return ERR.iDoesnt;
    if (m[1] === "don't" && third) return ERR.nameDont(cap(subject));
    return tryKind('dontlike', m[2]);
  }
  if ((m = rest.match(/^likes (.+)$/))) {
    if (!third) return ERR.iLikes;
    return tryKind('like', m[1]);
  }
  if ((m = rest.match(/^like (.+)$/))) {
    if (third) return ERR.nameLike(cap(subject));
    return tryKind('like', m[1]);
  }
  return { msg: 'Use can / can\'t / like / don\'t like. Example: I can draw. I don\'t like running.', he: "השתמשו ב: can / can't / like / don't like" };
}

/** Parse one or more statements joined with "but" / "and". */
export function parseStatement(input: string, allowUnknown = true): Check {
  const t = normalize(input);
  if (!t) return { ok: false, msg: 'Write a sentence first.', he: 'כתבו משפט' };
  // split on "but", and on "and" only when a new clause starts after it
  const pieces = t
    .split(/ but /)
    .flatMap((p) => p.split(/ and (?=(?:i|he|she|they|can|can't|like|likes|don't|doesn't|[a-z]+ (?:can|can't|likes|doesn't)) )/));
  const clauses: Clause[] = [];
  let prev: string | null = null;
  for (const p of pieces) {
    const c = parseClause(p.trim(), prev, allowUnknown);
    if ('msg' in c) return { ok: false, msg: c.msg, he: c.he };
    clauses.push(c);
    prev = c.subject;
  }
  return { ok: true, clauses };
}

export interface Expect {
  kind?: Kind;
  id?: ActivityId;
  subject?: string; // 'I' or a name
  combined?: boolean; // need two different clauses
  anyKnown?: boolean; // the activity must come from the vocabulary
}

export function checkStatement(input: string, exp: Expect = {}): Check {
  const r = parseStatement(input, !exp.anyKnown && !exp.id);
  if (!r.ok) return r;
  const subj = (exp.subject ?? 'I').toLowerCase();
  for (const c of r.clauses) {
    if (c.subject !== subj && !(subj !== 'i' && ['he', 'she', 'they'].includes(c.subject))) {
      return { ok: false, msg: subj === 'i' ? 'Write about yourself — start with "I".' : `Write about ${cap(subj)} — start with "${cap(subj)}".` };
    }
  }
  if (exp.combined && r.clauses.length < 2) {
    return { ok: false, msg: 'Connect two ideas with "but" or "and". Example: I like singing, but I can\'t sing.', he: 'חברו שני חלקים עם but או and' };
  }
  if (exp.kind || exp.id) {
    const hit = r.clauses.some((c) => (!exp.kind || c.kind === exp.kind) && (!exp.id || c.ids.includes(exp.id)));
    if (!hit) {
      const target = exp.kind && exp.id ? phrase(exp.kind, exp.id, exp.subject ?? 'I') + '.' : '';
      const k = r.clauses[0].kind;
      if (exp.kind && k !== exp.kind) {
        return { ok: false, msg: `Check the meaning: ${kindHint(exp.kind)}${target ? ' → ' + target : ''}`, he: KIND_HE[exp.kind] };
      }
      return { ok: false, msg: `Check the activity.${target ? ' Try: ' + target : ''}` };
    }
  }
  return r;
}

const kindHint = (k: Kind) => ({ can: 'can = able to do it', cant: "can't = not able to do it", like: 'like = you enjoy it', dontlike: "don't like = you don't enjoy it" })[k];
export const KIND_HE: Record<Kind, string> = { can: 'Can = יכול/ה', cant: "Can't = לא יכול/ה", like: 'Like = אוהב/ת', dontlike: "Don't like = לא אוהב/ת" };

export type ShortCheck = { ok: true; yes: boolean; id?: ActivityId | null } | { ok: false; msg: string; he?: string };

/** Answers to "Can you…?" / "Do you like…?" Accepts short and full answers. */
export function checkAnswer(input: string, q: 'can' | 'like', id?: ActivityId): ShortCheck {
  const t = normalize(input);
  if (!t) return { ok: false, msg: 'Write your answer first.', he: 'כתבו תשובה' };
  const m = t.match(/^(yes|yeah|no|nope)\b ?(.*)$/);
  if (!m) {
    // a full sentence without yes/no is OK too: "I can swim."
    const r = checkStatement(t, id ? { id } : {});
    if (!r.ok) return { ok: false, msg: `Start with Yes or No. Example: ${shortAnswer(q, true)}` };
    const k = r.clauses[0].kind;
    if (q === 'can' && (k === 'like' || k === 'dontlike')) return { ok: false, msg: 'The question has "can" → answer with can. Yes, I can. / No, I can\'t.', he: 'שאלה עם can → עונים עם can' };
    if (q === 'like' && (k === 'can' || k === 'cant')) return { ok: false, msg: "The question has \"like\" → Yes, I do. / No, I don't.", he: "שאלה עם Do you like → עונים Yes, I do / No, I don't" };
    return { ok: true, yes: k === 'can' || k === 'like' };
  }
  const yes = m[1] === 'yes' || m[1] === 'yeah';
  const rest = m[2].trim();
  if (!rest) return { ok: false, msg: `Add the short answer: ${shortAnswer(q, yes)}`, he: 'הוסיפו את סוף התשובה' };
  const can = /^i can\b/.test(rest) && !/^i can't/.test(rest);
  const cant = /^i can't\b/.test(rest);
  const doo = /^i do\b/.test(rest) || /^i like\b/.test(rest);
  const dont = /^i don't\b/.test(rest);
  if (q === 'can') {
    if (doo || dont) return { ok: false, msg: `"Can you…?" → answer with can: ${shortAnswer('can', yes)}`, he: 'שאלה עם can → עונים עם can' };
    if (!can && !cant) return { ok: false, msg: `Try: ${shortAnswer('can', yes)}` };
    if (yes && cant) return { ok: false, msg: "Yes goes with can, No goes with can't. Yes, I can. / No, I can't.", he: "Yes הולך עם can, ו-No עם can't" };
    if (!yes && can) return { ok: false, msg: "No goes with can't: No, I can't.", he: "No הולך עם can't" };
  } else {
    if (can || cant) return { ok: false, msg: `"Do you like…?" → answer with do: ${shortAnswer('like', yes)}`, he: "שאלה עם Do → עונים עם do / don't" };
    if (!doo && !dont) return { ok: false, msg: `Try: ${shortAnswer('like', yes)}` };
    if (yes && dont) return { ok: false, msg: "Yes goes with do, No goes with don't.", he: "Yes הולך עם do, ו-No עם don't" };
    if (!yes && doo) return { ok: false, msg: "No goes with don't: No, I don't.", he: "No הולך עם don't" };
  }
  // optional full sentence after the short answer: check the grammar of it
  const extra = rest.replace(/^i (can't|can|do|don't)\b ?/, '').trim();
  if (extra) {
    const r = checkStatement(rest.replace(/^i do like/, 'i like'), {});
    if (!r.ok) return { ok: false, msg: `${r.msg} (Or keep it short: ${shortAnswer(q, yes)})`, he: r.he };
  }
  return { ok: true, yes };
}

/** Compare a built sentence with the accepted answers (ignores capitals and punctuation). */
export function sameSentence(a: string, b: string) {
  return normalize(a) === normalize(b);
}
