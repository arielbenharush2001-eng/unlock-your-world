import { useMemo, useState } from 'react';
import { useGame } from '../state/GameContext';
import { ACT, ABILITY_IDS, ALL_IDS, type ActivityId } from '../data/activities';
import { NPCS, NPC } from '../data/characters';
import { ActivityIcon, KindGlyph } from '../components/Icons';
import { MissionFrame, MissionComplete } from '../components/MissionFrame';
import { TaskRunner } from '../components/tasks/TaskRunner';
import type { Task } from '../components/tasks/TaskView';
import { Avatar } from '../components/Avatar';
import { Speak, Burst } from '../components/ui';
import { rng, newSeed, type Rng } from '../engine/random';
import { sentence, KIND_HE, sameSentence, type Kind } from '../engine/grammar';
import type { Mode } from '../state/types';
import { chatOrder } from '../engine/legend';
import { sfx } from '../audio/sfx';

function corrupt(s: string, r: Rng) {
  const map: Record<string, string> = { a: '@', i: '!', o: '0', e: '3', u: '#', s: '$' };
  let hits = 0;
  const out = s.split('').map((ch, i) => {
    if (map[ch] && (r.next() < 0.45 || (hits === 0 && i > s.length / 2))) { hits++; return map[ch]; }
    return ch;
  }).join('');
  return out === s ? s.replace('a', '@') : out;
}

const quote: Record<Kind, (id: ActivityId) => string> = {
  can: (id) => ({ games: 'I win every game online!', basketball: 'Three points? Easy for me!', dance: 'Put on music — watch my moves!', sing: 'My voice? Like a superstar!', swim: 'In the water I am a fish!', cook: 'My pasta is the best in town!', draw: 'Give me a pencil and I make magic!', run: 'Nobody is faster than me!', music: '', movies: '' }[id]),
  cant: (id) => ({ games: 'I always lose in level one…', basketball: 'The ball never goes in. Never!', dance: 'When I dance, people laugh…', sing: 'When I sing, dogs start crying.', swim: 'Water? Help! I need a boat!', cook: 'I burn water. Seriously.', draw: 'My cat looks like a potato.', run: 'Running? I get tired in 5 seconds.', music: '', movies: '' }[id]),
  like: (id) => ({ games: 'Gaming is my favorite thing!', basketball: 'Basketball is my life!', music: 'Music is my life!', dance: 'Dancing makes me happy!', sing: 'Singing is the best!', swim: 'I love the pool!', cook: 'The kitchen is my happy place!', draw: 'Drawing is my favorite thing!', run: 'Running makes me feel free!', movies: 'Movies every night — yes, please!' }[id]),
  dontlike: (id) => ({ games: 'Video games are so boring for me.', basketball: 'Basketball? Boring!', music: 'Music? Please turn it off.', dance: 'Dancing? No, thank you.', sing: 'Singing? Not for me.', swim: 'The pool? Cold and boring.', cook: 'Cooking? So boring.', draw: 'Drawing is boring for me.', run: 'Running? I hate it.', movies: 'Movies make me sleepy.' }[id]),
};

