import { useEffect, type ReactNode } from 'react';
import { TaskView, type Task } from './TaskView';
import { useStepQueue } from '../MissionFrame';
import type { Mode } from '../../state/types';

/** Runs a list of tasks one per screen, with skip-and-return-later. */
export function TaskRunner({ tasks, mode, onDone, onProgress, onAnswer, wrap }: {
  tasks: Task[];
  mode: Mode;
  onDone: () => void;
  onProgress?: (solved: number) => void;
  onAnswer?: (t: Task, value: string | undefined, index: number, choice?: number) => void;
  wrap?: (content: ReactNode, index: number) => ReactNode;
}) {
  const q = useStepQueue(tasks.length);
  useEffect(() => { onProgress?.(q.solvedCount); }, [q.solvedCount]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (q.done) onDone(); }, [q.done]); // eslint-disable-line react-hooks/exhaustive-deps
  if (q.done || q.current === undefined) return null;
  const idx = q.current;
  const t = tasks[idx];
  const view = (
    <TaskView
      key={`${mode}-${idx}`}
      task={t}
      autoSpeak={mode === 'explorer'}
      onSkip={q.canSkip ? q.skip : undefined}
      onSolved={({ value, choice }) => { onAnswer?.(t, value, idx, choice); q.next(); }}
    />
  );
  return <>{wrap ? wrap(view, idx) : view}</>;
}
