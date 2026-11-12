// AP Statistics (2026–27) Unit 2: Probability, Random Variables, and Probability Distributions.
// Arena: The Main Concourse. Boss: Binomialisk the Coin-Flip Hydra.
// 2027 scope: NO "trials until first success" distributions and NO totals/differences of
// two random variables. Sampling distributions live in later units.
//
// SPACE ACCOUNTING (honest): the engine keys a question as `id|prompt|correct`, so
// `space` counts distinct (prompt, key) pairs. Calc spaces are computed at module load
// from the SAME constants make() uses and count only parameters visible in the prompt.
// factPool/scenario spaces are overridden to the number of distinct keys they can emit.
import { factPool, scenario, fmt, round, choose } from '../core.js'

function pickWrongs(correct, cands) {
  const seen = new Set([String(correct).trim().toLowerCase()])
  const out = []
  for (const c of cands) {
    const k = String(c).trim().toLowerCase()
    if (seen.has(k)) continue
    seen.add(k)
    out.push(String(c))
    if (out.length === 3) return out
  }
  return null
}
const pool = (args) => ({ ...factPool(args), space: args.truths.length + args.falses.length })
const scen = (args) => ({ ...scenario(args), space: args.answers.reduce((s, a) => s + a.contexts.length, 0) })
const p2 = (x) => fmt(x, 2)
const p4 = (x) => fmt(x, 4)
const money = (x) => (x < 0 ? `−$${fmt(-x, 2)}` : `$${fmt(x, 2)}`)

// ============================================================================
// Event pairs for a randomly selected individual
// ============================================================================
const EVENTS = [
  { who: 'fan at a home game', A: 'buys garlic fries', B: 'wears a rain poncho' },
  { who: 'fan at a home game', A: 'is a season-ticket holder', B: 'wears a team jersey' },
  { who: 'casino rewards member', A: 'plays slots', B: 'plays blackjack' },
  { who: 'Seattle high-school student', A: 'takes AP Statistics', B: 'plays a fall sport' },
  { who: 'light-rail rider on game day', A: 'boards at Capitol Hill', B: 'carries a foam finger' },
  { who: 'casino guest', A: 'visits the buffet', B: 'joins the rewards club' },
  { who: 'King County adult', A: 'owns a team jersey', B: 'watched the last home game on TV' },
  { who: 'concourse customer', A: 'orders clam chowder', B: 'pays with a phone' },
  { who: 'fan entering the North Gate', A: 'arrives more than an hour early', B: 'brings a sign' },
  { who: 'poker-room player', A: 'plays in the evening', B: 'plays a tournament' },
]

// ============================================================================
// CALC 1: general addition rule (three ask modes)
// ============================================================================
// P(A)=a/100, P(B)=b/100, P(A and B)=c/100 with c <= min(a,b) and a+b-c <= 100, a,b in [10,90], c>=1
let addCount = 0
for (let a = 10; a <= 90; a++) for (let b = 10; b <= 90; b++) {
  const lo = Math.max(1, a + b - 100)
  const hi = Math.min(a, b) - 1 // keep P(A and B) strictly below both so no event is contained
  if (hi >= lo) addCount += hi - lo + 1
}
const additionRule = {
  id: 'stats2-addition-rule',
  concept: 'probability-rules',
  kind: 'calc',
  space: Math.floor(addCount * EVENTS.length * 3 * 0.9),
  make(rng) {
    const e = rng.pick(EVENTS)
    const a = rng.int(10, 90)
    const b = rng.int(10, 90)
    const lo = Math.max(1, a + b - 100)
    const hi = Math.min(a, b) - 1
    if (hi < lo) return null
    const c = rng.int(lo, hi)
    const or = a + b - c
    const mode = rng.int(0, 2)
    const P = (x) => p2(x / 100)
    const head = `For a randomly selected ${e.who}, let A = "${e.A}" and B = "${e.B}".`
    if (mode === 0) {
      const correct = P(or)
      const wrongs = pickWrongs(correct, [
        P(a + b), // forgot to subtract the overlap (treated as mutually exclusive)
        P(a + b - 2 * c), // subtracted the overlap twice (that is "exactly one")
        p2((a / 100) * (b / 100)), // multiplied, as if asked for "and" with independence
        P(c), // reported the overlap itself
      ])
      if (!wrongs) return null
      return {
        prompt: `${head} P(A) = ${P(a)}, P(B) = ${P(b)}, and P(A and B) = ${P(c)}. What is P(A or B)?`,
        correct, wrongs,
        explanation: `General addition rule: P(A or B) = P(A) + P(B) − P(A and B) = ${P(a)} + ${P(b)} − ${P(c)} = ${correct}. Trap: just adding counts the individuals in both groups twice.`,
      }
    }
    if (mode === 1) {
      const correct = P(c)
      const wrongs = pickWrongs(correct, [
        p2((a / 100) * (b / 100)), // assumed independence and multiplied
        P(or - a), // found P(B and not A) instead
        P(100 - or), // found P(neither)
        P(Math.abs(a - b)), // subtracted P(A) and P(B)
      ])
      if (!wrongs) return null
      return {
        prompt: `${head} P(A) = ${P(a)}, P(B) = ${P(b)}, and P(A or B) = ${P(or)}. What is P(A and B)?`,
        correct, wrongs,
        explanation: `Rearrange the addition rule: P(A and B) = P(A) + P(B) − P(A or B) = ${P(a)} + ${P(b)} − ${P(or)} = ${correct}. Trap: multiplying P(A)·P(B) assumes independence, which nothing here says.`,
      }
    }
    const correct = P(100 - or)
    const wrongs = pickWrongs(correct, [
      ...(100 - a - b > 0 ? [P(100 - a - b)] : []), // forgot to add back the overlap: 1 − P(A) − P(B)
      P(or), // reported P(A or B) and forgot the complement
      P(100 - c), // took the complement of "and" instead of "or"
      p2((1 - a / 100) * (1 - b / 100)), // multiplied complements, assuming independence
    ])
    if (!wrongs) return null
    return {
      prompt: `${head} P(A) = ${P(a)}, P(B) = ${P(b)}, and P(A and B) = ${P(c)}. What is the probability of neither A nor B?`,
      correct, wrongs,
      explanation: `P(neither) = 1 − P(A or B) = 1 − (${P(a)} + ${P(b)} − ${P(c)}) = 1 − ${P(or)} = ${correct}. Trap: 1 − P(A and B) is "not both", which still includes people in exactly one group.`,
    }
  },
}

