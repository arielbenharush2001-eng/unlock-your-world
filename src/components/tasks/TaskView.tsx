import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PromptView, Speak, He, Btn, type PromptData } from '../ui';
import { Icon } from '../Icons';
import { useGame, type Practice } from '../../state/GameContext';
import { sameSentence, normalize } from '../../engine/grammar';
import { speak } from '../../audio/speech';
import { sfx } from '../../audio/sfx';
import { shuffle } from '../../engine/random';

export interface ChoiceOpt { label: string; visual?: ReactNode; say?: string; he?: string; why?: string; whyHe?: string }
export interface CheckResult { ok: boolean; msg?: string; he?: string }

interface Base { prompt: PromptData; hint?: string; hintHe?: string; practice?: Practice; explain?: string; explainHe?: string }
export type Task =
  | (Base & { kind: 'choice'; options: ChoiceOpt[]; correct: number[] | 'any'; layout?: 'cards' | 'list' | 'row' | 'people' })
  | (Base & { kind: 'build'; tiles: string[]; answers: string[]; suffix?: string })
  | (Base & { kind: 'type'; check: (s: string) => CheckResult; model?: string; bank?: string[]; placeholder?: string })
  | (Base & { kind: 'match'; pairs: { id: string; left: ReactNode; leftLabel: string; right: string; say?: string }[] });

const GOOD = ['Nice move.', 'Correct!', "You're getting stronger.", 'Locked in.', 'Smooth.', 'Boom. Correct.', 'System accepted.', 'Clean work.'];
const AGAIN = ['Almost. Check the clue again.', 'Try another combination.', 'Not yet — you’ve got this.', 'Close. One more look.'];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Development-only: lets automated tests know the expected answer. Not included in the published site. */
function devAnswer(t: Task): string {
  if (t.kind === 'build') return JSON.stringify(t.answers[0].replace(/[.?!,]/g, '').split(' '));
  if (t.kind === 'type') return JSON.stringify(t.model ?? '');
  if (t.kind === 'choice') return JSON.stringify(t.correct === 'any' ? [0] : t.correct);
  return JSON.stringify(t.pairs.map((p) => [p.leftLabel, p.right]));
}

export interface TaskViewProps {
  task: Task;
  onSolved: (info: { attempts: number; value?: string; choice?: number }) => void;
  onSkip?: () => void;
  autoSpeak?: boolean;
  compact?: boolean;
  noRecord?: boolean;
}