function makeTasks(mode: Mode, r: Rng): Task[] {
  const ab = r.shuffle(ABILITY_IDS);
  const all = r.shuffle(ALL_IDS);
  const names = r.shuffle(NPCS.map((n) => n.name));
  const tasks: Task[] = [];
  const E = mode === 'explorer', L = mode === 'legend';

  // 1. Word order
  {
    const id = ab[0];
    if (L) {
      tasks.push({
        kind: 'build', practice: { s: ['can_you'], a: [id], kind: 'build' },
        prompt: { en: 'Corrupted question! Put the words in order.', he: 'שאלה משובשת! סדרו את המילים', visual: <div className="glitch-words">{`${ACT[id].base} / you / Can ?`}</div> },
        tiles: ['Can', 'you', ACT[id].base, 'do'], answers: [`Can you ${ACT[id].base}?`],
        hint: 'Questions start with Can: Can + you + verb?', hintHe: 'שאלה מתחילה ב-Can',
      });
    } else {
      tasks.push({
        kind: 'build', practice: { s: ['i_can'], a: [id], kind: 'build' },
        prompt: { en: 'Corrupted message! Put the words in order.', he: 'הודעה משובשת! סדרו את המילים', visual: <div className="glitch-words"><ActivityIcon id={id} size={44} /> {`${ACT[id].base} / I / can`}</div> },
        tiles: E ? [ACT[id].base, 'I', 'can'] : [ACT[id].base, 'I', 'can', 'like'], answers: [`I can ${ACT[id].base}.`],
        hint: 'I + can + verb', hintHe: 'אני + יכול/ה + פעולה',
      });
    }
  }

  // 2. can or can't
  {
    const id = ab[1], name = names[0];
    const isCan = r.next() < 0.5;
    const k: Kind = isCan ? 'can' : 'cant';
    tasks.push({
      kind: 'choice', practice: { s: [isCan ? 'i_can' : 'i_cant'], a: [id], kind: 'choice' },
      prompt: {
        en: L ? `${name} says: “${quote[k](id)}”  →  ${name} ___ ${ACT[id].base}.` : `${name} ___ ${ACT[id].base}.`,
        say: L ? `${name} says: ${quote[k](id)}. ${name}, blank, ${ACT[id].base}.` : `${name}, blank, ${ACT[id].base}.`,
        he: 'בחרו: can (יכול/ה) או can’t (לא יכול/ה)',
        visual: <div className="clue-visual"><Avatar cfg={NPC[name].avatar} size={70} />{!L && <><ActivityIcon id={id} size={56} /><KindGlyph kind={k} size={40} /></>}</div>,
      },
      options: [
        { label: 'can', visual: E ? <KindGlyph kind="can" size={34} /> : undefined, say: `${name} can ${ACT[id].base}.` },
        { label: "can't", visual: E ? <KindGlyph kind="cant" size={34} /> : undefined, say: `${name} can't ${ACT[id].base}.` },
      ],
      correct: [isCan ? 0 : 1], layout: E ? 'cards' : 'row',
      explain: KIND_HE[k], explainHe: 'Can = יכול/ה  •  Can’t = לא יכול/ה', hint: isCan ? '✔ means can.' : "✖ means can't.", hintHe: KIND_HE[k],
    });
  }

  // 3. like or don't like
  {
    const id = all[0], name = names[1];
    const isLike = r.next() < 0.5;
    const k: Kind = isLike ? 'like' : 'dontlike';
    const third = !E; // challenger & legend use the name: likes / doesn't like
    const opts = third ? ['likes', "doesn't like"] : ['like', "don't like"];
    tasks.push({
      kind: 'choice', practice: { s: [isLike ? 'i_like' : 'i_dont_like'], p: [id], kind: 'choice' },
      prompt: {
        en: L ? `${name} says: “${quote[k](id)}”  →  ${name} ___ ${ACT[id].noun}.` : third ? `${name} ___ ${ACT[id].noun}.` : `I ___ ${ACT[id].noun}.`,
        say: L ? `${name} says: ${quote[k](id)}` : undefined,
        he: 'בחרו: like (אוהב/ת) או don’t like (לא אוהב/ת)',
        visual: <div className="clue-visual">{third && <Avatar cfg={NPC[name].avatar} size={70} />}{!L && <><ActivityIcon id={id} size={56} /><KindGlyph kind={k} size={40} /></>}</div>,
      },
      options: opts.map((o, i) => ({ label: o, visual: E ? <KindGlyph kind={i === 0 ? 'like' : 'dontlike'} size={34} /> : undefined, say: `${third ? name : 'I'} ${o} ${ACT[id].noun}.` })),
      correct: [isLike ? 0 : 1], layout: E ? 'cards' : 'row',
      explain: third ? 'With a name: likes / doesn’t like.' : undefined, explainHe: KIND_HE[k], hint: isLike ? '♥ means like.' : "Broken ♥ means don't like.", hintHe: KIND_HE[k],
    });
  }

  // 4. Spot the error
  {
    const id = ab[2], name = names[2];
    const truth: Kind = r.next() < 0.5 ? 'cant' : 'can';
    const wrong: Kind = truth === 'can' ? 'cant' : 'can';
    const said = sentence(truth, id), shown = sentence(wrong, id);
    const visual = (
      <div className="error-visual">
        <div className="speaker-said"><Avatar cfg={NPC[name].avatar} size={64} /><div><b>{name} said:</b> {E ? <Speak text={said} label={`Listen to ${name}`} /> : <span className="bubble">“{said}”</span>}{E && <KindGlyph kind={truth} size={30} />}</div></div>
        <div className="system-shows">SYSTEM SHOWS: <span className="corrupt-text">{shown}</span></div>
      </div>
    );
    if (E) {
      tasks.push({
        kind: 'choice', practice: { s: [truth === 'can' ? 'i_can' : 'i_cant'], a: [id], kind: 'choice' },
        prompt: { en: `The system made a mistake. What did ${name} really say?`, he: `המערכת טעתה. מה ${name} באמת אמר/ה? הקשיבו`, visual },
        options: [shown, said].map((s, i) => ({ label: s, visual: <KindGlyph kind={i === 0 ? wrong : truth} size={28} /> })).sort(() => (r.next() < 0.5 ? 1 : -1)),
        correct: [], hint: 'Press the speaker and listen again.', hintHe: 'לחצו על הרמקול והקשיבו שוב', explainHe: KIND_HE[truth],
      });
      const t = tasks[tasks.length - 1] as Extract<Task, { kind: 'choice' }>;
      t.correct = [t.options.findIndex((o) => o.label === said)];
    } else {
      const words = shown.replace('.', '').split(' ');
      tasks.push({
        kind: 'choice', practice: { s: ['i_can', 'i_cant'], a: [id], kind: 'choice' },
        prompt: { en: 'Find the wrong word in the system message.', he: 'מצאו את המילה השגויה בהודעת המערכת', visual },
        options: words.map((w) => ({ label: w })), layout: 'row',
        correct: [words.indexOf(wrong === 'can' ? 'can' : "can't")],
        hint: `${name} said "${truth === 'can' ? 'can' : "can't"}".`, hintHe: 'Can = יכול/ה  •  Can’t = לא יכול/ה',
      });
    }
  }

  // 5. Matching
  {
    if (E) {
      const ids = all.slice(1, 4);
      tasks.push({
        kind: 'match', practice: { p: ids, kind: 'choice' },
        prompt: { en: 'Reconnect the pictures to the words.', he: 'חברו כל תמונה למילה שלה' },
        pairs: ids.map((id) => ({ id, left: <ActivityIcon id={id} size={48} />, leftLabel: ACT[id].label, right: ACT[id].base })),
        explainHe: 'נסו שוב — לחצו על הרמקול כדי לשמוע',
      });
    } else {
      const id = ab[3];
      const kinds: Kind[] = L ? ['can', 'cant', 'like', 'dontlike'] : r.sample<Kind>(['can', 'cant', 'like', 'dontlike'], 3);
      tasks.push({
        kind: 'match', practice: { s: ['i_can', 'i_cant', 'i_like', 'i_dont_like'], a: [id], p: [id], kind: 'choice' },
        prompt: { en: 'Match each sentence to the right profile symbol.', he: 'התאימו כל משפט לסמל הנכון' },
        pairs: kinds.map((k) => ({ id: k, left: <span className="pair-glyph"><ActivityIcon id={id} size={36} /><KindGlyph kind={k} size={28} /></span>, leftLabel: k, right: sentence(k, id) })),
        explain: '✔ can • ✖ can’t • ♥ like • broken ♥ don’t like', explainHe: 'Can = יכול/ה • Like = אוהב/ת',
      });
    }
  }

  // 6. Rebuild corrupted message
  {
    const id = all[4];
    const k: Kind = r.pick<Kind>(['like', 'dontlike']);
    const clean = sentence(k, id);
    const bad = corrupt(clean, r);
    const visual = <div className="corrupt-big">{bad}</div>;
    if (E) {
      const other = sentence(k === 'like' ? 'dontlike' : 'like', id);
      const opts = r.shuffle([clean, other]);
      tasks.push({
        kind: 'choice', practice: { s: [k === 'like' ? 'i_like' : 'i_dont_like'], p: [id], kind: 'choice' },
        prompt: { en: 'Which message is the clean version?', he: 'איזו הודעה היא הגרסה הנקייה?', visual, say: 'Which message is the clean version?' },
        options: opts.map((o) => ({ label: o, visual: <KindGlyph kind={o === clean ? k : k === 'like' ? 'dontlike' : 'like'} size={26} /> })),
        correct: [opts.indexOf(clean)], hint: k === 'like' ? 'No "don\'t" in the message.' : 'Look: d0n’t = don’t', hintHe: KIND_HE[k],
      });
    } else if (!L) {
      tasks.push({
        kind: 'build', practice: { s: [k === 'like' ? 'i_like' : 'i_dont_like'], p: [id], kind: 'build' },
        prompt: { en: 'Rebuild the corrupted message.', he: 'בנו מחדש את ההודעה המשובשת', visual, say: 'Rebuild the corrupted message.' },
        tiles: k === 'like' ? ['I', 'like', ACT[id].noun, 'can'] : ['I', "don't", 'like', ACT[id].noun, 'can'], answers: [clean], hint: 'Read the symbols as letters: @=a, !=i, 0=o, 3=e', hintHe: KIND_HE[k],
      });
    } else {
      // Legend: a scrambled chat log — put the messages in order
      const cid = ab[5];
      const [a, b] = r.sample(NPCS.map((n) => n.name), 2);
      const lines = r.next() < 0.5
        ? [`${a}: Can you ${ACT[cid].base}?`, `${b}: No, I can't. Can you?`, `${a}: Yes, I can! Do you like ${ACT[id].noun}?`, `${b}: Yes, I do.`]
        : [`${a}: Do you like ${ACT[id].noun}?`, `${b}: No, I don't. Do you?`, `${a}: Yes, I do! Can you ${ACT[cid].base}?`, `${b}: Yes, I can.`];
      tasks.push(chatOrder(lines, { en: 'Corrupted chat log! Put the four messages in the right order.', small: 'Tap the messages from first to last.' }, { s: ['can_you', 'do_you_like', 'yes_i_can', 'no_i_cant', 'yes_i_do', 'no_i_dont'], a: [cid], p: [id] }));
    }
  }

  // 7. Combined message (Challenger + Legend)
  if (!E) {
    const id = ab[4];
    const swap = r.next() < 0.5;
    const clean = swap ? `I like ${ACT[id].noun}, but I can't ${ACT[id].base}.` : `I can ${ACT[id].base}, but I don't like ${ACT[id].noun}.`;
    const visual = <div className="corrupt-big">{corrupt(clean, r)}</div>;
    if (L) {
      tasks.push({
        kind: 'type', practice: { s: ['combined'], a: [id], p: [id], kind: 'write' },
        prompt: { en: 'Final corrupted file. Type the repaired message.', he: 'הקובץ המשובש האחרון — כתבו אותו מתוקן', visual, say: 'Final corrupted file. Type the repaired message.' },
        check: (v) => (sameSentence(v, clean) ? { ok: true } : { ok: false, msg: 'Two parts joined with "but". Replace the symbols with letters.' }),
        model: clean, hint: '@=a  !=i  0=o  3=e  #=u  $=s',
      });
    } else {
      tasks.push({
        kind: 'build', practice: { s: ['combined'], a: [id], p: [id], kind: 'build' },
        prompt: { en: 'Final corrupted file! Rebuild it.', he: 'הקובץ המשובש האחרון! בנו אותו מחדש', visual, say: 'Final corrupted file! Rebuild it.' },
        tiles: swap ? ['I', 'like', ACT[id].noun, 'but', 'I', "can't", ACT[id].base] : ['I', 'can', ACT[id].base, 'but', 'I', "don't", 'like', ACT[id].noun],
        answers: [clean], hint: swap ? 'I like … but I can’t …' : 'I can … but I don’t like …', hintHe: 'שני חלקים מחוברים עם but',
      });
    }
  }
  return tasks;
}

