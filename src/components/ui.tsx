import { useEffect, useState, type ReactNode } from 'react';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { useGame } from '../state/GameContext';
import { Icon } from './Icons';

/** Speaker button: reads English aloud. */
export function Speak({ text, size = 'md', label }: { text: string; size?: 'sm' | 'md' | 'lg'; label?: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      className={`speak speak-${size} ${on ? 'on' : ''}`}
      aria-label={label ?? `Listen: ${text}`}
      title="Listen"
      onClick={(e) => {
        e.stopPropagation();
        speak(text, { force: true });
        setOn(true);
        setTimeout(() => setOn(false), 900);
      }}
    >
      <Icon name="speaker" size={size === 'sm' ? 16 : size === 'lg' ? 28 : 20} />
    </button>
  );
}

/** Hebrew text, right-to-left. Shown always, or behind a small "עב" button when Hebrew is off. */
export function He({ children, force = false, className = '' }: { children: ReactNode; force?: boolean; className?: string }) {
  const { save } = useGame();
  const [open, setOpen] = useState(false);
  if (!children) return null;
  if (save.mode === 'legend') return null; // Legend is English-only
  if (save.settings.hebrew || force || open) {
    return (
      <span className={`he ${className}`} dir="rtl" lang="he">
        {children}
      </span>
    );
  }
  return (
    <button type="button" className="he-toggle" onClick={() => setOpen(true)} aria-label="Show Hebrew translation" title="תרגום">
      עב
    </button>
  );
}

export interface PromptData {
  en: string;
  he?: string;
  say?: string;
  visual?: ReactNode;
  small?: string;
}

export function PromptView({ p, autoSpeak }: { p: PromptData; autoSpeak?: boolean }) {
  const { save } = useGame();
  const say = p.say ?? p.en;
  useEffect(() => {
    if (autoSpeak && save.settings.autoRead && say) {
      const t = setTimeout(() => speak(say), 350);
      return () => clearTimeout(t);
    }
  }, [say]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="prompt">
      {p.visual && <div className="prompt-visual">{p.visual}</div>}
      <div className="prompt-line">
        {say && <Speak text={say} />}
        <h2 className="prompt-en" lang="en">{p.en}</h2>
      </div>
      {p.small && <p className="prompt-small">{p.small}</p>}
      {p.he && <div className="prompt-he"><He>{p.he}</He></div>}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-back" onClick={onClose} role="presentation">
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close" autoFocus>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/** Particle burst for celebrations. */
export function Burst({ color = '#22e3ff', count = 18 }: { color?: string; count?: number }) {
  const colors = [color, '#9b5cff', '#ff8a1f', '#1fd1b2', '#ffffff'];
  return (
    <div className="burst" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const ang = (i / count) * Math.PI * 2;
        const d = 70 + (i % 4) * 25;
        return (
          <span
            key={i}
            style={{
              ['--x' as string]: `${Math.cos(ang) * d}px`,
              ['--y' as string]: `${Math.sin(ang) * d}px`,
              background: colors[i % colors.length],
              animationDelay: `${(i % 3) * 40}ms`,
            }}
          />
        );
      })}
    </div>
  );
}

export function Btn({ children, onClick, variant = 'primary', disabled, className = '', big, type = 'button', ariaLabel }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'orange' | 'purple' | 'teal'; disabled?: boolean; className?: string; big?: boolean; type?: 'button' | 'submit'; ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      aria-label={ariaLabel}
      className={`btn btn-${variant} ${big ? 'btn-big' : ''} ${className}`}
      disabled={disabled}
      onClick={() => { sfx('click'); onClick?.(); }}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ value, max, color }: { value: number; max: number; color?: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="pbar" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div className="pbar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
