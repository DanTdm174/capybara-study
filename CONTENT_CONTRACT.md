# Content contract (for content writers)

Read these first:
- `src/gen/core.js`: the generator contract, plus the `factPool` and `scenario` helpers.
- `src/data/theme.js`: the theme bible. Its `STYLE_GUIDE` sets the voice and the names table, `PALACE.route` gives each unit's stop, and `UNIT_THEME[unitId]` holds the unit's rival (boss, bossTitle, sprite, arena, taunt, telegraphs), its `scene`, and its two analogy lenses. **Stay inside this theme.** Do not edit `theme.js` for content work.
- `src/data/courses.js`: the course registry, which says what units exist and which terms are banned.
- `src/data/questions.js`: the hand-written bank. Don't duplicate those items.

For each unit you own, write its generator file and its chapter file. Never edit any other file, with one exception: if you add or rename a concept, add or rename its friend in `src/data/wildcards.js`. Each friend needs an original name (one or two words, built from the concept) and a one-line blurb that is true for the course. Blurbs are scanned against the course's `bannedTerms`.

## 1. `src/gen/units/<unitId>.js`: question generators
```js
import { factPool, scenario, fmt, pct, round, choose, normCdf, zStar } from '../core.js'
export default { unitId: '<unitId>', generators: [ /* … */ ] }
```
Each generator: `{ id, concept, kind, space, make(rng) }` (see core.js). `make` must be O(1). It must not use loops that scale with anything except tiny constants, and no `Math.random`; use `rng` only.

**Per unit, aim for:**
- **≥ 4 parameterized `calc` generators** wherever the unit has math.
  - Compute the key in code.
  - Every wrong answer must come from a **named mistake**. Name it in a comment, e.g. "forgot sqrt", "used n instead of n−1", "swapped p and q", "two-tailed vs one", or "divided by the wrong total".
  - Use `fmt()` for display. If rounding makes two choices equal, return `null` so the engine resamples.
  - Randomize the context too: names, and scenarios set in Yuzu Hollow or everyday life (a pond, a kitchen, a bus, a phone). Never sports, games of chance or a real place. This is where `space` gets huge: `space` = product of the parameter ranges × number of contexts. Be honest; count only genuinely distinct outputs.
- **≥ 4 `factPool`s**, one per major concept, each with **≥ 8 truths and ≥ 10 falses**. Falses must be *plausible misconceptions*, not nonsense. Every truth must be unambiguously true for the course, and every false must be unambiguously false. If unsure, leave it out. Add `why` entries for the trickiest falses.
- **≥ 2 `scenario`s** with ≥ 5 answer labels, each with ≥ 4 contexts. For example: "Which sampling method is this?", "Which organelle is responsible?", "Which type of selection?", "Which inference procedure?"
- **Target: `space` sum ≥ 1,000,000 per unit.** It should be big enough that memorizing is impossible. Calc generators get you there honestly.
- Explanations: 1–3 sentences. Say why the key is right and name the trap.

