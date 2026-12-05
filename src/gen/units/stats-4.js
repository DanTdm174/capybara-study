// AP Statistics (2026–27 framework) Unit 4: Inference for Quantitative Data: Means.
// Stop: The Yuzu Grove. Rival: Truffle the Boar.
// Every numeric distractor comes from a named mistake (see comments).
import { factPool, scenario, fmt, round, zStar } from '../core.js'

// Engine keys = generator|prompt|correct, so factPools yield T + F keys and
// scenarios yield (total contexts) keys. Count them honestly.
const pool = (o) => ({ ...factPool({ ...o, why: { ...(WHY[o.id] || {}), ...(o.why || {}) } }), space: o.truths.length + o.falses.length })
const scen = (o) => ({ ...scenario(o), space: o.answers.reduce((s, a) => s + a.contexts.length, 0) })

// ---------------------------------------------------------------------------
// t-table (upper-tail areas .10, .05, .025, .02, .01, .005), as on the AP
// formula sheet. Values verified by numeric integration of the t density.
// ---------------------------------------------------------------------------
const TT = {
  4: [1.533, 2.132, 2.776, 2.999, 3.747, 4.604],
  5: [1.476, 2.015, 2.571, 2.757, 3.365, 4.032],
  6: [1.44, 1.943, 2.447, 2.612, 3.143, 3.707],
  7: [1.415, 1.895, 2.365, 2.517, 2.998, 3.499],
  8: [1.397, 1.86, 2.306, 2.449, 2.896, 3.355],
  9: [1.383, 1.833, 2.262, 2.398, 2.821, 3.25],
  10: [1.372, 1.812, 2.228, 2.359, 2.764, 3.169],
  11: [1.363, 1.796, 2.201, 2.328, 2.718, 3.106],
  12: [1.356, 1.782, 2.179, 2.303, 2.681, 3.055],
  13: [1.35, 1.771, 2.16, 2.282, 2.65, 3.012],
  14: [1.345, 1.761, 2.145, 2.264, 2.624, 2.977],
  15: [1.341, 1.753, 2.131, 2.249, 2.602, 2.947],
  16: [1.337, 1.746, 2.12, 2.235, 2.583, 2.921],
  17: [1.333, 1.74, 2.11, 2.224, 2.567, 2.898],
  18: [1.33, 1.734, 2.101, 2.214, 2.552, 2.878],
  19: [1.328, 1.729, 2.093, 2.205, 2.539, 2.861],
  20: [1.325, 1.725, 2.086, 2.197, 2.528, 2.845],
  21: [1.323, 1.721, 2.08, 2.189, 2.518, 2.831],
  22: [1.321, 1.717, 2.074, 2.183, 2.508, 2.819],
  23: [1.319, 1.714, 2.069, 2.177, 2.5, 2.807],
  24: [1.318, 1.711, 2.064, 2.172, 2.492, 2.797],
  25: [1.316, 1.708, 2.06, 2.167, 2.485, 2.787],
  26: [1.315, 1.706, 2.056, 2.162, 2.479, 2.779],
  27: [1.314, 1.703, 2.052, 2.158, 2.473, 2.771],
  28: [1.313, 1.701, 2.048, 2.154, 2.467, 2.763],
  29: [1.311, 1.699, 2.045, 2.15, 2.462, 2.756],
  30: [1.31, 1.697, 2.042, 2.147, 2.457, 2.75],
  40: [1.303, 1.684, 2.021, 2.123, 2.423, 2.704],
  50: [1.299, 1.676, 2.009, 2.109, 2.403, 2.678],
  60: [1.296, 1.671, 2.0, 2.099, 2.39, 2.66],
}
// For confidence C: [column index of the correct two-sided t*, column of the one-tail mistake]
const COL = { 0.9: [1, 0], 0.95: [2, 1], 0.98: [4, 3], 0.99: [5, 4] }
const LEVELS = [0.9, 0.95, 0.98, 0.99]
const tStar = (df, C) => TT[df][COL[C][0]]
const tOneTail = (df, C) => TT[df][COL[C][1]] // named mistake: used the one-tail column
const cl = (C) => `${Math.round(C * 100)}%`
const NS = [...Array.from({ length: 27 }, (_, i) => i + 5), 41, 51, 61] // df 4..30, 40, 50, 60
const NS_SMALL = Array.from({ length: 26 }, (_, i) => i + 5) // n 5..30 so df and n both live in the table

// ---------------------------------------------------------------------------
// One-variable quantitative contexts (illustrative numbers only)
// m = [lo, hi] for the sample mean, s = [lo, hi] for the SD, dp = decimals shown
// ---------------------------------------------------------------------------
const CTX = [
  { what: 'wait time at the gate', pop: 'guests entering the bathhouses on weekends', who: 'guests', unit: 'minutes', m: [8, 30], s: [2, 9], dp: 1 },
  { what: 'picnic food spending', pop: 'picnic groups along the lakeshore', who: 'picnic groups', unit: 'dollars', m: [25, 90], s: [6, 30], dp: 1 },
  { what: 'study session length', pop: 'sessions at the Study Springs', who: 'sessions', unit: 'minutes', m: [20, 120], s: [8, 40], dp: 1 },
  { what: 'daily rainfall', pop: 'spring days in the valley', who: 'days', unit: 'mm', m: [2, 25], s: [1, 8], dp: 1 },
  { what: 'peak drumming loudness', pop: 'songs played by festival drum circles', who: 'songs', unit: 'decibels', m: [95, 125], s: [2, 8], dp: 1 },
  { what: 'bus ride time to school', pop: 'weekday bus trips to school', who: 'trips', unit: 'minutes', m: [12, 40], s: [2, 10], dp: 1 },
  { what: 'craft-stall spending', pop: 'visits to the valley craft stalls', who: 'visits', unit: 'dollars', m: [15, 60], s: [4, 20], dp: 1 },
  { what: 'daily net cash-box change', pop: 'market days at the valley juice stalls', who: 'market days', unit: 'dollars', m: [-60, 20], s: [20, 80], dp: 1 },
  { what: 'rowboat crossing time', pop: 'rowboat crossings of the lake', who: 'crossings', unit: 'minutes', m: [30, 40], s: [1, 4], dp: 1 },
  { what: 'rope-bridge crossing time', pop: 'visitors to the rope bridge', who: 'visitors', unit: 'seconds', m: [4.4, 5.2], s: [0.08, 0.3], dp: 2 },
  { what: 'time in line for steamed buns', pop: 'snack-stall customers', who: 'customers', unit: 'minutes', m: [5, 25], s: [2, 8], dp: 1 },
  { what: 'stone-throw distance', pop: 'practice throws at the pebble beach', who: 'throws', unit: 'yards', m: [30, 50], s: [4, 10], dp: 1 },
  { what: 'nightly campsite fee', pop: 'campsites in the mountain region', who: 'campsites', unit: 'dollars', m: [20, 70], s: [5, 20], dp: 1 },
]
const steps = (r, dp) => Math.round((r[1] - r[0]) * 10 ** dp) + 1
const draw = (rng, r, dp) => round(r[0] + rng.int(0, steps(r, dp) - 1) / 10 ** dp, dp)
const GRID = CTX.reduce((sum, c) => sum + steps(c.m, c.dp) * steps(c.s, c.dp), 0) // Σ (mean values × SD values)
const unitDp = (c) => c.dp + 1 // show computed answers one place finer than the data

