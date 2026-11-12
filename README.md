# Dopamine Casino: Legend of the 12s

An 8-bit casino RPG for the **May 2027 AP Statistics** (2026–27 framework, 5 units) and **AP Biology** (8 units) exams. The theme bible (`src/data/theme.js`) was written by Claude Fable 5.2 as theme director.

```bash
npm install
npm run dev        # play at http://localhost:5173 (the Music.app bridge runs inside the dev server)
npm test           # engine, challenge-code and free-response tests
npm run validate   # samples every question generator + checks every Playbook chapter, Wildcard and free-response template
npm run build && npm run preview   # the bridge also works under preview
npm run mac        # build the native macOS app into dist-mac/ (see "Install as an app")
```

## The loop
1. **Training Camp.** Answer questions to earn Hawk Chips and hero XP. Three in a row starts **FEVER ×2**, and 4% of questions are **Golden ×5**. Modes: exam-weighted, Weakness Hunter, single unit, **Due reviews** (Leitner spaced repetition per concept), or **New** to start concepts you haven't answered yet.
2. **The Blue Friday Reel (gacha).** Pull heroes and gear. Rates: 60 / 28 / 10 / 2 %, pity at 10 (epic+) and 60 (mythic), and a featured banner that rotates daily. The in-app **paytable** shows the exact effective odds with pity, computed by a Markov chain.
3. **Roster.** 8 heroes with 3 moves each and 5 star levels from dupes, plus 16 gear pieces across 4 slots.
4. **Boss Kickoff.** Turn-based fights, one boss per unit. Each turn:
   - You pick a move (basic, skill or ultimate, costed in charges).
   - You answer a question to land it. A wrong answer fumbles the move. An answer within 20 s gives +1 bonus charge.
   - The boss then executes its **telegraphed** attack (heavy, multi, drain, shield or debuff), which you play around.
   
   Bosses level up each time you beat them.
5. **Playbook.** Every unit gets:
   - Concept chapters, each with a plain explanation, a casino/RTP analogy and a Seahawks analogy (both with "where it breaks" lines), a paytable-style summary table, a mnemonic, a memory-palace image, application steps and traps.
   - A per-concept drill.
   - A guided **Memory Palace walk** through Lumen Field, with a recall mode.
6. **Wildcards (the Binder).** One original creature for each of the 83 concepts, with sprites generated from a seed.
   - **Scout:** a correct answer in Training Camp has a 30% chance to bring that concept's Wildcard onto the field.
   - **Sign:** answer 2 of its questions in a row correctly. Skill signs it, not luck. A miss and it slips away.
   - **Evolve:** ROOKIE → STARTER → ALL-PRO as the concept reaches review box 3 and box 5. It never de-evolves, and each step pays chips.
   - **Restless 💤:** shown when the concept is due for review. One rep settles it.
   - **Sideline buddy:** one signed Wildcard adds an assist hit to every move you land in Boss Kickoff. It's ×1.5 against its own unit's boss and ×0.5 while restless.
7. **Red Zone Rush (free response).** Timed, multi-part questions like the exam's free-response section: 5 Stats and 5 Bio templates, with fresh numbers every drive.
   - Write your answers, then submit to reveal the rubric and a model answer for each part.
   - Numbers and sequences are auto-scored within a tolerance. Written points are self-scored against the rubric.
   - Every point moves the ball: 80% of the points is a touchdown, 50% a field goal. Rewards are flat per point, plus a small bonus for beating the clock.
8. **Film Room.**
   - **Progress:** questions, accuracy and days trained over the last 7, 30 or 90 days; a daily correct/missed chart with a table view; and unit-by-unit accuracy with where each concept sits in the review boxes. Daily history starts when this feature was added; earlier play isn't back-filled.
   - **Mistake tape:** the last 80 multiple-choice questions you missed, with the answer you picked. Re-run any of them; a correct re-run marks it fixed. The top of the tape lists your most-missed concepts.
