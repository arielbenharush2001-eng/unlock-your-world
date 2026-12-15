import { useMemo, useState } from 'react';
import { useGame } from '../state/GameContext';
import { ACT, ABILITY_IDS, ALL_IDS, type ActivityId } from '../data/activities';
import { NPCS, NPC } from '../data/characters';
import { ActivityIcon, KindGlyph, Icon } from '../components/Icons';
import { MissionFrame } from '../components/MissionFrame';
import { TaskRunner } from '../components/tasks/TaskRunner';
import type { Task } from '../components/tasks/TaskView';
import { PersonCard } from '../components/PersonCard';
import { Avatar } from '../components/Avatar';
import { Btn, Burst, He, Speak } from '../components/ui';
import { makePerson, factText, type Fact } from '../engine/people';
import { rng, newSeed, type Rng } from '../engine/random';
import { checkStatement, normalize, KIND_HE, type Kind } from '../engine/grammar';
import type { Mode } from '../state/types';
import { bugHunt, hardBuild } from '../engine/legend';
import { sfx } from '../audio/sfx';
import { speak } from '../audio/speech';

const KEYS = [
  { name: 'Ability Key', he: 'מפתח היכולות', color: '#22e3ff' },
  { name: 'Preference Key', he: 'מפתח ההעדפות', color: '#ff4fd8' },
  { name: 'Builder Key', he: 'מפתח הבנייה', color: '#ff8a1f' },
  { name: 'Mystery Key', he: 'מפתח התעלומה', color: '#ffd23f' },
];

function profileTask(mode: Mode, r: Rng, type: 'can' | 'like', name: string): Task {
  const pool = type === 'can' ? r.shuffle(ABILITY_IDS) : r.shuffle(ALL_IDS);
  const [x, y, z] = pool;
  const pos: Kind = type === 'can' ? 'can' : 'like';
  const neg: Kind = type === 'can' ? 'cant' : 'dontlike';
  const facts: Fact[] = [{ kind: pos, id: x }, { kind: neg, id: y }];
  const person = makePerson(r, name, facts, 3, [x, y, z]);
  const E = mode === 'explorer', L = mode === 'legend';
  const s = type === 'can' ? ['i_can', 'i_cant'] as const : ['i_like', 'i_dont_like'] as const;
  const practice = { s: [...s], a: type === 'can' ? [x, y] : [], p: type === 'like' ? [x, y] : [] };
  if (E) {
    const opts = r.shuffle([x, y]);
    return {
      kind: 'choice', practice: { ...practice, kind: 'choice' },
      prompt: { en: type === 'can' ? `What can ${name} do?` : `What does ${name} like?`, he: type === 'can' ? `מה ${name} יכול/ה לעשות? הקשיבו לפרופיל` : `מה ${name} אוהב/ת? הקשיבו לפרופיל`, visual: <PersonCard p={person} visual /> },
      options: opts.map((id) => ({ label: type === 'can' ? ACT[id].base : ACT[id].noun, visual: <ActivityIcon id={id} size={50} /> })),
      correct: [opts.indexOf(x)], hint: type === 'can' ? 'Find ✔ in the profile.' : 'Find ♥ in the profile.', hintHe: KIND_HE[pos],
    };
  }
  const askId = r.next() < 0.5 ? x : y;
  const truth = askId === x;
  const q = type === 'can' ? `Can ${name} ${ACT[askId].base}?` : `Does ${name} like ${ACT[askId].noun}?`;
  if (!L) {
    const opts = type === 'can' ? [`Yes, ${name} can.`, `No, ${name} can't.`] : [`Yes, ${name} does.`, `No, ${name} doesn't.`];
    return {
      kind: 'choice', practice: { ...practice, kind: 'choice' }, layout: 'list',
      prompt: { en: q, he: 'קראו את הפרופיל וענו', visual: <PersonCard p={person} visual={false} third /> },
      options: opts.map((o) => ({ label: o })), correct: [truth ? 0 : 1],
      hint: `Find ${ACT[askId].label.toLowerCase()} in ${name}'s profile.`, hintHe: KIND_HE[truth ? pos : neg],
    };
  }
  // Legend: a short story + full-sentence answer
  const story = `${name} is in the school robotics club. ${factText({ kind: pos, id: x }, name)} But ${factText({ kind: neg, id: y }, name)} ${person.facts.filter((f) => f.id !== x && f.id !== y).map((f) => factText(f, name)).join(' ')}`;
  const kind: Kind = truth ? pos : neg;
  const model = factText({ kind, id: askId }, name);
  const storyBox = <div className="story-box"><Avatar cfg={NPC[name].avatar} size={56} /><p lang="en">{story}</p><Speak text={story} /></div>;
  if (type === 'like') {
    // Preference key: read the story, then find the one true, bug-free sentence
    const t = bugHunt(r, kind, askId, name, practice);
    return { ...t, prompt: { en: 'Read the story. Then find the ONE true sentence with no bugs.', small: 'The other sentences have grammar bugs.', visual: storyBox } };
  }
  return {
    kind: 'type', practice: { ...practice, kind: 'write' },
    prompt: { en: `${q} Answer in English.`, he: 'קראו את הסיפור וענו במשפט מלא', visual: storyBox },
    check: (v) => {
      const t = normalize(v);
      const yesNo = t.match(/^(yes|no)\b/);
      if (yesNo && (yesNo[1] === 'yes') !== truth) return { ok: false, msg: 'Read the story again.', he: 'קראו שוב את הסיפור' };
      const body = t.replace(/^(yes|no) /, '');
      if (/^(he|she|they|[a-z]+) (can|can't|does|doesn't)$/.test(body)) return { ok: true };
      const r2 = checkStatement(body, { subject: name, kind, id: askId });
      if (r2.ok) return { ok: true };
      return { ok: false, msg: r2.msg, he: r2.he };
    },
    model, hint: `${name} can… / ${name} can't… / ${name} likes… / ${name} doesn't like…`, hintHe: "עם שם: likes / doesn't like",
  };
}

