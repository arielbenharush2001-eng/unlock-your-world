import { useEffect, useRef, useState } from 'react';
import { useGame, levelOf } from '../state/GameContext';
import { Avatar } from '../components/Avatar';
import { Btn, Burst, He } from '../components/ui';
import { Icon } from '../components/Icons';
import { IdentityCard, downloadSvgAsPng } from '../components/IdentityCard';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

export default function Victory({ onMap, onStats }: { onMap: () => void; onStats: () => void }) {
  const { save } = useGame();
  const [stage, setStage] = useState(save.settings.reducedMotion ? 2 : 0);
  const card = useRef<SVGSVGElement>(null);
  useEffect(() => {
    sfx('level');
    speak(`System restored. World unlocked. Well done, ${save.nickname || 'player'}!`);
    if (save.settings.reducedMotion) return;
    const a = setTimeout(() => { setStage(1); sfx('unlock'); }, 1800);
    const b = setTimeout(() => setStage(2), 4200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`victory stage-${stage}`}>
      {stage < 2 && (
        <div className="victory-cine" onClick={() => setStage(2)}>
          <div className="cine-line glitch-text" data-text="SYSTEM RESTORED">SYSTEM RESTORED</div>
          {stage >= 1 && (
            <>
              <Burst color="#ffd23f" count={34} />
              <div className="cine-big">WORLD UNLOCKED</div>
            </>
          )}
        </div>
      )}
      {stage === 2 && (
        <div className="victory-final">
          <Burst color="#22e3ff" count={30} />
          <div className="victory-hero">
            <Avatar cfg={save.avatar} size={150} mood="happy" />
            <div>
              <div className="small-cap">ACHIEVEMENT UNLOCKED</div>
              <h1 className="title-sm">🌍 WORLD UNLOCKED</h1>
              <p className="lead">{save.nickname || 'Player'} — {save.profile.title || 'Rising Legend'}</p>
              <He>כל הכבוד! פתחת את העולם.</He>
              <div className="victory-stats">
                <span><b>{save.xp}</b> XP</span>
                <span><b>{levelOf(save.xp)}</b> Level</span>
                <span><b>{save.badges.length}</b> Badges</span>
                <span><b>{save.stats.correct}</b> Challenges</span>
              </div>
            </div>
          </div>
          <div className="card-wrap"><IdentityCard ref={card} /></div>
          <div className="row-center">
            <Btn onClick={() => window.print()}><Icon name="print" size={18} /> Print card</Btn>
            <Btn variant="purple" onClick={() => card.current && downloadSvgAsPng(card.current, 'my-english-identity.png')}><Icon name="download" size={18} /> Save image</Btn>
            <Btn variant="ghost" onClick={onStats}><Icon name="stats" size={18} /> My Stats</Btn>
            <Btn variant="teal" onClick={onMap}><Icon name="map" size={18} /> Keep exploring</Btn>
          </div>
        </div>
      )}
    </div>
  );
}
