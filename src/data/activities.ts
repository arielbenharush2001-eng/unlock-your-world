// ─────────────────────────────────────────────────────────────
// CORE VOCABULARY
// To add a new activity: copy one block below and change the words.
// "noun"  → used after like:  "I like ___."      (I like swimming.)
// "base"  → used after can:   "I can ___."       (I can swim.)
// canOk   → false if "I can ___" sounds strange (e.g. "I can watch movies").
// ─────────────────────────────────────────────────────────────

export type ActivityId =
  | 'games'
  | 'basketball'
  | 'music'
  | 'dance'
  | 'sing'
  | 'swim'
  | 'cook'
  | 'draw'
  | 'run'
  | 'movies';

export interface Activity {
  id: ActivityId;
  base: string; // play video games
  noun: string; // video games
  he: string; // Hebrew verb phrase
  heNoun: string; // Hebrew noun
  label: string; // short card label
  canOk: boolean;
  /** extra accepted forms after "like" (lower case) */
  likeForms: string[];
  /** extra accepted forms after "can" (lower case) */
  canForms: string[];
  /** fun titles for the nickname generator */
  titles: string[];
  color: string;
}

export const ACTIVITIES: Activity[] = [
  {
    id: 'games', base: 'play video games', noun: 'video games', label: 'Video games',
    he: 'לשחק במשחקי וידאו', heNoun: 'משחקי וידאו', canOk: true,
    likeForms: ['video games', 'playing video games', 'to play video games', 'games', 'gaming', 'playing games', 'computer games', 'playing computer games'],
    canForms: ['play video games', 'play games', 'play computer games'],
    titles: ['The Gaming Legend', 'The Pixel Boss', 'The Final Boss'], color: '#22e3ff',
  },
  {
    id: 'basketball', base: 'play basketball', noun: 'basketball', label: 'Basketball',
    he: 'לשחק כדורסל', heNoun: 'כדורסל', canOk: true,
    likeForms: ['basketball', 'playing basketball', 'to play basketball'],
    canForms: ['play basketball'],
    titles: ['The Slam Dunk Machine', 'The Court Legend', 'The Three-Point Ninja'], color: '#ff8a1f',
  },
  {
    id: 'music', base: 'listen to music', noun: 'music', label: 'Music',
    he: 'להקשיב למוזיקה', heNoun: 'מוזיקה', canOk: false,
    likeForms: ['music', 'listening to music', 'to listen to music'],
    canForms: ['listen to music'],
    titles: ['The Beat Hunter', 'The Bass Master', 'The Playlist King'], color: '#9b5cff',
  },
  {
    id: 'dance', base: 'dance', noun: 'dancing', label: 'Dancing',
    he: 'לרקוד', heNoun: 'ריקוד', canOk: true,
    likeForms: ['dancing', 'to dance', 'dance'],
    canForms: ['dance'],
    titles: ['The Dancing Ninja', 'The Moonwalk Master', 'The Groove Machine'], color: '#ff4fd8',
  },
  {
    id: 'sing', base: 'sing', noun: 'singing', label: 'Singing',
    he: 'לשיר', heNoun: 'שירה', canOk: true,
    likeForms: ['singing', 'to sing'],
    canForms: ['sing'],
    titles: ['The Mic Dropper', 'The Shower Superstar', 'The Golden Voice'], color: '#ffd23f',
  },
  {
    id: 'swim', base: 'swim', noun: 'swimming', label: 'Swimming',
    he: 'לשחות', heNoun: 'שחייה', canOk: true,
    likeForms: ['swimming', 'to swim'],
    canForms: ['swim'],
    titles: ['The Human Dolphin', 'The Wave Rider', 'The Deep Sea Agent'], color: '#1fd1b2',
  },
  {
    id: 'cook', base: 'cook', noun: 'cooking', label: 'Cooking',
    he: 'לבשל', heNoun: 'בישול', canOk: true,
    likeForms: ['cooking', 'to cook'],
    canForms: ['cook'],
    titles: ['The Kitchen Boss', 'The Pizza Wizard', 'The Spicy Chef'], color: '#ff6b4a',
  },
  {
    id: 'draw', base: 'draw', noun: 'drawing', label: 'Drawing',
    he: 'לצייר', heNoun: 'ציור', canOk: true,
    likeForms: ['drawing', 'to draw'],
    canForms: ['draw'],
    titles: ['The Silent Artist', 'The Sketch Master', 'The Neon Painter'], color: '#7cff6b',
  },
  {
    id: 'run', base: 'run', noun: 'running', label: 'Running',
    he: 'לרוץ', heNoun: 'ריצה', canOk: true,
    likeForms: ['running', 'to run'],
    canForms: ['run'],
    titles: ['The Speed Demon', 'The Lightning Legs', 'The Unstoppable Runner'], color: '#3d8bff',
  },
  {
    id: 'movies', base: 'watch movies', noun: 'movies', label: 'Movies',
    he: 'לצפות בסרטים', heNoun: 'סרטים', canOk: false,
    likeForms: ['movies', 'watching movies', 'to watch movies', 'films', 'watching films', 'movie'],
    canForms: ['watch movies', 'watch films'],
    titles: ['The Movie Critic', 'The Popcorn Legend', 'The Midnight Director'], color: '#ff3d6e',
  },
];

export const ACT: Record<ActivityId, Activity> = Object.fromEntries(
  ACTIVITIES.map((a) => [a.id, a]),
) as Record<ActivityId, Activity>;

export const ABILITY_IDS = ACTIVITIES.filter((a) => a.canOk).map((a) => a.id);
export const ALL_IDS = ACTIVITIES.map((a) => a.id);
