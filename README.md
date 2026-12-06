# Capybara Study

A cozy pixel-art study game for students 14–18. Capybaras soak in the hot springs of Yuzu Hollow, answer practice questions, and make friends with the small critters that visit each concept. The built-in courses cover introductory statistics and biology; the game can hold any course.

## Run it

```bash
npm install
npm run dev        # play at http://localhost:5173
npm run validate   # checks every question generator, chapter, friend and rival
npm test           # engine, challenge-code and free-response tests
npm run build      # production build into dist/ (then npm run preview to serve it)
npm run mac        # native macOS app into dist-mac/ (open "dist-mac/Capybara Study.app")
```

## What is in the game

- **The Porch** is the home screen.
- **The Study Springs** is practice: answer questions to earn yuzu, with spaced review for each concept.
- **The Long Soak** is written answers, scored against a rubric.
- **The Debate Deck** is a turn-based match against a friendly rival who is confidently wrong about one unit.
- **The Field Guide** holds each concept's chapter, drills and a memory-palace walk up the valley.
- **The Guest Book** keeps your friends: each concept's critter grows closer as you learn it.
- **The Journal** shows your progress and your recent misses.
- **The Gift Pond** sends yuzu back as gift baskets, with the odds shown in plain numbers.
- **The Lodge** holds your companions.

Postcards are shareable codes that rebuild the same questions for another player, with no server.

## Install as an app

- **In a browser:** a production build can be installed as a web app and then works offline. Phones need the game on an HTTPS address.
- **On a Mac:** `npm run mac` builds a native app that serves the game from inside the bundle. It is ad-hoc signed, so another Mac has to approve it in System Settings → Privacy & Security.

## Credits

Some pictures and ideas come from Mini Capybara Study, used with permission. Design: Hemachakrin Nalam. Screens (made with Magic Patterns): Xavier Du-Joubert.

## Saves

Progress is kept in the browser's local storage. Each browser and the Mac app keep separate saves, so use **Export save** and **Import save** on The Porch to move progress between them.

## Project layout

- `src/data/` holds the theme, the course registry, the friends and the Field Guide chapters.
- `src/gen/` holds the question generators.
- `native/macos/` holds the Swift shell for the Mac app.
- `scripts/trademark-scan.mjs` fails `npm run validate` when a term from `scripts/trademark-denylist.txt` ships; `TRADEMARKS.md` records name checks.
- `CONTENT_CONTRACT.md` explains how to write content and how to add a built-in course.