const PAIRED = [
  { what: 'gate wait time', subj: 'guests', a: 'with the old ticket stamps', b: 'with the new ticket stamps', unit: 'minutes', m: [10, 30], s: [2, 8], dp: 1, dstep: 0.1, dd: 1 },
  { what: 'rope-bridge crossing time', subj: 'campers', a: 'before a balance lesson', b: 'after a balance lesson', unit: 'seconds', m: [4.5, 5.1], s: [0.08, 0.25], dp: 2, dstep: 0.002, dd: 3 },
  { what: 'market spending', subj: 'club members', a: 'on a regular night', b: 'on a lantern night', unit: 'dollars', m: [20, 80], s: [5, 25], dp: 1, dstep: 0.2, dd: 1 },
  { what: 'commute time to school', subj: 'students', a: 'before the new footbridge', b: 'after the new footbridge', unit: 'minutes', m: [20, 60], s: [4, 15], dp: 1, dstep: 0.2, dd: 1 },
  { what: 'buns folded per hour', subj: 'bakers', a: 'before training', b: 'after training', unit: 'buns', m: [50, 90], s: [4, 12], dp: 1, dstep: 0.2, dd: 1 },
  { what: 'target-toss score', subj: 'players', a: 'in dry weather', b: 'in steady rain', unit: 'points', m: [60, 95], s: [4, 12], dp: 1, dstep: 0.2, dd: 1 },
  { what: 'heart rate while listening to music', subj: 'guests', a: 'during a quiet song', b: 'during a loud song', unit: 'beats per minute', m: [70, 110], s: [5, 15], dp: 1, dstep: 0.2, dd: 1 },
]
const GROUPS = [
  { what: 'gate wait time', g1: 'guests at the north gate', g2: 'guests at the south gate', unit: 'minutes', m: [8, 30], s: [2, 9], dp: 1 },
  { what: 'study session length', g1: 'morning sessions', g2: 'evening sessions', unit: 'minutes', m: [20, 120], s: [8, 40], dp: 1 },
  { what: 'picnic spending', g1: 'lakeside picnic groups', g2: 'hilltop picnic groups', unit: 'dollars', m: [25, 90], s: [6, 30], dp: 1 },
  { what: 'peak drumming loudness', g1: 'evening songs', g2: 'afternoon songs', unit: 'decibels', m: [95, 125], s: [2, 8], dp: 1 },
  { what: 'craft-stall spending', g1: 'members sent an email notice', g2: 'members sent a text notice', unit: 'dollars', m: [15, 60], s: [4, 20], dp: 1 },
  { what: 'ride time', g1: 'tram trips', g2: 'bus trips', unit: 'minutes', m: [12, 40], s: [2, 10], dp: 1 },
  { what: 'line time for steamed buns', g1: 'customers at stand A', g2: 'customers at stand B', unit: 'minutes', m: [5, 25], s: [2, 8], dp: 1 },
  { what: 'stone-throw distance', g1: 'throws with flat stones', g2: 'throws with round stones', unit: 'yards', m: [30, 50], s: [4, 10], dp: 1 },
]
const GGRID = GROUPS.reduce((sum, c) => sum + steps(c.m, c.dp) * steps(c.s, c.dp), 0)

