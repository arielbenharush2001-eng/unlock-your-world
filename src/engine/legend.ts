// Extra challenge types for LEGEND mode, so it is not only typing.
import { ACT, type ActivityId } from '../data/activities';
import type { Task } from '../components/tasks/TaskView';
import type { Practice } from '../state/GameContext';
import { phrase, shortAnswer, type Kind } from './grammar';
import type { Rng } from './random';

/** The -ing form: swimming, playing video games, listening to music… */
export const ingForm = (id: ActivityId) => ACT[id].likeForms.find((f) => /^\w+ing( |$)/.test(f)) ?? ACT[id].noun;

/** Typical learner mistakes for a sentence, each with a short reason. */
export function wrongVersions(kind: Kind, id: ActivityId, S = 'I'): { s: string; why: string }[] {
  const a = ACT[id];
  const I = S === 'I';
  const ing = ingForm(id);
  switch (kind) {
    case 'can':
      return [
        { s: `${S} can ${ing}.`, why: 'After "can" use the simple verb — no -ing.' },
        { s: `${S} can to ${a.base}.`, why: 'No "to" after "can".' },
        { s: `${S} ${I ? 'am' : 'is'} can ${a.base}.`, why: `No "${I ? 'am' : 'is'}" before "can".` },
      ];
    case 'cant':
      return [
        { s: `${S} can't ${ing}.`, why: 'After "can\'t" use the simple verb — no -ing.' },
        { s: `${S} ${I ? "don't" : "doesn't"} can ${a.base}.`, why: 'Say "can\'t", not "don\'t can".' },
        { s: `${S} not can ${a.base}.`, why: 'Say "can\'t", not "not can".' },
      ];
    case 'like':
      return I
        ? [
            { s: `I likes ${a.noun}.`, why: 'With "I" we say like (no -s).' },
            { s: `I am like ${a.noun}.`, why: 'No "am" before "like".' },
            { s: `I like to ${ing}.`, why: 'Say "I like swimming" or "I like to swim" — not "to swimming".' },
          ]
        : [
            { s: `${S} like ${a.noun}.`, why: `With a name we add -s: ${S} likes…` },
            { s: `${S} is like ${a.noun}.`, why: 'No "is" before "likes".' },
            { s: `${S} likes to ${ing}.`, why: 'Not "to" + -ing.' },
          ];
    case 'dontlike':
      return I
        ? [
            { s: `I doesn't like ${a.noun}.`, why: 'With "I" we say don\'t.' },
            { s: `I don't likes ${a.noun}.`, why: 'After "don\'t" write like (no -s).' },
            { s: `I not like ${a.noun}.`, why: 'Say "don\'t like", not "not like".' },
          ]
        : [
            { s: `${S} don't like ${a.noun}.`, why: `With a name we say doesn't: ${S} doesn't like…` },
            { s: `${S} doesn't likes ${a.noun}.`, why: 'After "doesn\'t" write like (no -s).' },
            { s: `${S} not like ${a.noun}.`, why: 'Say "doesn\'t like", not "not like".' },
          ];
  }
}

/** 🐞 BUG HUNT: four sentences, only one is correct English. */
export function bugHunt(r: Rng, kind: Kind, id: ActivityId, subject = 'I', practice: Practice = {}, intro?: string): Task {
  const right = phrase(kind, id, subject) + '.';
  const opts = r.shuffle([{ s: right, why: '' }, ...wrongVersions(kind, id, subject)]);
  return {
    kind: 'choice', layout: 'list', practice: { ...practice, kind: 'choice' },
    prompt: { en: '🐞 BUG HUNT: only ONE sentence has no bugs. Find it!', small: intro ?? 'Three sentences have grammar bugs. One is perfect.' },
    options: opts.map((o) => ({ label: o.s, why: o.why || undefined })),
    correct: [opts.findIndex((o) => o.s === right)],
    hint: kind === 'can' || kind === 'cant' ? 'can / can\'t + simple verb (swim, cook, play…)' : subject === 'I' ? 'I like… / I don\'t like…' : `${subject} likes… / ${subject} doesn't like…`,
  };
}

/** Pick ALL correct answers to a question (two are right, two are bugs). */
export function answerHunt(r: Rng, q: 'can' | 'like', id: ActivityId, practice: Practice = {}): Task {
  const good = [shortAnswer(q, true), shortAnswer(q, false)];
  const bad = q === 'can'
    ? [{ s: 'Yes, I do.', why: '"Can you…?" → answer with can.' }, { s: "No, I don't can.", why: 'Say "No, I can\'t."' }, { s: "Yes, I can't.", why: 'Yes goes with can.' }]
    : [{ s: 'Yes, I can.', why: '"Do you like…?" → answer with do.' }, { s: 'No, I not.', why: 'Say "No, I don\'t."' }, { s: "Yes, I don't.", why: 'Yes goes with do.' }];
  const opts = r.shuffle([...good.map((s) => ({ s, why: '' })), ...r.sample(bad, 2)]);
  return {
    kind: 'choice', layout: 'list', practice: { ...practice, kind: 'choice' },
    prompt: { en: q === 'can' ? `Can you ${ACT[id].base}?` : `Do you like ${ACT[id].noun}?`, small: 'Two answers are correct English — choose YOUR answer. Watch out for bugs!' },
    options: opts.map((o) => ({ label: o.s, why: o.why || undefined })),
    correct: opts.map((o, i) => (o.why ? -1 : i)).filter((i) => i >= 0),
    hint: q === 'can' ? "Can you…? → Yes, I can. / No, I can't." : "Do you like…? → Yes, I do. / No, I don't.",
  };
}

/** Long sentence from tiles, with tricky extra tiles. Activity phrases stay as one tile. */
export function hardBuild(sentence: string, ids: ActivityId[], extra: string[], prompt: Task['prompt'], practice: Practice = {}): Task {
  let rest = sentence.replace(/[.?!,]/g, '');
  const chunks = ids.flatMap((id) => [ACT[id].base, ACT[id].noun]).filter((c) => c.includes(' ')).sort((a, b) => b.length - a.length);
  const tiles: string[] = [];
  while (rest.trim()) {
    rest = rest.trim();
    const c = chunks.find((x) => rest.startsWith(x + ' ') || rest === x);
    const w = c ?? rest.split(' ')[0];
    tiles.push(w);
    rest = rest.slice(w.length);
  }
  return {
    kind: 'build', practice: { ...practice, kind: 'build' }, prompt,
    tiles: [...tiles, ...extra], answers: [sentence],
    hint: 'Not every tile is needed — some are traps!',
  };
}

/** Put chat messages in the right order. */
export function chatOrder(lines: string[], prompt: Task['prompt'], practice: Practice = {}): Task {
  return {
    kind: 'build', practice: { ...practice, kind: 'build' }, prompt,
    tiles: lines, answers: [lines.join(' ')], suffix: '',
    hint: 'A question comes first. Then its answer.',
  };
}
