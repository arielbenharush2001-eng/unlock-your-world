import { useEffect, useMemo, useRef, useState } from 'react';
import { useGame } from '../state/GameContext';
import { ACT, ABILITY_IDS, ALL_IDS, type ActivityId } from '../data/activities';
import { NPC } from '../data/characters';
import { ActivityIcon, KindGlyph } from '../components/Icons';
import { MissionFrame, MissionComplete } from '../components/MissionFrame';
import { TaskView, type Task } from '../components/tasks/TaskView';
import { Avatar } from '../components/Avatar';
import { Btn, He, Speak } from '../components/ui';
import { checkAnswer, checkStatement, sentence, shortAnswer, type Structure } from '../engine/grammar';
import { shuffle, rng, newSeed } from '../engine/random';
import { answerHunt } from '../engine/legend';
import type { Mode } from '../state/types';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

type Ask = { type: 'like' | 'can'; id: ActivityId } | { type: 'open-like' } | { type: 'open-can' };
interface Turn { from: string; text: string; ask: Ask; yes?: string; no?: string; open?: (id: ActivityId | null, raw: string) => string; plan?: string }
interface Scenario { id: string; title: string; he: string; icon: ActivityId; members: string[]; turns: Turn[]; end: string }

const nounOf = (id: ActivityId | null, raw: string) => (id ? ACT[id].noun : raw.replace(/^i (like|can)\s*/i, '').replace(/[.!]$/, ''));