// ============================================================================
// Two-way tables
// ============================================================================
const TABLES = [
  { who: 'fans surveyed at a home game', rows: ['Season-ticket holder', 'Single-game buyer'], cols: ['Wore rain gear', 'No rain gear'] },
  { who: 'casino guests surveyed one weekend', rows: ['Rewards member', 'Not a member'], cols: ['Played slots', 'Played table games', 'Did not gamble'] },
  { who: 'Seattle high-school students', rows: ['Takes AP Statistics', 'Does not take AP Statistics'], cols: ['Has a part-time job', 'No part-time job'] },
  { who: 'light-rail riders on game day', rows: ['Going to the game', 'Not going to the game'], cols: ['Boarded downtown', 'Boarded on Capitol Hill', 'Boarded at the airport'] },
  { who: 'concourse customers', rows: ['Bought chowder', 'Did not buy chowder'], cols: ['Paid by phone', 'Paid by card', 'Paid cash'] },
  { who: 'poker-room players', rows: ['Played a tournament', 'Played cash games only'], cols: ['Weekday', 'Weekend'] },
  { who: 'fans entering the stadium', rows: ['Lower bowl', 'Upper deck'], cols: ['Brought a sign', 'No sign'] },
  { who: 'King County adults in a poll', rows: ['Owns a team jersey', 'Does not own one'], cols: ['Watched the last game', 'Did not watch'] },
]
const CELL = [8, 150] // each cell count
const cellN = CELL[1] - CELL[0] + 1
const tableSpaceCond = TABLES.reduce((s, t) => s + cellN ** (t.rows.length * t.cols.length) * t.rows.length * t.cols.length * 2, 0)
function makeTable(rng, t) {
  const m = t.rows.map(() => t.cols.map(() => rng.int(...CELL)))
  const rowT = m.map((r) => r.reduce((s, x) => s + x, 0))
  const colT = t.cols.map((_, j) => m.reduce((s, r) => s + r[j], 0))
  const N = rowT.reduce((s, x) => s + x, 0)
  return { m, rowT, colT, N }
}
function tableText(t, T) {
  const lines = t.rows.map((r, i) => `${r}: ${T.m[i].join(', ')} (row total ${T.rowT[i]})`)
  return `Columns: ${t.cols.join(' / ')}. ${lines.join('; ')}. Column totals: ${T.colT.join(', ')}; grand total ${T.N}.`
}
const tableCond = {
  id: 'stats2-table-conditional',
  concept: 'conditional-probability',
  kind: 'calc',
  space: Math.floor(Math.min(tableSpaceCond, 9e15) * 0.95),
  make(rng) {
    const t = rng.pick(TABLES)
    const T = makeTable(rng, t)
    const i = rng.int(0, t.rows.length - 1)
    const j = rng.int(0, t.cols.length - 1)
    const x = T.m[i][j]
    const givenCol = rng.chance(0.5)
    const r = t.rows[i].toLowerCase(), c = t.cols[j].toLowerCase()
    const q = givenCol
      ? `P("${r}" | "${c}")`
      : `P("${c}" | "${r}")`
    const ans = givenCol ? x / T.colT[j] : x / T.rowT[i]
    const correct = p4(ans)
    const wrongs = pickWrongs(correct, [
      p4(givenCol ? x / T.rowT[i] : x / T.colT[j]), // reversed the condition
      p4(x / T.N), // used the grand total: joint probability, not conditional
      p4(givenCol ? T.rowT[i] / T.N : T.colT[j] / T.N), // ignored the condition: marginal probability
      p4(givenCol ? T.colT[j] / T.N : T.rowT[i] / T.N), // reported P(given event) itself
    ])
    if (!wrongs) return null
    return {
      prompt: `A two-way table classifies ${T.N} ${t.who}. ${tableText(t, T)} One person is chosen at random. Find ${q}.`,
      correct, wrongs,
      explanation: `Given "${givenCol ? c : r}", restrict to that ${givenCol ? 'column' : 'row'} (${givenCol ? T.colT[j] : T.rowT[i]} people). Of them, ${x} are also "${givenCol ? r : c}": ${x}/${givenCol ? T.colT[j] : T.rowT[i]} = ${correct}. Trap: dividing by the grand total gives P(both), not the conditional probability.`,
    }
  },
}
const tableOr = {
  id: 'stats2-table-or',
  concept: 'probability-rules',
  kind: 'calc',
  space: Math.floor(Math.min(tableSpaceCond / 2, 9e15) * 0.95),
  make(rng) {
    const t = rng.pick(TABLES)
    const T = makeTable(rng, t)
    const i = rng.int(0, t.rows.length - 1)
    const j = rng.int(0, t.cols.length - 1)
    const x = T.m[i][j]
    const r = t.rows[i].toLowerCase(), c = t.cols[j].toLowerCase()
    const correct = p4((T.rowT[i] + T.colT[j] - x) / T.N)
    const wrongs = pickWrongs(correct, [
      p4((T.rowT[i] + T.colT[j]) / T.N), // double-counted the overlap cell
      p4(x / T.N), // found "and" instead of "or"
      p4((T.rowT[i] + T.colT[j] - 2 * x) / T.N), // removed the overlap entirely ("exactly one")
      p4(1 - x / T.N), // found P(not both) instead of P(either)
    ])
    if (!wrongs) return null
    return {
      prompt: `A two-way table classifies ${T.N} ${t.who}. ${tableText(t, T)} One person is chosen at random. Find P("${r}" or "${c}").`,
      correct, wrongs,
      explanation: `Count everyone in the row OR the column once: ${T.rowT[i]} + ${T.colT[j]} − ${x} = ${T.rowT[i] + T.colT[j] - x}, out of ${T.N}: ${correct}. Trap: adding the row and column totals counts the ${x} people in the shared cell twice.`,
    }
  },
}

// ============================================================================
// CALC: independence check from P(A), P(B), P(A and B)
// ============================================================================
const indepCount = 9 * 9 * 11 // P(A), P(B) in tenths; 1 independent version + up to 10 dependent deltas
const independence = {
  id: 'stats2-independence-check',
  concept: 'independence',
  kind: 'calc',
  space: Math.floor(indepCount * EVENTS.length * 0.85),
  make(rng) {
    const e = rng.pick(EVENTS)
    const a = rng.int(1, 9) / 10
    const b = rng.int(1, 9) / 10
    const prod = round(a * b, 2)
    let ab = prod
    const dep = rng.chance(0.55)
    if (dep) {
      let d = rng.int(-5, 4)
      if (d >= 0) d += 1
      ab = round(prod + d / 100, 2)
      if (ab <= 0 || ab >= Math.min(a, b) || a + b - ab > 1) return null
    }
    const head = `For a randomly selected ${e.who}, let A = "${e.A}" and B = "${e.B}". P(A) = ${p2(a)}, P(B) = ${p2(b)}, and P(A and B) = ${p2(ab)}. Are A and B independent?`
    if (!dep) {
      return {
        prompt: head,
        correct: `Yes: P(A)·P(B) = ${p2(prod)}, which equals P(A and B).`,
        wrongs: [
          'No: P(A and B) is not 0, so the events overlap.', // confused independent with mutually exclusive
          round(a + b, 2) === 1 ? 'No: P(A) + P(B) = 1, so A and B must be complements.' : `No: P(A) + P(B) = ${p2(a + b)}, which is not 1.`, // confused independence with complements
          'Cannot tell without knowing P(A or B).', // thought more info was needed
        ],
        explanation: `Independent means P(A and B) = P(A)·P(B) (equivalently P(A | B) = P(A)). Here ${p2(a)} × ${p2(b)} = ${p2(prod)} = P(A and B). Trap: overlapping (not mutually exclusive) events can still be independent.`,
      }
    }
    return {
      prompt: head,
      correct: `No: P(A)·P(B) = ${p2(prod)}, but P(A and B) = ${p2(ab)}.`,
      wrongs: [
        'Yes: P(A and B) is not 0, so the events are not mutually exclusive.', // thought "not disjoint" means independent
        'Yes: P(A and B) is smaller than both P(A) and P(B).', // that is always true, proves nothing
        'Cannot tell without knowing P(A or B).', // thought more info was needed
      ],
      explanation: `Check P(A and B) against P(A)·P(B): ${p2(a)} × ${p2(b)} = ${p2(prod)} ≠ ${p2(ab)}, so knowing A changes the chance of B: P(B | A) = ${p2(ab)}/${p2(a)} ≈ ${p2(ab / a)} vs P(B) = ${p2(b)}. Trap: "not mutually exclusive" is not the same as independent.`,
    }
  },
}

