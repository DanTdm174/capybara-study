// AP Statistics (2026–27 framework) Unit 3: Inference for Categorical Data: Proportions.
// Stop: The Footbath. Rival: Old Hoot the Owl.
// Every numeric distractor comes from a named mistake (see comments).
import { factPool, scenario, fmt, round, normCdf, zStar } from '../core.js'

// ---------------------------------------------------------------------------
// Bank-size honesty: the engine keys a question by generator|prompt|correct,
// so a factPool can only ever produce T + F distinct keys and a scenario only
// (total contexts) distinct keys. Count them that way.
// ---------------------------------------------------------------------------
const pool = (o) => ({ ...factPool({ ...o, why: { ...(WHY[o.id] || {}), ...(o.why || {}) } }), space: o.truths.length + o.falses.length })
const scen = (o) => ({ ...scenario(o), space: o.answers.reduce((s, a) => s + a.contexts.length, 0) })

// ---------------------------------------------------------------------------
// Contexts (illustrative; every setting and number is invented)
// ---------------------------------------------------------------------------
const CTX = [
  { pop: 'season-pass holders at the springs', who: 'season-pass holders', trait: 'own a yuzu towel', rel: 'who', people: true },
  { pop: 'valley bus commuters', who: 'bus commuters', trait: 'carry an umbrella on market day', rel: 'who', people: true },
  { pop: 'spins of a board-game spinner', who: 'spins', trait: 'land on STAR', rel: 'that' },
  { pop: 'stone throws at the Reed Pool', who: 'throws', trait: 'end in a long skip', rel: 'that' },
  { pop: 'bathing club members in the county', who: 'club members', trait: 'say they soak every week', rel: 'who', people: true },
  { pop: 'tea porch visitors', who: 'visitors', trait: 'buy a cup of ginger tea', rel: 'who', people: true },
  { pop: 'market-day bus riders', who: 'riders', trait: 'wear a straw hat', rel: 'who', people: true },
  { pop: 'library reading-club members', who: 'members', trait: 'visit the library at least once a month', rel: 'who', people: true },
  { pop: 'county high school seniors', who: 'seniors', trait: 'plan to attend the spring concert this year', rel: 'who', people: true },
  { pop: 'seeds sold at the seed shed', who: 'seeds', trait: 'sprout within a week', rel: 'that' },
  { pop: 'picnickers on the county beaches', who: 'picnickers', trait: 'pack steamed buns', rel: 'who', people: true },
  { pop: 'flips of a wooden bath sandal', who: 'flips', trait: 'land strap-up', rel: 'that' },
  { pop: 'county residents', who: 'residents', trait: 'own a yellow scarf', rel: 'who', people: true },
  { pop: 'players in the county board-game league', who: 'players', trait: 'choose the green token first', rel: 'who', people: true },
  { pop: 'guests at the lantern evenings', who: 'guests', trait: 'arrive more than an hour early', rel: 'who', people: true },
  { pop: 'tea shops across the region', who: 'shops', trait: 'offer free refills on weekends', rel: 'that' },
]
const PEOPLE = CTX.filter((c) => c.people)

const CTX2 = [
  { g1: 'season-pass holders', g2: 'day-ticket buyers', trait: 'buy a festival ticket bundle' },
  { g1: 'spins of the red spinner', g2: 'spins of the blue spinner', trait: 'land on STAR' },
  { g1: 'hillside residents', g2: 'lakeside residents', trait: 'ride the bus to the springs' },
  { g1: 'club members sent an email invitation', g2: 'club members sent a text invitation', trait: 'redeem the free-tea offer' },
  { g1: 'guests under 30', g2: 'guests 30 and older', trait: 'bought a towel this season' },
  { g1: 'throws of flat stones', g2: 'throws of round stones', trait: 'end in a long skip' },
  { g1: 'bus riders', g2: 'bicycle riders', trait: 'arrive before opening time' },
  { g1: 'North Village households', g2: 'South Village households', trait: 'hang a paper lantern' },
  { g1: 'guests offered a free tea', g2: 'guests not offered one', trait: 'stay longer than an hour' },
  { g1: 'guests who sat by the waterfall', g2: 'guests who sat on the porch', trait: 'rate the noise as very loud' },
  { g1: 'lakeside picnickers', g2: 'hillside picnickers', trait: 'bring a blanket' },
  { g1: 'seeds from new packets', g2: 'seeds saved from last year', trait: 'sprout within a week' },
]

const LEVELS = [0.8, 0.9, 0.95, 0.98, 0.99]
// Named mistake "used a one-tail critical value": z with upper-tail area 1 − C instead of (1 − C)/2.
const ONE_TAIL_Z = { 0.8: 0.842, 0.9: 1.282, 0.95: 1.645, 0.98: 2.054, 0.99: 2.326 }
const cl = (C) => `${Math.round(C * 100)}%`
const prop = (c) => `the proportion of all ${c.pop} ${c.rel} ${c.trait}`
const num = (x) => x.toLocaleString('en-US')

// p-hat range that keeps Large Counts satisfied by construction (n ≥ 100).
const N_LO = 100
const N_HI = 1500
const xLo = (n) => Math.ceil(0.12 * n)
const xHi = (n) => Math.floor(0.88 * n)
let PAIRS = 0
for (let n = N_LO; n <= N_HI; n++) PAIRS += xHi(n) - xLo(n) + 1 // load-time count only

// one-prop test: x within ±3 SDs of n·p0
const P0S = Array.from({ length: 81 }, (_, i) => (i + 10) / 100)
const testRange = (n, p0) => {
  const sd = Math.sqrt(n * p0 * (1 - p0))
  return [Math.max(1, Math.ceil(n * p0 - 3 * sd)), Math.min(n - 1, Math.floor(n * p0 + 3 * sd))]
}
let TEST_TRIPLES = 0
for (let n = N_LO; n <= N_HI; n += 1) for (const p0 of P0S) { const [a, b] = testRange(n, p0); TEST_TRIPLES += b - a + 1 }

const DIRS = [
  { sym: '>', word: 'greater than' },
  { sym: '<', word: 'less than' },
  { sym: '≠', word: 'different from' },
]

