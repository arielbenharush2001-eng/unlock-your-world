import { ACT, ALL_IDS, ABILITY_IDS, type ActivityId } from '../data/activities';
import type { Kind } from './grammar';
import type { Rng } from './random';

export interface Fact { kind: Kind; id: ActivityId }
export interface Person { name: string; facts: Fact[] }

export const has = (p: Person, kind: Kind, id: ActivityId) => p.facts.some((f) => f.kind === kind && f.id === id);

const conflicts = (facts: Fact[], f: Fact) =>
  facts.some((x) => x.id === f.id && ((x.kind === 'can' || x.kind === 'cant') === (f.kind === 'can' || f.kind === 'cant')));

/** Make a character with the given facts, then add random facts (never about the "avoid" activities). */
export function makePerson(r: Rng, name: string, required: Fact[], total = 4, avoid: ActivityId[] = []): Person {
  const facts: Fact[] = [...required];
  let guard = 0;
  while (facts.length < total && guard++ < 200) {
    const kind = r.pick<Kind>(['can', 'cant', 'like', 'dontlike']);
    const pool = (kind === 'can' || kind === 'cant' ? ABILITY_IDS : ALL_IDS).filter((x) => !avoid.includes(x));
    const f = { kind, id: r.pick(pool) };
    if (!conflicts(facts, f) && !facts.some((x) => x.id === f.id && x.kind === f.kind)) facts.push(f);
  }
  return { name, facts: r.shuffle(facts) };
}

export const factText = (f: Fact, subject = 'I') => {
  const a = ACT[f.id];
  const isI = subject === 'I';
  switch (f.kind) {
    case 'can': return `${subject} can ${a.base}.`;
    case 'cant': return `${subject} can't ${a.base}.`;
    case 'like': return `${subject} ${isI ? 'like' : 'likes'} ${a.noun}.`;
    case 'dontlike': return `${subject} ${isI ? "don't" : "doesn't"} like ${a.noun}.`;
  }
};
