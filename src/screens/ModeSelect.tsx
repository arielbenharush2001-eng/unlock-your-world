import { useGame } from '../state/GameContext';
import type { Mode } from '../state/types';
import { MODE_INFO } from '../components/Panels';
import { Icon } from '../components/Icons';
import { He, Speak } from '../components/ui';
import { sfx } from '../audio/sfx';

export default function ModeSelect({ onDone }: { onDone: () => void }) {
  const { setMode } = useGame();
  return (
    <div className="modesel">
      <h1 className="h-title">CHOOSE YOUR PLAY STYLE</h1>
      <p className="muted center">Same world. Same missions. Same rewards. Switch any time.</p>
      <He>אותו עולם, אותן משימות, אותם פרסים. בחרו איך לשחק — ואפשר להחליף מתי שרוצים.</He>
      <div className="mode-cards">
        {(Object.keys(MODE_INFO) as Mode[]).map((m) => {
          const info = MODE_INFO[m];
          return (
            <div className="mode-card-wrap" key={m}>
              <button className="mode-card" style={{ ['--c' as string]: info.color }} onClick={() => { sfx('unlock'); setMode(m); onDone(); }}>
                <span className="mode-icon"><Icon name={info.icon} size={46} color={info.color} stroke={1.8} /></span>
                <span className="mode-name">{info.name}</span>
                <span className="mode-tag">{info.tag}</span>
                <He>{info.he}</He>
                <ul className="mode-feats">{info.feats.map((f) => <li key={f}>{f}</li>)}</ul>
                <span className="mode-go">PLAY <Icon name="next" size={16} /></span>
              </button>
              <Speak text={`${info.name}. ${info.tag}.`} size="sm" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