9. **Challenge codes.** An 11-character code (like `8KKX-9TC7-WCV`) rebuilds the same 5–20 questions on any device, with no server. Most correct wins; time breaks ties.
   - The code packs a seed, the scope (both subjects, one subject or one unit), the count and a fingerprint of the question bank. A mistyped code is rejected by its checksum.
   - Two players need the same version of the game. If the bank fingerprint differs, the game warns that the questions may not match.
   - When the game is hosted on HTTPS, the copied result includes a link (`#c=CODE&s=score&t=seconds`) that opens the challenge with the score to beat.
10. **Daily quests**, and a **Jukebox** pinned to the bottom of the screen.

## Install as an app
- **Any device, from the browser (PWA).** A production build ships a web manifest and a service worker, so the game can be installed and then works offline.
  - Chrome or Edge: the Lobby shows an INSTALL button. iPhone or iPad: Share → Add to Home Screen. Safari on a Mac: File → Add to Dock.
  - Phones need the game hosted on an HTTPS address; `localhost` only installs on the computer running it.
  - The service worker is generated at build time (`server/pwa-plugin.js`) with the exact file list, never runs in `npm run dev`, and never caches `/api/music`.
- **Native macOS app (Swift).** `npm run mac` builds `dist-mac/Dopamine Casino.app` with only the Xcode Command Line Tools (no Xcode project). Sources are in `native/macos/`.
  - It serves the built game from inside the app bundle, so it needs no dev server and works offline.
  - **Music.app is controlled natively**, with the same allow-listed AppleScripts as the dev bridge. macOS asks once for permission to control Music.
  - The **Dock badge** shows how many concepts are due for review, and a **notification** fires when the next one comes due (macOS asks for permission the first time).
  - Menus: ⌘1–⌘9 switch tabs, ⌘0 opens challenges, ⌘E exports the save, plus standard Edit shortcuts.
  - The app is ad-hoc signed for your own Mac. It isn't notarized, so another Mac will refuse to open it until its owner approves it in System Settings → Privacy & Security.
  - `DopamineCasino --web dist --selftest <folder>` runs scripted steps from `<folder>/steps.json` against a throwaway data store and writes screenshots, for checking the UI without touching a real save.

## Question bank
- Questions are **generated on demand, never stored**. Each unit has parameterized calc generators, plus true/false statement pools and scenario templates (see `src/gen/`).
- Bank size is the computed size of the parameter space. It's shown in the Lobby and printed by `npm run validate`.
- Generating a question is O(1). Repeat-avoidance uses a per-session `Set` of keys, so a session of n questions costs O(n) time and memory.
- The contract for content writers is in `CONTENT_CONTRACT.md`.
- Distractors are length-balanced, so "pick the longest answer" doesn't beat chance. The validator fails any generator whose key is the uniquely longest option more than 50% of the time (75% for calc, where answer size varies naturally).
- AP Stats content excludes the 2027-removed topics, and the validator regex-checks every generated stats question and every stats chapter for them.

## Music
- **Apple Music (default):** the Vite dev/preview server exposes `/api/music/*`, which runs fixed AppleScripts (allow-listed, no interpolation) to control Music.app.
  - It only answers same-origin requests on `localhost`, `127.0.0.1` or `[::1]`. Other websites, `null` origins and DNS-rebinding hosts get a 403. Opening the game from another device on your LAN therefore disables the bridge; use Local files there.
  - It shuffle-starts *Miggy's Playlist* (persistent ID `0011C454DC5B4A85`).
  - Controls: play/pause, previous, skip, shuffle toggle, and now playing with progress.
  - Open the ▴ panel on the music bar to switch playlists.
- **Local files:** pick audio files from disk for a browser-only shuffled playlist with skip. Use this when the bridge isn't available, e.g. on a static host.
- Sound effects have their own mute (🔊 SFX in the header), separate from music.

## Saves
- `localStorage` key `ap2027-dopamine-casino:v2`.
- If a save can't be read, it's copied to `ap2027-dopamine-casino:v2:backup-<timestamp>` before a fresh save replaces it.
- Each browser, the installed PWA and the Mac app keep **separate saves**. Use **Export save / Import save** in the Lobby (or File → Export Save… in the Mac app) to move progress between them. Importing backs up the current save first.
- A v1 save is migrated automatically: XP becomes chips at 1 chip per 5 XP, buffs are cashed out at 50 chips each, and per-unit mastery carries over.