const SCENARIOS: Scenario[] = [
  {
    id: 'weekend', title: 'Weekend Squad', he: 'תוכניות לסופ״ש', icon: 'movies', members: ['Noa', 'Alex'],
    turns: [
      { from: 'Noa', text: 'Hey! 😎 Weekend plans. What do you like?', ask: { type: 'open-like' }, open: (id, raw) => `${cap(nounOf(id, raw))}? Nice. I’m writing it on the plan.` },
      { from: 'Alex', text: 'Do you like movies?', ask: { type: 'like', id: 'movies' }, yes: 'Movie night at my place! 🍿', no: 'OK, no movies. More popcorn for me then.', plan: 'Movie night' },
      { from: 'Noa', text: 'Can you swim? There’s a pool party on Saturday.', ask: { type: 'can', id: 'swim' }, yes: 'Bring your swimsuit! 🏊', no: 'No problem. We have a giant pizza float. You can sit on it 😂', plan: 'Pool party' },
      { from: 'Alex', text: 'Can you cook? Someone needs to make the food.', ask: { type: 'can', id: 'cook' }, yes: 'Chef mode: activated. 🔥', no: 'Same. We order pizza.', plan: 'Cooking dinner' },
      { from: 'Noa', text: 'Last question: do you like dancing?', ask: { type: 'like', id: 'dance' }, yes: 'Dance party after the pool! 💃🕺', no: 'OK — you are the DJ then 🎧', plan: 'Dance party' },
    ],
    end: 'Best. Weekend. Ever. See you Saturday! 🙌',
  },
  {
    id: 'gaming', title: 'Gaming Squad', he: 'קבוצת גיימינג', icon: 'games', members: ['Alex', 'Sam'],
    turns: [
      { from: 'Alex', text: 'Welcome to the squad! Do you like video games?', ask: { type: 'like', id: 'games' }, yes: 'Yesss! You’re one of us now 🎮', no: 'Honest! We need a coach anyway 😎', plan: 'Online game night' },
      { from: 'Sam', text: 'Can you play basketball? We have a basketball game online too.', ask: { type: 'can', id: 'basketball' }, yes: 'Pro player detected 🏀', no: 'Don’t worry, I can’t either. I always miss 😂', plan: 'Basketball challenge' },
      { from: 'Alex', text: 'What can you do? Every team needs a special skill.', ask: { type: 'open-can' }, open: (id, raw) => `Whoa, you can ${id ? ACT[id].base : nounOf(id, raw)}? That’s your special power now.` },
      { from: 'Sam', text: 'Do you like music when you play?', ask: { type: 'like', id: 'music' }, yes: 'Same! I make the playlist 🎧', no: 'OK, silent mode. Ninja style 🥷', plan: 'Team playlist' },
      { from: 'Alex', text: 'Real life training tomorrow 😂 Can you run?', ask: { type: 'can', id: 'run' }, yes: 'Fast fingers AND fast legs. Respect.', no: 'Me neither. Training canceled 😂', plan: 'Running training' },
    ],
    end: 'Squad complete. First match tonight at 8! 🔥',
  },
  {
    id: 'trip', title: 'School Trip', he: 'טיול שנתי', icon: 'run', members: ['Eden', 'Jordan', 'Tamar'],
    turns: [
      { from: 'Eden', text: 'School trip next week!! There’s a lake. Can you swim?', ask: { type: 'can', id: 'swim' }, yes: 'Lake race? You and me 😏', no: 'There are boats too. Boats are cool.', plan: 'Lake time' },
      { from: 'Jordan', text: 'Do you like cooking? We need to make sandwiches.', ask: { type: 'like', id: 'cook' }, yes: 'Sandwich team! 🥪', no: 'OK, I cook. You eat. Deal.', plan: 'Sandwich making' },
      { from: 'Tamar', text: 'Can you draw? We need a map of the trip.', ask: { type: 'can', id: 'draw' }, yes: 'Our official map artist! 🗺️', no: 'I can use my phone. No stress.', plan: 'Trip map' },
      { from: 'Eden', text: 'Do you like running? There is a race on the last day.', ask: { type: 'like', id: 'run' }, yes: 'See you at the start line 🏃', no: 'You can be the judge then! 🏁', plan: 'The big race' },
      { from: 'Jordan', text: 'What do you like? Let’s add one more activity!', ask: { type: 'open-like' }, open: (id, raw) => `${cap(nounOf(id, raw))}? Added to the trip! ✅` },
    ],
    end: 'The trip plan is ready. Don’t forget sunscreen! ☀️',
  },
  {
    id: 'talent', title: 'Talent Show', he: 'מופע כישרונות', icon: 'sing', members: ['Lia', 'Ravi'],
    turns: [
      { from: 'Lia', text: 'Talent show on Friday!! 🎤 Can you sing?', ask: { type: 'can', id: 'sing' }, yes: 'A duet with me? Please say yes 😍', no: 'That’s OK — the microphone is scary anyway.', plan: 'Singing' },
      { from: 'Ravi', text: 'Can you dance?', ask: { type: 'can', id: 'dance' }, yes: 'Dance battle on stage. It’s happening. 🕺', no: 'I’ll teach you one move. Just one. Easy.', plan: 'Dancing' },
      { from: 'Lia', text: 'What can you do? Everyone has a talent!', ask: { type: 'open-can' }, open: (id, raw) => `You can ${id ? ACT[id].base : nounOf(id, raw)}?! That’s going in the show! ⭐` },
      { from: 'Ravi', text: 'Do you like music? We need a DJ.', ask: { type: 'like', id: 'music' }, yes: 'DJ found! 🎧', no: 'OK, you can do the lights then 💡', plan: 'DJ booth' },
      { from: 'Lia', text: 'Do you like movies? Someone needs to film the show.', ask: { type: 'like', id: 'movies' }, yes: 'Director! You’re the director! 🎬', no: 'No problem, my phone can do it.', plan: 'Filming' },
    ],
    end: 'The show is ready. Friday is going to be legendary! 🌟',
  },
  {
    id: 'friend', title: 'New Kid: Kai', he: 'חבר חדש', icon: 'draw', members: ['Kai'],
    turns: [
      { from: 'Kai', text: 'Hi! I’m Kai. I’m new here 👋 What do you like?', ask: { type: 'open-like' }, open: (id, raw) => `${cap(nounOf(id, raw))}! Cool. We have something to talk about.` },
      { from: 'Kai', text: 'I like drawing. Do you like drawing?', ask: { type: 'like', id: 'draw' }, yes: 'Let’s draw a comic together! ✏️', no: 'That’s OK. Everyone likes different things.', plan: 'Comic drawing' },
      { from: 'Kai', text: 'Can you play basketball? I can’t 😅', ask: { type: 'can', id: 'basketball' }, yes: 'Can you teach me? Please! 🏀', no: 'Ha! We can be bad at it together.', plan: 'Basketball lesson' },
      { from: 'Kai', text: 'What can you do? Tell me something cool.', ask: { type: 'open-can' }, open: (id, raw) => `You can ${id ? ACT[id].base : nounOf(id, raw)}? Teach me one day!` },
      { from: 'Kai', text: 'Do you like video games? Let’s play after school!', ask: { type: 'like', id: 'games' }, yes: 'Deal! I’ll send you my username. 🎮', no: 'OK, we can walk to the park instead 🌳', plan: 'After-school hangout' },
    ],
    end: 'Thanks for being nice to the new kid. See you tomorrow! 😊',
  },
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function answerTask(mode: Mode, ask: Ask, seed: number): Task {
  const small = (en: string, he: string) => ({ en, he });
  if (ask.type === 'like' || ask.type === 'can') {
    const q = ask.type;
    const s: Structure[] = q === 'can' ? ['can_you', 'yes_i_can', 'no_i_cant'] : ['do_you_like', 'yes_i_do', 'no_i_dont'];
    const practice = { s, a: q === 'can' ? [ask.id] : [], p: q === 'like' ? [ask.id] : [] };
    const hint = q === 'can' ? "Can you…? → Yes, I can. / No, I can't." : "Do you like…? → Yes, I do. / No, I don't.";
    const hintHe = q === 'can' ? 'שאלה עם can → עונים עם can' : 'שאלה עם Do → עונים עם do';
    if (mode === 'explorer') {
      const wrong = q === 'can' ? 'Yes, I do.' : 'Yes, I can.';
      const opts = [
        { label: shortAnswer(q, true), visual: <KindGlyph kind={q === 'can' ? 'can' : 'like'} size={28} /> },
        { label: shortAnswer(q, false), visual: <KindGlyph kind={q === 'can' ? 'cant' : 'dontlike'} size={28} /> },
        { label: wrong, visual: <span className="glyph-q">?</span>, why: q === 'can' ? 'Can you…? → answer with can.' : 'Do you like…? → answer with do.', whyHe: hintHe },
      ];
      const order = seed % 2 ? [0, 1, 2] : [1, 0, 2];
      return { kind: 'choice', practice: { ...practice, kind: 'choice' }, prompt: small('Choose your answer:', 'בחרו תשובה'), options: order.map((i) => opts[i]), correct: [order.indexOf(0), order.indexOf(1)], layout: 'row', hint, hintHe };
    }
    if (mode === 'challenger') {
      return {
        kind: 'build', practice: { ...practice, kind: 'build' }, prompt: small('Build your answer:', 'בנו תשובה'),
        tiles: q === 'can' ? ['Yes', 'No', 'I', 'can', "can't", 'do'] : ['Yes', 'No', 'I', 'do', "don't", 'can'],
        answers: [shortAnswer(q, true), shortAnswer(q, false)], hint, hintHe,
      };
    }
    // Legend: every other yes/no question is a "choose the bug-free answer" challenge
    if (seed % 2 === 1) {
      const t = answerHunt(rng(newSeed()), q, ask.id, practice);
      return { ...t, prompt: small("Choose YOUR answer — careful, two answers have bugs!", "") };
    }
    return { kind: 'type', practice: { ...practice, kind: 'write' }, prompt: small('Type your answer:', 'כתבו תשובה'), check: (v) => checkAnswer(v, q, ask.id), model: shortAnswer(q, true), placeholder: 'Type a message…', hint, hintHe };
  }
  const isLike = ask.type === 'open-like';
  const pool = shuffle(isLike ? ALL_IDS : ABILITY_IDS).slice(0, 3);
  const practice = { s: [isLike ? 'i_like' : 'i_can'] as Structure[], kind: undefined };
  const hint = isLike ? 'I like + activity → I like music.' : 'I can + verb → I can draw.';
  const hintHe = isLike ? 'I like = אני אוהב/ת' : 'I can = אני יכול/ה';
  if (mode === 'explorer') {
    return {
      kind: 'choice', practice: { ...practice, p: isLike ? pool : [], a: isLike ? [] : pool, kind: 'choice' }, prompt: small('Choose YOUR answer:', 'בחרו את התשובה שלכם'),
      options: pool.map((id) => ({ label: sentence(isLike ? 'like' : 'can', id), visual: <ActivityIcon id={id} size={36} /> })), correct: 'any', hint, hintHe,
    };
  }
  if (mode === 'challenger') {
    const words = pool.map((id) => (isLike ? ACT[id].noun : ACT[id].base));
    return {
      kind: 'build', practice: { ...practice, p: isLike ? pool : [], a: isLike ? [] : pool, kind: 'build' }, prompt: small('Build YOUR answer (pick one activity):', 'בנו תשובה — בחרו פעילות אחת'),
      tiles: ['I', isLike ? 'like' : 'can', isLike ? 'can' : 'like', ...words], answers: pool.map((id) => sentence(isLike ? 'like' : 'can', id)), hint, hintHe,
    };
  }
  return {
    kind: 'type', practice: { ...practice, kind: 'write' }, prompt: small('Type your answer:', 'כתבו תשובה'),
    check: (v) => checkStatement(v, { kind: isLike ? 'like' : 'can' }), model: isLike ? 'I like music.' : 'I can draw.', placeholder: isLike ? 'I like…' : 'I can…', hint, hintHe,
  };
}

interface Msg { from: string; text: string; id: number }
let mid = 0;

export default function GroupChat({ onExit, onReplay }: { onExit: () => void; onReplay?: () => void }) {
  const { save, completeMission } = useGame();
  const [sc, setSc] = useState<Scenario | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [queue, setQueue] = useState<number[]>([]);
  const [typing, setTyping] = useState<string | null>(null);
  const [awaiting, setAwaiting] = useState(false);
  const [plans, setPlans] = useState<string[]>([]);
  const [ended, setEnded] = useState(false);
  const [finished, setFinished] = useState(false);
  const [solved, setSolved] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing, awaiting]);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const npcSay = (from: string, text: string, delay = 900, then?: () => void) => {
    setTyping(from);
    later(() => {
      setTyping(null);
      setMsgs((m) => [...m, { from, text, id: mid++ }]);
      sfx('msg');
      if (save.settings.autoRead && save.mode === 'explorer') speak(text.replace(/[^\p{L}\p{N}\s.,!?'’-]/gu, ''));
      then?.();
    }, delay);
  };

  const start = (s: Scenario) => {
    setSc(s);
    setMsgs([{ from: 'system', text: `${s.members.join(', ')} added you to “${s.title}”`, id: mid++ }]);
    setQueue(s.turns.map((_, i) => i));
    setPlans([]);
    setEnded(false);
    setSolved(0);
    later(() => npcSay(s.turns[0].from, s.turns[0].text, 1000, () => setAwaiting(true)), 400);
  };

  const current = sc && queue.length ? sc.turns[queue[0]] : null;
  const task = useMemo(() => (current ? answerTask(save.mode, current.ask, queue[0] ?? 0) : null), [current, save.mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const advance = (rest: number[]) => {
    if (!sc) return;
    if (!rest.length) {
      npcSay(sc.members[0], sc.end, 1100, () => setEnded(true));
      return;
    }
    const t = sc.turns[rest[0]];
    later(() => npcSay(t.from, t.text, 1000, () => setAwaiting(true)), 500);
  };

  const onAnswer = (value: string) => {
    if (!sc || !current) return;
    setAwaiting(false);
    setSolved((n) => n + 1);
    setMsgs((m) => [...m, { from: 'me', text: value.trim().replace(/^./, (c) => c.toUpperCase()), id: mid++ }]);
    let reply = '';
    if (current.ask.type === 'open-like' || current.ask.type === 'open-can') {
      const r = checkStatement(value, {});
      const id = r.ok ? r.clauses[0].ids[0] : null;
      reply = current.open?.(id, value.toLowerCase()) ?? 'Cool!';
    } else {
      const yes = current.ask.type === 'can' ? checkAnswer(value, 'can') : checkAnswer(value, 'like');
      const isYes = yes.ok ? yes.yes : /^\s*y/i.test(value);
      reply = (isYes ? current.yes : current.no) ?? 'OK!';
      if (isYes && current.plan) setPlans((p) => [...p, current.plan!]);
    }
    const rest = queue.slice(1);
    setQueue(rest);
    npcSay(current.from, reply, 1000, () => advance(rest));
  };

  const onSkip = () => {
    if (!sc || queue.length < 2 || !current) return;
    setAwaiting(false);
    const rest = [...queue.slice(1), queue[0]];
    setQueue(rest);
    npcSay(current.from, 'No worries — I’ll ask you later 😉', 700, () => {
      const t = sc.turns[rest[0]];
      later(() => npcSay(t.from, t.text, 900, () => setAwaiting(true)), 300);
    });
  };

  if (finished) {
    return (
      <MissionFrame id="chat" step={1} total={1} onExit={onExit}>
        <MissionComplete id="chat" onMap={onExit} onReplay={onReplay}
          extra={plans.length > 0 && <div className="wyr-summary"><div className="small-cap">THE PLAN</div><ul className="plan-list">{plans.map((p) => <li key={p}>✓ {p}</li>)}</ul></div>} />
      </MissionFrame>
    );
  }

  if (!sc) {
    return (
      <MissionFrame id="chat" step={0} total={5} onExit={onExit}>
        <div className="prompt">
          <div className="prompt-line"><Speak text="Choose a group chat." /><h2 className="prompt-en">Choose a group chat</h2></div>
          <He>בחרו קבוצת צ׳אט להצטרף אליה</He>
        </div>
        <div className="chat-picker">
          {SCENARIOS.map((s) => (
            <button key={s.id} className="chat-pick" onClick={() => start(s)}>
              <ActivityIcon id={s.icon} size={40} />
              <span className="chat-pick-title">{s.title}</span>
              <He>{s.he}</He>
              <span className="chat-pick-avatars">{s.members.map((m) => <Avatar key={m} cfg={NPC[m].avatar} size={34} />)}</span>
            </button>
          ))}
        </div>
      </MissionFrame>
    );
  }

  return (
    <MissionFrame id="chat" step={solved} total={sc.turns.length} onExit={onExit}>
      <div className="phone">
        <div className="phone-head">
          <button className="icon-btn small" onClick={() => setSc(null)} aria-label="Leave chat">‹</button>
          <div className="phone-avatars">{sc.members.map((m) => <Avatar key={m} cfg={NPC[m].avatar} size={30} />)}</div>
          <div><div className="phone-title">{sc.title}</div><div className="phone-sub">{sc.members.join(', ')}, You</div></div>
        </div>
        <div className="chat-list" ref={listRef} aria-live="polite">
          {msgs.map((m) =>
            m.from === 'system' ? (
              <div key={m.id} className="msg-system">{m.text}</div>
            ) : m.from === 'me' ? (
              <div key={m.id} className="msg me"><div className="bubble-me" lang="en">{m.text}</div><Avatar cfg={save.avatar} size={30} /></div>
            ) : (
              <div key={m.id} className="msg them">
                <Avatar cfg={NPC[m.from].avatar} size={30} />
                <div><div className="msg-from" style={{ color: NPC[m.from].avatar.color }}>{m.from}</div><div className="bubble-them" lang="en">{m.text} <Speak text={m.text} size="sm" /></div></div>
              </div>
            ),
          )}
          {typing && <div className="msg them"><Avatar cfg={NPC[typing].avatar} size={30} /><div className="typing"><span /><span /><span /></div></div>}
        </div>
        <div className="composer">
          {awaiting && task && current && (
            <TaskView key={`${queue[0]}-${save.mode}-${msgs.length}`} task={task} compact onSolved={({ value }) => onAnswer(value ?? '')} onSkip={queue.length > 1 ? onSkip : undefined} />
          )}
          {!awaiting && !ended && <div className="composer-wait">…</div>}
          {ended && <Btn big onClick={() => { completeMission('chat'); setFinished(true); }}>Finish chat</Btn>}
        </div>
      </div>
    </MissionFrame>
  );
}