function buildTask(mode: Mode, r: Rng): Task {
  const id = r.pick(ABILITY_IDS);
  if (mode === 'explorer') {
    return {
      kind: 'build', practice: { s: ['i_can'], a: [id], kind: 'build' },
      prompt: { en: 'Build the code sentence.', he: 'בנו את משפט הקוד לפי התמונות', visual: <div className="kind-visual"><span className="big-i">I</span><KindGlyph kind="can" size={40} /><ActivityIcon id={id} size={60} /></div>, say: `Build the code sentence: I can ${ACT[id].base}.` },
      tiles: [ACT[id].base, 'can', 'I'], answers: [`I can ${ACT[id].base}.`], hint: 'I + can + verb', hintHe: 'אני + יכול/ה + פעולה',
    };
  }
  if (mode === 'challenger') {
    const lid = r.pick(ALL_IDS);
    return {
      kind: 'build', practice: { s: ['do_you_like'], p: [lid], kind: 'build' },
      prompt: { en: 'The door asks a question. Build it!', he: 'הדלת שואלת שאלה — בנו אותה', visual: <div className="kind-visual"><span className="big-i">?</span><KindGlyph kind="like" size={40} /><ActivityIcon id={lid} size={60} /></div>, say: 'The door asks a question. Build it!' },
      tiles: ['Do', 'you', 'like', ACT[lid].noun, 'can'], answers: [`Do you like ${ACT[lid].noun}?`], hint: 'Do + you + like + …?', hintHe: 'שאלה על אהבה מתחילה ב-Do',
    };
  }
  // Legend builder key: a long sentence from tiles, with trap tiles
  const lid = r.pick(ALL_IDS.filter((x) => x !== id));
  return hardBuild(
    `I can ${ACT[id].base}, but I don't like ${ACT[lid].noun}.`, [id, lid], ['likes', 'can', "doesn't"],
    { en: 'Build the code sentence from the symbols. Watch out for trap tiles!', visual: <div className="kind-visual"><span className="big-i">I</span><KindGlyph kind="can" size={36} /><ActivityIcon id={id} size={50} /><span className="plus">but</span><KindGlyph kind="dontlike" size={36} /><ActivityIcon id={lid} size={50} /></div> },
    { s: ['combined', 'i_can', 'i_dont_like'], a: [id], p: [lid] },
  );
}