// ---------------------------------------------------------------------------
// CALC GENERATORS
// ---------------------------------------------------------------------------
const calc = [
  {
    id: 'stats4-se-mean',
    concept: 'one-sample-t-interval',
    kind: 'calc',
    space: CTX.reduce((s, c) => s + steps(c.s, c.dp), 0) * NS.length,
    make(rng) {
      const c = rng.pick(CTX)
      const s = draw(rng, c.s, c.dp)
      const n = rng.pick(NS)
      const d = unitDp(c) + 1
      const se = s / Math.sqrt(n)
      return {
        prompt: `A random sample of ${n} ${c.who} has a ${c.what} standard deviation of s = ${fmt(s, c.dp)} ${c.unit}. What is the standard error of the sample mean?`,
        correct: `${fmt(se, d)} ${c.unit}`,
        wrongs: [
          `${fmt(s / n, d)} ${c.unit}`, // forgot the square root on n
          `${fmt(s / Math.sqrt(n - 1), d)} ${c.unit}`, // used n − 1 under the root (confused with df)
          `${fmt((s * s) / n, d)} ${c.unit}`, // used the variance s² instead of s
        ],
        explanation: `SE = s/√n = ${fmt(s, c.dp)}/√${n} ≈ ${fmt(se, d)}. Dividing by n instead of √n is the classic slip; n − 1 belongs in the degrees of freedom, not the SE.`,
      }
    },
  },
  {
    id: 'stats4-tstar',
    concept: 't-distribution',
    kind: 'calc',
    space: CTX.length * NS_SMALL.length * LEVELS.length,
    make(rng) {
      const c = rng.pick(CTX)
      const n = rng.pick(NS_SMALL)
      const C = rng.pick(LEVELS)
      const df = n - 1
      const ok = tStar(df, C)
      return {
        prompt: `A ${cl(C)} one-sample t interval for the mean ${c.what} of all ${c.pop} uses a random sample of ${n} ${c.who}. Which critical value is correct?`,
        correct: `t* = ${fmt(ok, 3)} (df = ${df})`,
        wrongs: [
          `t* = ${fmt(tStar(n, C), 3)} (df = ${n})`, // used df = n instead of n − 1
          `t* = ${fmt(tOneTail(df, C), 3)} (df = ${df})`, // read the one-tail column
          `z* = ${fmt(zStar(C), 3)}`, // used z* even though σ is unknown
        ],
        explanation: `σ is unknown, so use t with df = n − 1 = ${df}. A ${cl(C)} interval leaves ${fmt((1 - C) / 2, 3)} in EACH tail, so t* = ${fmt(ok, 3)}. Reading the ${fmt(1 - C, 2)} one-tail column gives a too-small t*.`,
      }
    },
  },
  {
    id: 'stats4-t-interval',
    concept: 'one-sample-t-interval',
    kind: 'calc',
    space: GRID * NS.length * LEVELS.length,
    make(rng) {
      const c = rng.pick(CTX)
      const xbar = draw(rng, c.m, c.dp)
      const s = draw(rng, c.s, c.dp)
      const n = rng.pick(NS)
      const C = rng.pick(LEVELS)
      const df = n - 1
      const se = s / Math.sqrt(n)
      const d = unitDp(c)
      const iv = (me) => `(${fmt(xbar - me, d)}, ${fmt(xbar + me, d)})`
      const t = tStar(df, C)
      return {
        prompt: `A random sample of ${n} ${c.who} gives a mean ${c.what} of x̄ = ${fmt(xbar, c.dp)} ${c.unit} with s = ${fmt(s, c.dp)}.${n < 30 ? ' The sample data show no strong skewness or outliers.' : ''} Which is the ${cl(C)} confidence interval for the mean ${c.what} of all ${c.pop}?`,
        correct: iv(t * se),
        wrongs: [
          iv(zStar(C) * se), // used z* instead of t*
          iv(tOneTail(df, C) * se), // used the one-tail column of the t-table
          iv(t * s), // forgot to divide s by √n
        ],
        explanation: `df = ${df}, t* = ${t}, SE = ${fmt(s, c.dp)}/√${n} ≈ ${fmt(se, d + 1)}, so x̄ ± t*·SE = ${iv(t * se)}. Swapping in z* = ${zStar(C)} ignores the extra uncertainty from estimating σ with s.`,
      }
    },
  },
  {
    id: 'stats4-t-stat',
    concept: 'one-sample-t-test',
    kind: 'calc',
    space: GRID * NS.length * 50,
    make(rng) {
      const c = rng.pick(CTX)
      const xbar = draw(rng, c.m, c.dp)
      const s = draw(rng, c.s, c.dp)
      const n = rng.pick(NS)
      const se = s / Math.sqrt(n)
      const step = 10 ** -c.dp
      const inc = Math.max(step, round(se / 10, c.dp))
      const j = rng.int(1, 25) * (rng.chance(0.5) ? 1 : -1)
      const mu0 = round(xbar - j * inc, c.dp)
      const t = (xbar - mu0) / se
      return {
        prompt: `Is the mean ${c.what} of all ${c.pop} different from ${fmt(mu0, c.dp)} ${c.unit}? A random sample of ${n} ${c.who} gives x̄ = ${fmt(xbar, c.dp)} and s = ${fmt(s, c.dp)}. What are the test statistic and df?`,
        correct: `t = ${fmt(t, 2)}, df = ${n - 1}`,
        wrongs: [
          `t = ${fmt((xbar - mu0) / (s / n), 2)}, df = ${n - 1}`, // divided s by n instead of √n
          `t = ${fmt(-t, 2)}, df = ${n - 1}`, // subtracted in the wrong order (μ₀ − x̄)
          `t = ${fmt(t, 2)}, df = ${n}`, // used df = n
        ],
        explanation: `t = (x̄ − μ₀)/(s/√n) = (${fmt(xbar, c.dp)} − ${fmt(mu0, c.dp)})/(${fmt(s, c.dp)}/√${n}) ≈ ${fmt(t, 2)}, with df = n − 1 = ${n - 1}. The sign matters: it shows which side of μ₀ the sample landed on.`,
      }
    },
  },
  {
    id: 'stats4-paired-t',
    concept: 'paired-t',
    kind: 'calc',
    // mean difference ±1..60 steps (120) × s_d multiplier (81) × n (30) × contexts
    space: PAIRED.length * 120 * 81 * NS.length,
    make(rng) {
      const c = rng.pick(PAIRED)
      const n = rng.pick(NS)
      const dd = c.dd // decimals shown for differences
      const dbar = round(rng.int(1, 60) * c.dstep * (rng.chance(0.5) ? 1 : -1), dd)
      const meanA = draw(rng, c.m, c.dp)
      // realistic SDs for each condition; s_d is 20–100% of s_A because pairing removes subject-to-subject spread
      const sA = round(c.s[0] + (rng.int(0, 100) / 100) * (c.s[1] - c.s[0]), dd)
      const sB = round((sA * rng.int(85, 115)) / 100, dd)
      const sd = round((sA * rng.int(20, 100)) / 100, dd)
      if (sd <= 0) return null
      const meanB = round(meanA + dbar, dd)
      const t = dbar / (sd / Math.sqrt(n))
      const tInd = dbar / Math.sqrt((sA * sA) / n + (sB * sB) / n) // treated paired data as two independent samples
      const tNoRoot = dbar / sd // forgot to divide s_d by √n
      const tA = dbar / (sA / Math.sqrt(n)) // used the SD of one condition instead of the SD of the differences
      return {
        prompt: `Each of ${n} randomly selected ${c.subj} is measured ${c.a} and ${c.b} (${c.what}, in ${c.unit}). Means: ${fmt(meanA, dd)} ${c.a}, ${fmt(meanB, dd)} ${c.b}; SDs: ${fmt(sA, dd)} and ${fmt(sB, dd)}. For the differences (${c.b} minus ${c.a}), x̄_d = ${fmt(dbar, dd)} and s_d = ${fmt(sd, dd)}. What is the t statistic for H₀: μ_d = 0?`,
        correct: `t = ${fmt(t, 2)}`,
        wrongs: rng.sample([tInd, tNoRoot, tA, dbar / (sd / n)], 3).map((x) => `t = ${fmt(x, 2)}`), // last: divided s_d by n instead of √n (overshoots, so the key isn't always the biggest |t|)
        explanation: `The same ${c.subj} are measured twice, so analyze the differences: t = x̄_d/(s_d/√n) = ${fmt(dbar, dd)}/(${fmt(sd, dd)}/√${n}) ≈ ${fmt(t, 2)}, df = ${n - 1}. Treating the two columns as independent samples ignores the pairing and uses the wrong SE.`,
      }
    },
  },
  {
    id: 'stats4-two-sample-t',
    concept: 'two-sample-t',
    kind: 'calc',
    space: GGRID * 60 * 30 * 30,
    make(rng) {
      const c = rng.pick(GROUPS)
      const step = 10 ** -c.dp
      const x1 = draw(rng, c.m, c.dp)
      const s1 = draw(rng, c.s, c.dp)
      const s2 = round(s1 * rng.int(70, 130) / 100, c.dp)
      const n1 = rng.pick(NS)
      const n2 = rng.pick(NS)
      const se = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2)
      const gap = Math.max(step, round(se / 10, c.dp)) * rng.int(1, 30) * (rng.chance(0.5) ? 1 : -1)
      const x2 = round(x1 - gap, c.dp)
      const t = (x1 - x2) / se
      const tAddSE = (x1 - x2) / (s1 / Math.sqrt(n1) + s2 / Math.sqrt(n2)) // added the SEs instead of the variances
      const tNoSq = (x1 - x2) / Math.sqrt(s1 / n1 + s2 / n2) // forgot to square the SDs
      const tTotalN = (x1 - x2) / Math.sqrt((s1 * s1 + s2 * s2) / (n1 + n2)) // divided summed variances by the total n
      return {
        prompt: `Independent random samples: ${n1} ${c.g1} (x̄₁ = ${fmt(x1, c.dp)}, s₁ = ${fmt(s1, c.dp)}) and ${n2} ${c.g2} (x̄₂ = ${fmt(x2, c.dp)}, s₂ = ${fmt(s2, c.dp)}), measuring ${c.what} in ${c.unit}. What is the two-sample t statistic for H₀: μ₁ = μ₂?`,
        correct: `t = ${fmt(t, 2)}`,
        wrongs: [`t = ${fmt(tAddSE, 2)}`, `t = ${fmt(tNoSq, 2)}`, `t = ${fmt(tTotalN, 2)}`],
        explanation: `SE = √(s₁²/n₁ + s₂²/n₂) = √(${fmt(s1, c.dp)}²/${n1} + ${fmt(s2, c.dp)}²/${n2}) ≈ ${fmt(se, c.dp + 2)}, so t = (x̄₁ − x̄₂)/SE ≈ ${fmt(t, 2)}. Variances add under ONE square root; adding the two SEs overstates the SE.`,
      }
    },
  },
  {
    id: 'stats4-two-sample-interval',
    concept: 'two-sample-t',
    kind: 'calc',
    space: GGRID * 60 * 26 * 26 * LEVELS.length,
    make(rng) {
      const c = rng.pick(GROUPS)
      const step = 10 ** -c.dp
      const x1 = draw(rng, c.m, c.dp)
      const s1 = draw(rng, c.s, c.dp)
      const s2 = round(s1 * rng.int(70, 130) / 100, c.dp)
      const n1 = rng.pick(NS_SMALL)
      const n2 = rng.pick(NS_SMALL)
      const C = rng.pick(LEVELS)
      const v = (s1 * s1) / n1 + (s2 * s2) / n2
      const se = Math.sqrt(v)
      const gap = Math.max(step, round(se / 10, c.dp)) * rng.int(1, 30) * (rng.chance(0.5) ? 1 : -1)
      const x2 = round(x1 - gap, c.dp)
      const diff = x1 - x2
      const df = Math.min(n1, n2) - 1
      const t = tStar(df, C)
      const d = c.dp + 1
      const iv = (me) => `(${fmt(diff - me, d)}, ${fmt(diff + me, d)})`
      return {
        prompt: `Independent random samples: ${n1} ${c.g1} (x̄₁ = ${fmt(x1, c.dp)}, s₁ = ${fmt(s1, c.dp)}) and ${n2} ${c.g2} (x̄₂ = ${fmt(x2, c.dp)}, s₂ = ${fmt(s2, c.dp)}), measuring ${c.what} in ${c.unit}. Both samples show no strong skewness or outliers. Using the conservative df = (smaller n) − 1, which is the ${cl(C)} confidence interval for μ₁ − μ₂?`,
        correct: iv(t * se),
        wrongs: [
          iv(zStar(C) * se), // used z* instead of t*
          iv(tOneTail(df, C) * se), // read the one-tail column
          iv(t * Math.sqrt(s1 / n1 + s2 / n2)), // forgot to square the SDs
        ],
        explanation: `x̄₁ − x̄₂ = ${fmt(diff, d)}, SE = √(s₁²/n₁ + s₂²/n₂) ≈ ${fmt(se, d + 1)}, df = ${df}, t* = ${t}. The interval is ${iv(t * se)}; ${(diff - t * se) * (diff + t * se) > 0 ? 'it does not contain 0, so the data give convincing evidence the means differ' : 'it contains 0, so no difference is plausible'}.`,
      }
    },
  },
  {
    id: 'stats4-decision',
    concept: 'one-sample-t-test',
    kind: 'calc',
    space: CTX.reduce((t, c) => t + steps(c.m, c.dp), 0) * 2496 * 3 * 3,
    make(rng) {
      const c = rng.pick(CTX)
      const pv = rng.int(5, 2500) / 10000
      const alpha = rng.pick([0.01, 0.05, 0.1])
      if (Math.abs(pv - alpha) < 1e-9) return null
      const dir = rng.pick([['>', 'greater than'], ['<', 'less than'], ['≠', 'different from']])
      const mu0 = fmt(draw(rng, c.m, c.dp), c.dp)
      const claim = `the mean ${c.what} of all ${c.pop} is ${dir[1]} ${mu0} ${c.unit}`
      const rej = `Reject H₀. There is convincing evidence that ${claim}.`
      const ftr = `Fail to reject H₀. There is not convincing evidence that ${claim}.`
      const isRej = pv < alpha
      return {
        prompt: `H₀: μ = ${mu0} vs Hₐ: μ ${dir[0]} ${mu0}, where μ is the mean ${c.what} (${c.unit}) of all ${c.pop}. Conditions are met and the one-sample t test gives p-value = ${fmt(pv, 4)}. At α = ${fmt(alpha, 2)}, which conclusion is correct?`,
        correct: isRej ? rej : ftr,
        wrongs: isRej
          ? [ftr, `Accept H₀. There is convincing evidence that the mean ${c.what} of all ${c.pop} is exactly ${mu0} ${c.unit}.`, `Reject H₀. The data prove beyond all doubt that ${claim}.`] // accepted H₀; evidence ≠ proof
          : [rej, `Accept H₀. There is convincing evidence that the mean ${c.what} of all ${c.pop} is exactly ${mu0} ${c.unit}.`, `Reject H₀ because the p-value is greater than α, so there is evidence that ${claim}.`], // accepted H₀; reversed the decision rule
        // (distractors are worded at the same length and register as the key so length isn't a tell)
        explanation: `${fmt(pv, 4)} ${isRej ? '<' : '>'} ${fmt(alpha, 2)}, so ${isRej ? 'reject' : 'fail to reject'} H₀, and state the conclusion about μ in context. A test never proves H₀ or Hₐ; it only measures evidence against H₀.`,
      }
    },
  },
  {
    id: 'stats4-ci-vs-test',
    concept: 'two-sample-t',
    kind: 'calc',
    // lower endpoint −15.0..5.0 (201) × width 2.0..20.0 (181) × 4 levels × 8 contexts
    space: 201 * 181 * 4 * GROUPS.length,
    make(rng) {
      const c = rng.pick(GROUPS)
      const L = rng.int(-150, 50) / 10
      const U = round(L + rng.int(20, 200) / 10, 1)
      const C = rng.pick(LEVELS)
      if (L === 0 || U === 0) return null
      const has0 = L < 0 && U > 0
      const yes = `Yes: 0 is not in the interval, so there is convincing evidence that the mean ${c.what} differs for ${c.g1} and ${c.g2}.`
      const no = `No: 0 is in the interval, so a difference of 0 is plausible.`
      return {
        prompt: `A ${cl(C)} confidence interval for μ₁ − μ₂ (mean ${c.what} in ${c.unit}; 1 = ${c.g1}, 2 = ${c.g2}) is (${fmt(L, 1)}, ${fmt(U, 1)}). At α = ${fmt(1 - C, 2)}, do the data give convincing evidence of a difference in means?`,
        correct: has0 ? no : yes,
        wrongs: has0
          ? [yes.replace('0 is not in', 'the interval is wide, and 0 is not near the center of'), `No: the interval proves that μ₁ = μ₂.`, `Yes: the interval contains positive values, so μ₁ > μ₂.`] // misread center; "proves" equality; cherry-picked positive part
          : [no.replace('0 is in the interval', 'the interval is wide'), `No: the interval would have to be centered at 0 to show anything.`, `Yes: the interval proves that μ₁ − μ₂ equals the midpoint ${fmt((L + U) / 2, 2)}.`],
        explanation: `A ${cl(C)} interval matches a two-sided test at α = ${fmt(1 - C, 2)}. ${has0 ? '0 is inside, so "no difference" is plausible: fail to reject (never "prove" equality).' : '0 is outside, so the difference is statistically significant.'}`,
      }
    },
  },
  {
    id: 'stats4-conditions',
    concept: 'means-conditions',
    kind: 'calc',
    space: CTX.length * (26 * 4 + 26 * 4 + 40 * 4 + 56 * 4 * 4),
    make(rng) {
      const c = rng.pick(CTX)
      const mode = rng.pick(['small-ok', 'small-bad', 'large', 'nonrandom'])
      let n
      let shape
      let method = 'a random sample of'
      if (mode === 'small-ok') { n = rng.int(5, 30); shape = rng.pick(['a dotplot that is roughly symmetric with no outliers', 'a boxplot with no outliers and roughly equal whiskers', 'a fairly symmetric, single-peaked histogram', 'a normal probability plot that is close to straight']) }
      else if (mode === 'small-bad') { n = rng.int(5, 30); shape = rng.pick(['a dotplot that is strongly skewed right with a high outlier', 'a boxplot with two extreme outliers', 'a strongly skewed-left histogram', 'a dotplot with one value far above the rest']) }
      else if (mode === 'large') { n = rng.int(31, 70); shape = rng.pick(['a moderately skewed-right histogram', 'a skewed-left dotplot', 'a boxplot that is skewed right', 'a roughly symmetric histogram']) }
      else { n = rng.int(15, 70); shape = rng.pick(['a roughly symmetric dotplot', 'a fairly symmetric histogram', 'a boxplot with no outliers', 'a single-peaked histogram']); method = rng.pick(['the first', 'a self-selected group of', 'volunteers, totaling', 'a convenience sample of']) }
      const labels = {
        'small-ok': 'Yes: n < 30, but the sample shows no strong skewness or outliers, so a normal population is plausible.',
        'small-bad': 'No: n < 30 and the sample shows strong skewness or outliers.',
        large: 'Yes: n ≥ 30, so by the Central Limit Theorem x̄ is approximately normal.',
        nonrandom: 'No: the data are not a random sample, so inference about the population is not justified.',
      }
      return {
        prompt: `Data on ${c.what} come from ${method} ${n} ${c.who}. A graph of the sample shows ${shape}. Is a one-sample t procedure for the population mean appropriate (assume the 10% condition holds)?`,
        correct: labels[mode],
        wrongs: Object.keys(labels).filter((k) => k !== mode).map((k) => labels[k]),
        explanation: {
          'small-ok': 'With n < 30, check the sample graph: no strong skewness or outliers means the Normal/Large Sample condition is reasonable.',
          'small-bad': 'With n < 30, strong skewness or outliers make the t procedure unreliable; the CLT cannot rescue a small sample.',
          large: 'With n ≥ 30 the CLT makes the sampling distribution of x̄ approximately normal even if the data are skewed.',
          nonrandom: 'A good-looking graph cannot fix a non-random sample; the Random condition fails and results may be biased.',
        }[mode],
      }
    },
  },
]

