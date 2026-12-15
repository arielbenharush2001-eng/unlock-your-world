import { useEffect, useState } from 'react';
import { useGame } from './state/GameContext';
import type { MissionId } from './state/types';
import { TopBar, Toasts } from './components/TopBar';
import Intro from './screens/Intro';
import CreateCharacter from './screens/CreateCharacter';
import ModeSelect from './screens/ModeSelect';
import WorldMap from './screens/WorldMap';
import Stats from './screens/Stats';
import Victory from './screens/Victory';
import Identity from './missions/Identity';
import Team from './missions/Team';
import Glitch from './missions/Glitch';
import WouldYouRather from './missions/WouldYouRather';
import GroupChat from './missions/GroupChat';
import Escape from './missions/Escape';
import { stopSpeaking } from './audio/speech';

type Screen =
  | { s: 'intro' }
  | { s: 'create'; editing: boolean }
  | { s: 'mode' }
  | { s: 'map' }
  | { s: 'stats' }
  | { s: 'victory' }
  | { s: 'mission'; id: MissionId; run: number };

let runCounter = 0;

export default function App() {
  const { save, reset } = useGame();
  const [screen, setScreen] = useState<Screen>({ s: 'intro' });
  const go = (s: Screen) => {
    stopSpeaking();
    setScreen(s);
    window.scrollTo({ top: 0 });
  };
  const toMap = () => go({ s: 'map' });

  useEffect(() => {
    document.title = screen.s === 'mission' ? `Mission • Unlock Your World` : 'Unlock Your World';
  }, [screen]);

  const restart = () => { reset(); go({ s: 'intro' }); };
  const showBar = !['intro', 'create', 'mode'].includes(screen.s) || (screen.s === 'create' && screen.editing);

  let body: JSX.Element;
  switch (screen.s) {
    case 'intro':
      body = <Intro onStart={() => go({ s: 'create', editing: false })} onContinue={toMap} onNewPlayer={restart} />;
      break;
    case 'create':
      body = <CreateCharacter editing={screen.editing} onDone={() => go(screen.editing ? { s: 'map' } : { s: 'mode' })} />;
      break;
    case 'mode':
      body = <ModeSelect onDone={toMap} />;
      break;
    case 'map':
      body = <WorldMap onPlay={(id) => go({ s: 'mission', id, run: ++runCounter })} />;
      break;
    case 'stats':
      body = <Stats onBack={toMap} />;
      break;
    case 'victory':
      body = <Victory onMap={toMap} onStats={() => go({ s: 'stats' })} />;
      break;
    case 'mission': {
      const k = `${screen.id}-${screen.run}`;
      body =
        screen.id === 'identity' ? <Identity key={k} onExit={toMap} onReplay={() => go({ s: 'mission', id: screen.id, run: ++runCounter })} /> :
        screen.id === 'team' ? <Team key={k} onExit={toMap} onReplay={() => go({ s: 'mission', id: screen.id, run: ++runCounter })} /> :
        screen.id === 'glitch' ? <Glitch key={k} onExit={toMap} onReplay={() => go({ s: 'mission', id: screen.id, run: ++runCounter })} /> :
        screen.id === 'wyr' ? <WouldYouRather key={k} onExit={toMap} onReplay={() => go({ s: 'mission', id: screen.id, run: ++runCounter })} /> :
        screen.id === 'chat' ? <GroupChat key={k} onExit={toMap} onReplay={() => go({ s: 'mission', id: screen.id, run: ++runCounter })} /> :
        <Escape key={k} onExit={toMap} onReplay={() => go({ s: 'mission', id: screen.id, run: ++runCounter })} onVictory={() => go({ s: 'victory' })} />;
      break;
    }
  }

  return (
    <div className={`app mode-${save.mode}`}>
      <div className="bg-fx" aria-hidden="true" />
      {showBar && (
        <TopBar
          onStats={() => go({ s: 'stats' })}
          onMap={toMap}
          onEditCharacter={() => go({ s: 'create', editing: true })}
          onRestart={restart}
        />
      )}
      <main className="main">{body}</main>
      <Toasts />
    </div>
  );
}
