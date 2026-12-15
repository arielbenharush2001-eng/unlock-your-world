import { useEffect, useMemo, useState } from 'react';
import { useGame } from '../state/GameContext';
import { ACT, type ActivityId } from '../data/activities';
import { NPC } from '../data/characters';
import { ActivityIcon, KindGlyph } from '../components/Icons';
import { MissionFrame, MissionComplete, useStepQueue } from '../components/MissionFrame';
import { TaskView, type Task } from '../components/tasks/TaskView';
import { Avatar } from '../components/Avatar';
import { Btn, He, Speak, Burst } from '../components/ui';
import { rng, newSeed } from '../engine/random';
import { answerHunt } from '../engine/legend';
import { checkAnswer, checkStatement, question, sentence } from '../engine/grammar';
import type { Mode } from '../state/types';
import { sfx } from '../audio/sfx';
import { speak } from '../audio/speech';

interface Side { text: string; he: string; id: ActivityId; react: string; who: string; boom: string }
interface Dilemma { a: Side; b: Side; follow: 'like' | 'can' }

const DILEMMAS: Dilemma[] = [
  { follow: 'like',
    a: { text: 'Play video games all night', he: 'לשחק במשחקי וידאו כל הלילה', id: 'games', who: 'Alex', react: 'All-night gaming? Respect. Your eyes might not agree.', boom: 'You wake up with a controller stuck to your hand.' },
    b: { text: 'Watch movies all night', he: 'לצפות בסרטים כל הלילה', id: 'movies', who: 'Maya', react: 'Movie marathon! I bring the popcorn.', boom: 'You now speak only in movie quotes.' } },
  { follow: 'can',
    a: { text: 'Sing in front of the entire school', he: 'לשיר מול כל בית הספר', id: 'sing', who: 'Lia', react: 'Brave! The principal is already crying.', boom: 'The school makes your song the new bell sound.' },
    b: { text: 'Dance in front of your friends', he: 'לרקוד מול החברים', id: 'dance', who: 'Ravi', react: 'Your friends filmed it. It has 2 million views.', boom: 'Your dance move gets its own name.' } },
  { follow: 'like',
    a: { text: 'Give up music for a week (keep video games)', he: 'לוותר על מוזיקה לשבוע (להשאיר משחקים)', id: 'games', who: 'Alex', react: 'Silent gaming. Like a ninja.', boom: 'You start humming game sounds in class.' },
    b: { text: 'Give up video games for a week (keep music)', he: 'לוותר על משחקי וידאו לשבוע (להשאיר מוזיקה)', id: 'music', who: 'Lia', react: 'Headphones on. World off.', boom: 'Your playlist is now 900 hours long.' } },
  { follow: 'can',
    a: { text: 'Cook dinner for all your friends', he: 'לבשל ארוחת ערב לכל החברים', id: 'cook', who: 'Jordan', react: 'Chef mode ON. Please don’t burn the kitchen.', boom: 'Your friends ask for a second plate. And a third.' },
    b: { text: 'Sing on a big stage', he: 'לשיר על במה גדולה', id: 'sing', who: 'Lia', react: 'Lights! Microphone! Panic!', boom: 'The crowd chants your name.' } },
  { follow: 'can',
    a: { text: 'Swim with friendly sharks', he: 'לשחות עם כרישים ידידותיים', id: 'swim', who: 'Yuval', react: 'The sharks say hi. Probably.', boom: 'A shark follows you on social media now.' },
    b: { text: 'Run away from a (slow) dinosaur', he: 'לברוח מדינוזאור (איטי)', id: 'run', who: 'Eden', react: 'Good news: it’s slow. Bad news: it’s big.', boom: 'You beat your personal record. Thanks, dino.' } },
  { follow: 'can',
    a: { text: 'Draw a portrait of your teacher', he: 'לצייר דיוקן של המורה', id: 'draw', who: 'Maya', react: 'Make the nose smaller. Trust me.', boom: 'Your teacher hangs it in the classroom. Forever.' },
    b: { text: 'Sing a song to your teacher', he: 'לשיר שיר למורה', id: 'sing', who: 'Sam', react: 'A love song? A rap? The world needs to know.', boom: 'Your teacher sings back. It’s… a lot.' } },
  { follow: 'like',
    a: { text: 'Play basketball against pro players', he: 'לשחק כדורסל נגד שחקנים מקצוענים', id: 'basketball', who: 'Omer', react: 'They are 2 meters tall. You are brave.', boom: 'You score ONE point and celebrate for a week.' },
    b: { text: 'Have a dance battle with a robot', he: 'קרב ריקודים נגד רובוט', id: 'dance', who: 'Ravi', react: 'The robot does the robot. Classic.', boom: 'The robot asks for a rematch.' } },
  { follow: 'like',
    a: { text: 'Listen to one song forever', he: 'להקשיב לשיר אחד לנצח', id: 'music', who: 'Lia', react: 'Choose wisely. FOREVER is a long time.', boom: 'You know every word. Backwards.' },
    b: { text: 'Watch one movie forever', he: 'לצפות בסרט אחד לנצח', id: 'movies', who: 'Maya', react: 'Plot twist: you still cry at the end.', boom: 'You can act every scene from memory.' } },
  { follow: 'can',
    a: { text: 'Cook pizza for 100 people', he: 'לבשל פיצה ל-100 אנשים', id: 'cook', who: 'Jordan', react: '100 pizzas. Zero sleep.', boom: 'You are now famous in the whole city.' },
    b: { text: 'Draw a giant picture on the school wall', he: 'לצייר ציור ענק על קיר בית הספר', id: 'draw', who: 'Tamar', react: 'Make it epic. Make it neon.', boom: 'Tourists come to take selfies with your wall.' } },
  { follow: 'can',
    a: { text: 'Run a race in pajamas', he: 'לרוץ מרוץ בפיג׳מה', id: 'run', who: 'Eden', react: 'Comfortable AND fast. Smart.', boom: 'Pajama racing becomes an Olympic sport.' },
    b: { text: 'Swim across a pool of jelly', he: 'לשחות בבריכה של ג׳לי', id: 'swim', who: 'Yuval', react: 'Strawberry or lemon? Important question.', boom: 'You smell like jelly for three days.' } },
];