## 2. `src/data/guide/<unitId>.js`: the concept chapter
```js
export default {
  unitId: '<unitId>',
  hook: '1–2 sentence cold open in the theme voice',
  bigIdea: 'the unit in one sentence',
  concepts: [ // 5–8 per unit, covering the whole unit; ids match generator `concept` fields
    {
      id: 'kebab-id',
      title: 'Concept name',
      core: 'Plain, exact explanation a student could study from (4–8 sentences). Correct > cute.',
      keyTerms: [['term', 'short definition'], …],                  // 3–6
      valley:   { analogy: '2–4 sentences: a picture from Yuzu Hollow (the pond, the springs, the lodge)', breaks: 'where the analogy fails' },
      everyday: { analogy: '2–4 sentences: an ordinary picture (a kitchen, a bus, a phone, a group chat)', breaks: 'where it fails' },
      table: { caption: 'a summary table', cols: ['…','…'], rows: [['…','…'], …] }, // optional; use when a table helps (formulas, comparisons, conditions)
      mnemonic: 'an acronym / rhyme / chant, with what each letter stands for',
      palace: 'what to "see" at this unit\'s stop on the valley route (PALACE.route) for THIS concept (1–2 sentences, vivid)',
      apply: ['3–5 step-by-step application moves (how to attack an MCQ/FRQ on this)'],
      traps: ['2–4 classic traps students fall for'],
    },
  ],
  strategy: {
    memorize: ['4–6 unit-specific memorization strategies (spaced repetition schedule, chunking, retrieval cues, palace walk)'],
    apply: ['4–6 unit-specific application/FRQ strategies'],
  },
}
```
- Each analogy has a **`breaks`** line (mandatory) naming a specific way the picture differs from the real concept. Aim it at the misconception the analogy is most likely to create. Do not type a "Breaks:" prefix; the UI adds its own label.
- The valley and everyday analogies must map parts one-to-one, and the real vocabulary must appear next to the picture. Numbers in analogies are invented and labeled ("say", "suppose").
- **Unit theme fields** in `UNIT_THEME[unitId]` are `valleyLens` and `valleyBreaks` (the valley picture and where it breaks), and `everydayLens` and `everydayBreaks` (the everyday picture and where it breaks).
- **AP Stats is the 2026–27 revised framework.** Never teach or quiz these topics, even in passing: chi-square (any), geometric distributions, combining/summing/differencing random variables, transformations, departures from linearity, residual plots, influential points/leverage, or inference for slope. `npm run validate` regex-checks stats files and will fail on these words, including inside analogies.
- No money-game framing anywhere: no stakes, prize tables or "due" or "hot" outcomes (`scripts/trademark-denylist.txt` lists the machine-checked words). A probability example uses a neutral repeated-chance setting (a sandal flip, a skipped stone, the weather, seeds sprouting). Independent events never change their odds because of past results.

## 3. Friends in `src/data/wildcards.js`
One entry per concept: `{ key: '<unitId>/<conceptId>', name, blurb }`. Keys must match the generator `concept` fields exactly. Stage labels are SHY, REGULAR and BEST FRIEND.

## 4. How to add a built-in course
Built-in courses ship with the app. Adding one is a checklist, and the validator tells you what is still missing.

1. **Register the course** in `src/data/courses.js`, by appending to the `BUILTIN` array. The order is append-only: challenge codes store a course by its position, so never insert or reorder.
   - `id`: lowercase letters and digits, starting with a letter, at most 24 characters (no `-` or `/`). Unit ids become `${id}-${num}`.
   - `name`, `shortLabel`, `units: [{ num, name, range?, weight?, color? }]` (a missing `weight` means every unit counts the same).
   - Optional: `color`, `edition`, `level`, `examName`, `examDate` (turns on the countdown), `disclaimer` (shown only with this course), `bannedTerms` (a RegExp; the validator checks every generator, chapter and friend against it), and `frq` (free-response templates, from `src/gen/frq/`).
2. **Generators, one file per unit** in `src/gen/units/<unitId>.js`. `src/gen/index.js` loads every file in that folder automatically, so nothing needs importing by hand.
3. **Chapters, one file per unit** in `src/data/guide/<unitId>.js`. `src/data/chapters.glob.js` loads that folder automatically.
4. **Unit themes** in `UNIT_THEME` in `src/data/theme.js`: all of a course's units get one or none. Missing themes are filled with procedural rivals (`src/lib/rivals.js`), so a course still plays without them, but a hand-written course should have its own.
5. **Friends** in `src/data/wildcards.js`: one per concept. Missing friends are filled with procedural ones (`src/lib/critters.js`) named from the concept key, but write your own.
6. **Free response (optional)**: templates in `src/gen/frq/<course>.js`, listed on the course's `frq` field.
7. Built-in courses are registered when `src/data/courses.js` loads. `src/lib/registry.js` is the one door for installing a course together with its content at runtime (`installCourse(def, { modules, chapters })`, and `uninstallCourse(id)` to remove it). The tests use it; use it for any course added after startup.
8. Run `npm run validate`, then `npm test`. Fix every failure in your files. Validation samples every generator and checks each chapter, friend and rival.
