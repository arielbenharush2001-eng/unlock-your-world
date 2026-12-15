import { useState } from 'react';
import { ACTIVITIES } from '../data/activities';
import { useGame } from '../state/GameContext';
import type { Mode } from '../state/types';
import { ActivityIcon, Icon, KindGlyph } from './Icons';
import { Modal, Speak, He, Btn } from './ui';
import { sentence } from '../engine/grammar';

/** Hebrew in titles only outside Legend mode. */
function useHeTitle() {
  const { save } = useGame();
  return (en: string, he: string) => (save.mode === 'legend' ? en : `${en}  •  ${he}`);
}

export function VocabPanel({ onClose }: { onClose: () => void }) {
  const heTitle = useHeTitle();
  return (
    <Modal title={heTitle('Vocabulary', 'אוצר מילים')} onClose={onClose} wide>
      <div className="vocab-grid">
        {ACTIVITIES.map((a) => (
          <div className="vocab-card" key={a.id} style={{ ['--c' as string]: a.color }}>
            <ActivityIcon id={a.id} size={46} />
            <div className="vocab-main">
              <div className="vocab-word"><Speak text={a.base} size="sm" /> <b lang="en">{a.base}</b></div>
              <He force>{a.he}</He>
              <div className="vocab-ex">
                {a.canOk && <span><Speak text={sentence('can', a.id)} size="sm" /> {sentence('can', a.id)}</span>}
                <span><Speak text={sentence('like', a.id)} size="sm" /> {sentence('like', a.id)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}

const ROWS: { en: string; he: string; ex: string; glyph?: 'can' | 'cant' | 'like' | 'dontlike' }[] = [
  { en: 'I can …', he: 'אני יכול/ה …', ex: 'I can swim.', glyph: 'can' },
  { en: "I can't …", he: 'אני לא יכול/ה …', ex: "I can't cook.", glyph: 'cant' },
  { en: 'Can you …?', he: 'את/ה יכול/ה …?', ex: 'Can you dance?' },
  { en: "Yes, I can. / No, I can't.", he: 'כן, אני יכול/ה. / לא, אני לא יכול/ה.', ex: "Yes, I can. No, I can't." },
  { en: 'I like …', he: 'אני אוהב/ת …', ex: 'I like music.', glyph: 'like' },
  { en: "I don't like …", he: 'אני לא אוהב/ת …', ex: "I don't like running.", glyph: 'dontlike' },
  { en: 'Do you like …?', he: 'את/ה אוהב/ת …?', ex: 'Do you like movies?' },
  { en: "Yes, I do. / No, I don't.", he: 'כן. / לא.', ex: "Yes, I do. No, I don't." },
];

export function GrammarPanel({ onClose }: { onClose: () => void }) {
  const heTitle = useHeTitle();
  return (
    <Modal title={heTitle('Sentence Builder Guide', 'מבנה משפט')} onClose={onClose} wide>
      <div className="grammar-rules">
        <div className="rule"><b>can</b> + verb → I can <u>swim</u>. <He force>אחרי can — פועל רגיל</He></div>
        <div className="rule"><b>like</b> + -ing / thing → I like <u>swimming</u>. I like <u>music</u>. <He force>אחרי like — ing או שם של דבר</He></div>
        <div className="rule"><b>Name</b> + likes / doesn’t like → Maya <u>likes</u> music. <He force>כשמדברים על מישהו אחר — likes</He></div>
      </div>
      <table className="grammar-table">
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.en}>
              <td className="g-glyph">{r.glyph && <KindGlyph kind={r.glyph} size={20} />}</td>
              <td lang="en"><b>{r.en}</b></td>
              <td><He force>{r.he}</He></td>
              <td className="g-ex" lang="en"><Speak text={r.ex} size="sm" /> {r.ex}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3 className="g-sub">Like ≠ Can</h3>
      <p className="g-note"><He force>לאהוב משהו ≠ לדעת לעשות אותו</He></p>
      <ul className="g-combos">
        {["I like singing, but I can't sing.", "I can swim, but I don't like swimming.", 'I like basketball, and I can play basketball.'].map((s) => (
          <li key={s}><Speak text={s} size="sm" /> <span lang="en">{s}</span></li>
        ))}
      </ul>
    </Modal>
  );
}

export const MODE_INFO: Record<Mode, { name: string; tag: string; he: string; color: string; icon: string; feats: string[] }> = {
  explorer: { name: 'EXPLORER', tag: 'Play with pictures & sound', he: 'משחקים עם תמונות, צלילים ועברית', color: '#1fd1b2', icon: 'speaker', feats: ['Pictures + audio', 'Hebrew support', 'Tap & drag'] },
  challenger: { name: 'CHALLENGER', tag: 'Build sentences & crack dialogues', he: 'בונים משפטים ופותרים שיחות', color: '#ff8a1f', icon: 'puzzle', feats: ['Sentence building', 'Short dialogues', 'Word banks'] },
  legend: { name: 'LEGEND', tag: 'Bug hunts, mysteries & writing — English only', he: 'באגים, תעלומות וכתיבה — רק באנגלית', color: '#9b5cff', icon: 'star', feats: ['English only', 'Bug hunts & trap tiles', 'Mysteries & writing'] },
};

export function ModeSwitch({ onClose }: { onClose: () => void }) {
  const heTitle = useHeTitle();
  const { save, setMode } = useGame();
  return (
    <Modal title={heTitle('Play style', 'סגנון משחק')} onClose={onClose}>
      <p className="muted">Switch any time. You keep all your XP, badges and missions.<br /><He force>אפשר להחליף בכל רגע — שום דבר לא נמחק</He></p>
      <div className="mode-list">
        {(Object.keys(MODE_INFO) as Mode[]).map((m) => (
          <button key={m} className={`mode-row ${save.mode === m ? 'on' : ''}`} style={{ ['--c' as string]: MODE_INFO[m].color }} onClick={() => { setMode(m); onClose(); }}>
            <Icon name={MODE_INFO[m].icon} size={26} color={MODE_INFO[m].color} />
            <span><b>{MODE_INFO[m].name}</b><small>{MODE_INFO[m].tag}</small></span>
            {save.mode === m && <Icon name="check" color={MODE_INFO[m].color} />}
          </button>
        ))}
      </div>
    </Modal>
  );
}

function Toggle({ label, he, on, onChange }: { label: string; he: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <span><b>{label}</b><He force>{he}</He></span>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden="true" />
    </label>
  );
}

export function SettingsPanel({ onClose, onEditCharacter, onRestart }: { onClose: () => void; onEditCharacter: () => void; onRestart: () => void }) {
  const heTitle = useHeTitle();
  const { save, update } = useGame();
  const [confirm, setConfirm] = useState(false);
  const set = (k: keyof typeof save.settings, v: boolean) => update((d) => ({ ...d, settings: { ...d.settings, [k]: v } }));
  return (
    <Modal title={heTitle('Settings', 'הגדרות')} onClose={onClose}>
      <div className="settings">
        <Toggle label="Mute sound & voice" he="השתקה" on={save.settings.muted} onChange={(v) => set('muted', v)} />
        <Toggle label="Reduce motion" he="פחות אנימציות" on={save.settings.reducedMotion} onChange={(v) => set('reducedMotion', v)} />
        {save.mode !== 'legend' && <Toggle label="Always show Hebrew" he="להציג תמיד עברית" on={save.settings.hebrew} onChange={(v) => set('hebrew', v)} />}
        <Toggle label="Read instructions aloud" he="הקראה אוטומטית" on={save.settings.autoRead} onChange={(v) => set('autoRead', v)} />
        <Toggle label="Slower voice" he="קול איטי יותר" on={save.settings.slowVoice} onChange={(v) => set('slowVoice', v)} />
      </div>
      <div className="row-center">
        <Btn variant="ghost" onClick={() => { onClose(); onEditCharacter(); }}><Icon name="user" size={18} /> Edit my character</Btn>
      </div>
      <div className="danger-zone">
        {!confirm ? (
          <Btn variant="ghost" onClick={() => setConfirm(true)}><Icon name="restart" size={18} /> New player / Restart</Btn>
        ) : (
          <div className="confirm">
            <p>This erases all progress on this computer. Ready for the next player?</p>
            <He force>כל ההתקדמות במחשב הזה תימחק. להתחיל שחקן חדש?</He>
            <div className="row-center">
              <Btn variant="orange" onClick={() => { onClose(); onRestart(); }}>Yes, restart</Btn>
              <Btn variant="ghost" onClick={() => setConfirm(false)}>Cancel</Btn>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
