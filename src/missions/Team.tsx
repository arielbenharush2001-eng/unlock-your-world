import { useMemo, useState } from 'react';
import { useGame } from '../state/GameContext';
import { ACT, type ActivityId } from '../data/activities';
import { NPCS, NPC } from '../data/characters';
import { ActivityIcon, KindGlyph } from '../components/Icons';
import { MissionFrame, MissionComplete } from '../components/MissionFrame';
import { TaskRunner } from '../components/tasks/TaskRunner';
import type { Task } from '../components/tasks/TaskView';
import { PersonCard } from '../components/PersonCard';
import { Avatar } from '../components/Avatar';
import { He } from '../components/ui';
import { makePerson, type Fact, type Person } from '../engine/people';
import { rng, newSeed, type Rng } from '../engine/random';
import { checkStatement, KIND_HE, type Structure } from '../engine/grammar';
import type { Mode } from '../state/types';
import { bugHunt } from '../engine/legend';

interface Scenario { id: string; title: string; he: string; story: string; icon: ActivityId; needs: ActivityId[] }

const SCENARIOS: Scenario[] = [
  { id: 'festival', title: 'Music Festival', he: 'פסטיבל מוזיקה', story: 'The festival starts tonight. The stage is empty!', icon: 'sing', needs: ['sing', 'dance', 'music'] },
  { id: 'island', title: 'Escape the Virtual Island', he: 'בריחה מהאי הווירטואלי', story: 'Your boat is broken. The island is sinking into the code.', icon: 'swim', needs: ['swim', 'run', 'cook'] },
  { id: 'tournament', title: 'Gaming Tournament', he: 'טורניר גיימינג', story: 'The final round is tomorrow. The other team never loses.', icon: 'games', needs: ['games', 'basketball', 'run'] },
  { id: 'movie', title: 'Make a Movie', he: 'לעשות סרט', story: 'You have 48 hours to make a movie. Action!', icon: 'movies', needs: ['draw', 'movies', 'dance', 'sing'] },
  { id: 'party', title: 'Surprise Party', he: 'מסיבת הפתעה', story: 'It’s Noa’s birthday. Shhh… it’s a secret.', icon: 'cook', needs: ['cook', 'dance', 'music', 'draw'] },
];

type Need = 'can' | 'like' | 'cant' | 'canlike' | 'likecant';

const needText = (n: Need, id: ActivityId) => {
  const a = ACT[id];
  switch (n) {
    case 'can': return { en: `We need someone who can ${a.base}. Who should join the team?`, he: `אנחנו צריכים מישהו שיכול ${a.he}. מי מצטרף?` };
    case 'like': return { en: `We need someone who likes ${a.noun}. Who should join?`, he: `אנחנו צריכים מישהו שאוהב ${a.heNoun}. מי מצטרף?` };
    case 'cant': return { en: `Safety check! Who can't ${a.base}? They need extra help.`, he: `בדיקת בטיחות! מי לא יכול ${a.he}?` };
    case 'canlike': return { en: `We need someone who can ${a.base} AND likes ${a.noun}.`, he: `צריך מישהו שגם יכול ${a.he} וגם אוהב ${a.heNoun}` };
    case 'likecant': return { en: `Who likes ${a.noun} but can't ${a.base}? Give them a free lesson!`, he: `מי אוהב ${a.heNoun} אבל לא יכול ${a.he}?` };
  }
};

function buildPeople(r: Rng, need: Need, id: ActivityId, n: number): { people: Person[]; correct: number } {
  const names = r.sample(NPCS.map((x) => x.name), n);
  const F = (kind: Fact['kind']): Fact => ({ kind, id });
  const sets: Record<Need, Fact[][]> = {
    can: [[F('can')], [F('cant')], [F('like'), F('cant')], []],
    like: [[F('like')], [F('dontlike')], [F('can'), F('dontlike')], []],
    cant: [[F('cant')], [F('can')], [F('can'), F('like')], []],
    canlike: [[F('can'), F('like')], [F('can'), F('dontlike')], [F('like'), F('cant')], [F('cant'), F('dontlike')]],
    likecant: [[F('like'), F('cant')], [F('can'), F('like')], [F('cant'), F('dontlike')], [F('can'), F('dontlike')]],
  };
  const chosenSets = sets[need].slice(0, n);
  const people = chosenSets.map((req, i) => makePerson(r, names[i], req, need === 'canlike' || need === 'likecant' ? 4 : 3, [id]));
  const order = r.shuffle(people.map((_, i) => i));
  return { people: order.map((i) => people[i]), correct: order.indexOf(0) };
}

function needsFor(mode: Mode, sc: Scenario, i: number, r: Rng): { need: Need; id: ActivityId } {
  const abil = sc.needs.filter((x) => ACT[x].canOk);
  if (mode === 'explorer') {
    const id = r.pick(abil);
    return { need: i === 2 ? 'like' : 'can', id: i === 2 ? r.pick(sc.needs) : id };
  }
  if (mode === 'challenger') {
    const pattern: Need[] = ['can', 'like', 'can', 'cant', 'like'];
    const need = pattern[i % pattern.length];
    return { need, id: need === 'like' ? r.pick(sc.needs) : r.pick(abil) };
  }
  const pattern: Need[] = ['canlike', 'likecant', 'canlike', 'canlike', 'likecant'];
  return { need: pattern[i % pattern.length], id: r.pick(abil) };
}

const STRUCTS: Record<Need, Structure[]> = { can: ['i_can'], like: ['i_like'], cant: ['i_cant'], canlike: ['i_can', 'i_like', 'combined'], likecant: ['i_like', 'i_cant', 'combined'] };

