export interface Achievement { id: string; name: string; desc: string; he: string; icon: string; secret?: boolean }

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_mission', name: 'First Mission Complete', desc: 'Finish any mission.', he: 'סיימת משימה ראשונה', icon: '🚀' },
  { id: 'identity', name: 'Identity Unlocked', desc: 'Build your profile.', he: 'בנית את הזהות שלך', icon: '🧬' },
  { id: 'team_builder', name: 'Team Builder', desc: 'Recruit the Impossible Team.', he: 'גייסת צוות', icon: '🤝' },
  { id: 'master_detective', name: 'Master Detective', desc: 'Repair the Glitch.', he: 'תיקנת את התקלה', icon: '🕵️' },
  { id: 'bold_choices', name: 'Bold Choices', desc: 'Survive Would You Rather.', he: 'בחרת באומץ', icon: '⚡' },
  { id: 'chat_master', name: 'Chat Master', desc: 'Finish a group chat.', he: 'השתתפת בצ׳אט', icon: '💬' },
  { id: 'world_unlocked', name: 'World Unlocked', desc: 'Escape the System.', he: 'פתחת את העולם', icon: '🌍' },
  { id: 'english_hacker', name: 'English Hacker', desc: 'Solve 25 English challenges.', he: 'פתרת 25 אתגרים', icon: '💻' },
  { id: 'sentence_architect', name: 'Sentence Architect', desc: 'Build or write 10 sentences.', he: 'בנית 10 משפטים', icon: '🏗️' },
  { id: 'never_give_up', name: 'Never Give Up', desc: 'Keep trying until you crack it.', he: 'לא ויתרת', icon: '🔥' },
  { id: 'shape_shifter', name: 'Shape Shifter', desc: 'Play in two different modes.', he: 'שיחקת בשני מצבים', icon: '🔀' },
  { id: 'collector', name: 'Collector', desc: 'Open 3 mystery boxes.', he: 'פתחת 3 קופסאות', icon: '🎁' },
  { id: 'comeback', name: 'Comeback', desc: 'Skip a challenge and solve it later.', he: 'חזרת לשאלה', icon: '↩️' },
  { id: 'secret_finder', name: 'Secret Finder', desc: '???', he: 'מצאת סוד', icon: '🛰️', secret: true },
];
export const ACH = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