// ============================================================================
// CALC: tree diagram / reversing a conditional
// ============================================================================
const TREES = [
  { D: 'a player has a ligament injury', pos: 'a quick sideline test flags an injury', unit: 'players tested' },
  { D: 'a blackjack player is counting cards', pos: 'surveillance software flags the player', unit: 'players watched' },
  { D: 'it rains at kickoff', pos: 'the morning forecast app predicts rain', unit: 'game days' },
  { D: 'a slot machine is miscalibrated', pos: 'an audit check flags the machine', unit: 'machines audited' },
  { D: 'a ticket is counterfeit', pos: 'the gate scanner rejects the ticket', unit: 'tickets scanned' },
  { D: 'a student studied the night before', pos: 'the student scores above 90 on the quiz', unit: 'students' },
  { D: 'a fan is a season-ticket holder', pos: 'the fan arrives before gates open', unit: 'fans' },
  { D: 'a chip is fake', pos: 'the cage\'s UV check flags the chip', unit: 'chips checked' },
]
const PD = [1, 30], SENS = [70, 99], FP = [1, 20]
const bayes = {
  id: 'stats2-tree-reverse',
  concept: 'conditional-probability',
  kind: 'calc',
  space: Math.floor(30 * 30 * 20 * TREES.length * 2 * 0.95),
  make(rng) {
    const t = rng.pick(TREES)
    const d = rng.int(...PD) / 100
    const s = rng.int(...SENS) / 100
    const f = rng.int(...FP) / 100
    const both = d * s
    const pos = d * s + (1 - d) * f
    const askReverse = rng.chance(0.6)
    const head = `Suppose P(${t.D}) = ${p2(d)}. When ${t.D}, P(${t.pos}) = ${p2(s)}. When NOT, P(${t.pos}) = ${p2(f)}.`
    if (askReverse) {
      const correct = p4(both / pos)
      const wrongs = pickWrongs(correct, [
        p4(s), // confused P(+ | D) with P(D | +)
        p4(both), // reported P(D and +), forgot to divide by P(+)
        p4(pos), // reported P(+), the total probability
        p4(s / (s + f)), // ignored the base rate P(D)
      ])
      if (!wrongs) return null
      return {
        prompt: `${head} Given that ${t.pos}, what is the probability that ${t.D}?`,
        correct, wrongs,
        explanation: `P(D | +) = P(D and +) / P(+) = (${p2(d)})(${p2(s)}) / [(${p2(d)})(${p2(s)}) + (${p2(1 - d)})(${p2(f)})] = ${p4(both)} / ${p4(pos)} = ${correct}. Trap: P(+ | D) = ${p2(s)} answers the reverse question; a small base rate drags P(D | +) way down.`,
      }
    }
    const correct = p4(pos)
    const wrongs = pickWrongs(correct, [
      p4(both), // took only the "D" branch
      ...(s + f <= 1 ? [p4(s + f)] : []), // added the two conditional probabilities
      p4((s + f) / 2), // averaged the conditional probabilities, ignoring the base rate
      p4(s), // used P(+ | D) alone
    ])
    if (!wrongs) return null
    return {
      prompt: `${head} What is the overall probability that ${t.pos}?`,
      correct, wrongs,
      explanation: `Add both branches of the tree: P(+) = (${p2(d)})(${p2(s)}) + (${p2(1 - d)})(${p2(f)}) = ${p4(both)} + ${p4((1 - d) * f)} = ${correct}. Trap: averaging ${p2(s)} and ${p2(f)} ignores that the branches have different weights.`,
    }
  },
}

// ============================================================================
// Discrete random variables
// ============================================================================
const DRV = [
  { x: 'the number of sacks the defense records in a quarter', base: [0, 2], step: 1 },
  { x: 'the number of garlic-fry baskets a fan buys', base: [0, 1], step: 1 },
  { x: 'the number of field goals a kicker makes in a game', base: [0, 2], step: 1 },
  { x: 'the number of rainy days in a randomly chosen Seattle week (say)', base: [1, 3], step: 1 },
  { x: 'the number of hands a player wins in a short blackjack session', base: [0, 3], step: 1 },
  { x: 'the payout, in dollars, of a scratch ticket', base: [0, 0], step: 5 },
  { x: 'the number of trips a light-rail rider takes in a day', base: [1, 2], step: 1 },
  { x: 'the number of team items a fan buys at the pro shop', base: [0, 1], step: 1 },
  { x: 'the payout, in dollars, of a carnival-style concourse game', base: [0, 0], step: 2 },
  { x: 'the number of touchdowns scored in a quarter (illustrative model)', base: [0, 0], step: 1 },
]
const COMP = choose(19, 3) // ways to write 20 (twentieths) as 4 positive parts
const drvValues = DRV.reduce((s, c) => s + (c.base[1] - c.base[0] + 1), 0)
function makeDist(rng) {
  const q1 = rng.int(1, 17)
  const q2 = rng.int(1, 18 - q1)
  const q3 = rng.int(1, 19 - q1 - q2)
  const q4 = 20 - q1 - q2 - q3
  return [q1, q2, q3, q4].map((q) => q / 20)
}
const distText = (xs, ps, miss = -1) => xs.map((x, i) => `P(X = ${x}) = ${i === miss ? 'k' : p2(ps[i])}`).join(', ')
const expected = {
  id: 'stats2-expected-value',
  concept: 'discrete-random-variables',
  kind: 'calc',
  space: Math.floor(COMP * 4 * drvValues * 0.9),
  make(rng) {
    const c = rng.pick(DRV)
    const start = rng.int(...c.base)
    const xs = [0, 1, 2, 3].map((i) => start + i * c.step)
    const ps = makeDist(rng)
    const miss = rng.int(0, 3)
    const mu = xs.reduce((s, x, i) => s + x * ps[i], 0)
    const correct = p2(mu)
    const wrongs = pickWrongs(correct, [
      p2(xs.reduce((s, x) => s + x, 0) / 4), // averaged the values, ignoring the probabilities
      p2(mu - xs[miss] * ps[miss]), // treated the missing probability k as 0
      p2(mu / 4), // divided Σx·p by the number of values, as if it were a plain average
      p2(xs[ps.indexOf(Math.max(...ps))]), // reported the most likely value
    ])
    if (!wrongs) return null
    return {
      prompt: `Let X = ${c.x}. Its probability distribution is: ${distText(xs, ps, miss)}. What is the expected value E(X)?`,
      correct, wrongs,
      explanation: `First k = 1 − (sum of the others) = ${p2(ps[miss])}. Then E(X) = Σ x·P(x) = ${xs.map((x, i) => `${x}(${p2(ps[i])})`).join(' + ')} = ${correct}. Trap: a plain average of the values ignores that some values are more likely than others.`,
    }
  },
}
const sdDiscrete = {
  id: 'stats2-sd-discrete',
  concept: 'discrete-random-variables',
  kind: 'calc',
  space: Math.floor(COMP * drvValues * 0.9),
  make(rng) {
    const c = rng.pick(DRV)
    const start = rng.int(...c.base)
    const xs = [0, 1, 2, 3].map((i) => start + i * c.step)
    const ps = makeDist(rng)
    const mu = xs.reduce((s, x, i) => s + x * ps[i], 0)
    const v = xs.reduce((s, x, i) => s + (x - mu) ** 2 * ps[i], 0)
    const ex2 = xs.reduce((s, x, i) => s + x * x * ps[i], 0)
    const xbar = xs.reduce((s, x) => s + x, 0) / 4
    const correct = fmt(Math.sqrt(v), 3)
    const wrongs = pickWrongs(correct, [
      fmt(v, 3), // reported the variance (forgot the square root)
      fmt(Math.sqrt(ex2), 3), // forgot to subtract μ²: √Σx²p
      fmt(Math.sqrt(xs.reduce((s, x) => s + (x - xbar) ** 2, 0) / 4), 3), // ignored the probabilities (equal weights)
      fmt(Math.sqrt(v / 4), 3), // divided the variance by the number of values
    ])
    if (!wrongs) return null
    return {
      prompt: `Let X = ${c.x}. Its probability distribution is: ${distText(xs, ps)}. The mean is μ = ${fmt(mu, 2)}. What is the standard deviation of X?`,
      correct, wrongs,
      explanation: `σ² = Σ (x − μ)²·P(x) = ${fmt(v, 4)}, so σ = √${fmt(v, 4)} = ${correct}. Traps: stopping at the variance, or weighting every value equally.`,
    }
  },
}