export default function Team({ onExit, onReplay }: { onExit: () => void; onReplay?: () => void }) {
  const { save, completeMission } = useGame();
  const mode = save.mode;
  const [seed] = useState(newSeed);
  const [recruits, setRecruits] = useState<Record<number, string>>({});
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);

  const { tasks, meta } = useMemo(() => {
    const r = rng(seed);
    const tasks: Task[] = [];
    const meta: { scenario: Scenario; who?: string }[] = [];
    SCENARIOS.forEach((sc, i) => {
      const { need, id } = needsFor(mode, sc, i, r);
      const n = mode === 'explorer' ? 3 : 4;
      const { people, correct } = buildPeople(r, need, id, n);
      const t = needText(need, id);
      const hintMap: Record<Need, string> = {
        can: `Look for: "I can ${ACT[id].base}."`,
        like: `Look for: "I like ${ACT[id].noun}."`,
        cant: `Look for: "I can't ${ACT[id].base}."`,
        canlike: `Find BOTH: "I can ${ACT[id].base}." + "I like ${ACT[id].noun}."`,
        likecant: `Find BOTH: "I like ${ACT[id].noun}." + "I can't ${ACT[id].base}."`,
      };
      const heHint = need === 'can' ? KIND_HE.can : need === 'like' ? KIND_HE.like : need === 'cant' ? KIND_HE.cant : 'Can = יכול/ה  •  Like = אוהב/ת';
      tasks.push({
        kind: 'choice', layout: 'people',
        practice: { s: STRUCTS[need], a: need === 'like' ? [] : [id], p: need === 'can' || need === 'cant' ? [] : [id], kind: 'choice' },
        prompt: { en: t.en, he: t.he, visual: <div className="need-visual"><ActivityIcon id={id} size={56} />{need !== 'like' && <KindGlyph kind={need === 'cant' || need === 'likecant' ? 'cant' : 'can'} size={34} />}{need !== 'can' && need !== 'cant' && <KindGlyph kind="like" size={34} />}</div> },
        options: people.map((p) => ({ label: `Recruit ${p.name}`, say: `${p.name}!`, visual: <PersonCard p={p} visual={mode === 'explorer'} /> })),
        correct: [correct],
        explain: need === 'canlike' || need === 'likecant' ? 'Check both: can AND like.' : `Read again: ${need === 'like' ? 'like' : 'can'} is not the same as ${need === 'like' ? 'can' : 'like'}.`,
        explainHe: heHint, hint: hintMap[need], hintHe: heHint,
      });
      meta.push({ scenario: sc, who: people[correct].name });
      // Legend: a bug hunt about the new recruit (two scenarios)
      if (mode === 'legend' && (i === 1 || i === 3)) {
        const who = people[correct].name;
        const k = need === 'likecant' ? 'cant' : i === 1 ? 'like' : 'can';
        tasks.push(bugHunt(r, k, id, who, { s: ['i_can', 'i_like'] }, `${who} joined the team! The system wrote four sentences about ${who}.`));
        meta.push({ scenario: sc });
      }
      // Legend: explain your choice in writing (one scenario)
      if (mode === 'legend' && i === 0) {
        const who = people[correct].name;
        tasks.push({
          kind: 'type', practice: { s: ['i_can', 'i_like'], kind: 'write' },
          prompt: { en: `Why ${who}? Write one sentence about ${who}.`, he: `למה ${who}? כתבו משפט אחד באנגלית`, small: `Use ${who}'s name. Example: ${who} can ${ACT[id].base}.` },
          check: (v) => checkStatement(v, { subject: who, id }),
          model: need === 'canlike' ? `${who} can ${ACT[id].base} and likes ${ACT[id].noun}.` : `${who} likes ${ACT[id].noun}, but ${who} can't ${ACT[id].base}.`,
          hint: `${who} can… / ${who} likes… (with a name: likes, doesn't like)`, hintHe: 'עם שם של מישהו: likes / doesn\'t like',
        });
        meta.push({ scenario: sc });
      }
    });
    return { tasks, meta };
  }, [seed, mode]);

  if (done) {
    const team = Object.values(recruits);
    return (
      <MissionFrame id="team" step={1} total={1} onExit={onExit}>
        <MissionComplete
          id="team"
          onMap={onExit}
          onReplay={onReplay}
          extra={
            <div className="team-row">
              {team.map((n, i) => NPC[n] && (
                <div className="team-member" key={i}><Avatar cfg={NPC[n].avatar} size={64} mood="happy" /><span>{n}</span></div>
              ))}
            </div>
          }
        />
      </MissionFrame>
    );
  }

  return (
    <MissionFrame id="team" step={progress} total={tasks.length} onExit={onExit}>
      <TaskRunner
        tasks={tasks}
        mode={mode}
        onProgress={setProgress}
        onAnswer={(_t, _v, idx) => { const w = meta[idx]?.who; if (w) setRecruits((r) => ({ ...r, [idx]: w })); }}
        onDone={() => { completeMission('team'); setDone(true); }}
        wrap={(view, idx) => {
          const sc = meta[idx].scenario;
          return (
            <>
              <div className="scenario-banner">
                <ActivityIcon id={sc.icon} size={34} />
                <div>
                  <div className="scenario-title">{sc.title} <He>{sc.he}</He></div>
                  <div className="scenario-story">{sc.story}</div>
                </div>
                <div className="recruit-strip" aria-label="Your recruits">
                  {Object.values(recruits).map((n, i) => NPC[n] && <Avatar key={i} cfg={NPC[n].avatar} size={36} />)}
                </div>
              </div>
              {view}
            </>
          );
        }}
      />
    </MissionFrame>
  );
}
