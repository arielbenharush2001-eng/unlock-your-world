import type { MissionId } from '../state/types';

export interface MissionMeta {
  id: MissionId;
  num: number;
  title: string;
  zone: string;
  story: string;
  storyHe: string;
  color: string;
  glyph: string;
  x: number; // map position (%)
  y: number;
  doneLine: string;
  doneLineHe: string;
}

export const MISSIONS: MissionMeta[] = [
  {
    id: 'identity', num: 1, title: 'Build Your Identity', zone: 'Avatar Lab', color: '#22e3ff', glyph: '🧬', x: 18, y: 30,
    story: 'The world does not know who you are yet. Choose what you like and what you can do. Create your profile.',
    storyHe: 'העולם עוד לא מכיר אותך. בחרו מה אתם אוהבים ומה אתם יכולים לעשות, וצרו פרופיל.',
    doneLine: 'Identity uploaded. The world knows your name now.', doneLineHe: 'הזהות שלך הועלתה למערכת.',
  },
  {
    id: 'team', num: 2, title: 'The Impossible Team', zone: 'Recruit HQ', color: '#ff8a1f', glyph: '🤝', x: 45, y: 18,
    story: 'Five secret missions. Five teams to build. Read the profiles and recruit the right people.',
    storyHe: 'חמש משימות סודיות. קראו את הפרופילים ובחרו את האנשים הנכונים לצוות.',
    doneLine: 'Every team is ready. You are a natural leader.', doneLineHe: 'כל הצוותים מוכנים. יש לך כישרון להוביל.',
  },
  {
    id: 'glitch', num: 3, title: 'The Glitch', zone: 'Data Core', color: '#9b5cff', glyph: '👾', x: 76, y: 28,
    story: 'A glitch broke the profiles. Words are mixed up and facts are wrong. Become a digital detective and repair the system.',
    storyHe: 'תקלה הרסה את הפרופילים. מילים התבלבלו ועובדות השתבשו. תהיו בלשים דיגיטליים ותתקנו את המערכת.',
    doneLine: 'System repaired. The Data Core is glowing again.', doneLineHe: 'המערכת תוקנה.',
  },
  {
    id: 'wyr', num: 4, title: 'Would You Rather?', zone: 'Choice Arena', color: '#ff4fd8', glyph: '⚡', x: 22, y: 70,
    story: 'Impossible choices. No wrong answers. Pick fast, then say it in English.',
    storyHe: 'בחירות בלתי אפשריות. אין תשובה לא נכונה. בחרו, ואז תגידו את זה באנגלית.',
    doneLine: 'Bold choices. The Arena respects you.', doneLineHe: 'בחירות אמיצות!',
  },
  {
    id: 'chat', num: 5, title: 'The Group Chat', zone: 'Signal Tower', color: '#1fd1b2', glyph: '💬', x: 52, y: 58,
    story: 'Your phone is buzzing. A group chat is waiting for you. Answer the messages and make plans.',
    storyHe: 'הטלפון רוטט. קבוצת צ׳אט מחכה לך. ענו להודעות ותכננו תוכניות.',
    doneLine: 'Chat complete. New friends unlocked.', doneLineHe: 'הצ׳אט הסתיים. חברים חדשים!',
  },
  {
    id: 'escape', num: 6, title: 'Escape the System', zone: 'The Exit Portal', color: '#ffd23f', glyph: '🔑', x: 80, y: 74,
    story: 'The virtual world is crashing. Find four digital keys to open the exit. Take your time — no timer.',
    storyHe: 'העולם הווירטואלי קורס. מצאו ארבעה מפתחות דיגיטליים כדי לפתוח את היציאה. אין שעון — קחו את הזמן.',
    doneLine: 'You escaped the system. The world is unlocked.', doneLineHe: 'ברחת מהמערכת. העולם פתוח!',
  },
];

/** The exit portal opens after this many other missions. */
export const ESCAPE_UNLOCK = 3;