// ---------------------------------------------------------------------------
// FACT POOLS
// ---------------------------------------------------------------------------
// Why each tempting false is false (merged into the factPools below).
const WHY = {
  'stats4-facts-tdist': {
    'They have lighter tails than the standard normal.': 'Estimating σ with s adds variability, so t-distributions have HEAVIER tails than the normal.',
    'They are skewed right for small df.': 'Every t-distribution is symmetric about 0. Small df makes the tails heavier, not lopsided.',
    'For a one-sample t procedure, df = n.': 'One degree of freedom is used up estimating the mean, so df = n − 1.',
    'They are used because the population must be skewed.': 'We use t because σ is unknown, not because of the population shape.',
    'As df increases, the tails get heavier.': 'More df means s estimates σ better, so the tails get LIGHTER and t approaches the normal.',
    'There is only one t-distribution, regardless of sample size.': 'There is a different t-distribution for each df, so the sample size matters.',
    'They are centered at the sample mean x̄.': 'The t statistic is standardized, so every t-distribution is centered at 0.',
    'They are needed only when σ is known.': 'It is the reverse: if σ were known we could use z. We use t because σ is unknown.',
  },
  'stats4-facts-interval': {
    'The interval is x̄ ± t*·s/n.': 'The standard error is s/√n. Dividing by n makes the interval far too narrow.',
    'A 95% interval contains 95% of the individual data values.': 'The interval estimates the mean μ. Individual values are much more spread out than x̄.',
    'There is a 95% probability that μ is in this particular interval.': 'Once computed, the interval either contains μ or it does not. The 95% describes the method in the long run.',
    'A larger sample gives a wider interval.': 'A larger n shrinks s/√n (and t*), so the interval gets NARROWER.',
    'The interval is centered at μ.': 'μ is unknown. The interval is centered at x̄.',
    'Increasing the confidence level makes the interval narrower.': 'Higher confidence needs a bigger t*, so the interval gets wider.',
    'The margin of error covers errors from a biased sample.': 'The margin of error covers only random sampling variability, never bias.',
    'A 95% interval for μ tells you where 95% of future sample means will fall.': 'The confidence level is the capture rate for μ over many intervals. It is not a range for future x̄ values.',
  },
  'stats4-facts-test': {
    'The test statistic is t = (x̄ − μ₀)/(s/n).': 'The standard error is s/√n, not s/n.',
    'Hypotheses can be written as H₀: x̄ = μ₀.': 'Hypotheses are about the parameter μ. We already know x̄.',
    'A large p-value proves H₀ is true.': 'A large p-value only means the data are consistent with H₀. We fail to reject; we never prove.',
    'A small p-value proves Hₐ is true.': 'A small p-value is strong evidence, not proof. A Type I error can still happen.',
    'Use the standard normal table for the p-value whenever s is used.': 'When s estimates σ, the statistic follows a t-distribution with n − 1 df, not the normal.',
    'df for a one-sample t test is n + 1.': 'df = n − 1.',
    'A larger |t| gives a larger p-value.': 'A larger |t| is farther in the tail, so it gives a SMALLER p-value.',
    'If p-value > α, accept H₀.': 'We "fail to reject" H₀. Not finding evidence against a claim does not make the claim true.',
    'Statistical significance means the result is important in practice.': 'With a big n, tiny, unimportant differences can be significant. Practical importance is a separate judgment.',
  },
  'stats4-facts-paired': {
    'They treat the two columns as independent samples.': 'The two measurements in a pair are dependent. Paired procedures analyze the differences as one sample.',
    'df = 2n − 2, where n is the number of pairs.': 'A paired analysis is a one-sample t on n differences, so df = n − 1.',
    'The Normal check must be done separately on each original column.': 'The analysis uses the differences, so check the differences for strong skewness or outliers.',
    'Pairing always increases the standard error.': 'Pairing usually DECREASES the SE because it removes subject-to-subject variation.',
    'Measurements on two separate random samples of guests are paired data.': 'Separate samples are independent groups. Pairing needs the same subjects or deliberately matched subjects.',
    'The mean difference must be computed as the larger minus the smaller value for each pair.': 'Use one fixed order (for example, after − before) for every pair. Otherwise the signs carry no meaning.',
    'Paired data need the two columns to have equal standard deviations.': 'No such condition exists. Only the differences matter.',
    'Paired t procedures are for categorical data.': 'Paired t procedures are for quantitative measurements.',
    'The parameter is μ₁ − μ₂ for two independent populations.': 'The parameter is μ_d, the true mean of the differences.',
  },
  'stats4-facts-two-sample': {
    'The standard error subtracts the variances because the parameter is a difference.': 'Variability from both samples adds up, so the variances ADD even for a difference.',
    'They are appropriate for before-and-after data on the same people.': 'Before-and-after data are paired, not independent. Use a paired t procedure.',
    'df is always n₁ + n₂.': 'Technology gives a df between (smaller n) − 1 and n₁ + n₂ − 2. The conservative choice is (smaller n) − 1.',
    'If the interval for μ₁ − μ₂ is (−2, 5), μ₁ must be larger.': 'The interval contains 0, so no difference is plausible. Neither mean is shown to be larger.',
    'Only the combined sample needs to pass the Normal/Large Sample check.': 'Check each sample separately.',
    'The two samples must be the same size.': 'n₁ and n₂ can differ. The SE formula handles each size separately.',
    'H₀ is written as x̄₁ = x̄₂.': 'Hypotheses are about the parameters: H₀: μ₁ = μ₂ (or μ₁ − μ₂ = 0).',
    'You must use z* because there are two samples.': 'σ₁ and σ₂ are unknown, so use t*. Having two samples does not change that.',
  },
  'stats4-facts-conditions': {
    'If n < 30, t procedures are never allowed.': 'They are allowed if the population is roughly normal or the sample shows no strong skewness or outliers.',
    'Outliers do not matter for small samples.': 'With small n, outliers can badly distort x̄ and s, so they matter most.',
    'The 10% condition makes x̄ approximately normal.': 'The 10% condition is about independence. Normality comes from a normal population or a large n (CLT).',
    'A large sample fixes bias from a voluntary-response sample.': 'More data does not remove bias. The Random condition still fails.',
    'For paired data, check normality on the two original columns only.': 'The analysis uses the differences, so check the differences.',
    'The Large Counts condition (np ≥ 10) is the normality check for means.': 'Large Counts is for proportions. Means use n ≥ 30, or a sample graph with no strong skewness or outliers.',
    'The Normal condition is checked on the population data, which we always have.': 'We almost never have the population. We check a graph of the sample data.',
    'A strongly skewed sample of 12 is fine because t is robust.': 't is robust only to mild skewness. A small, strongly skewed sample fails the Normal/Large Sample condition.',
    'Random assignment is required for every t interval.': 'Random sampling OR random assignment satisfies the Random condition. Random assignment is needed only for causal conclusions.',
  },
}