// ============================================================================
// CALC: paytable expected net gain (always negative: the house edge)
// ============================================================================
const GAMES = ['a concourse prize wheel', 'a casino scratch card', 'a two-prize slot paytable', 'a charity raffle at the stadium', 'a video-poker side bet', 'a dice game at a casino night']
const payCount = (() => {
  let n = 0
  for (let k1 = 1; k1 <= 20; k1++) for (let w1 = 20; w1 <= 200; w1 += 10) for (let k2 = 5; k2 <= 25; k2++) for (let w2 = 2; w2 <= 6; w2++) for (let cost = 2; cost <= 5; cost++) {
    const ev = (k1 / 1000) * w1 + (k2 / 100) * w2
    if (ev < cost) n++
  }
  return n
})()
const paytable = {
  id: 'stats2-paytable-ev',
  concept: 'discrete-random-variables',
  kind: 'calc',
  space: Math.floor(payCount * GAMES.length * 0.95),
  make(rng) {
    const g = rng.pick(GAMES)
    const k1 = rng.int(1, 20), w1 = 10 * rng.int(2, 20)
    const k2 = rng.int(5, 25), w2 = rng.int(2, 6)
    const cost = rng.int(2, 5)
    const p1 = k1 / 1000, pB = k2 / 100
    const gross = p1 * w1 + pB * w2
    if (gross >= cost) return null // house must keep an edge
    const net = gross - cost
    const correct = money(net)
    const wrongs = pickWrongs(correct, [
      money(gross), // forgot to subtract the cost to play
      money(gross - cost * (1 - p1 - pB)), // charged the cost only when the player loses
      money((w1 + w2 + 0) / 3 - cost), // averaged the payouts, ignoring probabilities
      money(p1 * (w1 - cost) + pB * (w2 - cost)), // dropped the losing outcome (−cost) entirely
    ])
    if (!wrongs) return null
    return {
      prompt: `It costs $${cost} to play ${g}. It pays $${w1} with probability ${fmt(p1, 3)}, pays $${w2} with probability ${p2(pB)}, and pays nothing otherwise. What is the expected NET gain per play?`,
      correct, wrongs,
      explanation: `Expected payout = ${w1}(${fmt(p1, 3)}) + ${w2}(${p2(pB)}) = ${money(gross)}. Subtract the $${cost} cost: ${correct} per play. That is the house edge: over many plays, the average player loses about ${money(-net)} per game, though any single play can win or lose.`,
    }
  },
}