// ---------------------------------------------------------------------------
// CALC GENERATORS
// ---------------------------------------------------------------------------
const calc = [
  {
    id: 'stats3-se-phat',
    concept: 'sampling-dist-phat',
    kind: 'calc',
    space: CTX.length * PAIRS,
    make(rng) {
      const c = rng.pick(CTX)
      const n = rng.int(N_LO, N_HI)
      const x = rng.int(xLo(n), xHi(n))
      const ph = x / n
      const se = Math.sqrt((ph * (1 - ph)) / n)
      return {
        prompt: `In a random sample of ${n} ${c.who}, ${x} ${c.trait}. What is the standard error of p̂ (to 4 decimal places)?`,
        correct: fmt(se, 4),
        wrongs: [
          fmt((ph * (1 - ph)) / n, 4), // forgot the square root
          fmt(Math.sqrt(ph * (1 - ph)) / n, 4), // divided by n outside the root instead of inside
          fmt(Math.sqrt(ph / n), 4), // dropped the (1 − p̂) factor
        ],
        explanation: `p̂ = ${x}/${n} = ${fmt(ph, 4)}, so SE = √(p̂(1 − p̂)/n) = √(${fmt(ph, 4)}·${fmt(1 - ph, 4)}/${n}) ≈ ${fmt(se, 4)}. The most common slip is forgetting the square root, which reports a variance instead of a standard error.`,
      }
    },
  },
  {
    id: 'stats3-one-prop-interval',
    concept: 'one-prop-interval',
    kind: 'calc',
    space: CTX.length * PAIRS * LEVELS.length * 2,
    make(rng) {
      const c = rng.pick(CTX)
      const n = rng.int(N_LO, N_HI)
      const x = rng.int(xLo(n), xHi(n))
      const C = rng.pick(LEVELS)
      const askMoe = rng.chance(0.5)
      const ph = x / n
      const se = Math.sqrt((ph * (1 - ph)) / n)
      const z = zStar(C)
      const me = z * se
      const meOne = ONE_TAIL_Z[C] * se // used a one-tail critical value
      const meNoRoot = z * ((ph * (1 - ph)) / n) // forgot the square root in SE
      const meNoZ = se // forgot to multiply by z*
      const iv = (m) => `(${fmt(ph - m, 3)}, ${fmt(ph + m, 3)})`
      const show = askMoe ? (m) => fmt(m, 4) : iv
      return {
        prompt: `A random sample of ${n} ${c.who} finds that ${x} ${c.trait}. ${askMoe ? `What is the margin of error (to 4 decimal places) for a ${cl(C)} confidence interval for` : `Which is the ${cl(C)} confidence interval for`} ${prop(c)}?`,
        correct: show(me),
        wrongs: [show(meOne), show(meNoRoot), show(meNoZ)],
        explanation: `p̂ = ${fmt(ph, 4)}, SE = √(p̂(1 − p̂)/n) ≈ ${fmt(se, 4)}, z* = ${z} for ${cl(C)}, so ME = ${z}·${fmt(se, 4)} ≈ ${fmt(me, 4)}. Using ${ONE_TAIL_Z[C]} (a one-tail critical value) is the classic trap: a ${cl(C)} interval splits the leftover ${fmt(1 - C, 2)} between both tails.`,
      }
    },
  },
  {
    id: 'stats3-sample-size',
    concept: 'one-prop-interval',
    kind: 'calc',
    space: CTX.length * 82 * 11 * LEVELS.length,
    make(rng) {
      const c = rng.pick(CTX)
      const C = rng.pick(LEVELS)
      const m = round(0.01 + 0.005 * rng.int(0, 10), 3)
      const guess = rng.chance(1 / 82) ? null : rng.int(10, 90) / 100
      const p = guess ?? 0.5
      const z = zStar(C)
      const raw = (z * z * p * (1 - p)) / (m * m)
      const n = Math.ceil(raw - 1e-9)
      const down = Math.floor(raw + 1e-9) // rounded down instead of up
      if (down === n) return null
      const noSquare = Math.ceil((z * p * (1 - p)) / m) // forgot to square (z*/ME)
      const oneTail = Math.ceil((ONE_TAIL_Z[C] ** 2 * p * (1 - p)) / (m * m)) // one-tail critical value
      const ctxLine = guess == null ? 'There is no prior estimate, so use p* = 0.5.' : `A pilot study suggests about ${Math.round(guess * 100)}% ${c.trait}.`
      return {
        prompt: `You want a ${cl(C)} confidence interval for ${prop(c)} with a margin of error of at most ${fmt(m, 3)}. ${ctxLine} What is the smallest sample size that works?`,
        correct: String(n),
        wrongs: [String(down), String(noSquare), String(oneTail)],
        explanation: `Solve z*·√(p*(1 − p*)/n) ≤ ME: n ≥ (z*/ME)²·p*(1 − p*) = (${z}/${fmt(m, 3)})²·${fmt(p, 2)}·${fmt(1 - p, 2)} ≈ ${fmt(raw, 2)}, so n = ${n}. Always round UP; rounding down to ${down} leaves the margin of error slightly too big.`,
      }
    },
  },
  {
    id: 'stats3-one-prop-z',
    concept: 'one-prop-test',
    kind: 'calc',
    space: CTX.length * TEST_TRIPLES,
    make(rng) {
      const c = rng.pick(CTX)
      const n = rng.int(N_LO, N_HI)
      const p0 = rng.pick(P0S)
      const [a, b] = testRange(n, p0)
      const x = rng.int(a, b)
      const ph = x / n
      const se0 = Math.sqrt((p0 * (1 - p0)) / n)
      const z = (ph - p0) / se0
      const zPhat = (ph - p0) / Math.sqrt((ph * (1 - ph)) / n) // used p̂ (interval SE) instead of p0
      const zNoRoot = (ph - p0) / ((p0 * (1 - p0)) / n) // forgot the square root
      const zFlip = -z // subtracted in the wrong order (p0 − p̂)
      const zDrop = (ph - p0) / Math.sqrt(p0 / n) // dropped the (1 − p0) factor from the SE
      const w1 = fmt(zPhat, 2) === fmt(z, 2) ? zDrop : zPhat
      return {
        prompt: `A sign at the Footbath claims ${Math.round(p0 * 100)}% of ${c.pop} ${c.trait}. In a random sample of ${n} ${c.who}, ${x} ${c.trait}. For H₀: p = ${fmt(p0, 2)}, what is the test statistic?`,
        correct: `z = ${fmt(z, 2)}`,
        wrongs: [`z = ${fmt(w1, 2)}`, `z = ${fmt(zNoRoot, 2)}`, `z = ${fmt(zFlip, 2)}`],
        explanation: `p̂ = ${fmt(ph, 4)}. A test assumes H₀ is true, so the SE uses p₀: √(${fmt(p0, 2)}·${fmt(1 - p0, 2)}/${n}) ≈ ${fmt(se0, 4)}, and z = (p̂ − p₀)/SE ≈ ${fmt(z, 2)}. Putting p̂ in the SE is the interval formula, not the test formula.`,
      }
    },
  },
  {
    id: 'stats3-p-value',
    concept: 'one-prop-test',
    kind: 'calc',
    // z from ±0.50 to ±3.20 in 0.01 steps (542 values) × 3 alternatives × 81 null values × contexts.
    space: CTX.length * 542 * 3 * P0S.length,
    make(rng) {
      const c = rng.pick(CTX)
      const mag = rng.int(50, 320) / 100
      const z = rng.chance(0.5) ? mag : -mag
      const d = rng.pick(DIRS)
      const p0 = rng.pick(P0S)
      const upper = 1 - normCdf(z)
      const lower = normCdf(z)
      let p
      let wrongs
      if (d.sym === '>') {
        p = upper
        wrongs = [2 * Math.min(upper, lower), lower, upper / 2] // two-sided by mistake; wrong tail; halved a one-sided p
      } else if (d.sym === '<') {
        p = lower
        wrongs = [2 * Math.min(upper, lower), upper, lower / 2]
      } else {
        const tail = 1 - normCdf(Math.abs(z))
        p = 2 * tail
        wrongs = [tail, 1 - 2 * tail, 1 - tail] // only one tail; reported the middle area; one tail on the wrong side
      }
      return {
        prompt: `Testing H₀: p = ${fmt(p0, 2)} against Hₐ: p ${d.sym} ${fmt(p0, 2)} for ${prop(c)}, a random sample gives z = ${fmt(z, 2)}. What is the p-value?`,
        correct: fmt(p, 4),
        wrongs: wrongs.map((w) => fmt(w, 4)),
        explanation: `The p-value is the probability, assuming H₀ is true, of a z at least as extreme as ${fmt(z, 2)} in the direction of Hₐ (${d.word}). ${d.sym === '≠' ? 'A two-sided alternative counts both tails, so double the single-tail area.' : 'A one-sided alternative uses only the tail Hₐ points to; do not double it.'} The answer is ${fmt(p, 4)}.`,
      }
    },
  },
  {
    id: 'stats3-decision',
    concept: 'one-prop-test',
    kind: 'calc',
    space: CTX.length * 2496 * 3 * 3 * P0S.length,
    make(rng) {
      const c = rng.pick(CTX)
      const pv = rng.int(5, 2500) / 10000
      const alpha = rng.pick([0.01, 0.05, 0.1])
      if (Math.abs(pv - alpha) < 1e-9) return null
      const d = rng.pick(DIRS)
      const p0 = rng.pick(P0S)
      const claim = `${prop(c)} is ${d.word} ${fmt(p0, 2)}`
      const rej = `Reject H₀. There is convincing evidence that ${claim}.`
      const ftr = `Fail to reject H₀. There is not convincing evidence that ${claim}.`
      // distractors match the key's length and register so length isn't a tell
      const acceptH0 = `Accept H₀. There is convincing evidence that ${prop(c)} is exactly ${fmt(p0, 2)}.` // treats "fail to reject" as proof
      const proveHa = `Reject H₀. The data prove beyond all doubt that ${claim}.` // evidence is not proof
      const isRej = pv < alpha
      return {
        prompt: `Testing H₀: p = ${fmt(p0, 2)} vs Hₐ: p ${d.sym} ${fmt(p0, 2)} for ${prop(c)}, conditions are met and the p-value is ${fmt(pv, 4)}. Using α = ${fmt(alpha, 2)}, which conclusion is correct?`,
        correct: isRej ? rej : ftr,
        wrongs: isRej ? [ftr, acceptH0, proveHa] : [rej, acceptH0, `Reject H₀ because the p-value is greater than α, so there is evidence that ${claim}.`],
        explanation: `${fmt(pv, 4)} ${isRej ? '<' : '>'} α = ${fmt(alpha, 2)}, so we ${isRej ? 'reject' : 'fail to reject'} H₀ and state the conclusion about the parameter in context. Never "accept" H₀ or say anything is proven; a test only weighs evidence against H₀.`,
      }
    },
  },
  {
    id: 'stats3-two-prop-z',
    concept: 'two-prop-inference',
    kind: 'calc',
    // n1, n2 ∈ [100, 600]; p̂1 percent 25–75 (all counts stay ≥ 13); p̂2 differs by ±1..12 points
    space: CTX2.length * 501 * 501 * 51 * 24,
    make(rng) {
      const c = rng.pick(CTX2)
      const n1 = rng.int(100, 600)
      const n2 = rng.int(100, 600)
      const k1 = rng.int(25, 75)
      const dk = rng.int(1, 12) * (rng.chance(0.5) ? 1 : -1)
      const x1 = Math.round((n1 * k1) / 100)
      const x2 = Math.round((n2 * (k1 + dk)) / 100)
      const p1 = x1 / n1
      const p2 = x2 / n2
      const pc = (x1 + x2) / (n1 + n2)
      const seP = Math.sqrt(pc * (1 - pc) * (1 / n1 + 1 / n2))
      const z = (p1 - p2) / seP
      const zUnpooled = (p1 - p2) / Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2) // used unpooled SE in a test
      const zNoRoot = (p1 - p2) / (pc * (1 - pc) * (1 / n1 + 1 / n2)) // forgot the square root
      const zOneN = (p1 - p2) / Math.sqrt((pc * (1 - pc)) / n1) // ignored the second sample size
      // added the two standard errors instead of adding the variances under one root
      const zAddSE = (p1 - p2) / (Math.sqrt((p1 * (1 - p1)) / n1) + Math.sqrt((p2 * (1 - p2)) / n2))
      const w1 = fmt(zUnpooled, 2) === fmt(z, 2) ? zAddSE : zUnpooled
      return {
        prompt: `Random samples: ${x1} of ${n1} ${c.g1} and ${x2} of ${n2} ${c.g2} ${c.trait}. For H₀: p₁ = p₂, what is the two-proportion z statistic (group 1 minus group 2)?`,
        correct: `z = ${fmt(z, 2)}`,
        wrongs: [`z = ${fmt(w1, 2)}`, `z = ${fmt(zNoRoot, 2)}`, `z = ${fmt(zOneN, 2)}`],
        explanation: `Under H₀ the two proportions are equal, so pool them: p̂c = (${x1} + ${x2})/(${n1} + ${n2}) ≈ ${fmt(pc, 4)}, SE = √(p̂c(1 − p̂c)(1/n₁ + 1/n₂)) ≈ ${fmt(seP, 4)}, z ≈ ${fmt(z, 2)}. The unpooled SE belongs to the interval, not the test.`,
      }
    },
  },
  {
    id: 'stats3-two-prop-interval',
    concept: 'two-prop-inference',
    kind: 'calc',
    space: CTX2.length * 501 * 501 * 51 * 24 * LEVELS.length,
    make(rng) {
      const c = rng.pick(CTX2)
      const n1 = rng.int(100, 600)
      const n2 = rng.int(100, 600)
      const k1 = rng.int(25, 75)
      const dk = rng.int(1, 12) * (rng.chance(0.5) ? 1 : -1)
      const C = rng.pick(LEVELS)
      const x1 = Math.round((n1 * k1) / 100)
      const x2 = Math.round((n2 * (k1 + dk)) / 100)
      const p1 = x1 / n1
      const p2 = x2 / n2
      const diff = p1 - p2
      const v = (p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2
      const se = Math.sqrt(v)
      const pc = (x1 + x2) / (n1 + n2)
      const z = zStar(C)
      const iv = (m) => `(${fmt(diff - m, 3)}, ${fmt(diff + m, 3)})`
      const mePooled = z * Math.sqrt(pc * (1 - pc) * (1 / n1 + 1 / n2)) // used the pooled SE (test formula) in an interval
      const meAddSE = z * (Math.sqrt((p1 * (1 - p1)) / n1) + Math.sqrt((p2 * (1 - p2)) / n2)) // added SEs instead of variances
      const w3 = iv(mePooled) === iv(z * se) ? meAddSE : mePooled
      return {
        prompt: `Random samples: ${x1} of ${n1} ${c.g1} and ${x2} of ${n2} ${c.g2} ${c.trait}. Which is the ${cl(C)} confidence interval for p₁ − p₂?`,
        correct: iv(z * se),
        wrongs: [
          iv(ONE_TAIL_Z[C] * se), // one-tail critical value
          iv(z * v), // forgot the square root
          iv(w3),
        ],
        explanation: `p̂₁ − p̂₂ = ${fmt(diff, 4)}, SE = √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂) ≈ ${fmt(se, 4)}, and z* = ${z}, so the interval is ${iv(z * se)}. Intervals use the unpooled SE because they do not assume p₁ = p₂.`,
      }
    },
  },
  {
    id: 'stats3-ci-vs-test',
    concept: 'one-prop-interval',
    kind: 'calc',
    // center 0.150–0.850 (701) × half-width 0.010–0.080 (71) × 4 levels × p0 within ±0.10 (21) × contexts
    space: CTX.length * 701 * 71 * 4 * 21,
    make(rng) {
      const c = rng.pick(CTX)
      const ctr = rng.int(150, 850) / 1000
      const h = rng.int(10, 80) / 1000
      const C = rng.pick([0.9, 0.95, 0.98, 0.99])
      const p0 = round(Math.round(ctr * 100) / 100 + rng.int(-10, 10) / 100, 2)
      const L = round(ctr - h, 3)
      const U = round(ctr + h, 3)
      if (Math.abs(p0 - L) < 1e-9 || Math.abs(p0 - U) < 1e-9) return null
      const inside = p0 > L && p0 < U
      const a = fmt(1 - C, 2)
      const rej = `Reject H₀, because ${fmt(p0, 2)} is not in the interval.`
      const ftr = `Fail to reject H₀, because ${fmt(p0, 2)} is a plausible value in the interval.`
      return {
        prompt: `A ${cl(C)} confidence interval for ${prop(c)} is (${fmt(L, 3)}, ${fmt(U, 3)}). Using the same data, what is the result of a two-sided test of H₀: p = ${fmt(p0, 2)} at α = ${a}?`,
        correct: inside ? ftr : rej,
        wrongs: inside
          ? [rej, `Accept H₀, which proves p = ${fmt(p0, 2)}.`, `Reject H₀, because the interval does not have ${fmt(p0, 2)} at its center.`]
          : [ftr, `Accept H₀, because the interval is narrow.`, `Fail to reject H₀, because ${fmt(p0, 2)} is within ${fmt(1 - C, 2)} of an endpoint.`],
        explanation: `A ${cl(C)} interval matches a two-sided test at α = ${a}: values inside the interval are plausible, values outside are rejected. ${fmt(p0, 2)} is ${inside ? 'inside, so fail to reject (never "accept")' : 'outside, so reject H₀'}.`,
      }
    },
  },
  {
    id: 'stats3-conditions-check',
    concept: 'inference-conditions',
    kind: 'calc',
    space: PEOPLE.length * (1401 * 61 * 50 + 121 * 8 * 2 * 50 + 1401 * 61 * 8 + 1401 * 61 * 50 * 4),
    make(rng) {
      const c = rng.pick(PEOPLE)
      const mode = rng.pick(['ok', 'counts', 'tenpct', 'random'])
      let n
      let x
      let N
      let method = 'a random sample of'
      if (mode === 'counts') {
        n = rng.int(30, 150)
        const s = rng.int(2, 9)
        x = rng.chance(0.5) ? s : n - s
        N = n * rng.int(11, 60)
      } else {
        n = rng.int(100, 1500)
        x = Math.round((n * rng.int(20, 80)) / 100)
        N = n * (mode === 'tenpct' ? rng.int(2, 9) : rng.int(11, 60))
        if (mode === 'random') method = rng.pick(['a voluntary online poll answered by', 'the first people to pass a reporter at the gate, a group of', 'a convenience sample of', 'call-ins to a local radio show from'])
      }
      const labels = {
        ok: 'All three conditions (Random, 10%, Large Counts) are met.',
        counts: 'Large Counts fails: np̂ or n(1 − p̂) is below 10.',
        tenpct: '10% fails: the sample is more than 10% of the population.',
        random: 'Random fails: the data do not come from a random sample.',
      }
      const why = {
        ok: `The sample is random, n = ${n} is at most 10% of ${num(N)}, and both counts (${x} and ${n - x}) are at least 10.`,
        counts: `There are only ${Math.min(x, n - x)} ${x < n - x ? 'successes' : 'failures'}, below 10, so the sampling distribution of p̂ may not be approximately normal.`,
        tenpct: `n = ${n} is more than 10% of N = ${num(N)}, so sampling without replacement breaks the independence the SE formula relies on.`,
        random: 'A voluntary or convenience sample is not random, so no amount of data fixes the bias; inference to the population is not justified.',
      }
      return {
        prompt: `Planning a one-proportion z interval: data come from ${method} ${n} of the ${num(N)} ${c.pop}; ${x} of them ${c.trait}. Which is true about the conditions?`,
        correct: labels[mode],
        wrongs: Object.keys(labels).filter((k) => k !== mode).map((k) => labels[k]),
        explanation: why[mode],
      }
    },
  },
  {
    id: 'stats3-type2-prob',
    concept: 'errors-power',
    kind: 'calc',
    // 3 α × power 0.40–0.99 (60) × p0 0.20–0.80 (61) × alternative offset (26) × 2 questions × contexts
    space: CTX.length * 3 * 60 * 61 * 26 * 2,
    make(rng) {
      const c = rng.pick(CTX)
      const alpha = rng.pick([0.01, 0.05, 0.1])
      const power = rng.int(40, 99) / 100
      const p0 = rng.int(20, 80) / 100
      const off = rng.int(3, 15) / 100 * (rng.chance(0.5) ? 1 : -1)
      const pa = round(p0 + off, 2)
      const askI = rng.chance(0.25)
      const correct = askI ? alpha : 1 - power
      const cand = askI
        ? [1 - power, power, 1 - alpha] // confused with Type II; reported power; confused with confidence level
        : [alpha, power, 1 - alpha] // confused with Type I; reported power itself; confused with confidence level
      return {
        prompt: `A test of H₀: p = ${fmt(p0, 2)} for ${prop(c)} uses α = ${fmt(alpha, 2)}. Its power against the alternative p = ${fmt(pa, 2)} is ${fmt(power, 2)}. ${askI ? 'What is the probability of a Type I error?' : `If p is really ${fmt(pa, 2)}, what is the probability of a Type II error?`}`,
        correct: fmt(correct, 2),
        wrongs: cand.map((w) => fmt(w, 2)),
        explanation: askI
          ? `P(Type I error) = α = ${fmt(alpha, 2)}: the chance of rejecting a true H₀. Power (${fmt(power, 2)}) is about correctly rejecting a false H₀.`
          : `P(Type II error) = 1 − power = 1 − ${fmt(power, 2)} = ${fmt(1 - power, 2)}: the chance of failing to reject H₀ when p really is ${fmt(pa, 2)}. α is the Type I probability, a different error.`,
      }
    },
  },
]

