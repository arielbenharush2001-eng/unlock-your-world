import { useMemo, useState } from 'react';
import { useGame } from '../state/GameContext';
import { ACT, ACTIVITIES, ABILITY_IDS, type ActivityId } from '../data/activities';
import { ActivityIcon, KindGlyph, Icon } from '../components/Icons';
import { Btn, He, Speak, PromptView } from '../components/ui';
import { MissionFrame, MissionComplete } from '../components/MissionFrame';
import { TaskRunner } from '../components/tasks/TaskRunner';
import type { Task } from '../components/tasks/TaskView';
import { Avatar } from '../components/Avatar';
import { sentence, heSentence, checkStatement, groupSentence, KIND_STRUCT, KIND_HE, type Kind } from '../engine/grammar';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import type { Mode } from '../state/types';
import { bugHunt, hardBuild, ingForm } from '../engine/legend';
import { rng, newSeed } from '../engine/random';

type Picks = { like: ActivityId[]; dontlike: ActivityId[]; can: ActivityId[]; cant: ActivityId[] };

const PICK_PHASES: { kind: Kind; en: string; he: string; min: number }[] = [
  { kind: 'like', en: 'What do you LIKE?', he: 'מה את/ה אוהב/ת? בחרו כמה שרוצים', min: 1 },
  { kind: 'dontlike', en: "What DON'T you like?", he: 'מה את/ה לא אוהב/ת?', min: 0 },
  { kind: 'can', en: 'What CAN you do?', he: 'מה את/ה יכול/ה לעשות?', min: 1 },
  { kind: 'cant', en: "What CAN'T you do?", he: 'מה את/ה לא יכול/ה לעשות?', min: 0 },
];

export function makeTitle(p: { like: ActivityId[]; can: ActivityId[] }, salt = 0): string {
  const pool = [...new Set([...p.can, ...p.like])];
  if (!pool.length) return 'The Mystery Agent';
  const a = ACT[pool[salt % pool.length]];
  return a.titles[Math.floor(salt / pool.length) % a.titles.length];
}