// ============================================================================
// Binomial
// ============================================================================
const BIN = [
  { set: (n, p) => `A kicker makes each field-goal attempt with probability ${p}, independently. In practice he attempts ${n} kicks.`, X: 'the number of made kicks' },
  { set: (n, p) => `A slot machine pays out on each spin with probability ${p}, independently of other spins. A player spins ${n} times.`, X: 'the number of winning spins' },
  { set: (n, p) => `In a crowd of 68,000 fans, a proportion ${p} are wearing jerseys. A random sample of ${n} fans is selected.`, X: 'the number of sampled fans wearing jerseys' },
  { set: (n, p) => `Each scratch ticket from a print run of millions is a winner with probability ${p}. A fan buys ${n} tickets.`, X: 'the number of winning tickets' },
  { set: (n, p) => `A free-throw shooter makes each shot with probability ${p}, and shots are independent. She shoots ${n} free throws.`, X: 'the number of made shots' },
  { set: (n, p) => `Each light-rail train arrives on time with probability ${p}, independently. A commuter rides ${n} trains.`, X: 'the number of on-time trains' },
  { set: (n, p) => `In King County, a proportion ${p} of adults watched the last home game. A random sample of ${n} adults is selected.`, X: 'the number of sampled adults who watched' },
  { set: (n, p) => `A roulette-style bonus wheel lands on BONUS with probability ${p} on each independent spin. It is spun ${n} times.`, X: 'the number of BONUS results' },
  { set: (n, p) => `A quarterback (say) completes each pass with probability ${p}; assume the passes are independent. He throws ${n} passes in a drill.`, X: 'the number of completions' },
  { set: (n, p) => `A casino card shuffler deals a face card on each independent deal with probability ${p}. It deals ${n} times.`, X: 'the number of face cards dealt' },
]
const PLIST = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95]
const pmf = (n, p, k) => (k < 0 || k > n ? 0 : choose(n, k) * p ** k * (1 - p) ** (n - k))
const cdf = (n, p, k) => { let s = 0; for (let i = 0; i <= Math.min(k, n); i++) s += pmf(n, p, i); return s } // n <= 25
const binExact = {
  id: 'stats2-binomial-exact',
  concept: 'binomial',
  kind: 'calc',
  space: Math.floor(18 * PLIST.length * 7 * BIN.length * 0.85), // n in 3..20, k within ±3 of np
  make(rng) {
    const c = rng.pick(BIN)
    const n = rng.int(3, 20)
    const p = rng.pick(PLIST)
    const k = Math.round(n * p) + rng.int(-3, 3)
    if (k < 0 || k > n) return null
    const ans = pmf(n, p, k)
    if (ans < 0.001) return null
    const correct = p4(ans)
    const big = (x) => (x >= 0.0005 ? [p4(x)] : [])
    const wrongs = pickWrongs(correct, [
      ...big(p ** k * (1 - p) ** (n - k)), // forgot the C(n, k) coefficient
      ...big(choose(n, k) * (1 - p) ** k * p ** (n - k)), // swapped p and 1 − p
      p4(cdf(n, p, k)), // found P(X ≤ k) instead of P(X = k)
      p4(1 - cdf(n, p, k - 1)), // found P(X ≥ k)
      p4(k / n), // used the sample proportion k/n
    ])
    if (!wrongs) return null
    return {
      prompt: `${c.set(n, p)} Let X = ${c.X}. What is P(X = ${k})?`,
      correct, wrongs,
      explanation: `X is binomial with n = ${n}, p = ${p}. P(X = ${k}) = C(${n}, ${k})(${p})^${k}(${fmt(1 - p, 2)})^${n - k} = ${correct} (binompdf(${n}, ${p}, ${k})). Trap: without C(${n}, ${k}) you count only ONE order of successes and failures.`,
    }
  },
}
const binCum = {
  id: 'stats2-binomial-cumulative',
  concept: 'binomial',
  kind: 'calc',
  space: Math.floor(21 * PLIST.length * 7 * 4 * BIN.length * 0.8), // n in 5..25, k within ±3 of np, 4 inequality types
  make(rng) {
    const c = rng.pick(BIN)
    const n = rng.int(5, 25)
    const p = rng.pick(PLIST)
    const k = Math.round(n * p) + rng.int(-3, 3)
    if (k < 1 || k > n - 1) return null
    const type = rng.int(0, 3)
    const le = (j) => cdf(n, p, j)
    const P = [
      { s: `P(X ≤ ${k})`, v: le(k), off: le(k - 1), comp: 1 - le(k), calc: `binomcdf(${n}, ${p}, ${k})` },
      { s: `P(X < ${k})`, v: le(k - 1), off: le(k), comp: 1 - le(k - 1), calc: `binomcdf(${n}, ${p}, ${k - 1})` },
      { s: `P(X ≥ ${k})`, v: 1 - le(k - 1), off: 1 - le(k), comp: le(k - 1), calc: `1 − binomcdf(${n}, ${p}, ${k - 1})` },
      { s: `P(X > ${k})`, v: 1 - le(k), off: 1 - le(k - 1), comp: le(k), calc: `1 − binomcdf(${n}, ${p}, ${k})` },
    ][type]
    if (P.v < 0.001 || P.v > 0.999) return null
    const correct = p4(P.v)
    const wrongs = pickWrongs(correct, [
      p4(P.off), // included/excluded the boundary value k incorrectly (off by one)
      p4(P.comp), // computed the opposite tail
      p4(pmf(n, p, k)), // found only P(X = k)
    ])
    if (!wrongs) return null
    return {
      prompt: `${c.set(n, p)} Let X = ${c.X}. Find ${P.s}.`,
      correct, wrongs,
      explanation: `X is binomial(n = ${n}, p = ${p}). ${P.s} = ${P.calc} = ${correct}. Trap: decide whether ${k} itself is included before you type the calculator command; "at least" and "more than" differ by exactly P(X = ${k}).`,
    }
  },
}
const NR = [10, 400]
const binMeanSd = {
  id: 'stats2-binomial-mean-sd',
  concept: 'binomial',
  kind: 'calc',
  space: Math.floor((NR[1] - NR[0] + 1) * PLIST.length * 2 * BIN.length * 0.97),
  make(rng) {
    const c = rng.pick(BIN)
    const n = rng.int(...NR)
    const p = rng.pick(PLIST)
    const mu = n * p
    const v = n * p * (1 - p)
    const askSd = rng.chance(0.5)
    if (askSd) {
      const correct = fmt(Math.sqrt(v), 3)
      const wrongs = pickWrongs(correct, [
        fmt(v, 3), // forgot the square root (reported the variance)
        fmt(Math.sqrt(mu), 3), // forgot the (1 − p) factor
        fmt(Math.sqrt(p * (1 - p) / n), 3), // used the SD formula for a sample PROPORTION
        fmt(Math.sqrt(n * (1 - p)), 3), // used n(1 − p) and forgot the p factor
      ])
      if (!wrongs) return null
      return {
        prompt: `${c.set(n, p)} Let X = ${c.X}. What is the standard deviation of X?`,
        correct, wrongs,
        explanation: `σ = √(np(1 − p)) = √(${n} × ${p} × ${fmt(1 - p, 2)}) = √${fmt(v, 3)} = ${correct}. Traps: stopping at the variance, and using √(p(1 − p)/n), which is for the proportion of successes, not the count.`,
      }
    }
    const correct = fmt(mu, 2)
    const wrongs = pickWrongs(correct, [
      fmt(n * (1 - p), 2), // used the failure probability
      fmt(v, 2), // used np(1 − p), the variance
      fmt(Math.sqrt(v), 2), // gave the standard deviation
      fmt(n / 2, 2), // assumed half the trials succeed (p = 0.5)
    ])
    if (!wrongs) return null
    return {
      prompt: `${c.set(n, p)} Let X = ${c.X}. What is the mean (expected value) of X?`,
      correct, wrongs,
      explanation: `μ = np = ${n} × ${p} = ${correct}. Over many repetitions of all ${n} trials, the count averages ${correct}; any single repetition can land elsewhere. Trap: np(1 − p) is the variance, not the mean.`,
    }
  },
}
const atLeastOne = {
  id: 'stats2-at-least-one',
  concept: 'probability-basics',
  kind: 'calc',
  space: 30 * 14 * BIN.length,
  make(rng) {
    const c = rng.pick(BIN)
    const p = rng.int(1, 30) / 100
    const n = rng.int(2, 15)
    const ans = 1 - (1 - p) ** n
    const correct = p4(ans)
    const wrongs = pickWrongs(correct, [
      p4((1 - p) ** n), // found P(no successes) and forgot to subtract from 1
      ...(n * p < 1 ? [p4(n * p)] : []), // added the per-trial probabilities (events are not disjoint)
      ...(p ** n >= 0.0005 ? [p4(p ** n)] : []), // found P(all successes)
      ...(p ** n >= 0.0005 ? [p4(1 - p ** n)] : []), // complement of "all successes" instead of "none"
      p4(1 - (1 - p) ** (n - 1)), // used n − 1 trials
      p4(1 - (1 - p) ** (n + 1)), // used n + 1 trials
    ])
    if (!wrongs) return null
    return {
      prompt: `${c.set(n, fmt(p, 2))} What is the probability of at least one success (${c.X.replace('the number of ', '')}) in the ${n} trials?`,
      correct, wrongs,
      explanation: `"At least one" is the complement of "none": 1 − (1 − ${fmt(p, 2)})^${n} = 1 − ${p4((1 - p) ** n)} = ${correct}. Trap: adding ${fmt(p, 2)} ${n} times double-counts overlapping outcomes and can even exceed 1.`,
    }
  },
}

