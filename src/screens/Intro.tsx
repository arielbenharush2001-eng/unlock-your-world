import { useEffect, useState } from 'react';
import { useGame } from '../state/GameContext';
import { Avatar } from '../components/Avatar';
import { Btn, He } from '../components/ui';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

const LINES = ['EVERYONE IS GOOD AT SOMETHING.', 'EVERYONE LIKES DIFFERENT THINGS.', 'WHAT ABOUT YOU?'];

export default function Intro({ onStart, onContinue, onNewPlayer }: { onStart: () => void; onContinue: () => void; onNewPlayer: () => void }) {
  const { save } = useGame();
  const [shown, setShown] = useState(0);
  const reduce = save.settings.reducedMotion;
  useEffect(() => {
    if (reduce) { setShown(LINES.length + 1); return; }
    const ts = [700, 2100, 3500, 4700].map((ms, i) => setTimeout(() => setShown(i + 1), ms));
    return () => ts.forEach(clearTimeout);
  }, [reduce]);

  return (
    <div className="intro" onClick={() => shown < LINES.length + 1 && setShown(LINES.length + 1)}>
      <div className="intro-grid" aria-hidden="true" />
      <div className="intro-lines">
        {LINES.map((l, i) => (
          <div key={l} className={`intro-line ${shown > i ? 'in' : ''} ${i === 2 ? 'accent' : ''}`}>{l}</div>
        ))}
        <div className={`intro-he ${shown > 2 ? 'in' : ''}`}>
          <He force>כל אחד טוב במשהו. כל אחד אוהב דברים אחרים. ומה איתך?</He>
        </div>
      </div>
      <div className={`intro-logo ${shown > LINES.length ? 'in' : ''}`}>
        <h1 className="title glitch-text" data-text="UNLOCK YOUR WORLD">UNLOCK YOUR WORLD</h1>
        <p className="tagline">Your choices. Your skills. Your rules.</p>
        <div className="row-center">
          {save.started ? (
            <>
              <Btn big onClick={() => { sfx('unlock'); onContinue(); }}>
                <Avatar cfg={save.avatar} size={34} /> Continue as {save.nickname || 'Player'}
              </Btn>
              <Btn variant="ghost" onClick={onNewPlayer}>New player</Btn>
            </>
          ) : (
            <Btn big onClick={() => { sfx('unlock'); speak('Everyone is good at something. Everyone likes different things. What about you?'); onStart(); }}>
              PRESS START
            </Btn>
          )}
        </div>
        <p className="tiny muted">No sign-up. Progress is saved only on this computer.</p>
      </div>
      {shown <= LINES.length && <div className="skip-hint">tap to skip</div>}
    </div>
  );
}
