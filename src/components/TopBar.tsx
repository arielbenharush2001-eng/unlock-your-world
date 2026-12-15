import { useState } from 'react';
import { useGame, levelOf, XP_PER_LEVEL } from '../state/GameContext';
import { Avatar } from './Avatar';
import { Icon } from './Icons';
import { ProgressBar } from './ui';
import { VocabPanel, GrammarPanel, SettingsPanel, ModeSwitch, MODE_INFO } from './Panels';
import { sfx } from '../audio/sfx';

export function TopBar({ onStats, onMap, onEditCharacter, onRestart }: { onStats: () => void; onMap: () => void; onEditCharacter: () => void; onRestart: () => void }) {
  const { save, update } = useGame();
  const [panel, setPanel] = useState<null | 'vocab' | 'grammar' | 'settings' | 'mode'>(null);
  const lvl = levelOf(save.xp);
  const into = save.xp % XP_PER_LEVEL;
  const mi = MODE_INFO[save.mode];
  return (
    <header className="topbar">
      <button className="logo" onClick={onMap} aria-label="Unlock Your World — go to map">
        <span className="logo-mark">◆</span>
        <span className="logo-text">UNLOCK<span>YOUR WORLD</span></span>
      </button>
      <div className="player">
        <button className="player-btn" onClick={onStats} aria-label="My Stats">
          <Avatar cfg={save.avatar} size={42} />
          <span className="player-info">
            <span className="player-name">{save.nickname || 'Player'}</span>
            <span className="player-lvl">LVL {lvl} • {save.xp} XP</span>
            <ProgressBar value={into} max={XP_PER_LEVEL} />
          </span>
        </button>
        <button className="mode-chip" style={{ ['--c' as string]: mi.color }} onClick={() => setPanel('mode')} title="Change play style">
          <Icon name={mi.icon} size={16} color={mi.color} /> {mi.name}
        </button>
      </div>
      <nav className="tools" aria-label="Tools">
        <button className="tool" onClick={() => { sfx('click'); setPanel('vocab'); }} title="Vocabulary"><Icon name="book" /><span>Words</span></button>
        <button className="tool" onClick={() => { sfx('click'); setPanel('grammar'); }} title="Sentence guide"><Icon name="puzzle" /><span>Guide</span></button>
        <button className="tool" onClick={onStats} title="My Stats"><Icon name="stats" /><span>Stats</span></button>
        <button className="tool" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, muted: !d.settings.muted } }))} title={save.settings.muted ? 'Sound on' : 'Mute'} aria-pressed={save.settings.muted}>
          <Icon name={save.settings.muted ? 'mute' : 'speaker'} /><span>{save.settings.muted ? 'Muted' : 'Sound'}</span>
        </button>
        <button className="tool" onClick={() => setPanel('settings')} title="Settings"><Icon name="gear" /><span>Settings</span></button>
      </nav>
      {panel === 'vocab' && <VocabPanel onClose={() => setPanel(null)} />}
      {panel === 'grammar' && <GrammarPanel onClose={() => setPanel(null)} />}
      {panel === 'mode' && <ModeSwitch onClose={() => setPanel(null)} />}
      {panel === 'settings' && <SettingsPanel onClose={() => setPanel(null)} onEditCharacter={onEditCharacter} onRestart={onRestart} />}
    </header>
  );
}

export function Toasts() {
  const { toasts } = useGame();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.kind}`}>
          {t.icon && <span className="toast-icon">{t.icon}</span>}
          <span>
            <b>{t.text}</b>
            {t.sub && <small>{t.sub}</small>}
          </span>
        </div>
      ))}
    </div>
  );
}