function followTask(mode: Mode, d: Dilemma, chosen: Side, other: Side, round = 0): Task {
  const id = chosen.id;
  const visual = <div className="kind-visual"><ActivityIcon id={id} size={64} /></div>;
  // Legend: every second round is a "choose the bug-free answer" challenge instead of typing
  if (mode === 'legend' && round % 2 === 1) {
    const isCan = d.follow === 'can';
    const t = answerHunt(rng(newSeed()), d.follow, id, { s: isCan ? ['can_you', 'yes_i_can', 'no_i_cant'] : ['do_you_like', 'yes_i_do', 'no_i_dont'], a: isCan ? [id] : [], p: isCan ? [] : [id] });
    return { ...t, prompt: { ...t.prompt, visual } };
  }
  if (d.follow === 'like') {
    if (mode === 'explorer') {
      const opts = Math.random() < 0.5 ? [chosen, other] : [other, chosen];
      return {
        kind: 'choice', practice: { s: ['i_like'], p: [id], kind: 'choice' },
        prompt: { en: 'You picked this! Say it:', he: 'בחרתם בזה! איזה משפט מתאים?', visual: <div className="kind-visual"><ActivityIcon id={id} size={64} /><KindGlyph kind="like" size={40} /></div> },
        options: opts.map((s) => ({ label: sentence('like', s.id), visual: <ActivityIcon id={s.id} size={40} />, he: `אני אוהב/ת ${ACT[s.id].heNoun}` })),
        correct: [opts.indexOf(chosen)], hint: 'Look at the picture.', hintHe: 'הסתכלו על התמונה',
      };
    }
    if (mode === 'challenger') {
      return {
        kind: 'build', practice: { s: ['i_like', 'i_dont_like'], p: [id], kind: 'build' },
        prompt: { en: `Do you like ${ACT[id].noun}? Build YOUR answer.`, say: question('like', id), he: `את/ה אוהב/ת ${ACT[id].heNoun}? בנו את התשובה שלכם`, visual },
        tiles: ['I', "don't", 'like', ACT[id].noun, 'can'],
        answers: [sentence('like', id), sentence('dontlike', id)],
        hint: `I like ${ACT[id].noun}. / I don't like ${ACT[id].noun}. Both are OK!`, hintHe: 'שתי התשובות נכונות — מה נכון בשבילך?',
      };
    }
    return {
      kind: 'type', practice: { s: ['do_you_like', 'yes_i_do', 'no_i_dont'], p: [id], kind: 'write' },
      prompt: { en: question('like', id), he: `שאלה: את/ה אוהב/ת ${ACT[id].heNoun}? ענו באנגלית`, visual, small: 'Answer honestly — any answer is OK if the English is correct.' },
      check: (v) => checkAnswer(v, 'like', id), model: 'Yes, I do.', placeholder: 'Yes, I… / No, I…',
      hint: "Do you like…? → Yes, I do. / No, I don't.", hintHe: "Do you like → Yes, I do / No, I don't",
    };
  }
  // can
  if (mode === 'explorer') {
    return {
      kind: 'choice', practice: { s: ['can_you', 'yes_i_can', 'no_i_cant'], a: [id], kind: 'choice' },
      prompt: { en: question('can', id), he: `שאלה: את/ה יכול/ה ${ACT[id].he}?`, visual },
      options: [
        { label: 'Yes, I can.', visual: <KindGlyph kind="can" size={34} />, he: 'כן, אני יכול/ה' },
        { label: "No, I can't.", visual: <KindGlyph kind="cant" size={34} />, he: 'לא, אני לא יכול/ה' },
        { label: 'Yes, I do.', visual: <span className="glyph-q">?</span>, he: 'כן, אני כן…', why: 'The question has "can" → answer with can.', whyHe: 'שאלה עם can → עונים עם can' },
      ],
      correct: [0, 1], hint: 'Can you…? → Yes, I can. / No, I can’t.', hintHe: 'שאלה עם can → תשובה עם can',
    };
  }
  if (mode === 'challenger') {
    return {
      kind: 'build', practice: { s: ['can_you', 'yes_i_can', 'no_i_cant'], a: [id], kind: 'build' },
      prompt: { en: `${question('can', id)} Build YOUR answer.`, say: question('can', id), he: `את/ה יכול/ה ${ACT[id].he}? בנו תשובה קצרה`, visual },
      tiles: ['Yes', 'No', 'I', 'can', "can't", 'do'], answers: ['Yes, I can.', "No, I can't."],
      hint: 'Yes, I can. / No, I can’t.', hintHe: 'כן, אני יכול/ה / לא, אני לא יכול/ה',
    };
  }
  return {
    kind: 'type', practice: { s: ['can_you', 'yes_i_can', 'no_i_cant'], a: [id], kind: 'write' },
    prompt: { en: question('can', id), he: `את/ה יכול/ה ${ACT[id].he}? ענו באנגלית`, visual, small: 'Short or long answer — both work.' },
    check: (v) => checkAnswer(v, 'can', id), model: "No, I can't.", placeholder: 'Yes, I… / No, I…',
    hint: "Can you…? → Yes, I can. / No, I can't.", hintHe: 'שאלה עם can → תשובה עם can',
  };
}

