import { useRef, useState } from 'react';
import { useGame, levelOf } from '../state/GameContext';
import { ACHIEVEMENTS } from '../data/achievements';
import { ACTIVITIES, ABILITY_IDS } from '../data/activities';
import { MISSIONS } from '../data/missions';
import { RELICS, ACCESSORIES, COLORS } from '../data/collectibles';
import { STRUCTURE_LABEL, type Structure } from '../engine/grammar';
import { ActivityIcon, Icon } from '../components/Icons';
import { Avatar } from '../components/Avatar';
import { Btn, He, ProgressBar } from '../components/ui';
import { IdentityCard, downloadSvgAsPng } from '../components/IdentityCard';
import { MODE_INFO } from '../components/Panels';

const STRUCTS = Object.keys(STRUCTURE_LABEL) as Structure[];

export default function Stats({ onBack }: { onBack: () => void }) {
  const { save } = useGame();
  const [tab, setTab] = useState<'me' | 'teacher'>('me');
  const card = useRef<SVGSVGElement>(null);
  const st = save.stats;
  const missionsDone = MISSIONS.filter((m) => save.missions[m.id]?.done);
  const maxStruct = Math.max(1, ...STRUCTS.map((s) => st.structures[s] ?? 0));

  return (
    <div className="stats">
      <div className="stats-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back to map"><Icon name="back" /></button>
        <h1 className="h-title">MY STATS</h1>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'me'} className={tab === 'me' ? 'on' : ''} onClick={() => setTab('me')}>Me</button>
          <button role="tab" aria-selected={tab === 'teacher'} className={tab === 'teacher' ? 'on' : ''} onClick={() => setTab('teacher')}>Teacher summary</button>
        </div>
      </div>
      <He>הנתונים פרטיים ונשמרים רק במחשב הזה</He>

      {tab === 'me' && (
        <>
          <div className="stat-tiles">
            <div className="stat-tile"><span className="big-num">{missionsDone.length}<small>/6</small></span><span>Missions</span></div>
            <div className="stat-tile"><span className="big-num">{save.xp}</span><span>XP • Level {levelOf(save.xp)}</span></div>
            <div className="stat-tile"><span className="big-num">{save.badges.length}<small>/{ACHIEVEMENTS.length}</small></span><span>Badges</span></div>
            <div className="stat-tile"><span className="big-num">{st.built + st.written}</span><span>Sentences built</span></div>
          </div>

          <section className="panel">
            <h2 className="panel-title">ENGLISH IDENTITY CARD</h2>
            <div className="card-wrap"><IdentityCard ref={card} /></div>
            <div className="row-center no-print">
              <Btn onClick={() => window.print()}><Icon name="print" size={18} /> Print</Btn>
              <Btn variant="purple" onClick={() => card.current && downloadSvgAsPng(card.current, `english-identity-${(save.nickname || 'player').replace(/\W+/g, '')}.png`)}><Icon name="download" size={18} /> Save image</Btn>
            </div>
          </section>

          <section className="panel">
            <h2 className="panel-title">ACHIEVEMENTS</h2>
            <div className="badge-grid">
              {ACHIEVEMENTS.map((a) => {
                const got = save.badges.includes(a.id);
                return (
                  <div key={a.id} className={`badge ${got ? 'got' : ''}`} title={a.desc}>
                    <span className="badge-icon">{got || !a.secret ? a.icon : '❔'}</span>
                    <b>{got || !a.secret ? a.name : 'Secret'}</b>
                    <small>{got || !a.secret ? a.desc : 'Explore to find it.'}</small>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <h2 className="panel-title">VOCABULARY PRACTICED</h2>
            <div className="skill-row">
              <span className="small-cap">ABILITIES (can / can’t)</span>
              <div className="chip-row">
                {ABILITY_IDS.map((id) => (
                  <span key={id} className={`vchip ${st.abilities.includes(id) ? 'on' : ''}`}><ActivityIcon id={id} size={20} glow={false} /> {ACTIVITIES.find((a) => a.id === id)!.base}</span>
                ))}
              </div>
            </div>
            <div className="skill-row">
              <span className="small-cap">PREFERENCES (like / don’t like)</span>
              <div className="chip-row">
                {ACTIVITIES.map((a) => (
                  <span key={a.id} className={`vchip ${st.prefs.includes(a.id) ? 'on' : ''}`}><ActivityIcon id={a.id} size={20} glow={false} /> {a.noun}</span>
                ))}
              </div>
            </div>
            <div className="skill-row">
              <span className="small-cap">SENTENCE POWER</span>
              <div className="struct-bars">
                {STRUCTS.map((s) => (
                  <div className="struct" key={s}>
                    <span lang="en">{STRUCTURE_LABEL[s]}</span>
                    <ProgressBar value={st.structures[s] ?? 0} max={maxStruct} />
                    <b>{st.structures[s] ?? 0}</b>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <h2 className="panel-title">COLLECTION</h2>
            <div className="collection">
              {RELICS.map((r) => {
                const got = save.collectibles.includes(r.id);
                return (
                  <div key={r.id} className={`relic ${got ? 'got' : ''}`} title={got ? r.desc : 'Not found yet'}>
                    <ActivityIcon id={r.icon} size={36} color={got ? '#ffd23f' : '#3a3e5c'} glow={got} />
                    <small>{got ? r.name : '???'}</small>
                  </div>
                );
              })}
              {ACCESSORIES.filter((a) => !a.free).map((a) => {
                const got = save.collectibles.includes('acc_' + a.id);
                return (
                  <div key={a.id} className={`relic ${got ? 'got' : ''}`}>
                    {got ? <Avatar cfg={{ ...save.avatar, acc: a.id }} size={40} /> : <Icon name="lock" size={28} color="#3a3e5c" />}
                    <small>{got ? a.name : '???'}</small>
                  </div>
                );
              })}
              {COLORS.filter((c) => !c.free).map((c) => {
                const got = save.collectibles.includes('color_' + c.id);
                return (
                  <div key={c.id} className={`relic ${got ? 'got' : ''}`}>
                    <span className="swatch static" style={{ background: got ? c.hex : '#20233a' }} />
                    <small>{got ? c.name : '???'}</small>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {tab === 'teacher' && (
        <section className="panel teacher">
          <h2 className="panel-title">TEACHER SUMMARY — {save.nickname || 'Player'}</h2>
          <p className="muted">Private summary for this computer only. No comparison with other students.</p>
          <table className="t-table">
            <thead><tr><th>Mission</th><th>Status</th><th>Play styles used</th><th>Times played</th></tr></thead>
            <tbody>
              {MISSIONS.map((m) => {
                const r = save.missions[m.id];
                return (
                  <tr key={m.id}>
                    <td>{m.num}. {m.title}</td>
                    <td>{r?.done ? '✓ Complete' : '—'}</td>
                    <td>{r?.modes.map((x) => MODE_INFO[x].name).join(', ') || '—'}</td>
                    <td>{r?.plays ?? 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <table className="t-table">
            <thead><tr><th>Language structure</th><th>Times practiced</th></tr></thead>
            <tbody>
              {STRUCTS.map((s) => <tr key={s}><td>{STRUCTURE_LABEL[s]}</td><td>{st.structures[s] ?? 0}</td></tr>)}
            </tbody>
          </table>
          <ul className="t-list">
            <li>Current play style: <b>{MODE_INFO[save.mode].name}</b> (tried: {save.modesTried.map((m) => MODE_INFO[m].name).join(', ') || '—'})</li>
            <li>Challenges solved: <b>{st.correct}</b> (first try: {st.firstTry})</li>
            <li>Sentences built with tiles: <b>{st.built}</b> • Sentences written independently: <b>{st.written}</b></li>
            <li>Ability words practiced: <b>{st.abilities.length}/{ABILITY_IDS.length}</b> • Preference words practiced: <b>{st.prefs.length}/{ACTIVITIES.length}</b></li>
            <li>Skipped and came back later: <b>{st.comebacks}</b> times • Extra tries (persistence): <b>{st.wrong}</b></li>
          </ul>
          <div className="row-center no-print"><Btn onClick={() => window.print()}><Icon name="print" size={18} /> Print summary</Btn></div>
        </section>
      )}
    </div>
  );
}
