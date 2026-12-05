// ============================================================================
// QUESTION GENERATOR CORE — the contract every unit generator file codes against.
//
// The bank is NEVER materialized. Each generator builds ONE question in O(1)
// from a seeded RNG. Bank size is a *computed* count of each generator's
// parameter space, not a list in memory. Repeat-avoidance is a per-session
// Set of question keys (O(1) lookups), so producing n questions is O(n).
// ============================================================================

// ---- seeded RNG (mulberry32) ----
export function makeRng(seed) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const rng = {
    next,
    /** integer in [lo, hi] inclusive */
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    /** pick one element */
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    /** k distinct elements, order random. O(k) expected for k << n, O(n) worst. */
    sample: (arr, k) => {
      const a = [...arr]
      const out = []
      for (let i = 0; i < k && a.length; i++) out.push(a.splice(Math.floor(next() * a.length), 1)[0])
      return out
    },
    /** float in [lo, hi) rounded to `dp` decimal places */
    real: (lo, hi, dp = 2) => round(lo + next() * (hi - lo), dp),
    chance: (p) => next() < p,
  }
  return rng
}

export const round = (x, dp = 2) => {
  const f = 10 ** dp
  return Math.round((x + Number.EPSILON) * f) / f
}
/** format a number to fixed decimals, dropping "-0" */
export const fmt = (x, dp = 2) => {
  const s = round(x, dp).toFixed(dp)
  return s === (-0).toFixed(dp) ? (0).toFixed(dp) : s
}
export const pct = (x, dp = 1) => `${fmt(x * 100, dp)}%`

// n choose k, small ints only (used for counting parameter spaces + binomial pmf)
export function choose(n, k) {
  if (k < 0 || k > n) return 0
  k = Math.min(k, n - k)
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return Math.round(r)
}

// ---- normal distribution helpers (for stats generators) ----
// Standard normal CDF, Abramowitz–Stegun 7.1.26 via erf; max error ~1.5e-7.
export function normCdf(z) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2)
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2)
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2
}
/** z* for a two-sided confidence level C (0.80–0.99) */
export function zStar(C) {
  const table = { 0.8: 1.282, 0.85: 1.44, 0.9: 1.645, 0.95: 1.96, 0.98: 2.326, 0.99: 2.576 }
  return table[C]
}

// ============================================================================
// THE QUESTION CONTRACT
//
// A generator file (src/gen/units/<unitId>.js) default-exports:
//   {
//     unitId: 'stats-1',
//     generators: [
//       {
//         id: 'stats1-zscore',          // unique, kebab-case
//         concept: 'concept-id',        // matches a concept id in src/data/playbook/<unitId>.js
//         kind: 'calc' | 'concept' | 'scenario' | 'fact',
//         space: 12345,                 // honest count of DISTINCT questions this can emit
//         make(rng) { return {          // O(1); pure function of rng
//           prompt: '...',
//           correct: '...',             // the right answer text
//           wrongs: ['...','...','...'],// exactly 3, each from a NAMED mistake where numeric
//           explanation: '...',         // why the key is right AND why the top trap is wrong
//         } },
//       },
//     ],
//   }
//
// build() turns that into the runtime shape and REJECTS bad output
// (duplicate choices, missing fields, NaN). The engine resamples on rejection.
// ============================================================================