function mysteryTask(mode: Mode, r: Rng): Task {
  const id = r.pick(ABILITY_IDS.filter((x) => x !== 'games'));
  const extra = r.pick(ALL_IDS.filter((x) => x !== id));
  const F = (kind: Kind, a: ActivityId = id): Fact => ({ kind, id: a });
  const names = r.sample(NPCS.map((n) => n.name), 4);
  let sets: Fact[][];
  let q: string, qHe: string;
  if (mode === 'legend') {
    sets = [[F('like', extra), F('can'), F('dontlike')], [F('dontlike', extra), F('can'), F('dontlike')], [F('like', extra), F('cant'), F('like')], [F('like', extra), F('can'), F('like')]];
    q = `CLUES: The hacker likes ${ACT[extra].noun}. The hacker can ${ACT[id].base}, but doesn't like ${ACT[id].noun}. Who is the hacker?`;
    qHe = 'קראו את הרמזים ומצאו את ההאקר';
  } else {
    sets = mode === 'explorer' ? [[F('can'), F('dontlike')], [F('like'), F('cant')]] : [[F('can'), F('dontlike')], [F('like'), F('cant')], [F('can'), F('like')]];
    q = `Who can ${ACT[id].base} but doesn't like ${ACT[id].noun}?`;
    qHe = `מי יכול/ה ${ACT[id].he} אבל לא אוהב/ת ${ACT[id].heNoun}?`;
  }
  const people = sets.map((f, i) => makePerson(r, names[i], f, f.length, [id, extra]));
  const order = r.shuffle(people.map((_, i) => i));
  const visual = (
    <div className="mystery-clue">
      <Icon name="key" size={30} color="#ffd23f" />
      {mode !== 'legend' && <span className="kind-visual small"><ActivityIcon id={id} size={40} /><KindGlyph kind="can" size={28} /><span className="plus">but</span><ActivityIcon id={id} size={40} /><KindGlyph kind="dontlike" size={28} /></span>}
    </div>
  );
  return {
    kind: 'choice', layout: 'people', practice: { s: ['i_can', 'i_dont_like', 'combined'], a: [id], p: [id], kind: 'choice' },
    prompt: { en: q, he: qHe, visual },
    options: order.map((i) => ({ label: `It's ${people[i].name}!`, visual: <PersonCard p={people[i]} visual={mode === 'explorer'} third={mode !== 'explorer'} compact={mode === 'legend'} /> })),
    correct: [order.indexOf(0)],
    explain: 'Check BOTH clues: can AND doesn’t like.', explainHe: 'צריך את שני הרמזים: יכול/ה וגם לא אוהב/ת',
    hint: `Can ${ACT[id].base} ✔ + doesn't like ${ACT[id].noun} 💔`, hintHe: 'Can = יכול/ה  •  Don’t like = לא אוהב/ת',
  };
}

export default function Escape({ onExit, onVictory }: { onExit: () => void; onReplay?: () => void; onVictory: () => void }) {
  const { save, completeMission } = useGame();
  const [seed] = useState(newSeed);
  const { tasks, keyOf } = useMemo(() => {
    const r = rng(seed);
    const n = r.sample(NPCS.map((x) => x.name), 2);
    const tasks: Task[] = [profileTask(save.mode, r, 'can', n[0]), profileTask(save.mode, r, 'like', n[1]), buildTask(save.mode, r), mysteryTask(save.mode, r)];
    return { tasks, keyOf: [0, 1, 2, 3] };
  }, [seed, save.mode]);
  const [got, setGot] = useState<number[]>([]);
  const keys = got.length;
  const [celebrate, setCelebrate] = useState<number | null>(null);
  const [opening, setOpening] = useState(false);

  const onKey = (idx: number) => {
    const k = keyOf[idx];
    if (got.includes(k)) return;
    setGot((g) => [...g, k]);
    setCelebrate(k);
    sfx('key');
    speak(`${KEYS[k].name} unlocked!`);
  };

  return (
    <MissionFrame id="escape" step={keys} total={4} onExit={onExit}>
      <div className={`vault ${opening ? 'opening' : ''}`}>
        <div className="vault-door">
          <div className="door-half left" />
          <div className="door-half right" />
          <div className="key-slots">
            {KEYS.map((k, i) => (
              <div key={k.name} className={`key-slot ${got.includes(i) ? 'got' : ''}`} style={{ ['--k' as string]: k.color }} title={k.name}>
                <Icon name={got.includes(i) ? 'key' : 'lock'} size={22} color={got.includes(i) ? k.color : '#5a5f80'} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {celebrate !== null && (
        <div className="key-celebrate" role="status">
          <Burst color={KEYS[celebrate].color} count={24} />
          <div className="big-key" style={{ color: KEYS[celebrate].color }}><Icon name="key" size={110} color={KEYS[celebrate].color} stroke={1.6} /></div>
          <div className="key-title">{KEYS[celebrate].name.toUpperCase()} UNLOCKED</div>
          <He>{KEYS[celebrate].he}</He>
          {keys < 4 ? (
            <Btn big onClick={() => setCelebrate(null)}>Next key <Icon name="next" size={18} /></Btn>
          ) : (
            <Btn big variant="orange" onClick={() => {
              setCelebrate(null);
              setOpening(true);
              sfx('unlock');
              completeMission('escape');
              setTimeout(onVictory, 2200);
            }}>Open the exit</Btn>
          )}
        </div>
      )}

      {!opening && keys < 4 && (
        <div style={{ display: celebrate === null ? undefined : 'none' }}>
        <TaskRunner
          tasks={tasks}
          mode={save.mode}
          onAnswer={(_t, _v, idx) => onKey(idx)}
          onDone={() => {}}
          wrap={(view, idx) => (
            <>
              <div className="key-banner" style={{ ['--k' as string]: KEYS[keyOf[idx]].color }}>
                <Icon name="key" size={20} color={KEYS[keyOf[idx]].color} /> KEY {keyOf[idx] + 1}: {KEYS[keyOf[idx]].name} <He>{KEYS[keyOf[idx]].he}</He>
              </div>
              {view}
            </>
          )}
        />
        </div>
      )}
      {opening && <div className="exit-light"><span>EXIT OPEN</span></div>}
    </MissionFrame>
  );
}