// ============================================================================
// CALC: simulation digit assignment
// ============================================================================
const SIMS = [
  { trial: 'a field-goal attempt', yes: 'a make', no: 'a miss' },
  { trial: 'a slot spin', yes: 'a win', no: 'a loss' },
  { trial: 'a fan at the gate', yes: 'wearing a jersey', no: 'not wearing a jersey' },
  { trial: 'a pass in a drill', yes: 'a completion', no: 'an incompletion' },
  { trial: 'a scratch ticket', yes: 'a winner', no: 'a loser' },
  { trial: 'a light-rail train', yes: 'on time', no: 'late' },
  { trial: 'a blackjack hand', yes: 'a player win', no: 'not a player win' },
  { trial: 'a coin-flip bonus round', yes: 'a bonus', no: 'no bonus' },
  { trial: 'a free throw', yes: 'a make', no: 'a miss' },
  { trial: 'a rain-check on a game day (say)', yes: 'rain', no: 'no rain' },
]
const rg = (a, b) => (a === b ? `${a}` : `${a}–${b}`)
const simulation = {
  id: 'stats2-simulation-digits',
  concept: 'probability-basics',
  kind: 'calc',
  space: (5 + 95) * SIMS.length,
  make(rng) {
    const s = rng.pick(SIMS)
    const two = rng.chance(0.7)
    if (!two) {
      const k = rng.pick([3, 4, 6, 7, 8]) // p = k/10 (0.5 excluded: swapping outcomes would also be correct)
      const hi = k - 1
      return {
        prompt: `For ${s.trial}, P(${s.yes}) = ${fmt(k / 10, 1)}. Which assignment of single random digits 0–9 correctly simulates one trial?`,
        correct: `Digits 0–${hi} = ${s.yes}; ${rg(k, 9)} = ${s.no}`,
        wrongs: [
          `Digits 0–${k} = ${s.yes}; ${rg(k + 1, 9)} = ${s.no}`, // off by one: k+1 digits
          `Digits 0–${hi} = ${s.no}; ${rg(k, 9)} = ${s.yes}`, // swapped the outcomes
          `Digits 1–${k - 1} = ${s.yes}; all others = ${s.no}`, // started at 1: only k − 1 digits
        ],
        explanation: `${k} of the 10 equally likely digits must stand for ${s.yes}: 0 through ${hi} is ${k} digits. Trap: "0–${k}" is ${k + 1} digits, which simulates ${fmt((k + 1) / 10, 1)}, not ${fmt(k / 10, 1)}.`,
      }
    }
    const k = rng.int(3, 98)
    if (k === 50) return null // swapping outcomes would also be correct
    const pad = (x) => String(x).padStart(2, '0')
    return {
      prompt: `For ${s.trial}, P(${s.yes}) = ${fmt(k / 100, 2)}. Using random two-digit numbers 00–99, which assignment correctly simulates one trial?`,
      correct: `${pad(0)}–${pad(k - 1)} = ${s.yes}; ${pad(k)}–99 = ${s.no}`,
      wrongs: [
        `${pad(0)}–${pad(k)} = ${s.yes}; ${rg(pad(k + 1), '99')} = ${s.no}`, // off by one: k+1 numbers
        `${pad(0)}–${pad(k - 1)} = ${s.no}; ${pad(k)}–99 = ${s.yes}`, // swapped outcomes
        `${pad(1)}–${pad(k - 1)} = ${s.yes}; all others = ${s.no}`, // one number short (started at 01)
      ],
      explanation: `There are 100 equally likely two-digit numbers, so ${s.yes} needs exactly ${k} of them: 00 through ${pad(k - 1)}. Trap: 00–${pad(k)} contains ${k + 1} numbers.`,
    }
  },
}

// ============================================================================
// SCENARIOS (exactly 5 labels)
// ============================================================================
const binomialCheck = scen({
  id: 'stats2-binomial-conditions',
  concept: 'binomial',
  prompt: (ctx) => `${ctx} Is X a binomial random variable?`,
  answers: [
    { label: 'Yes: binary outcomes, independent trials, fixed n, same p', why: 'All four BINS conditions hold: Binary outcomes, Independent trials, a fixed Number of trials, and the Same probability of success on each trial.', contexts: [
      'A fair die is rolled 12 times; X = the number of sixes.',
      'A random sample of 50 fans is taken from a crowd of 68,000, where 30% wear jerseys; X = the number in the sample wearing jerseys.',
      'A student guesses randomly on 15 four-choice questions; X = the number correct.',
      'A slot machine with a fixed 8% win chance per spin is played 40 times; X = the number of wins.',
      'A coin is flipped 25 times; X = the number of heads.',
    ] },
    { label: 'No: the number of trials is not fixed in advance', why: 'A binomial count needs a fixed number of trials n set before the process starts. Here the number of trials is left to chance or to the clock.', contexts: [
      'A kicker attempts as many field goals as he can in a 10-minute practice window; X = the number made.',
      'A fan flips a coin for as long as the halftime show lasts; X = the number of heads.',
      'A slot player spins until her $20 budget runs out, and the number of spins depends on what she wins; X = the number of winning spins.',
      'An usher counts fans wearing jerseys among however many fans walk through Gate 4 before kickoff; X = the number wearing jerseys.',
    ] },
    { label: 'No: draws without replacement from a small group, so each draw depends on earlier draws', why: 'Sampling WITHOUT replacement from a small population (the sample is more than 10% of it) makes each draw depend on the earlier draws, so the trials are not independent.', contexts: [
      'Five cards are dealt without replacement from one standard deck; X = the number of hearts.',
      'From a team of 12 players, 6 are chosen without replacement for a media session; X = the number of rookies chosen (4 of the 12 are rookies).',
      'From a box of 20 chips containing 5 gold chips, 8 chips are drawn without replacement; X = the number of gold chips.',
      'From a class of 30 students, 15 are chosen without replacement; X = the number who take AP Statistics.',
    ] },
    { label: 'No: the trials are independent, but p differs from trial to trial by design', why: 'Binomial needs the same p on every trial. Here each trial is set up with a different chance of success, even though no trial affects another.', contexts: [
      'A kicker attempts 10 field goals from distances that increase by 5 yards on each attempt; X = the number made.',
      'A student answers 10 quiz questions where each question has a different number of answer choices, guessing on each; X = the number correct.',
      'A casino game\'s win chance starts at 10% and goes up 2 points on each of 8 spins as a promotion; X = the number of wins.',
      'A runner attempts 6 sprints, each on a slower track than the last, needing a fixed time; X = the number of sprints that beat the time.',
    ] },
    { label: 'No: X is not a count of successes from two-outcome trials', why: 'Binomial X counts successes when each trial has exactly two outcomes. Here X measures something else, or the trials have more than two outcomes of interest.', contexts: [
      'A die is rolled 10 times; X = the largest number rolled.',
      'Twenty fans are surveyed; X = the total number of games they attended this season.',
      'A slot is spun 30 times; X = the total dollar amount paid out.',
      'A kicker attempts 8 field goals; X = the average distance of his made kicks.',
    ] },
  ],
})

