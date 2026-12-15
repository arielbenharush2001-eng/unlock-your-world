# Unlock Your World

**Your choices. Your skills. Your rules.**

🎮 **Play it here:** https://arielbenharush2001-eng.github.io/unlock-your-world/

An English game for 8th-grade EFL students (Israel). Students practise:
*I can / I can't / Can you…? / I like / I don't like / Do you like…?* and the difference between **liking** something and **being able** to do it.

- 6 missions on a world map, 3 play styles (Explorer, Challenger, Legend)
- English audio (the browser reads aloud), Hebrew support, hints, unlimited tries
- No accounts, no personal data. Progress is saved only in the browser on that computer.

## For students

Open the website link in Chrome. That's all — no sign-up, no install.

**Shared computer?** Settings (⚙️) → *New player / Restart* clears the progress for the next student.

---

## For the teacher: how to change the website

Every time a change is saved to the `main` branch on GitHub, the website updates by itself in about 2 minutes
(you can watch it in the repository's **Actions** tab).

### The easy way: edit on github.com

1. Open the repository on github.com.
2. Find the file you want to change (see the list below) and click the ✏️ pencil icon.
3. Make your change and click **Commit changes**.
4. Wait about 2 minutes and refresh the website.

### Where things are

| I want to change… | File |
|---|---|
| Activities / vocabulary (words, Hebrew, nickname titles) | `src/data/activities.ts` |
| Characters (names, looks) | `src/data/characters.ts` |
| Mission titles, stories, map positions | `src/data/missions.ts` |
| Badges / achievements | `src/data/achievements.ts` |
| Mystery-box rewards | `src/data/collectibles.ts` |
| "Would You Rather" questions | `src/missions/WouldYouRather.tsx` (the `DILEMMAS` list at the top) |
| Group-chat conversations | `src/missions/GroupChat.tsx` (the `SCENARIOS` list at the top) |
| Team missions (festival, island…) | `src/missions/Team.tsx` (the `SCENARIOS` list) |
| Colors and design | `src/styles/global.css` |

Keep the same pattern as the lines around your change (quotes, commas, brackets).
If something breaks, the website keeps the last working version, and the **Actions** tab shows a red ✗.

### Adding a new activity word

Copy one block in `src/data/activities.ts` and change it. Example:

```ts
{
  id: 'skate', base: 'skate', noun: 'skating', label: 'Skating',
  he: 'להחליק', heNoun: 'החלקה', canOk: true,
  likeForms: ['skating', 'to skate'], canForms: ['skate'],
  titles: ['The Skate Legend'], color: '#22e3ff',
},
```

Then add `'skate'` to the `ActivityId` list at the top of the same file, and draw its icon in
`src/components/Icons.tsx` (`ACTIVITY_PATHS`).

### Adding a new mission or topic

Each mission is one file in `src/missions/`. Copy a mission (for example `Glitch.tsx`), add it to
`src/data/missions.ts` and to `src/App.tsx`. The answer checker for typed English is in `src/engine/grammar.ts`.

---

## For developers

```bash
npm install
npm run dev      # local preview at http://localhost:5173
npm test         # answer-checker tests
npm run build    # production build into dist/
```

Built with React, TypeScript and Vite. No backend; progress is stored in `localStorage`.
Deployed to GitHub Pages by `.github/workflows/deploy.yml`. The site lives at `/unlock-your-world/`
(set in `vite.config.ts` → `base`). If you rename the repository, change `base` too.
