import { Avatar } from './Avatar';
import { ActivityIcon, KindGlyph } from './Icons';
import { Speak } from './ui';
import { NPC } from '../data/characters';
import { factText, type Person } from '../engine/people';

/** A character profile. Explorer sees pictures first; other modes read sentences. */
export function PersonCard({ p, visual, third = false, compact = false }: { p: Person; visual: boolean; third?: boolean; compact?: boolean }) {
  const npc = NPC[p.name];
  const subject = third ? p.name : 'I';
  const all = p.facts.map((f) => factText(f, subject)).join(' ');
  return (
    <div className={`person ${compact ? 'compact' : ''}`} style={{ ['--c' as string]: npc?.avatar.color ?? '#22e3ff' }}>
      <div className="person-head">
        {npc && <Avatar cfg={npc.avatar} size={compact ? 48 : 64} />}
        <span className="person-name">{p.name}</span>
        <Speak text={`${p.name}. ${all}`} size="sm" label={`Listen to ${p.name}`} />
      </div>
      <ul className="person-facts">
        {p.facts.map((f, i) => (
          <li key={i} className={visual ? 'visual' : ''}>
            {visual && (
              <span className="fact-icons">
                <ActivityIcon id={f.id} size={26} />
                <KindGlyph kind={f.kind} size={18} />
              </span>
            )}
            <span lang="en">{factText(f, subject)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