const ruleChoice = scen({
  id: 'stats2-rule-choice',
  concept: 'probability-rules',
  prompt: (ctx) => `${ctx} Which rule gives the answer most directly?`,
  answers: [
    { label: 'Complement rule: 1 − P(A)', why: 'When "at least one" or "not A" is asked, it is easiest to subtract the probability of the opposite event from 1.', contexts: [
      'You know P(a randomly chosen fan wears a jersey) and want P(the fan does NOT wear a jersey).',
      'You know P(no wins in 10 independent spins) and want P(at least one win).',
      'You know P(the light-rail train is on time) and want P(it is late).',
      'You know P(a kicker makes all 4 kicks) and want P(he misses at least one).',
      'You know P(a ticket scans as valid) and want P(it does not scan as valid).',
    ] },
    { label: 'General addition rule: P(A) + P(B) − P(A and B)', why: 'For "A or B" with overlapping events, add the two probabilities and subtract the overlap once.', contexts: [
      'You know P(buys fries), P(buys a poncho), and P(buys both), and want P(buys fries or a poncho).',
      'You know P(plays slots), P(plays blackjack), and P(plays both), and want P(plays at least one of them).',
      'You know P(student takes AP Stats), P(plays a sport), and P(both), and want P(either).',
      'You know P(fan arrives early), P(fan brings a sign), and P(both), and want P(early or sign).',
    ] },
    { label: 'Addition for mutually exclusive events: P(A) + P(B)', why: 'When events cannot happen together, P(A and B) = 0, so P(A or B) is simply the sum.', contexts: [
      'You know P(a fan\'s ticket is in the lower bowl) and P(it is in the upper deck) and want P(lower bowl or upper deck) for a single ticket.',
      'You know P(a die shows 1) and P(it shows 2) and want P(1 or 2) on one roll.',
      'You know P(a roulette spin lands red) and P(it lands green) and want P(red or green) on one spin.',
      'You know P(a play is a run) and P(it is a pass) and want P(run or pass) for one play, where a play cannot be both.',
    ] },
    { label: 'Multiplication rule for independent events: P(A)·P(B)', why: 'When the outcome of one event does not change the probability of the other, P(A and B) = P(A)·P(B).', contexts: [
      'You know P(win) on each of two independent slot spins and want P(win both).',
      'You know P(heads) for a fair coin and P(six) for a fair die, flipped and rolled separately, and want P(heads and six).',
      'You know P(a kicker makes a kick) with independent attempts and want P(makes the first two).',
      'You know P(two randomly chosen fans from a huge crowd each wear a jersey) individually and want P(both do).',
    ] },
    { label: 'Conditional probability: P(A and B) / P(B)', why: 'When you are told B has happened and asked about A, restrict to B: divide the joint probability by P(B).', contexts: [
      'You know P(fan is a season-ticket holder and wears rain gear) and P(wears rain gear) and want P(season-ticket holder | rain gear).',
      'You know P(guest plays slots and joins the club) and P(joins the club) and want P(plays slots given a club member).',
      'You know P(student takes AP Stats and has a job) and P(has a job) and want P(AP Stats | has a job).',
      'You know P(it rains and the app predicted rain) and P(the app predicted rain) and want P(rain | prediction).',
    ] },
  ],
})

// ============================================================================
// FACT POOLS
// ============================================================================
const poolBasics = pool({
  id: 'stats2-facts-basics',
  concept: 'probability-basics',
  stem: 'probability, simulation, and the law of large numbers',
  truths: [
    'The probability of an event is the long-run relative frequency of that event over many repetitions of a random process.',
    'The law of large numbers says the relative frequency of an outcome approaches its true probability as the number of trials grows.',
    'Every probability is a number between 0 and 1, inclusive.',
    'The probabilities of all outcomes in a sample space add up to 1.',
    'P(not A) = 1 − P(A).',
    'A simulation models a random process with a chance device, such as random digits, so that each simulated outcome has the correct probability.',
    'Increasing the number of simulated trials makes the estimated probability more reliable.',
    'Short runs of a random process can look streaky even when every trial is independent.',
    'If outcomes are equally likely, P(A) = (number of outcomes in A) / (total number of outcomes).',
  ],
  falses: [
    'After five losses in a row on a fair slot machine, a win becomes more likely on the next spin.',
    'The law of large numbers means that results balance out in the short run.',
    'A probability of 0.3 means the event will happen exactly 3 times in every 10 trials.',
    'The law of large numbers says the COUNT of heads gets closer to exactly half the flips.',
    'A probability can be greater than 1 if the event is very likely.',
    'In a simulation, it does not matter if the digit assignment gives the wrong probability, as long as many trials are run.',
    'A simulation with 10 trials estimates a probability as well as one with 10,000 trials.',
    'If an outcome has probability 0.5, it must alternate with its opposite.',
    'Long-run relative frequency only applies to coins and dice, not to real-world events.',
    'A streak of wins means a machine is "hot" and more likely to keep paying.',
  ],
  why: {
    'After five losses in a row on a fair slot machine, a win becomes more likely on the next spin.': 'The gambler\'s fallacy. Independent spins have no memory, so the chance of winning is the same on every spin.',
    'The law of large numbers says the COUNT of heads gets closer to exactly half the flips.': 'The PROPORTION gets close to 0.5. The count can drift farther from half even as the proportion settles.',
  },
})

const poolRules = pool({
  id: 'stats2-facts-rules',
  concept: 'probability-rules',
  stem: 'mutually exclusive events and the addition rule',
  truths: [
    'Mutually exclusive (disjoint) events cannot occur on the same trial, so P(A and B) = 0.',
    'For any events A and B, P(A or B) = P(A) + P(B) − P(A and B).',
    'If A and B are mutually exclusive, P(A or B) = P(A) + P(B).',
    'In probability, "A or B" includes outcomes where both A and B happen.',
    'Two mutually exclusive events with positive probabilities cannot be independent.',
    'A Venn diagram or two-way table can show the overlap P(A and B) directly.',
    'P(A or B) can never be less than the larger of P(A) and P(B).',
    'An event and its complement are mutually exclusive.',
  ],
  falses: [
    'Mutually exclusive events are always independent.',
    'P(A or B) = P(A) + P(B) for any two events.',
    'If P(A) + P(B) is greater than 1, then A and B must be mutually exclusive.',
    'In probability, "A or B" means exactly one of the two, but not both.',
    'Mutually exclusive means the two events have the same probability.',
    'If A and B are mutually exclusive, then P(A and B) = P(A)·P(B).',
    'P(A or B) is always equal to P(A) + P(B) − P(A)·P(B).',
    'Two events that can happen at the same time must be dependent.',
    'If P(A and B) = 0.1, then A and B are mutually exclusive.',
    'The complement of "at least one" is "exactly one".',
  ],
  why: {
    'Mutually exclusive events are always independent.': 'The opposite: if A happens, a disjoint B cannot, so knowing A changes P(B) to 0. Disjoint events with positive probabilities are DEPENDENT.',
    'P(A or B) is always equal to P(A) + P(B) − P(A)·P(B).': 'That only works when A and B are independent. The general rule subtracts P(A and B), whatever it is.',
    'If P(A) + P(B) is greater than 1, then A and B must be mutually exclusive.': 'The opposite: if P(A) + P(B) > 1, the events MUST overlap, so they cannot be mutually exclusive.',
  },
})