function languageTasks(mode: Mode, picks: Picks): Task[] {
  const r = rng(newSeed());
  const items: { kind: Kind; id: ActivityId }[] = [];
  (['like', 'dontlike', 'can', 'cant'] as Kind[]).forEach((k) => { if (picks[k][0]) items.push({ kind: k, id: picks[k][0] }); });
  if (picks.like[1]) items.push({ kind: 'like', id: picks.like[1] });
  const tasks: Task[] = items.slice(0, 4).map(({ kind, id }): Task => {
    const visual = (
      <div className="kind-visual"><ActivityIcon id={id} size={72} /><KindGlyph kind={kind} size={44} /></div>
    );
    const opposite: Record<Kind, Kind> = { like: 'dontlike', dontlike: 'like', can: 'cant', cant: 'can' };
    const practice = { s: [KIND_STRUCT[kind]], a: kind === 'can' || kind === 'cant' ? [id] : [], p: kind === 'like' || kind === 'dontlike' ? [id] : [] };
    const hint = KIND_HE[kind];
    if (mode === 'explorer') {
      const opts = [sentence(kind, id), sentence(opposite[kind], id)];
      const order = Math.random() < 0.5 ? [0, 1] : [1, 0];
      return {
        kind: 'choice', practice: { ...practice, kind: 'choice' },
        prompt: { en: 'Which sentence is about you?', he: 'איזה משפט מתאים לבחירה שלך?', visual },
        options: order.map((i) => ({ label: opts[i], he: heSentence(i === 0 ? kind : opposite[kind], id), visual: <KindGlyph kind={i === 0 ? kind : opposite[kind]} size={30} /> })),
        correct: [order.indexOf(0)],
        explain: hint, hint: `Look at the symbol: ${kind === 'can' ? '✔ = can' : kind === 'cant' ? "✖ = can't" : kind === 'like' ? '♥ = like' : "broken ♥ = don't like"}`, hintHe: hint,
      };
    }
    if (mode === 'challenger') {
      const s = sentence(kind, id).replace('.', '');
      const tiles = kind === 'like' ? ['I', 'like', ACT[id].noun, "don't"]
        : kind === 'dontlike' ? ['I', "don't", 'like', ACT[id].noun, 'can']
        : kind === 'can' ? ['I', 'can', ACT[id].base, "can't"] : ['I', "can't", ACT[id].base, 'like'];
      return {
        kind: 'build', practice: { ...practice, kind: 'build' },
        prompt: { en: 'Build your sentence.', he: 'בנו משפט שמתאים לבחירה שלך', visual },
        tiles, answers: [s + '.'], hint: `I + ${kind === 'like' ? 'like' : kind === 'dontlike' ? "don't like" : kind === 'can' ? 'can' : "can't"} + ${kind === 'like' || kind === 'dontlike' ? ACT[id].noun : ACT[id].base}`, hintHe: hint,
        explain: hint,
      };
    }
    // Legend mixes challenge types: bug hunts and trap-tile building, not only typing
    if (kind === 'dontlike' || kind === 'cant') {
      const t = bugHunt(r, kind, id, 'I', practice, kind === 'cant' ? `You picked something you CAN'T do. Which sentence says it with no bugs?` : `You picked something you DON'T like. Which sentence says it with no bugs?`);
      return { ...t, prompt: { ...t.prompt, visual } };
    }
    if (kind === 'can') {
      return hardBuild(sentence('can', id), [id], ['to', 'am', ingForm(id)], { en: 'Build your sentence — watch out for trap tiles!', visual }, practice);
    }
    const label = { like: 'something you like', dontlike: "something you don't like", can: 'something you can do', cant: "something you can't do" }[kind];
    return {
      kind: 'type', practice: { ...practice, kind: 'write' },
      prompt: { en: `Write about yourself: ${label}.`, he: { like: 'כתבו משהו שאתם אוהבים', dontlike: 'כתבו משהו שאתם לא אוהבים', can: 'כתבו משהו שאתם יכולים לעשות', cant: 'כתבו משהו שאתם לא יכולים לעשות' }[kind], visual, small: 'Any activity is OK — it’s your life!' },
      check: (v) => checkStatement(v, { kind }), model: sentence(kind, id),
      placeholder: kind === 'like' ? 'I like…' : kind === 'dontlike' ? "I don't like…" : kind === 'can' ? 'I can…' : "I can't…",
      hint: { like: 'I like + -ing / noun → I like drawing.', dontlike: "I don't like + -ing / noun → I don't like running.", can: 'I can + verb → I can swim.', cant: "I can't + verb → I can't cook." }[kind], hintHe: hint,
    };
  });

  // combined sentence — only in Challenger and Legend
  if (mode !== 'explorer') {
    const like = picks.like[0];
    const cant = picks.cant[0] ?? ABILITY_IDS.find((x) => !picks.can.includes(x));
    const can = picks.can[0];
    const dislike = picks.dontlike[0];
    if (mode === 'challenger' && like && cant) {
      tasks.push({
        kind: 'build', practice: { s: ['combined', 'i_like', 'i_cant'], kind: 'build' },
        prompt: { en: 'Combo move! Build a sentence with "but".', he: 'בנו משפט אחד עם but', visual: <div className="kind-visual"><ActivityIcon id={like} size={56} /><KindGlyph kind="like" size={30} /><span className="plus">but</span><ActivityIcon id={cant} size={56} /><KindGlyph kind="cant" size={30} /></div> },
        tiles: ['I', 'like', ACT[like].noun, 'but', 'I', "can't", ACT[cant].base],
        answers: [`I like ${ACT[like].noun}, but I can't ${ACT[cant].base}.`],
        hint: `I like ${ACT[like].noun} … but … I can't …`, hintHe: 'אני אוהב/ת… אבל אני לא יכול/ה…',
      });
    }
    if (mode === 'legend') {
      tasks.push({
        kind: 'type', practice: { s: ['combined'], kind: 'write' },
        prompt: { en: 'Combo move! Write ONE sentence with "but".', he: 'כתבו משפט אחד שמחבר "אוהב" ו"יכול" עם but', small: 'Example: I like singing, but I can’t sing.' },
        check: (v) => checkStatement(v, { combined: true }),
        model: like && cant ? `I like ${ACT[like].noun}, but I can't ${ACT[cant].base}.` : can && dislike ? `I can ${ACT[can].base}, but I don't like ${ACT[dislike].noun}.` : "I like music, but I can't sing.",
        hint: 'I like ___, but I can’t ___.  /  I can ___, but I don’t like ___.', hintHe: 'אני אוהב/ת… אבל לא יכול/ה…',
      });
    }
  }
  return tasks;
}