export function TaskView(props: TaskViewProps) {
  const { task } = props;
  const { recordSolve, recordWrong, save } = useGame();
  // Legend mode is English-only: drop any message that contains Hebrew
  const en = (s?: string) => (save.mode === 'legend' && s && /[\u0590-\u05FF]/.test(s) ? undefined : s);
  const [attempts, setAttempts] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; msg: string; he?: string } | null>(null);
  const [hint, setHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const misses = attempts - (solved ? 1 : 0);
  const support = misses >= 2; // extra support after repeated mistakes
  const strong = misses >= 3;

  function fail(rawMsg?: string, he?: string) {
    const msg = en(rawMsg);
    sfx('soft');
    recordWrong();
    const n = attempts + 1;
    setAttempts(n);
    setFb({ ok: false, msg: msg ? `${pick(['Almost.', 'Close.', 'Not yet.'])} ${msg}` : pick(AGAIN), he });
    if (n >= 2) setHint(true);
  }
  function win(extra: { value?: string; choice?: number } = {}, sayText?: string) {
    if (solved) return;
    sfx('good');
    const n = attempts + 1;
    setAttempts(n);
    setSolved(true);
    setFb({ ok: true, msg: n >= 3 ? 'You cracked it! Never give up.' : pick(GOOD) });
    if (sayText) speak(sayText);
    if (!props.noRecord) recordSolve(n, task.practice);
    timer.current = window.setTimeout(() => props.onSolved({ attempts: n, ...extra }), sayText ? 1500 : 1100);
  }

  const hintText = en(task.hint);
  return (
    <div className={`task ${props.compact ? 'compact' : ''}`} data-kind={task.kind} data-answer={import.meta.env.DEV ? devAnswer(task) : undefined}>
      {!props.compact && <PromptView p={task.prompt} autoSpeak={props.autoSpeak} />}
      {props.compact && task.prompt.en && (
        <div className="prompt-line compact-prompt"><Speak text={task.prompt.say ?? task.prompt.en} size="sm" /><span>{task.prompt.en}</span>{task.prompt.he && <He>{task.prompt.he}</He>}</div>
      )}

      {task.kind === 'choice' && <ChoiceBody task={task} disabled={solved} strong={strong} onPick={(i) => {
        const ok = task.correct === 'any' || task.correct.includes(i);
        const o = task.options[i];
        if (ok) win({ choice: i, value: o.label }, o.say ?? o.label);
        else fail(o.why ?? task.explain, o.whyHe ?? task.explainHe);
      }} />}

      {task.kind === 'build' && <BuildBody task={task} disabled={solved} support={support} strong={strong} onCheck={(s) => {
        if (task.answers.some((a) => sameSentence(a, s))) win({ value: s }, task.answers.find((a) => sameSentence(a, s)));
        else {
          const words = (x: string) => normalize(x).split(' ').sort().join(' ');
          const sameWords = task.answers.some((a) => words(a) === words(s));
          fail(sameWords ? 'Right words — change the order.' : task.explain, sameWords ? 'המילים נכונות — שנו את הסדר' : task.explainHe);
        }
      }} />}

      {task.kind === 'type' && <TypeBody task={task} disabled={solved} strong={strong} onCheck={(s) => {
        const r = task.check(s);
        if (r.ok) win({ value: s }, s);
        else fail(r.msg, r.he);
      }} />}

      {task.kind === 'match' && <MatchBody task={task} onWrong={() => fail(task.explain, task.explainHe)} onDone={() => win()} />}

      <div className="task-foot">
        <div className={`feedback ${fb ? (fb.ok ? 'good' : 'bad') : ''}`} aria-live="polite">
          {fb && (
            <>
              <strong>{fb.msg}</strong>
              {fb.he && !fb.ok && <He force={support}>{fb.he}</He>}
            </>
          )}
        </div>
        <div className="task-actions">
          {hintText && !solved && (
            <button className="chip-btn" onClick={() => { setHint(true); sfx('click'); }} aria-expanded={hint}>
              <Icon name="bulb" size={18} /> Need a hint?
            </button>
          )}
          {props.onSkip && !solved && (
            <button className="chip-btn" onClick={() => { sfx('whoosh'); props.onSkip?.(); }}>
              <Icon name="skip" size={16} /> Skip for now
            </button>
          )}
        </div>
        {hint && hintText && !solved && (
          <div className="hint-box">
            <Icon name="bulb" size={18} color="#ffd23f" />
            <div>
              <div>{hintText}</div>
              {task.hintHe && <He force={support}>{task.hintHe}</He>}
            </div>
            <Speak text={hintText} size="sm" />
          </div>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── choice ─────────────────────────
function ChoiceBody({ task, onPick, disabled, strong }: { task: Extract<Task, { kind: 'choice' }>; onPick: (i: number) => void; disabled: boolean; strong: boolean }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const layout = task.layout ?? (task.options.some((o) => o.visual) ? 'cards' : 'list');
  if (layout === 'people') {
    return (
      <div className={`people-opts n${task.options.length}`} role="group">
        {task.options.map((o, i) => {
          const isWrong = wrong.includes(i);
          return (
            <div key={i} className={`person-opt ${isWrong ? 'is-wrong' : ''} ${chosen === i && disabled ? 'is-right' : ''}`}>
              {o.visual}
              <button
                className="btn btn-primary person-pick"
                disabled={disabled || (strong && isWrong)}
                onClick={() => {
                  setChosen(i);
                  const ok = task.correct === 'any' || task.correct.includes(i);
                  if (!ok) setWrong((w) => [...w, i]);
                  onPick(i);
                }}
              >
                {o.label}
              </button>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div className={`choices choices-${layout} n${task.options.length}`} role="group">
      {task.options.map((o, i) => {
        const isWrong = wrong.includes(i);
        const fade = strong && isWrong;
        return (
          <div key={i} className={`choice-wrap ${isWrong ? 'is-wrong' : ''} ${chosen === i && disabled ? 'is-right' : ''}`}>
            <button
              className="choice"
              disabled={disabled || fade}
              onClick={() => {
                setChosen(i);
                const ok = task.correct === 'any' || task.correct.includes(i);
                if (!ok) setWrong((w) => [...w, i]);
                onPick(i);
              }}
            >
              {o.visual && <span className="choice-visual">{o.visual}</span>}
              <span className="choice-label" lang="en">{o.label}</span>
              {o.he && <He>{o.he}</He>}
            </button>
            {(o.say ?? o.label) && <Speak text={o.say ?? o.label} size="sm" />}
          </div>
        );
      })}
    </div>
  );
}

// ───────────────────────── build (drag or tap) ─────────────────────────
function BuildBody({ task, onCheck, disabled, support, strong }: { task: Extract<Task, { kind: 'build' }>; onCheck: (s: string) => void; disabled: boolean; support: boolean; strong: boolean }) {
  const tiles = useMemo(() => {
    let t = shuffle(task.tiles.map((w, i) => ({ w, i })));
    // avoid showing the answer already in order
    if (normalize(t.map((x) => x.w).join(' ')) === normalize(task.answers[0] ?? '')) t = [...t.slice(1), t[0]];
    return t;
  }, [task]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [over, setOver] = useState(false);
  const sentence = placed.map((i) => task.tiles[i]).join(' ');
  const target = task.answers[0].replace(/[.?!,]/g, '').split(' ');
  // after 3 misses: show the first words as a guide
  const guide = strong ? target.slice(0, Math.max(1, Math.ceil(target.length / 2))).join(' ') + ' …' : null;

  const add = (i: number) => { if (!disabled && !placed.includes(i)) { sfx('click'); setPlaced((p) => [...p, i]); } };
  const remove = (i: number) => { if (!disabled) { sfx('click'); setPlaced((p) => p.filter((x) => x !== i)); } };

  return (
    <div className="build">
      <div
        className={`build-slot ${over ? 'over' : ''} ${placed.length ? '' : 'empty'}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const i = Number(e.dataTransfer.getData('text/plain')); if (!Number.isNaN(i)) add(i); }}
        aria-label="Your sentence"
      >
        {placed.length === 0 && <span className="slot-hint">Tap or drag the words here</span>}
        {placed.map((i) => (
          <button key={i} className="tile placed" disabled={disabled} onClick={() => remove(i)} aria-label={`Remove ${task.tiles[i]}`}>
            {task.tiles[i]}
          </button>
        ))}
        {placed.length > 0 && <span className="slot-suffix">{task.suffix ?? (task.answers[0].trim().endsWith('?') ? '?' : '.')}</span>}
      </div>
      {guide && <div className="guide">Start like this: <b>{guide}</b></div>}
      {support && !strong && <div className="guide"><Speak text={task.answers[0]} size="sm" label="Listen to the answer" /> Listen to the sentence, then build it.</div>}
      <div className="tile-bank" aria-label="Word bank">
        {tiles.map(({ w, i }) => (
          <button
            key={i}
            className={`tile ${placed.includes(i) ? 'used' : ''}`}
            draggable={!disabled && !placed.includes(i)}
            onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
            disabled={disabled || placed.includes(i)}
            onClick={() => add(i)}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="build-actions">
        <button className="chip-btn" onClick={() => setPlaced((p) => p.slice(0, -1))} disabled={disabled || !placed.length}><Icon name="undo" size={16} /> Undo</button>
        {placed.length > 0 && <Speak text={sentence} size="sm" label="Listen to your sentence" />}
        <Btn onClick={() => onCheck(sentence)} disabled={disabled || !placed.length}>Check</Btn>
      </div>
    </div>
  );
}

// ───────────────────────── type ─────────────────────────
function TypeBody({ task, onCheck, disabled, strong }: { task: Extract<Task, { kind: 'type' }>; onCheck: (s: string) => void; disabled: boolean; strong: boolean }) {
  const [v, setV] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, [task]);
  return (
    <form className="type" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onCheck(v); }}>
      <div className="type-row">
        <input
          ref={ref}
          className="type-input"
          value={v}
          lang="en"
          dir="ltr"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          disabled={disabled}
          placeholder={task.placeholder ?? 'Type your sentence…'}
          onChange={(e) => setV(e.target.value)}
          aria-label="Your answer"
        />
        <Btn type="submit" disabled={disabled || !v.trim()}>Send</Btn>
      </div>
      {task.bank && (
        <div className="word-bank">
          {task.bank.map((w) => (
            <button type="button" key={w} className="tile small" disabled={disabled} onClick={() => { setV((x) => (x ? x.replace(/\s*$/, ' ') : '') + w); ref.current?.focus(); }}>
              {w}
            </button>
          ))}
          <button type="button" className="tile small ghost" disabled={disabled} onClick={() => setV('')}>clear</button>
        </div>
      )}
      {strong && task.model && (
        <div className="guide">Example answer: <b lang="en">{task.model}</b> <Speak text={task.model} size="sm" /></div>
      )}
    </form>
  );
}

// ───────────────────────── match ─────────────────────────
function MatchBody({ task, onWrong, onDone }: { task: Extract<Task, { kind: 'match' }>; onWrong: () => void; onDone: () => void }) {
  const rights = useMemo(() => shuffle(task.pairs.map((p) => p.id)), [task]);
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const tryPair = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      sfx('good');
      const p = task.pairs.find((x) => x.id === leftId)!;
      speak(p.say ?? p.right);
      const nd = [...done, leftId];
      setDone(nd);
      setSel(null);
      if (nd.length === task.pairs.length) setTimeout(onDone, 300);
    } else {
      setShake(rightId);
      setTimeout(() => setShake(null), 450);
      setSel(null);
      onWrong();
    }
  };
  return (
    <div className="match">
      <div className="match-col">
        {task.pairs.map((p) => (
          <button
            key={p.id}
            className={`match-item left ${sel === p.id ? 'sel' : ''} ${done.includes(p.id) ? 'done' : ''}`}
            disabled={done.includes(p.id)}
            onClick={() => { sfx('click'); setSel(p.id); }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const r = e.dataTransfer.getData('text/plain'); if (r) tryPair(p.id, r); }}
            aria-label={p.leftLabel}
            aria-pressed={sel === p.id}
          >
            {p.left}
            {done.includes(p.id) && <span className="match-done-label">{p.right}</span>}
          </button>
        ))}
      </div>
      <div className="match-col">
        {rights.map((id) => {
          const p = task.pairs.find((x) => x.id === id)!;
          const isDone = done.includes(id);
          return (
            <div className="choice-wrap" key={id}>
              <button
                className={`match-item right ${isDone ? 'done' : ''} ${shake === id ? 'shake' : ''}`}
                disabled={isDone}
                draggable={!isDone}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', id)}
                onClick={() => { if (sel) tryPair(sel, id); else { speak(p.say ?? p.right); } }}
                lang="en"
              >
                {p.right}
              </button>
              <Speak text={p.say ?? p.right} size="sm" />
            </div>
          );
        })}
      </div>
      <p className="match-help">{sel ? 'Now choose the matching words →' : 'Tap a picture, then tap its words (or drag the words onto the picture).'}</p>
    </div>
  );
}