const poolCond = pool({
  id: 'stats2-facts-conditional',
  concept: 'conditional-probability',
  stem: 'conditional probability',
  truths: [
    'P(A | B) = P(A and B) / P(B), provided P(B) > 0.',
    'In a two-way table, a conditional probability uses the row or column total of the given condition as the denominator.',
    'In general, P(A | B) and P(B | A) are not equal.',
    'The general multiplication rule is P(A and B) = P(A)·P(B | A).',
    'In a tree diagram, multiplying along a branch gives the probability of that sequence of outcomes.',
    'To find P(B) from a tree diagram, add the probabilities of every branch that ends in B.',
    'When a condition is rare, even an accurate test can produce a low P(condition | positive result).',
    'The word "given" signals that the sample space is restricted to the given event.',
  ],
  falses: [
    'P(A | B) always equals P(B | A).',
    'P(A | B) = P(A and B) / P(A).',
    'In a two-way table, a conditional probability always divides by the grand total.',
    'P(A and B) = P(A)·P(B) for any two events.',
    'A test that is right 95% of the time means a positive result gives a 95% chance of having the condition.',
    'In a tree diagram, you add along each branch and multiply across branches.',
    'The second-stage branches in a tree diagram must have the same probabilities no matter which first-stage branch they follow.',
    'A conditional probability can be found only with a formula, never from a table.',
    'P(A | B) is the same as P(A and B).',
    'If P(B) = 0.5, then P(A | B) must equal 2·P(A).',
  ],
  why: {
    'A test that is right 95% of the time means a positive result gives a 95% chance of having the condition.': 'That confuses P(+ | condition) with P(condition | +). With a rare condition, false positives can outnumber true positives.',
    'P(A | B) = P(A and B) / P(A).': 'Divide by the probability of the GIVEN event, B.',
  },
})

const poolIndep = pool({
  id: 'stats2-facts-independence',
  concept: 'independence',
  stem: 'independent events',
  truths: [
    'Events A and B are independent if knowing one occurred does not change the probability of the other: P(A | B) = P(A).',
    'If A and B are independent, then P(A and B) = P(A)·P(B).',
    'Independence can be checked by comparing P(A | B) with P(A), or P(A and B) with P(A)·P(B).',
    'Spins of a fair slot machine are independent, so past results do not change the chance on the next spin.',
    'Events can overlap and still be independent.',
    'When sampling without replacement, draws are approximately independent if the sample is less than 10% of the population.',
    'If A and B are independent, then A and "not B" are also independent.',
    'In a two-way table, independence means the conditional distribution of one variable is the same in every category of the other.',
  ],
  falses: [
    'Independent events cannot happen at the same time.',
    'Independent means the same thing as mutually exclusive.',
    'Two events are independent if P(A) + P(B) = 1.',
    'If P(A | B) is close to P(A) in a sample, the events must be exactly independent in the population.',
    'Draws without replacement are always independent.',
    'If two events both have probability 0.5, they must be independent.',
    'A slot machine that just paid a jackpot is less likely to pay again on the next spin.',
    'Independence means P(A | B) = P(B | A).',
    'If P(A and B) is greater than 0, the events must be independent.',
    'Football plays are independent identical trials, so every snap has the same success chance.',
  ],
  why: {
    'Independent means the same thing as mutually exclusive.': 'Mutually exclusive means they cannot both happen (P(A and B) = 0). Independent means one does not change the other\'s chance. Disjoint events with positive probabilities are always dependent.',
    'A slot machine that just paid a jackpot is less likely to pay again on the next spin.': 'Independent spins have no memory; the chance on the next spin is unchanged.',
  },
})

const poolDrv = pool({
  id: 'stats2-facts-random-variables',
  concept: 'discrete-random-variables',
  stem: 'discrete random variables, expected value, and standard deviation',
  truths: [
    'A discrete random variable takes a countable set of values, each with a probability, and the probabilities sum to 1.',
    'The expected value E(X) = Σ x·P(x) is the long-run average value of X over many repetitions.',
    'The expected value does not have to be a value that X can actually take.',
    'The standard deviation of X measures how much the values of X typically vary from the mean μ.',
    'Var(X) = Σ (x − μ)²·P(x), and σ is the square root of the variance.',
    'For a game, expected net gain = Σ (payout)·P(payout) − cost to play.',
    'A negative expected net gain means the player loses money on average over many plays.',
    'Two random variables can have the same mean but different standard deviations.',
    'A cumulative probability such as P(X ≤ 2) adds the probabilities of every value up to and including 2.',
  ],
  falses: [
    'The expected value is the outcome most likely to happen on the next trial.',
    'If E(X) = 2.4, then X must equal 2.4 on most trials.',
    'The expected value is found by averaging the possible values of X with equal weights.',
    'The standard deviation of X is found by adding up the probabilities.',
    'A game with a positive payout on some outcomes must have a positive expected value.',
    'If a game has an expected net gain of −$0.50, every player loses exactly $0.50 each time.',
    'The probabilities in a discrete distribution may add to more than 1 if the outcomes overlap.',
    'The variance and the standard deviation are measured in the same units.',
    'A larger expected value always means a larger standard deviation.',
    'P(X < 3) and P(X ≤ 3) are always equal for a discrete random variable.',
  ],
  why: {
    'The expected value is the outcome most likely to happen on the next trial.': 'E(X) is a long-run average, like RTP on a paytable. It says nothing certain about the next trial, and it may not even be a possible value.',
    'P(X < 3) and P(X ≤ 3) are always equal for a discrete random variable.': 'For discrete X, they differ by P(X = 3), which is usually positive.',
  },
})

const poolBinom = pool({
  id: 'stats2-facts-binomial',
  concept: 'binomial',
  stem: 'binomial random variables',
  truths: [
    'A binomial setting has Binary outcomes, Independent trials, a fixed Number of trials n, and the Same probability of success p on every trial (BINS).',
    'For a binomial random variable, P(X = k) = C(n, k)·p^k·(1 − p)^(n − k).',
    'The mean of a binomial random variable is μ = np.',
    'The standard deviation of a binomial random variable is σ = √(np(1 − p)).',
    'When sampling without replacement, a binomial model is reasonable if the sample is less than 10% of the population.',
    'C(n, k) counts the number of different orders in which k successes can occur among n trials.',
    'A binomial distribution with p = 0.5 is symmetric.',
    'A binomial distribution with small p and small n is skewed to the right.',
    'P(X ≥ 1) for a binomial random variable equals 1 − (1 − p)^n.',
  ],
  falses: [
    'A binomial random variable can take any value in an interval, like 2.37.',
    'For a binomial random variable, σ = np(1 − p).',
    'A binomial model fits drawing 10 cards without replacement from one 52-card deck.',
    'A binomial random variable can take values greater than n.',
    'The mean of a binomial random variable is n(1 − p).',
    'P(X = k) for a binomial random variable is p^k·(1 − p)^(n − k), with no other factor.',
    'The 10% condition is needed to make the distribution approximately normal.',
    'Binomial trials must each have exactly a 50% chance of success.',
    'If p changes from trial to trial but the trials are independent, X is still binomial.',
    'A binomial distribution is always symmetric.',
  ],
  why: {
    'The 10% condition is needed to make the distribution approximately normal.': 'The 10% condition justifies INDEPENDENCE when sampling without replacement. It is not about shape.',
    'For a binomial random variable, σ = np(1 − p).': 'That is the VARIANCE. The standard deviation is its square root.',
    'A binomial random variable can take any value in an interval, like 2.37.': 'A binomial X is a COUNT of successes, so its possible values are the whole numbers 0, 1, ..., n.',
  },
})

export default {
  unitId: 'stats-2',
  generators: [
    additionRule, tableCond, tableOr, independence, bayes, expected, sdDiscrete, paytable,
    binExact, binCum, binMeanSd, atLeastOne, simulation,
    binomialCheck, ruleChoice,
    poolBasics, poolRules, poolCond, poolIndep, poolDrv, poolBinom,
  ],
}