const BAD = /NaN|undefined|Infinity|\[object/

export function build(gen, rng, unitId) {
  const raw = gen.make(rng)
  if (!raw) return null
  const { prompt, correct, wrongs, explanation } = raw
  if (!prompt || correct == null || !Array.isArray(wrongs) || wrongs.length !== 3 || !explanation) return null
  const texts = [String(correct), ...wrongs.map(String)]
  if (new Set(texts.map((t) => t.trim().toLowerCase())).size !== 4) return null
  if (texts.some((t) => !t.trim())) return null
  // `ownCard` generators (Course Workshop) carry text a player typed, where a word
  // like "undefined" is meant. For generated text those words mean a bug.
  if (!gen.ownCard && [...texts, prompt, explanation].some((t) => BAD.test(t))) return null
  // Identity = prompt + key + the SET of distractors (order-free): a different set of
  // options is a different question to the student, which is what `space` counts.
  // A player's card is one question whichever other answers are drawn beside it.
  const key = gen.ownCard ? gen.id : `${gen.id}|${prompt}|${texts[0]}|${texts.slice(1).map((t) => t.trim()).sort().join('|')}`
  const choices = texts.map((text, i) => ({ id: `c${i}`, text }))
  return {
    id: `${gen.id}:${hash(key)}`,
    key,
    unitId,
    genId: gen.id,
    concept: gen.concept,
    kind: gen.kind,
    prompt,
    choices: shuffleWith(rng, choices),
    correctId: 'c0',
    explanation,
  }
}

export function shuffleWith(rng, arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// FNV-1a 32-bit
export function hash(s) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

// ============================================================================
// LENGTH-BALANCED DISTRACTORS. Hand-written truths tend to be longer and more
// hedged than misconceptions, so "pick the longest" would beat chance. We draw
// a target rank for the key (how many distractors are longer than it) uniformly
// from 0..k, then resample (key, distractors) up to TRIES times to hit it. Every
// set stays reachable (space is unchanged); only the selection is reweighted.
// O(TRIES · k): constant.
// ============================================================================
const TRIES = 12
/** Pick a key from `keys` and k distractors from `pool` so the key's length rank is ~uniform. */
export function balancedPick(rng, keys, pool, k) {
  const target = rng.int(0, k) // how many distractors should be longer than the key
  let best = null
  for (let i = 0; i < TRIES; i++) {
    const key = rng.pick(keys)
    const wrongs = rng.sample(pool.filter((x) => x !== key), k)
    const len = String(key).length
    const gap = Math.abs(wrongs.filter((x) => String(x).length > len).length - target)
    if (!best || gap < best.gap) best = { key, wrongs, gap }
    if (gap === 0) break
  }
  return best
}

// ============================================================================
// STATEMENT-POOL GENERATORS — turn hand-vetted true/false statements into a
// combinatorially huge, still-correct bank.
//   factPool({ id, concept, stem, truths:[...], falses:[...] })
// emits "Which is TRUE about <stem>?" (1 truth + 3 falses) and
// "Which is NOT true about <stem>?" (3 truths + 1 false).
// space = T*C(F,3) + F*C(T,3)  (choice order not counted).
// ============================================================================
export function factPool({ id, concept, stem, truths, falses, why = {} }) {
  const T = truths.length
  const F = falses.length
  return {
    id,
    concept,
    kind: 'fact',
    space: (F >= 3 ? T * choose(F, 3) : 0) + (T >= 3 ? F * choose(T, 3) : 0),
    make(rng) {
      const notMode = T >= 3 && (F < 3 || rng.chance(0.35))
      if (notMode) {
        const { key: f, wrongs } = balancedPick(rng, falses, truths, 3)
        return {
          prompt: `Which statement about ${stem} is NOT true?`,
          correct: f,
          wrongs,
          explanation: why[f] || `"${f}" is the false one. The other three are accurate statements about ${stem}.`,
        }
      }
      const { key: t, wrongs } = balancedPick(rng, truths, falses, 3)
      return {
        prompt: `Which statement about ${stem} is true?`,
        correct: t,
        wrongs,
        explanation: why[t] || `"${t}" is accurate. Each of the others contains a classic error about ${stem}.`,
      }
    },
  }
}

// ============================================================================
// SCENARIO TEMPLATES — "Which X fits this situation?" with swappable contexts.
//   scenario({ id, concept, prompt:(ctx)=>string, answers:[{label, contexts:[...] , why}] })
// Each answer label has many contexts. One context is drawn; its label is the key;
// the other labels are the distractors. space = total contexts * C(L-1,3)
// ============================================================================
export function scenario({ id, concept, prompt, answers }) {
  const L = answers.length
  const total = answers.reduce((s, a) => s + a.contexts.length, 0)
  return {
    id,
    concept,
    kind: 'scenario',
    space: total * choose(L - 1, 3),
    make(rng) {
      const a = rng.pick(answers) // key stays uniform over labels; only the distractor set is balanced
      const ctx = rng.pick(a.contexts)
      const { wrongs: others } = balancedPick(rng, [a.label], answers.map((b) => b.label), 3)
      return {
        prompt: prompt(ctx),
        correct: a.label,
        wrongs: others,
        explanation: a.why,
      }
    },
  }
}