// ---------------------------------------------------------------------------
// ERRORS IN CONTEXT (parameterized concept items)
// ---------------------------------------------------------------------------
const ERR_CTX = [
  { h0: 'a board-game spinner lands on STAR on 10% of spins, as the box says', ha: 'the spinner lands on STAR less often than the box says' },
  { h0: 'the share of season-pass holders renewing is the same as last year', ha: 'the renewal share has dropped from last year' },
  { h0: 'a new free-towel offer does not change the share of guests arriving early', ha: 'the offer increases the share of guests arriving early' },
  { h0: 'half of county residents support a new bus line to the springs', ha: 'more than half support the new line' },
  { h0: 'the seed shed\'s packets have the advertised sprouting rate', ha: 'the packets have a lower sprouting rate than advertised' },
  { h0: 'the proportion of cracked teacups in a shipment is 5%', ha: 'the cracked proportion is greater than 5%' },
  { h0: 'a text invitation and an email invitation have the same reply rate', ha: 'the reply rates differ' },
  { h0: 'the share of stone throws ending in a long skip matches the usual rate', ha: 'long skips happen more often than the usual rate' },
  { h0: 'the share of bus riders carrying umbrellas is 60%', ha: 'the share is different from 60%' },
  { h0: 'a new gate procedure does not change the share of guests waiting over 20 minutes', ha: 'the new procedure reduces that share' },
  { h0: 'the token flipped to pick who soaks first lands sun side up half the time', ha: 'the token does not land sun side up half the time' },
  { h0: 'the share of lantern kits that light on the first try is as advertised', ha: 'the share is lower than advertised' },
]
const errorsInContext = {
  id: 'stats3-errors-context',
  concept: 'errors-power',
  kind: 'concept',
  space: ERR_CTX.length * 2,
  make(rng) {
    const c = rng.pick(ERR_CTX)
    const askI = rng.chance(0.5)
    const t1 = `Concluding that ${c.ha}, when in fact ${c.h0}.`
    const t2 = `Not concluding that ${c.ha}, when in fact ${c.ha}.`
    const ok1 = `Concluding that ${c.ha}, when in fact ${c.ha}.`
    const ok2 = `Not concluding that ${c.ha}, when in fact ${c.h0}.`
    return {
      prompt: `H₀: ${c.h0}. Hₐ: ${c.ha}. Which describes a ${askI ? 'Type I' : 'Type II'} error?`,
      correct: askI ? t1 : t2,
      wrongs: askI ? [t2, ok1, ok2] : [t1, ok1, ok2],
      explanation: askI
        ? 'A Type I error is rejecting a TRUE null: you find evidence for Hₐ when H₀ is actually true (a false alarm). Its probability is α.'
        : 'A Type II error is failing to reject a FALSE null: Hₐ is true but the data were not convincing (a miss). Its probability is 1 − power.',
    }
  },
}