const facts = [
  pool({
    id: 'stats4-facts-tdist',
    concept: 't-distribution',
    stem: 't-distributions',
    truths: [
      'They are symmetric, single-peaked, and centered at 0.',
      'They have heavier tails than the standard normal distribution.',
      'As the degrees of freedom increase, they get closer to the standard normal.',
      'For a one-sample t procedure, df = n − 1.',
      'For the same confidence level, t* is larger than z*.',
      'They are used for means because σ is unknown and is estimated by s.',
      'With smaller df, t* for 95% confidence is larger.',
      'Each different df gives a different t-distribution.',
    ],
    falses: [
      'They have lighter tails than the standard normal.',
      'They are skewed right for small df.',
      'For a one-sample t procedure, df = n.',
      'For the same confidence level, t* is smaller than z*.',
      'They are used because the sample size is always under 30.',
      'They are used because the population must be skewed.',
      'As df increases, the tails get heavier.',
      'There is only one t-distribution, regardless of sample size.',
      'They are centered at the sample mean x̄.',
      'They are needed only when σ is known.',
    ],
    why: {
      'They are used because the sample size is always under 30.': 'We use t whenever σ is unknown and estimated by s, at any sample size.',
      'For the same confidence level, t* is smaller than z*.': 'Heavier tails push t* outward, so t* > z* at the same confidence level.',
    },
  }),
  pool({
    id: 'stats4-facts-interval',
    concept: 'one-sample-t-interval',
    stem: 'confidence intervals for a population mean',
    truths: [
      'The interval is x̄ ± t*·s/√n.',
      'The standard error of x̄ is s/√n.',
      'A larger sample, all else equal, gives a narrower interval.',
      'A higher confidence level, all else equal, gives a wider interval.',
      'The confidence level describes the long-run capture rate of the method.',
      'The margin of error does not account for bias in how data were collected.',
      'More variable data (larger s) give a wider interval.',
      'The interpretation is about the population mean μ, not about individual values.',
    ],
    falses: [
      'The interval is x̄ ± t*·s/n.',
      'A 95% interval contains 95% of the individual data values.',
      'There is a 95% probability that μ is in this particular interval.',
      'A larger sample gives a wider interval.',
      'The interval is centered at μ.',
      'Increasing the confidence level makes the interval narrower.',
      'The margin of error covers errors from a biased sample.',
      'A 95% interval for μ tells you where 95% of future sample means will fall.',
      'The interval uses z* whenever n ≥ 30.',
      'If the interval is (40, 50), then the sample mean could be 47.',
    ],
    why: {
      'The interval uses z* whenever n ≥ 30.': 'When σ is unknown we use t* at every sample size; with large df, t* is just close to z*.',
      'If the interval is (40, 50), then the sample mean could be 47.': 'The interval is centered at x̄, so x̄ must be the midpoint, 45.',
    },
  }),
  pool({
    id: 'stats4-facts-test',
    concept: 'one-sample-t-test',
    stem: 'significance tests for a population mean',
    truths: [
      'The test statistic is t = (x̄ − μ₀)/(s/√n).',
      'Hypotheses are written about μ, not x̄.',
      'The p-value is found from a t-distribution with n − 1 degrees of freedom.',
      'With the same df, a larger |t| corresponds to a smaller p-value for a two-sided test.',
      'If the p-value is less than α, we reject H₀.',
      'Failing to reject H₀ does not prove that μ = μ₀.',
      'A two-sided test at α = 0.05 agrees with whether μ₀ is inside a 95% t interval from the same data.',
      'With a large sample, a tiny difference from μ₀ can be statistically significant without being practically important.',
    ],
    falses: [
      'The test statistic is t = (x̄ − μ₀)/(s/n).',
      'Hypotheses can be written as H₀: x̄ = μ₀.',
      'The p-value is the probability that μ = μ₀.',
      'A large p-value proves H₀ is true.',
      'A small p-value proves Hₐ is true.',
      'Use the standard normal table for the p-value whenever s is used.',
      'df for a one-sample t test is n + 1.',
      'A larger |t| gives a larger p-value.',
      'If p-value > α, accept H₀.',
      'Statistical significance means the result is important in practice.',
    ],
    why: {
      'The p-value is the probability that μ = μ₀.': 'The p-value is computed assuming H₀ is true; it is the probability of results this extreme under H₀.',
    },
  }),
  pool({
    id: 'stats4-facts-paired',
    concept: 'paired-t',
    stem: 'paired (matched-pairs) t procedures',
    truths: [
      'They analyze the differences within each pair as one sample.',
      'The parameter is μ_d, the true mean difference.',
      'df = (number of pairs) − 1.',
      'Before-and-after measurements on the same subjects call for a paired procedure.',
      'Pairing can reduce variability by removing subject-to-subject differences.',
      'The Normal/Large Sample check is done on the differences, not on the original columns.',
      'The standard error is s_d/√n, where s_d is the SD of the differences.',
      'Twins split between two treatments form matched pairs.',
    ],
    falses: [
      'They treat the two columns as independent samples.',
      'df = 2n − 2, where n is the number of pairs.',
      'The standard error is √(s₁²/n + s₂²/n).',
      'The Normal check must be done separately on each original column.',
      'Pairing always increases the standard error.',
      'Measurements on two separate random samples of guests are paired data.',
      'The mean difference must be computed as the larger minus the smaller value for each pair.',
      'Paired data need the two columns to have equal standard deviations.',
      'Paired t procedures are for categorical data.',
      'The parameter is μ₁ − μ₂ for two independent populations.',
    ],
    why: {
      'The standard error is √(s₁²/n + s₂²/n).': 'That is the two-sample SE. Paired data use the SD of the differences: s_d/√n.',
    },
  }),
  pool({
    id: 'stats4-facts-two-sample',
    concept: 'two-sample-t',
    stem: 'two-sample t procedures',
    truths: [
      'They compare means from two independent random samples or two randomly assigned groups.',
      'The standard error is √(s₁²/n₁ + s₂²/n₂).',
      'Variances add in the SE even though the parameter is a difference.',
      'A conservative choice is df = (smaller n) − 1; technology gives a larger df.',
      'If a confidence interval for μ₁ − μ₂ contains 0, a difference of 0 is a plausible value.',
      'Each sample must pass the Normal/Large Sample condition.',
      'With random assignment, a significant difference supports a cause-and-effect conclusion.',
      'The null hypothesis is usually H₀: μ₁ − μ₂ = 0.',
    ],
    falses: [
      'The standard error is s₁/√n₁ + s₂/√n₂.',
      'The standard error subtracts the variances because the parameter is a difference.',
      'They are appropriate for before-and-after data on the same people.',
      'df is always n₁ + n₂.',
      'If the interval for μ₁ − μ₂ is (−2, 5), μ₁ must be larger.',
      'Only the combined sample needs to pass the Normal/Large Sample check.',
      'Two random samples justify a cause-and-effect conclusion.',
      'The two samples must be the same size.',
      'H₀ is written as x̄₁ = x̄₂.',
      'You must use z* because there are two samples.',
    ],
    why: {
      'Two random samples justify a cause-and-effect conclusion.': 'Random samples justify generalizing; only random assignment in an experiment supports causation.',
      'The standard error is s₁/√n₁ + s₂/√n₂.': 'Variances add, not standard errors: √(s₁²/n₁ + s₂²/n₂).',
    },
  }),
  pool({
    id: 'stats4-facts-conditions',
    concept: 'means-conditions',
    stem: 'conditions for t procedures',
    truths: [
      'Random: data come from a random sample or a randomized experiment.',
      '10%: when sampling without replacement, n ≤ 0.10N.',
      'If n ≥ 30, the Central Limit Theorem makes x̄ approximately normal.',
      'If n < 30, the sample data should show no strong skewness or outliers.',
      'For paired data, check the Normal/Large Sample condition on the differences.',
      'For two samples, check the Normal/Large Sample condition on each sample.',
      't procedures are fairly robust to mild skewness when n is moderate.',
      'A normal population makes x̄ exactly normal for any n.',
    ],
    falses: [
      'If n ≥ 30, the population itself becomes normal.',
      'If n < 30, t procedures are never allowed.',
      'Outliers do not matter for small samples.',
      'The 10% condition makes x̄ approximately normal.',
      'A large sample fixes bias from a voluntary-response sample.',
      'For paired data, check normality on the two original columns only.',
      'The Large Counts condition (np ≥ 10) is the normality check for means.',
      'The Normal condition is checked on the population data, which we always have.',
      'A strongly skewed sample of 12 is fine because t is robust.',
      'Random assignment is required for every t interval.',
    ],
    why: {
      'If n ≥ 30, the population itself becomes normal.': 'The CLT is about the sampling distribution of x̄, not the population, which keeps its shape.',
    },
  }),
]

