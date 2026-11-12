# Content contract (for content writers)

Read these first:
- `src/gen/core.js`: the generator contract, plus the `factPool` and `scenario` helpers.
- `src/data/theme.js`: the theme bible from the Theme Director (Claude Fable 5.2). Use its `UNIT_THEME[unitId]` (boss, arena, hawkLens, casinoLens), `PALACE.route` locus and `STYLE_GUIDE`. **Stay inside this theme.**
- `src/data/units.js` and `src/data/questions.js`: the existing units and hand-written bank. Don't duplicate those items.

For each unit you own, write exactly two files. Never edit any other file, with one exception: if you add or rename a concept, add or rename its Wildcard in `src/data/wildcards.js`. Each one needs an original name and a one-line blurb that is true for the AP exam. Stats blurbs are scanned for the banned 2027 topics.

## 1. `src/gen/units/<unitId>.js`: question generators
```js
import { factPool, scenario, fmt, pct, round, choose, normCdf, zStar } from '../core.js'
export default { unitId: '<unitId>', generators: [ /* … */ ] }
```
Each generator: `{ id, concept, kind, space, make(rng) }` (see core.js). `make` must be O(1). It must not use loops that scale with anything except tiny constants, and no `Math.random`; use `rng` only.

**Per unit, aim for:**
- **≥ 4 parameterized `calc` generators** wherever the unit has math. This is all stats units, plus bio: water potential, SA:V, Q10, Gibbs/ΔG sign, Hardy-Weinberg, Punnett/probability, chi-square for bio genetics, Simpson's diversity, exponential/logistic growth, 10% energy rule, rate from a graph, and so on.
  - Compute the key in code.
  - Every wrong answer must come from a **named mistake**. Name it in a comment, e.g. "forgot sqrt", "used n instead of n−1", "swapped p and q", "two-tailed vs one", or "divided by the wrong total".
  - Use `fmt()` for display. If rounding makes two choices equal, return `null` so the engine resamples.
  - Randomize the context too: names, Seattle/Seahawks-flavored scenarios, units. This is where `space` gets huge: `space` = product of the parameter ranges × number of contexts. Be honest; count only genuinely distinct outputs.
- **≥ 4 `factPool`s**, one per major concept, each with **≥ 8 truths and ≥ 10 falses**. Falses must be *plausible misconceptions*, not nonsense. Every truth must be unambiguously true for the AP exam, and every false must be unambiguously false. If unsure, leave it out. Add `why` entries for the trickiest falses.
- **≥ 2 `scenario`s** with ≥ 5 answer labels, each with ≥ 4 contexts. For example: "Which sampling method is this?", "Which organelle is responsible?", "Which type of selection?", "Which inference procedure?"
- **Target: `space` sum ≥ 1,000,000 per unit.** It should be big enough that memorizing is impossible. Calc generators get you there honestly.
- Explanations: 1–3 sentences. Say why the key is right and name the trap.

## 2. `src/data/playbook/<unitId>.js`: the concept chapter
```js
export default {
  unitId: '<unitId>',
  hook: '1–2 sentence cold open in the theme voice',
  bigIdea: 'the unit in one sentence',
  concepts: [ // 5–8 per unit, covering the whole CED unit; ids match generator `concept` fields
    {
      id: 'kebab-id',
      title: 'Concept name',
      core: 'Plain, exact explanation a student could study from (4–8 sentences). Correct > cute.',
      keyTerms: [['term', 'short definition'], …],                  // 3–6
      casino: { analogy: '2–4 sentences: read it like an RTP table / house edge / bankroll / paytable / variance', breaks: 'where the analogy fails' },
      hawks:  { analogy: '2–4 sentences: Seahawks / football', breaks: 'where it fails' },
      table: { caption: 'an RTP-style "paytable" or summary table', cols: ['…','…'], rows: [['…','…'], …] }, // optional; use when a table helps (formulas, comparisons, conditions)
      mnemonic: 'an acronym / rhyme / chant, with what each letter stands for',
      palace: 'what to "see" at this unit\'s Lumen Field locus for THIS concept (1–2 sentences, vivid)',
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
- **AP Stats is the 2026–27 revised framework.** Never teach or quiz these topics, even in passing: chi-square (any), geometric distributions, combining/summing/differencing random variables, transformations, departures from linearity, residual plots, influential points/leverage, or inference for slope. `npm run validate` regex-checks stats files and will fail on these words.
- Illustrative numbers in analogies must be labeled ("say a slot pays…"). Do not invent real Seahawks stats.
- Casino analogies must never imply the gambler's fallacy, or that past results change independent future odds.

When done, run `node scripts/validate.mjs` from the project root (it imports your files) and fix every failure in your files.