// ---------------------------------------------------------------------------
// FACT POOLS
// ---------------------------------------------------------------------------
// Why each tempting false is false (merged into the factPools below).
const WHY = {
  'stats3-facts-sampling': {
    'Its mean equals the sample proportion from your one sample.': 'The sampling distribution is centered at the PARAMETER p. Your one p̂ is just one value from that distribution.',
    'Its standard deviation is √(p(1 − p))/n.': 'The n goes inside the square root: √(p(1 − p)/n). Dividing outside the root shrinks the spread far too much.',
    'It is approximately normal only if the population is normally distributed.': 'A yes/no population is never normal. Normality of p̂ comes from Large Counts: np ≥ 10 and n(1 − p) ≥ 10.',
    'A larger sample removes bias caused by a voluntary response sample.': 'Sample size reduces variability, not bias. A big voluntary-response sample is just a precise wrong answer.',
    'Its standard deviation is smallest when p = 0.5.': 'p(1 − p) is LARGEST at p = 0.5, so the spread is biggest there, which is why p* = 0.5 is the safe planning value.',
    'Its standard deviation grows as the sample size grows.': 'n is in the denominator: larger samples give LESS variable p̂ values.',
    'It shows the distribution of individual responses in one sample.': 'That is the data distribution. The sampling distribution shows p̂ across many possible samples.',
  },
  'stats3-facts-ci': {
    '95% of the sample values fall inside a 95% confidence interval.': 'The interval estimates the parameter p. It says nothing about where individual responses fall.',
    'Raising the confidence level makes the interval narrower.': 'More confidence needs a bigger z*, which makes the margin of error and the interval wider.',
    'The margin of error accounts for undercoverage and nonresponse.': 'The margin of error covers only random sampling variability. Bias from undercoverage or nonresponse is not included.',
    'The interval is centered at the true population proportion p.': 'p is unknown. The interval is centered at the statistic p̂.',
    'A 95% interval means 95% of all future sample proportions will fall in it.': 'The 95% is the long-run rate at which intervals built this way capture p. It is not a prediction range for future p̂ values.',
    'A wider interval is always more useful because it is more precise.': 'A wider interval is LESS precise. Higher confidence costs precision.',
    'If an interval contains 0.5, the true proportion must equal 0.5.': '0.5 is only one plausible value. Every value in the interval is plausible.',
    'With no prior estimate, use p* = 0.1 because it gives the smallest required sample.': 'Use p* = 0.5. It gives the largest p(1 − p), so the sample is guaranteed big enough whatever p turns out to be.',
  },
  'stats3-facts-tests': {
    'A p-value of 0.03 means there is a 97% chance Hₐ is true.': 'A p-value is computed assuming H₀ is true. It gives no probability that either hypothesis is true.',
    'Hypotheses can be written as H₀: p̂ = 0.5.': 'Hypotheses are about the unknown parameter p. We already know p̂ exactly.',
    'If the p-value is greater than α, we accept H₀.': 'We "fail to reject" H₀. A lack of evidence against a claim does not show the claim is true.',
    'A small p-value proves that Hₐ is true.': 'A small p-value is strong evidence against H₀, not proof. Type I errors happen at rate α.',
    'A large p-value proves that H₀ is true.': 'A large p-value means the data are consistent with H₀. They may be consistent with other values too.',
    'It is fine to choose a one-sided Hₐ after seeing which way the data went.': 'Hypotheses must come from the question before the data. Choosing the side afterward cuts the p-value in half unfairly.',
    'The p-value is the probability of a Type II error.': 'A Type II error has probability β, which depends on the true alternative. The p-value comes from the observed data under H₀.',
    'α is calculated from the sample data.': 'α is chosen BEFORE collecting data, as the cutoff for "convincing." The p-value is what comes from the data.',
  },
  'stats3-facts-power': {
    'A Type I error is failing to reject a false H₀.': 'That describes a Type II error. A Type I error rejects a TRUE H₀.',
    'A Type II error is rejecting a true H₀.': 'That describes a Type I error. A Type II error fails to reject a FALSE H₀.',
    'Power is the probability that H₀ is true.': 'Power is P(reject H₀ | a specific alternative is true). Tests never give the probability that H₀ is true.',
    'Increasing the sample size increases the chance of a Type I error.': 'P(Type I) is α, which you set. A larger n raises power without changing α.',
    'Power is higher against an alternative that is very close to p₀.': 'Alternatives close to p₀ are hard to tell apart from H₀, so power is LOW there.',
    'You can make both error probabilities zero by choosing α = 0.': 'With α = 0 you never reject, so every false H₀ becomes a Type II error (β = 1).',
    'The probability of a Type II error equals α.': 'α is P(Type I). P(Type II) is β = 1 − power.',
    'Power does not depend on the sample size.': 'A larger n shrinks the standard error, which makes real differences easier to detect and raises power.',
  },
  'stats3-facts-conditions': {
    'The Large Counts condition checks that the sample is random.': 'Large Counts checks the normal shape of p̂. Randomness is its own condition.',
    'Large Counts is met whenever n ≥ 30.': 'n ≥ 30 is a guideline for means. For proportions, check the actual success and failure counts (each ≥ 10).',
    'For a test, Large Counts uses p̂ instead of p₀.': 'A test assumes H₀, so it checks np₀ ≥ 10 and n(1 − p₀) ≥ 10.',
    'A huge voluntary-response sample satisfies the Random condition.': 'Size cannot fix self-selection. A voluntary response sample is not random.',
    'Two-proportion procedures work for before-and-after measurements on the same people.': 'The same people measured twice are not independent groups, so two-proportion z procedures do not apply.',
    'The 10% condition checks that the sampling distribution is approximately normal.': 'The 10% condition protects independence (so the SD formula holds). Large Counts is the normality check.',
    'If conditions fail, a larger confidence level fixes the problem.': 'Changing C only changes z*. It does nothing about bias, dependence, or a non-normal shape.',
    'Large Counts requires at least 10 people in the sample.': 'It requires at least 10 successes AND 10 failures, so the sample must be well over 10.',
  },
}