// ---------------------------------------------------------------------------
// SCENARIOS
// ---------------------------------------------------------------------------
const scenarios = [
  scen({
    id: 'stats4-scn-procedure',
    concept: 'paired-t',
    prompt: (ctx) => `${ctx} Which inference procedure fits best?`,
    answers: [
      {
        label: 'One-sample t interval for μ',
        why: 'One quantitative variable, one sample, and the goal is to ESTIMATE a mean: one-sample t interval.',
        contexts: [
          'A random sample of 25 picnickers reports dollars spent on food. Estimate the mean for all picnickers.',
          'A random sample of 40 spring days records rainfall in millimeters. Give a range of plausible values for the mean.',
          'A library logs the length of 35 randomly chosen study-room visits and wants to estimate the average length.',
          'A random sample of 18 rowboat crossings is timed to estimate the average crossing time.',
        ],
      },
      {
        label: 'One-sample t test for μ',
        why: 'One sample compared to a claimed mean μ₀: one-sample t test.',
        contexts: [
          'The bathhouse says average gate wait is 15 minutes. A random sample of 30 guests is used to test whether it is longer.',
          'A study club is advertised to have sessions averaging 45 minutes. A random sample of 22 sessions tests the claim.',
          'A travel app claims campsites in the region average $40. A random sample of 28 campsites tests whether the mean differs.',
          'A vendor claims buns take 10 minutes on average. A random sample of 16 customers is timed to test whether it is more.',
        ],
      },
      {
        label: 'Paired t procedure on the differences',
        why: 'Two measurements on the SAME subjects (or matched pairs): analyze the differences with a paired t procedure.',
        contexts: [
          'Twenty campers are timed crossing the rope bridge before and after a balance lesson.',
          'The same 15 bakers are timed folding buns before and after a training course.',
          'Each of 24 guests rates the noise level at a morning show and at an evening show.',
          'Eighteen pairs of twins: one twin tries the new paddle and the other the old paddle; paddling distances are compared.',
        ],
      },
      {
        label: 'Two-sample t procedure',
        why: 'Two INDEPENDENT groups and a quantitative variable: two-sample t interval or test.',
        contexts: [
          'Independent random samples of north-gate and south-gate guests are timed to compare mean wait times.',
          'Club members are randomly assigned to an email or a text notice, and spending is compared.',
          'Random samples of lakeside and hilltop picnickers are compared on mean food spending.',
          'Random samples of tram trips and bus trips are compared on mean ride time.',
        ],
      },
      {
        label: 'One-proportion z procedure',
        why: 'The variable is categorical (yes/no), so the parameter is a proportion, not a mean.',
        contexts: [
          'A random sample of 300 guests is asked whether they own a yuzu towel.',
          'A random sample of 500 planted seeds records whether each one sprouted.',
          'A random sample of 200 picnickers is asked whether they brought tea.',
          'A random sample of 400 tram riders is asked whether they carry an umbrella.',
        ],
      },
    ],
  }),
  scen({
    id: 'stats4-scn-condition',
    concept: 'means-conditions',
    prompt: (ctx) => `${ctx} Which condition for a t procedure is the biggest concern?`,
    answers: [
      {
        label: 'Random: no random sample or random assignment',
        why: 'Self-selected or convenience data fail the Random condition, so results may be biased.',
        contexts: [
          'Guests who chose to answer a bathhouse app survey report how long they waited at the gate.',
          'A host records how much the first 20 people at the buffet spent.',
          'Students who volunteered for a survey report how long their study sessions lasted.',
          'A reporter times the rowboat crossings she happened to ride this month.',
        ],
      },
      {
        label: '10%: sample is more than 10% of the population',
        why: 'Sampling without replacement needs n ≤ 0.10N for observations to be close to independent.',
        contexts: [
          'A random sample of 25 of the 90 employees in the lodge kitchen reports hourly wages.',
          'A random sample of 40 of the 150 bakers is timed per bun.',
          'A random sample of 12 of the 53 members of a hiking club is timed on the rope bridge.',
          'A random sample of 30 of the 120 cabins is checked for average occupancy.',
        ],
      },
      {
        label: 'Normal/Large Sample: small n with strong skewness or outliers',
        why: 'With n < 30, strong skewness or outliers in the sample make the t procedure unreliable.',
        contexts: [
          'A random sample of 10 shoppers\' spending includes one person who spent $900.',
          'A random sample of 12 study sessions is strongly skewed right, with one session of 6 hours.',
          'A random sample of 8 spring days has rainfall values that are strongly skewed with a high outlier.',
          'A random sample of 14 campsite fees shows two extreme outliers on a boxplot.',
        ],
      },
      {
        label: 'Wrong structure: paired data analyzed as two independent samples',
        why: 'Measurements on the same subjects are dependent; analyze the differences with a paired procedure instead.',
        contexts: [
          'The same 20 guests are timed at the gate before and after new ticket stamps, and a two-sample t test is run.',
          'Each of 15 players tosses beanbags in dry weather and in rain, and the two columns are treated as independent samples.',
          'The same 18 bakers are timed before and after training, analyzed with a two-sample t interval.',
          'Twins are split between two diets and analyzed as two independent groups.',
        ],
      },
      {
        label: 'None: conditions are met',
        why: 'Random sample, under 10% of the population, and either n ≥ 30 or a sample with no strong skewness or outliers.',
        contexts: [
          'A random sample of 45 of thousands of shoppers reports spending; the histogram is moderately skewed.',
          'A random sample of 20 rowboat crossings has a roughly symmetric dotplot with no outliers.',
          'A random sample of 60 weekday bus trips is timed; the boxplot is slightly skewed.',
          'A random sample of 16 guests\' wait times shows a fairly symmetric histogram with no outliers.',
        ],
      },
    ],
  }),
]

export default {
  unitId: 'stats-4',
  generators: [...calc, ...facts, ...scenarios],
}

// Shared with the Long Soak free-response templates (src/gen/frq/stats.js).
export { TT, tStar, CTX as MEAN_CONTEXTS, draw as drawInRange }