const SECTORS = ['Sky Grid', 'Neon City', 'Data River', 'Signal Tower', 'Pixel Forest', 'Memory Core', 'Main Server'];

export default function Glitch({ onExit, onReplay }: { onExit: () => void; onReplay?: () => void }) {
  const { save, completeMission } = useGame();
  const [seed] = useState(newSeed);
  const tasks = useMemo(() => makeTasks(save.mode, rng(seed)), [save.mode, seed]);
  const [repaired, setRepaired] = useState(0);
  const [flash, setFlash] = useState(-1);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <MissionFrame id="glitch" step={tasks.length} total={tasks.length} onExit={onExit}>
        <MissionComplete id="glitch" title="SYSTEM REPAIRED" onMap={onExit} onReplay={onReplay} />
      </MissionFrame>
    );
  }
  return (
    <MissionFrame id="glitch" step={repaired} total={tasks.length} onExit={onExit}>
      <div className="sectors" aria-label="World repair status">
        {tasks.map((_, i) => (
          <div key={i} className={`sector ${i < repaired ? 'fixed' : 'broken'} ${flash === i ? 'flash' : ''}`}>
            {flash === i && <Burst color="#9b5cff" count={12} />}
            <span>{SECTORS[i % SECTORS.length]}</span>
            <small>{i < repaired ? 'ONLINE' : 'ERROR'}</small>
          </div>
        ))}
      </div>
      <TaskRunner
        tasks={tasks}
        mode={save.mode}
        onProgress={(n) => {
          if (n > repaired) { setFlash(n - 1); sfx('unlock'); setTimeout(() => setFlash(-1), 1200); }
          setRepaired(n);
        }}
        onDone={() => { completeMission('glitch'); setDone(true); }}
      />
    </MissionFrame>
  );
}
