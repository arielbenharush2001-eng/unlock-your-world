import { useState } from 'react';
import { useGame } from '../state/GameContext';
import { Avatar } from '../components/Avatar';
import { Btn, He } from '../components/ui';
import { Icon } from '../components/Icons';
import { AVATARS, COLORS, ACCESSORIES } from '../data/collectibles';
import type { AvatarConfig } from '../state/types';
import { sfx } from '../audio/sfx';

const A = ['Neon', 'Cyber', 'Shadow', 'Turbo', 'Pixel', 'Laser', 'Cosmic', 'Glitch', 'Hyper', 'Silent', 'Rocket', 'Midnight'];
const N = ['Fox', 'Ninja', 'Wolf', 'Tiger', 'Falcon', 'Ghost', 'Phoenix', 'Shark', 'Panda', 'Dragon', 'Comet', 'Viper'];
const randomName = () => `${A[Math.floor(Math.random() * A.length)]}${N[Math.floor(Math.random() * N.length)]}${Math.floor(Math.random() * 90 + 10)}`;

export default function CreateCharacter({ onDone, editing }: { onDone: () => void; editing: boolean }) {
  const { save, update } = useGame();
  const [name, setName] = useState(save.nickname || '');
  const [cfg, setCfg] = useState<AvatarConfig>(save.avatar);
  const owned = (key: string) => save.collectibles.includes(key);

  const finish = () => {
    update((d) => ({ ...d, nickname: name.trim().slice(0, 16) || randomName(), avatar: cfg, started: true }));
    sfx('unlock');
    onDone();
  };

  return (
    <div className="create">
      <div className="create-head">
        <h1 className="h-title">{editing ? 'EDIT YOUR CHARACTER' : 'CREATE YOUR CHARACTER'}</h1>
        <He>צרו דמות. אל תכתבו את השם המלא האמיתי — כינוי בלבד</He>
      </div>
      <div className="create-body">
        <div className="create-preview">
          <div className="preview-ring"><Avatar cfg={cfg} size={190} mood="happy" /></div>
          <div className="preview-name">{name || 'Your nickname'}</div>
        </div>
        <div className="create-controls">
          <label className="field">
            <span className="field-label">NICKNAME</span>
            <div className="type-row">
              <input className="type-input" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} placeholder="Gamer name" aria-label="Nickname" />
              <button className="icon-btn" onClick={() => { sfx('glitch'); setName(randomName()); }} title="Random nickname" aria-label="Random nickname"><Icon name="shuffle" /></button>
            </div>
          </label>

          <div className="field">
            <span className="field-label">CHARACTER</span>
            <div className="pick-row">
              {AVATARS.filter((a) => !a.secret || save.eggs.includes('satellite')).map((a) => {
                const locked = save.xp < a.xp;
                return (
                  <button key={a.id} className={`pick ${cfg.base === a.id ? 'on' : ''}`} disabled={locked} onClick={() => { sfx('click'); setCfg({ ...cfg, base: a.id }); }} aria-label={locked ? `${a.name} — locked, needs ${a.xp} XP` : a.name} title={a.name}>
                    <Avatar cfg={{ ...cfg, base: a.id, acc: 'none' }} size={58} />
                    {locked && <span className="pick-lock"><Icon name="lock" size={16} /> {a.xp} XP</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field">
            <span className="field-label">COLOR</span>
            <div className="pick-row">
              {COLORS.map((c) => {
                const locked = !c.free && !owned('color_' + c.id);
                return (
                  <button key={c.id} className={`swatch ${cfg.color === c.hex ? 'on' : ''}`} style={{ background: locked ? '#20233a' : c.hex }} disabled={locked} onClick={() => { sfx('click'); setCfg({ ...cfg, color: c.hex }); }} aria-label={locked ? `${c.name} — find it in a mystery box` : c.name} title={locked ? 'Mystery box reward' : c.name}>
                    {locked && <Icon name="lock" size={14} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field">
            <span className="field-label">GEAR</span>
            <div className="pick-row">
              {ACCESSORIES.map((a) => {
                const locked = !a.free && !owned('acc_' + a.id);
                return (
                  <button key={a.id} className={`pick small ${cfg.acc === a.id ? 'on' : ''}`} disabled={locked} onClick={() => { sfx('click'); setCfg({ ...cfg, acc: a.id }); }} aria-label={locked ? `${a.name} — find it in a mystery box` : a.name} title={a.name}>
                    {a.id === 'none' ? <span className="none-x">∅</span> : <Avatar cfg={{ ...cfg, acc: a.id }} size={44} />}
                    {locked && <span className="pick-lock"><Icon name="lock" size={14} /></span>}
                  </button>
                );
              })}
            </div>
            <p className="tiny muted">Locked items hide in mystery boxes. Complete missions to earn them.</p>
          </div>
        </div>
      </div>
      <div className="row-center">
        <Btn big onClick={finish}>{editing ? 'Save' : 'Next'} <Icon name="next" size={18} /></Btn>
      </div>
    </div>
  );
}