export default function WouldYouRather({ onExit, onReplay }: { onExit: () => void; onReplay?: () => void }) {
  const { save, update, completeMission } = useGame();
  const [seed] = useState(newSeed);
  const rounds = useMemo(() => rng(seed).sample(DILEMMAS, 6), [seed]);
  const q = useStepQueue(rounds.length);
  const [stage, setStage] = useState<'choose' | 'react' | 'task'>('choose');
  const [pick, setPick] = useState<'a' | 'b' | null>(null);
  const [finished, setFinished] = useState(false);
  const [history, setHistory] = useState<ActivityId[]>([]);

  const d = q.current !== undefined ? rounds[q.current] : null;
  const chosen = d && pick ? d[pick] : null;
  const other = d && pick ? d[pick === 'a' ? 'b' : 'a'] : null;
  const task = useMemo(() => (d && chosen && other ? followTask(save.mode, d, chosen, other, q.solvedCount) : null), [d, chosen, other, save.mode, q.solvedCount]);

  useEffect(() => {
    if (q.done && !finished) { completeMission('wyr'); setFinished(true); }
  }, [q.done]); // eslint-disable-line react-hooks/exhaustive-deps

  if (finished || q.done) {
    return (
      <MissionFrame id="wyr" step={rounds.length} total={rounds.length} onExit={onExit}>
        <MissionComplete
          id="wyr" onMap={onExit}
          onReplay={onReplay}
          extra={history.length > 0 && (
            <div className="wyr-summary">
              <div className="small-cap">YOUR CHOICES</div>
              <div className="icon-row">{history.map((id, i) => <ActivityIcon key={i} id={id} size={40} />)}</div>
            </div>
          )}
        />
      </MissionFrame>
    );
  }
  if (!d) return null;

  const choose = (s: 'a' | 'b') => {
    sfx('whoosh');
    setPick(s);
    setStage('react');
    const side = d[s];
    setTimeout(() => speak(side.react), 250);
  };

  return (
    <MissionFrame id="wyr" step={q.solvedCount} total={rounds.length} onExit={onExit}>
      {stage === 'choose' && (
        <div className="wyr">
          <div className="wyr-title">WOULD YOU RATHER…</div>
          <He>מה הייתם מעדיפים?</He>
          <div className="wyr-cards">
            {(['a', 'b'] as const).map((s, i) => (
              <div className="wyr-card-wrap" key={s}>
                <button className={`wyr-card side-${s}`} onClick={() => choose(s)}>
                  <ActivityIcon id={d[s].id} size={84} />
                  <span className="wyr-text" lang="en">{d[s].text}</span>
                  <He>{d[s].he}</He>
                </button>
                <Speak text={d[s].text} size="sm" />
                {i === 0 && <div className="wyr-or">OR</div>}
              </div>
            ))}
          </div>
          {q.canSkip && <button className="chip-btn center" onClick={() => { q.skip(); }}>Skip this one</button>}
        </div>
      )}
      {stage === 'react' && chosen && (
        <div className="wyr-react">
          <Burst color={pick === 'a' ? '#22e3ff' : '#ff4fd8'} />
          <div className="react-icon"><ActivityIcon id={chosen.id} size={110} /></div>
          <div className="react-bubble">
            <Avatar cfg={NPC[chosen.who].avatar} size={64} mood="happy" />
            <div>
              <b>{chosen.who}:</b> <span lang="en">{chosen.react}</span> <Speak text={chosen.react} size="sm" />
            </div>
          </div>
          <div className="consequence"><span className="small-cap">CONSEQUENCE</span> <span lang="en">{chosen.boom}</span> <Speak text={chosen.boom} size="sm" /></div>
          <Btn big onClick={() => setStage('task')}>Continue</Btn>
        </div>
      )}
      {stage === 'task' && task && chosen && (
        <TaskView
          key={`${q.current}-${save.mode}`}
          task={task}
          autoSpeak={save.mode === 'explorer'}
          onSkip={q.canSkip ? () => { q.skip(); setStage('choose'); setPick(null); } : undefined}
          onSolved={({ value }) => {
            // the student's own answers grow their identity profile
            if (value) {
              const r = checkStatement(value, {});
              const yes = /^\s*yes/i.test(value) || (r.ok && (r.clauses[0].kind === 'like' || r.clauses[0].kind === 'can'));
              const no = /^\s*no/i.test(value) || (r.ok && (r.clauses[0].kind === 'dontlike' || r.clauses[0].kind === 'cant'));
              const id = chosen.id;
              update((s) => {
                const p = { ...s.profile };
                if (d.follow === 'like' && yes && !p.dislikes.includes(id) && !p.likes.includes(id)) p.likes = [...p.likes, id];
                if (d.follow === 'like' && no && !p.likes.includes(id) && !p.dislikes.includes(id)) p.dislikes = [...p.dislikes, id];
                if (d.follow === 'can' && ACT[id].canOk && yes && !/do/i.test(value) && !p.cant.includes(id) && !p.can.includes(id)) p.can = [...p.can, id];
                if (d.follow === 'can' && ACT[id].canOk && no && !/don/i.test(value) && !p.can.includes(id) && !p.cant.includes(id)) p.cant = [...p.cant, id];
                return { ...s, profile: p };
              });
            }
            setHistory((h) => [...h, chosen.id]);
            setPick(null);
            setStage('choose');
            q.next();
          }}
        />
      )}
    </MissionFrame>
  );
}