const facts = [
  pool({
    id: 'stats3-facts-sampling',
    concept: 'sampling-dist-phat',
    stem: 'the sampling distribution of a sample proportion p̂',
    truths: [
      'Its mean equals the population proportion p, so p̂ is an unbiased estimator of p.',
      'Its standard deviation is √(p(1 − p)/n) when the 10% condition holds.',
      'Quadrupling the sample size cuts its standard deviation in half.',
      'It is approximately normal when np ≥ 10 and n(1 − p) ≥ 10.',
      'Larger random samples make p̂ less variable from sample to sample.',
      'It describes the values of p̂ from all possible random samples of the same size.',
      'When p is unknown, the standard error replaces p with p̂ in √(p(1 − p)/n).',
      'Its spread does not depend on the population size, as long as the sample is under 10% of the population.',
      'Its standard deviation is largest, for a fixed n, when p = 0.5.',
    ],
    falses: [
      'Its mean equals the sample proportion from your one sample.',
      'Its standard deviation is √(p(1 − p))/n.',
      'Doubling the sample size cuts its standard deviation in half.',
      'It is approximately normal whenever n ≥ 30.',
      'It is approximately normal only if the population is normally distributed.',
      'A larger sample removes bias caused by a voluntary response sample.',
      'The 10% condition is what makes its shape approximately normal.',
      'Its standard deviation is smallest when p = 0.5.',
      'Its standard deviation grows as the sample size grows.',
      'It shows the distribution of individual responses in one sample.',
    ],
    why: {
      'It is approximately normal whenever n ≥ 30.': 'n ≥ 30 is a guideline for sample means. For proportions, the check is Large Counts: np ≥ 10 and n(1 − p) ≥ 10.',
      'The 10% condition is what makes its shape approximately normal.': 'The 10% condition protects independence (so the SD formula works). Large Counts is the normality check.',
      'Doubling the sample size cuts its standard deviation in half.': 'The SD shrinks by √n, so you need 4 times the sample to halve it.',
    },
  }),
  pool({
    id: 'stats3-facts-ci',
    concept: 'one-prop-interval',
    stem: 'confidence intervals for a population proportion',
    truths: [
      'A 95% confidence level means about 95% of intervals built this way from repeated random samples capture the true proportion.',
      'Raising the confidence level, with n fixed, makes the interval wider.',
      'The margin of error accounts only for random sampling variability, not for bias.',
      'The interval is centered at the sample proportion p̂.',
      'The margin of error equals z* times the standard error.',
      'Using a larger random sample, with confidence fixed, makes the interval narrower.',
      'The point estimate is the midpoint of the interval, and the margin of error is half its width.',
      'A specific computed interval either captures p or it does not; the 95% refers to the method.',
      'To estimate a required sample size with no prior estimate, use p* = 0.5 because it gives the largest margin of error.',
    ],
    falses: [
      'There is a 95% probability that the true proportion lies in this particular computed interval.',
      '95% of the sample values fall inside a 95% confidence interval.',
      'Raising the confidence level makes the interval narrower.',
      'The margin of error accounts for undercoverage and nonresponse.',
      'The interval is centered at the true population proportion p.',
      'A 95% interval means 95% of all future sample proportions will fall in it.',
      'To halve the margin of error, double the sample size.',
      'A wider interval is always more useful because it is more precise.',
      'The critical value for a 95% interval is 1.645.',
      'If an interval contains 0.5, the true proportion must equal 0.5.',
      'With no prior estimate, use p* = 0.1 because it gives the smallest required sample.',
    ],
    why: {
      'There is a 95% probability that the true proportion lies in this particular computed interval.': 'Once computed, the interval either contains p or not. The 95% describes the long-run capture rate of the method.',
      'The critical value for a 95% interval is 1.645.': '1.645 leaves 5% in ONE tail (a 90% interval). A 95% interval uses 1.96.',
      'To halve the margin of error, double the sample size.': 'ME is proportional to 1/√n, so halving it takes 4 times the sample size.',
    },
  }),
  pool({
    id: 'stats3-facts-tests',
    concept: 'one-prop-test',
    stem: 'significance tests and p-values for proportions',
    truths: [
      'The p-value is the probability, assuming H₀ is true, of a statistic at least as extreme as the one observed.',
      'Hypotheses are always written about a parameter such as p, never about p̂.',
      'A small p-value is evidence against H₀ and in favor of Hₐ.',
      'If the p-value is greater than α, we fail to reject H₀.',
      'The one-proportion z test computes its standard error from p₀, the null value.',
      'A two-sided p-value is twice the one-tail area beyond the observed z.',
      'Failing to reject H₀ does not show that H₀ is true.',
      'The alternative hypothesis comes from the research question, before looking at the data.',
      'The two-proportion z test pools the samples because H₀ says p₁ = p₂.',
    ],
    falses: [
      'The p-value is the probability that H₀ is true.',
      'A p-value of 0.03 means there is a 97% chance Hₐ is true.',
      'Hypotheses can be written as H₀: p̂ = 0.5.',
      'If the p-value is greater than α, we accept H₀.',
      'The one-proportion z test uses p̂ in its standard error.',
      'A small p-value proves that Hₐ is true.',
      'A large p-value proves that H₀ is true.',
      'It is fine to choose a one-sided Hₐ after seeing which way the data went.',
      'A statistically significant result must be large enough to matter in practice.',
      'The p-value is the probability of a Type II error.',
      'α is calculated from the sample data.',
    ],
    why: {
      'The p-value is the probability that H₀ is true.': 'The p-value is computed ASSUMING H₀ is true; it measures how surprising the data are under H₀, not the chance H₀ is right.',
      'The one-proportion z test uses p̂ in its standard error.': 'Tests assume H₀, so they use p₀ in the SE. Intervals use p̂.',
      'A statistically significant result must be large enough to matter in practice.': 'With a large n, a tiny, unimportant difference can still give a small p-value.',
    },
  }),
  pool({
    id: 'stats3-facts-power',
    concept: 'errors-power',
    stem: 'Type I errors, Type II errors, and power',
    truths: [
      'A Type I error is rejecting H₀ when H₀ is actually true.',
      'A Type II error is failing to reject H₀ when Hₐ is actually true.',
      'The probability of a Type I error equals the significance level α.',
      'Power is the probability of rejecting H₀ when a specific alternative is true.',
      'Power equals 1 minus the probability of a Type II error.',
      'Increasing the sample size increases power, with α fixed.',
      'Raising α increases power but also increases the chance of a Type I error.',
      'Power is higher against an alternative value that is farther from p₀.',
      'Lowering α from 0.05 to 0.01 makes a Type II error more likely, all else equal.',
    ],
    falses: [
      'A Type I error is failing to reject a false H₀.',
      'A Type II error is rejecting a true H₀.',
      'Power is the probability that H₀ is true.',
      'Power equals 1 − α.',
      'Lowering α increases power.',
      'Increasing the sample size increases the chance of a Type I error.',
      'Power is higher against an alternative that is very close to p₀.',
      'You can make both error probabilities zero by choosing α = 0.',
      'The probability of a Type II error equals α.',
      'A Type II error can happen only when you reject H₀.',
      'Power does not depend on the sample size.',
    ],
    why: {
      'Power equals 1 − α.': '1 − α is the chance of correctly failing to reject a TRUE H₀. Power = 1 − P(Type II) and is about a FALSE H₀.',
      'Lowering α increases power.': 'A smaller α makes rejection harder, so power goes down and Type II errors become more likely.',
      'A Type II error can happen only when you reject H₀.': 'A Type II error is a failure to reject; it can only happen when you do NOT reject H₀.',
    },
  }),
  pool({
    id: 'stats3-facts-conditions',
    concept: 'inference-conditions',
    stem: 'conditions for inference about proportions',
    truths: [
      'The Random condition requires a random sample or random assignment.',
      'The 10% condition (n ≤ 0.10N) is checked when sampling without replacement.',
      'For a one-proportion z test, Large Counts uses np₀ ≥ 10 and n(1 − p₀) ≥ 10.',
      'For a one-proportion z interval, Large Counts uses the observed counts of successes and failures.',
      'For two proportions, all four counts n₁p̂₁, n₁(1 − p̂₁), n₂p̂₂, and n₂(1 − p̂₂) should be at least 10.',
      'Two-proportion procedures need the two samples or groups to be independent of each other.',
      'Random assignment in an experiment lets you conclude cause and effect when results are significant.',
      'The 10% condition is not needed for a randomized experiment that does not sample from a larger population.',
    ],
    falses: [
      'The Large Counts condition checks that the sample is random.',
      'The 10% condition requires n to be at least 10% of the population.',
      'Large Counts is met whenever n ≥ 30.',
      'For a test, Large Counts uses p̂ instead of p₀.',
      'A huge voluntary-response sample satisfies the Random condition.',
      'Two-proportion procedures work for before-and-after measurements on the same people.',
      'The 10% condition checks that the sampling distribution is approximately normal.',
      'If conditions fail, a larger confidence level fixes the problem.',
      'Random sampling allows cause-and-effect conclusions.',
      'Large Counts requires at least 10 people in the sample.',
    ],
    why: {
      'The 10% condition requires n to be at least 10% of the population.': 'It is the reverse: the sample should be NO MORE than 10% of the population.',
      'Random sampling allows cause-and-effect conclusions.': 'Random sampling allows generalizing to the population; random assignment is what supports cause and effect.',
    },
  }),
]