export default function Identity({ onExit, onReplay }: { onExit: () => void; onReplay?: () => void }) {
  const { save, update, completeMission } = useGame();
  const [phase, setPhase] = useState(0); // 0-3 picking, 4 language, 5 profile, 6 done
  const [picks, setPicks] = useState<Picks>({ like: [], dontlike: [], can: [], cant: [] });
  const [salt, setSalt] = useState(() => Math.floor(Math.random() * 30));
  const [written, setWritten] = useState<{ kind: Kind; id: ActivityId }[]>([]);
  const [langDone, setLangDone] = useState(0);
  const tasks = useMemo(() => languageTasks(save.mode, picks), [save.mode, picks]);
  const totalSteps = 4 + tasks.length + 1;
  const stepNo = phase < 4 ? phase : phase === 4 ? 4 + langDone : totalSteps;

  if (phase === 6) {
    return (
      <MissionFrame id="identity" step={totalSteps} total={totalSteps} onExit={onExit}>
        <MissionComplete id="identity" onMap={onExit} onReplay={onReplay} />
      </MissionFrame>
    );
  }

  // ── picking phases ──
  if (phase < 4) {
    const P = PICK_PHASES[phase];
    const options = (P.kind === 'can' || P.kind === 'cant' ? ACTIVITIES.filter((a) => a.canOk) : ACTIVITIES).filter((a) => {
      if (P.kind === 'dontlike') return !picks.like.includes(a.id);
      if (P.kind === 'cant') return !picks.can.includes(a.id);
      return true;
    });
    const chosen = picks[P.kind];
    const toggle = (id: ActivityId) => {
      sfx('click');
      const on = !chosen.includes(id);
      if (on) speak(sentence(P.kind, id));
      setPicks((p) => ({ ...p, [P.kind]: on ? [...p[P.kind], id] : p[P.kind].filter((x) => x !== id) }));
    };
    return (
      <MissionFrame id="identity" step={stepNo} total={totalSteps} onExit={onExit}>
        <PromptView p={{ en: P.en, he: P.he, small: 'No wrong answers here. Tap the cards.' }} autoSpeak />
        <div className="act-grid" role="group" aria-label={P.en}>
          {options.map((a) => {
            const on = chosen.includes(a.id);
            return (
              <button key={a.id} className={`act-card ${on ? 'on' : ''} k-${P.kind}`} aria-pressed={on} onClick={() => toggle(a.id)} style={{ ['--c' as string]: a.color }}>
                <ActivityIcon id={a.id} size={52} />
                <span className="act-label">{P.kind === 'like' || P.kind === 'dontlike' ? a.noun : a.base}</span>
                <He>{P.kind === 'like' || P.kind === 'dontlike' ? a.heNoun : a.he}</He>
                {on && <span className="act-check"><KindGlyph kind={P.kind} size={22} /></span>}
              </button>
            );
          })}
        </div>
        {chosen.length > 0 && (
          <div className="live-sentence">
            <Speak text={groupSentence(P.kind, chosen)} />
            <span lang="en">{groupSentence(P.kind, chosen)}</span>
          </div>
        )}
        <div className="row-center">
          {phase > 0 && <Btn variant="ghost" onClick={() => setPhase(phase - 1)}><Icon name="back" size={18} /> Back</Btn>}
          <Btn onClick={() => setPhase(phase + 1)} disabled={chosen.length < P.min} big>
            {chosen.length === 0 && P.min === 0 ? 'Nothing — next' : 'Next'} <Icon name="next" size={18} />
          </Btn>
        </div>
      </MissionFrame>
    );
  }

  const finalPicks: Picks = {
    like: [...new Set([...picks.like, ...written.filter((w) => w.kind === 'like').map((w) => w.id)])],
    dontlike: [...new Set([...picks.dontlike, ...written.filter((w) => w.kind === 'dontlike').map((w) => w.id)])],
    can: [...new Set([...picks.can, ...written.filter((w) => w.kind === 'can').map((w) => w.id)])],
    cant: [...new Set([...picks.cant, ...written.filter((w) => w.kind === 'cant').map((w) => w.id)])],
  };

  // ── language tasks ──
  if (phase === 4) {
    return (
      <MissionFrame id="identity" step={stepNo} total={totalSteps} onExit={onExit}>
        <TaskRunner
          tasks={tasks}
          mode={save.mode}
          onProgress={setLangDone}
          onAnswer={(t, value) => {
            if (value && t.kind === 'type') {
              const r = checkStatement(value, {});
              if (r.ok) setWritten((w) => [...w, ...r.clauses.flatMap((c) => c.ids.filter((x): x is ActivityId => !!x).map((id) => ({ kind: c.kind, id })))]);
            }
          }}
          onDone={() => setPhase(5)}
        />
      </MissionFrame>
    );
  }

  // ── profile ──
  const title = makeTitle(finalPicks, salt);
  const lines = (['like', 'dontlike', 'can', 'cant'] as Kind[]).map((k) => ({ k, s: groupSentence(k, finalPicks[k]) })).filter((x) => x.s);
  return (
    <MissionFrame id="identity" step={totalSteps - 1} total={totalSteps} onExit={onExit}>
      <div className="profile-reveal">
        <div className="profile-card">
          <Avatar cfg={save.avatar} size={120} mood="happy" />
          <div className="profile-name">{save.nickname || 'Player'}</div>
          <div className="profile-title">{title}</div>
          <button className="chip-btn" onClick={() => { sfx('glitch'); setSalt((s) => s + 1); }}>
            <Icon name="shuffle" size={16} /> New nickname
          </button>
          <ul className="profile-lines">
            {lines.map(({ k, s }) => (
              <li key={k}><KindGlyph kind={k} size={20} /><span lang="en">{s}</span><Speak text={s} size="sm" /></li>
            ))}
          </ul>
        </div>
        <Btn big onClick={() => {
          update((d) => ({ ...d, profile: { likes: finalPicks.like, dislikes: finalPicks.dontlike, can: finalPicks.can, cant: finalPicks.cant, title } }));
          completeMission('identity');
          setPhase(6);
        }}>
          Upload my identity <Icon name="check" size={18} />
        </Btn>
      </div>
    </MissionFrame>
  );
}