// ---------------------------------------------------------------------------
// SCENARIOS
// ---------------------------------------------------------------------------
const scenarios = [
  scen({
    id: 'stats3-scn-procedure',
    concept: 'two-prop-inference',
    prompt: (ctx) => `${ctx} Which inference procedure fits best?`,
    answers: [
      {
        label: 'One-proportion z interval',
        why: 'One sample, one categorical variable, and the goal is to ESTIMATE a proportion: a one-proportion z interval.',
        contexts: [
          'A random sample of 500 county residents is asked whether they own a bicycle. Estimate the share of all residents who do.',
          'A game maker logs 800 randomly selected spins of a board-game spinner and wants a range of plausible values for the STAR rate.',
          'A pollster wants to estimate the proportion of season-pass holders who plan to renew, from a random sample of 300.',
          'A bus company randomly surveys 400 market-day riders to estimate the proportion who bring umbrellas.',
        ],
      },
      {
        label: 'One-proportion z test',
        why: 'One sample compared to a claimed value p₀: a one-proportion z test.',
        contexts: [
          'A sign says 25% of lantern kits include a spare wick. A random sample of 600 kits is used to check whether the true rate is lower.',
          'The springs claim 70% of guests arrive on foot. A random sample of 350 guests is used to test the claim.',
          'A student checks whether a wooden token used to pick who goes first lands sun side up more than half the time, using 400 flips.',
          'A seed shop claims 1 in 5 mystery seeds grows a red flower. A random sample of 500 seeds tests whether the rate differs from 0.20.',
        ],
      },
      {
        label: 'Two-proportion z interval',
        why: 'Two independent groups and the goal is to ESTIMATE the difference p₁ − p₂: a two-proportion z interval.',
        contexts: [
          'Random samples of lakeside and hillside picnickers are used to estimate how much the proportions who bring a blanket differ.',
          'Club members are randomly assigned an email or a text invitation. Estimate the difference in reply rates.',
          'Random samples of guests under 30 and guests 30 and older are used to estimate the difference in the share who bought a towel.',
          'Two spinner designs are each tested with random spins to estimate the difference in their STAR rates.',
        ],
      },
      {
        label: 'Two-proportion z test',
        why: 'Two independent groups and a question about WHETHER the proportions differ: a two-proportion z test with a pooled SE.',
        contexts: [
          'Is there convincing evidence that a higher share of North Village than South Village households hang a lantern? Random samples from each village.',
          'Guests are randomly assigned to get a free tea or not. Does the tea increase the proportion who stay over an hour?',
          'Random samples of flat-stone and round-stone throws are compared to test whether the long-skip rates differ.',
          'Random samples of bus and bicycle riders are used to test whether the proportions arriving before opening time differ.',
        ],
      },
      {
        label: 'One-sample t interval for a mean',
        why: 'The variable is QUANTITATIVE (an amount), so this is about a mean, not a proportion: a one-sample t interval.',
        contexts: [
          'A random sample of 40 picnickers records how many dollars each spent on food. Estimate the average spent.',
          'A random sample of 30 guests records how many minutes each waited at the gate. Estimate the mean wait.',
          'A random sample of 50 library visits records each visit\'s length in minutes. Estimate the mean length.',
          'A random sample of 25 rainy days records the total rainfall in millimeters. Estimate the mean rainfall.',
        ],
      },
    ],
  }),
  scen({
    id: 'stats3-scn-condition',
    concept: 'inference-conditions',
    prompt: (ctx) => `${ctx} Which condition for inference about a proportion is the biggest problem here?`,
    answers: [
      {
        label: 'Random: the data are not from a random sample or random assignment',
        why: 'Voluntary, convenience, or self-selected samples fail the Random condition, and no formula can fix that bias.',
        contexts: [
          'A radio host asks listeners to text in whether they think the town should add a bus stop; 2,000 people reply.',
          'A reporter interviews the first 150 guests who walk out of the valley gate.',
          'An online poll on a hobby forum collects 900 votes about a new logo design.',
          'A game maker counts the STAR rate on the 200 spins the shop owner happened to watch.',
        ],
      },
      {
        label: '10%: the sample is more than 10% of the population',
        why: 'When sampling without replacement, n must be at most 10% of N; otherwise the usual SE overstates the variability and observations are not close to independent.',
        contexts: [
          'A random sample of 120 is taken from the 400 employees working at the springs.',
          'A random sample of 60 is taken from the 300 servers working at a chain of tea houses.',
          'A random sample of 45 is taken from a 200-member bathing club.',
          'A random sample of 80 is taken from the 350 seats on a theater balcony.',
        ],
      },
      {
        label: 'Large Counts: too few successes or failures',
        why: 'With fewer than 10 expected successes or failures, the sampling distribution of p̂ is not approximately normal.',
        contexts: [
          'A random sample of 60 guests finds that 4 own a pair of snow sandals.',
          'A random sample of 50 very old seeds includes 3 that sprout.',
          'A random sample of 40 picnickers finds 37 brought a rain jacket.',
          'A random sample of 70 stone throws produced 2 throws with more than ten skips.',
        ],
      },
      {
        label: 'Independent groups: the two samples are not independent',
        why: 'Two-proportion procedures need two independent samples or groups. Paired or before-and-after data on the same people break that.',
        contexts: [
          'The same 200 guests are asked before and after a concert whether they plan to buy a towel; the two proportions are compared.',
          'Husbands and their wives (100 couples) are compared on whether each owns a bicycle.',
          'The same 150 guests are asked at noon and at midnight whether they feel sleepy; the two proportions are compared.',
          'Twins (80 pairs) are split and compared on whether each attends the spring concert.',
        ],
      },
      {
        label: 'None: all conditions are met',
        why: 'Random sample, n under 10% of the population, and at least 10 successes and failures: the z procedure is appropriate.',
        contexts: [
          'A random sample of 400 county residents finds 132 own a yellow scarf.',
          'A random sample of 600 county adults finds 255 soak every week.',
          'A random sample of 1,000 spins of a board-game spinner finds 118 STAR results.',
          'A random sample of 250 bus riders finds 140 wearing straw hats.',
        ],
      },
    ],
  }),
]

export default {
  unitId: 'stats-3',
  generators: [...calc, errorsInContext, ...facts, ...scenarios],
}
