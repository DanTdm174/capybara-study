// AP Statistics (2026–27) Unit 1: Exploring One-Variable Data and Collecting Data.
// Stop: The Gate Curtain. Rival: Honk Loudwater the Goose.
//
// SPACE ACCOUNTING (honest): the engine keys a question as `id|prompt|correct`,
// so `space` counts distinct (prompt, key) pairs only. Calc spaces are computed at
// module load from the SAME range constants make() uses, counting only parameters
// that appear in the prompt. Random first names are NOT counted. factPool/scenario
// spaces are overridden to the number of distinct keys they can emit.
import { factPool, scenario, fmt, round, normCdf } from '../core.js'

// ---------- shared helpers ----------
/** pick the first 3 wrongs (after formatting) that differ from the key and each other; null if impossible */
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
const sgn = (x) => (round(x, 2) < 0 ? `−${fmt(-x, 2)}` : fmt(Math.abs(x) < 0.005 ? 0 : x, 2))
const num = (x, dp = 2) => (round(x, dp) < 0 ? `−${fmt(-x, dp)}` : fmt(Math.abs(x) < 0.5 * 10 ** -dp ? 0 : x, dp))

// Quantitative contexts. mean/sd are inclusive integer ranges.
const QCTX = [
  { what: 'noise readings taken right beside a roaring waterfall', unit: 'decibels', mean: [95, 112], sd: [3, 8] },
  { what: 'walking times of guests coming over the hill to the springs', unit: 'minutes', mean: [30, 55], sd: [6, 15] },
  { what: 'weekly sales totals at one busy tea stall', unit: 'dollars', mean: [400, 900], sd: [50, 150] },
  { what: 'throw distances in a stone-skipping practice', unit: 'yards', mean: [40, 50], sd: [3, 8] },
  { what: 'monthly rainfall totals at a hillside weather station', unit: 'millimeters', mean: [60, 140], sd: [10, 30] },
  { what: 'steamed-bun orders per day at the snack stall', unit: 'orders', mean: [150, 300], sd: [20, 50] },
  { what: 'cups of tea poured per hour at porch tables', unit: 'cups', mean: [50, 80], sd: [5, 12] },
  { what: 'wait times in the line for the cedar tub', unit: 'minutes', mean: [10, 25], sd: [2, 6] },
  { what: 'unit-test scores in an AP Statistics class', unit: 'points', mean: [65, 85], sd: [6, 14] },
  { what: 'resting heart rates of long-distance runners', unit: 'beats per minute', mean: [45, 60], sd: [4, 9] },
  { what: 'seed counts in jars at the seed shed (in hundreds)', unit: 'hundred seeds', mean: [80, 200], sd: [15, 40] },
  { what: 'walking times from the valley gate up to the tea porch', unit: 'minutes', mean: [12, 20], sd: [2, 4] },
]
const len = ([a, b]) => b - a + 1
const sumRange = ([a, b], f) => { let s = 0; for (let v = a; v <= b; v++) s += f(v); return s } // load-time only

// ============================================================================
// CALC 1: z-score
// ============================================================================
const zSpace = QCTX.reduce((s, c) => s + len(c.mean) * sumRange(c.sd, (sd) => 6 * sd), 0) // d in [-3sd,3sd]\{0}
const zscore = {
  id: 'stats1-zscore',
  concept: 'normal-position',
  kind: 'calc',
  space: Math.floor(zSpace * 0.95),
  make(rng) {
    const c = rng.pick(QCTX)
    const mean = rng.int(...c.mean)
    const sd = rng.int(...c.sd)
    let d = rng.int(-3 * sd, 3 * sd - 1)
    if (d >= 0) d += 1 // skip 0
    const x = mean + d
    const z = d / sd
    const correct = sgn(z)
    const wrongs = pickWrongs(correct, [
      sgn(-z), // subtracted in the wrong order: (mean − x)/SD
      sgn(d / (sd * sd)), // divided by the variance instead of the SD
      sgn(d), // forgot to divide by the SD at all
      sgn(x / sd), // divided the raw value by SD without subtracting the mean
    ])
    if (!wrongs) return null
    return {
      prompt: `For ${c.what}, the mean is ${mean} ${c.unit} and the standard deviation is ${sd} ${c.unit}. What is the z-score of a value of ${x} ${c.unit}?`,
      correct,
      wrongs,
      explanation: `z = (value − mean) / SD = (${x} − ${mean}) / ${sd} = ${correct}, so the value is ${fmt(Math.abs(z), 2)} SDs ${z > 0 ? 'above' : 'below'} the mean. Traps: subtracting in the wrong order flips the sign, and dividing by the variance (SD²) shrinks z.`,
    }
  },
}

// ============================================================================
// CALC 2: normal probability (tail area)
// ============================================================================
const npSpace = QCTX.reduce((s, c) => s + len(c.mean) * sumRange(c.sd, (sd) => 2 * Math.floor(2.5 * sd) * 2), 0)
const normalProb = {
  id: 'stats1-normal-prob',
  concept: 'normal-position',
  kind: 'calc',
  space: Math.floor(npSpace * 0.9),
  make(rng) {
    const c = rng.pick(QCTX)
    const mean = rng.int(...c.mean)
    const sd = rng.int(...c.sd)
    const m = Math.floor(2.5 * sd)
    let d = rng.int(-m, m - 1)
    if (d >= 0) d += 1
    const x = mean + d
    const above = rng.chance(0.5)
    const z = d / sd
    const tail = (zz) => (above ? 1 - normCdf(zz) : normCdf(zz))
    const p = tail(z)
    const correct = fmt(p, 4)
    const wrongs = pickWrongs(correct, [
      fmt(1 - p, 4), // found the area on the wrong side of the value
      fmt(tail(d / (sd * sd)), 4), // standardized with the variance instead of the SD
      fmt(2 * normCdf(Math.abs(z)) - 1, 4), // reported the central area between −z and z
      fmt(tail(-z), 4), // flipped the sign of z
    ])
    if (!wrongs) return null
    return {
      prompt: `The ${c.what} are approximately normal with mean ${mean} ${c.unit} and standard deviation ${sd} ${c.unit}. What proportion of values are ${above ? 'greater' : 'less'} than ${x} ${c.unit}?`,
      correct,
      wrongs,
      explanation: `z = (${x} − ${mean}) / ${sd} = ${sgn(z)}. The area to the ${above ? 'right' : 'left'} of z is ${correct}. Trap: the calculator's normalcdf gives the area for the bounds you type, so sketch the curve and shade the ${above ? 'upper' : 'lower'} tail before computing.`,
    }
  },
}

// ============================================================================
// CALC 3: value at a percentile
// ============================================================================
const PCTL = [
  [5, -1.645], [10, -1.282], [15, -1.036], [20, -0.842], [25, -0.674], [30, -0.524], [40, -0.253],
  [60, 0.253], [70, 0.524], [75, 0.674], [80, 0.842], [85, 1.036], [90, 1.282], [95, 1.645], [97.5, 1.96], [99, 2.326],
]
const pvSpace = QCTX.reduce((s, c) => s + len(c.mean) * len(c.sd), 0) * PCTL.length
const pctlValue = {
  id: 'stats1-percentile-value',
  concept: 'normal-position',
  kind: 'calc',
  space: pvSpace,
  make(rng) {
    const c = rng.pick(QCTX)
    const mean = rng.int(...c.mean)
    const sd = rng.int(...c.sd)
    const [p, z] = rng.pick(PCTL)
    const x = mean + z * sd
    const correct = fmt(x, 1)
    const wrongs = pickWrongs(correct, [
      fmt(mean - z * sd, 1), // used the wrong sign of z (the mirror-image percentile)
      fmt(mean + z, 1), // added z itself, forgot to multiply by the SD
      fmt(mean + z / sd, 1), // divided z by the SD instead of multiplying
      fmt(mean + (p / 100) * sd, 1), // treated the percentile as if it were a z-score
    ])
    if (!wrongs) return null
    return {
      prompt: `The ${c.what} are approximately normal with mean ${mean} ${c.unit} and standard deviation ${sd} ${c.unit}. Which value is at the ${p}th percentile? (The z-score with area ${fmt(p / 100, 3)} to its left is ${num(z, 3)}.)`,
      correct,
      wrongs,
      explanation: `value = mean + z·SD = ${mean} + (${num(z, 3)})(${sd}) = ${correct}. Trap: z must be multiplied by the SD. Adding z alone moves the value by only a fraction of a unit, not a fraction of an SD.`,
    }
  },
}

// ============================================================================
// CALC 4: empirical rule (68–95–99.7)
// ============================================================================
const BAND = [0.15, 2.35, 13.5, 34, 34, 13.5, 2.35, 0.15] // areas between −∞,−3,−2,−1,0,1,2,3,∞
const area = (a, b) => { // a<b in {-4..4}, where ±4 stands for ±∞
  let s = 0
  for (let i = a + 4; i < b + 4; i++) s += BAND[i]
  return round(s, 2)
}
const central = (k) => ({ 1: 68, 2: 95, 3: 99.7 })[k]
const INTERVALS = []
for (let a = -3; a <= 3; a++) for (let b = a + 1; b <= 3; b++) INTERVALS.push([a, b])
for (let k = -3; k <= 3; k++) { INTERVALS.push([k, 4]); INTERVALS.push([-4, k]) }
const erSpace = QCTX.reduce((s, c) => s + len(c.mean) * len(c.sd), 0) * INTERVALS.length
const pctText = (x) => `${round(x, 2)}%`
const empirical = {
  id: 'stats1-empirical-rule',
  concept: 'normal-position',
  kind: 'calc',
  space: Math.floor(erSpace * 0.9),
  make(rng) {
    const c = rng.pick(QCTX)
    const mean = rng.int(...c.mean)
    const sd = rng.int(...c.sd)
    const [a, b] = rng.pick(INTERVALS)
    const val = (k) => mean + k * sd
    const ans = area(a, b)
    const ka = Math.abs(a), kb = Math.abs(b)
    const finite = [ka, kb].filter((k) => k > 0 && k < 4)
    const cands = []
    if (finite.length) cands.push(central(Math.max(...finite))) // used the full 68/95/99.7 for the larger bound
    if (finite.length) cands.push(central(Math.min(...finite))) // used the full 68/95/99.7 for the smaller bound
    if (a === -4 || b === 4) { const k = a === -4 ? kb : ka; if (k > 0 && k < 4) cands.push(round(100 - central(k), 2)) } // forgot to halve the two tails
    cands.push(round(100 - ans, 2)) // found the area outside the interval instead of inside
    if (finite.length) cands.push(round(central(Math.max(...finite)) / 2, 2)) // counted only one side of the mean
    if (finite.length) cands.push(central((Math.max(...finite) % 3) + 1)) // matched the wrong SD count to 68/95/99.7
    cands.push(50) // assumed any interval touching the mean holds half
    const correct = pctText(ans)
    const wrongs = pickWrongs(correct, cands.map(pctText))
    if (!wrongs) return null
    let where
    if (a === -4) where = `less than ${val(b)} ${c.unit}`
    else if (b === 4) where = `greater than ${val(a)} ${c.unit}`
    else where = `between ${val(a)} and ${val(b)} ${c.unit}`
    return {
      prompt: `The ${c.what} are approximately normal with mean ${mean} ${c.unit} and standard deviation ${sd} ${c.unit}. Using the empirical rule, about what percent of values are ${where}?`,
      correct,
      wrongs,
      explanation: `Convert the bounds to z-scores (${a === -4 ? '−∞' : a < 0 ? `−${-a}` : a} to ${b === 4 ? '∞' : b < 0 ? `−${-b}` : b}) and add the band areas 34 / 13.5 / 2.35 / 0.15 on each side of the mean. That gives ${correct}. Trap: 68/95/99.7 describe SYMMETRIC intervals around the mean; one-sided or lopsided intervals must be built from halves.`,
    }
  },
}

// ============================================================================
// CALC 5: 1.5×IQR outlier fences
// ============================================================================
// Q1 near the context's typical center, IQR scaled to its SD; min stays >= 0.
const fenceRanges = (c) => ({ q1: [Math.max(1, c.mean[0] - c.sd[1]), c.mean[1] - c.sd[0]], iqr: [c.sd[0] + 2, 2 * c.sd[1]] })
const fenceSpace = QCTX.reduce((tot, c) => {
  const R = fenceRanges(c)
  let s = 0
  for (let q1 = R.q1[0]; q1 <= R.q1[1]; q1++) for (let i = R.iqr[0]; i <= R.iqr[1]; i++) s += (i - 1) * Math.min(2 * i, q1) * (3 * i)
  return tot + s * 2
}, 0)
const fence = {
  id: 'stats1-iqr-fence',
  concept: 'summary-stats',
  kind: 'calc',
  space: Math.floor(fenceSpace * 0.95),
  make(rng) {
    const c = rng.pick(QCTX)
    const R = fenceRanges(c)
    const q1 = rng.int(...R.q1)
    const i = rng.int(...R.iqr)
    const q3 = q1 + i
    const med = q1 + rng.int(1, i - 1)
    const mn = q1 - rng.int(1, Math.min(2 * i, q1))
    const mx = q3 + rng.int(1, 3 * i)
    const upper = rng.chance(0.5)
    const range = mx - mn
    const f = (x) => fmt(x, 1)
    const correct = upper ? f(q3 + 1.5 * i) : f(q1 - 1.5 * i)
    const wrongs = pickWrongs(correct, upper
      ? [f(q3 + i), f(med + 1.5 * i), f(q3 + 1.5 * range), f(1.5 * q3)] // forgot ×1.5; started at the median; used the range; multiplied Q3 by 1.5
      : [f(q1 - i), f(med - 1.5 * i), f(q1 - 1.5 * range), f(q1 / 1.5)]) // forgot ×1.5; started at the median; used the range; divided Q1 by 1.5
    if (!wrongs) return null
    return {
      prompt: `A sample of ${c.what} has five-number summary: min = ${mn}, Q1 = ${q1}, median = ${med}, Q3 = ${q3}, max = ${mx}. Using the 1.5 × IQR rule, what is the ${upper ? 'upper' : 'lower'} boundary for outliers?`,
      correct,
      wrongs,
      explanation: `IQR = Q3 − Q1 = ${q3} − ${q1} = ${i}. ${upper ? `Upper fence = Q3 + 1.5·IQR = ${q3} + ${fmt(1.5 * i, 1)}` : `Lower fence = Q1 − 1.5·IQR = ${q1} − ${fmt(1.5 * i, 1)}`} = ${correct}. Traps: the fence starts at the quartile (not the median) and uses the IQR (not the range).`,
    }
  },
}

// ============================================================================
// CALC 6: mean after adding one value (and the non-resistance of the mean)
// ============================================================================
const NR = [5, 40]
// distinct prompts are (n, mean, added value); the added value spans mean ± 4·(max SD), excluding the mean
const nmSpace = len(NR) * QCTX.reduce((s, c) => s + len(c.mean) * 8 * c.sd[1], 0)
const newMean = {
  id: 'stats1-new-mean',
  concept: 'summary-stats',
  kind: 'calc',
  space: Math.floor(nmSpace * 0.9),
  make(rng) {
    const c = rng.pick(QCTX)
    const n = rng.int(...NR)
    const m = rng.int(...c.mean)
    const sd = rng.int(...c.sd)
    let d = rng.int(-4 * sd, 4 * sd - 1)
    if (d >= 0) d += 1
    const v = m + d
    const ans = (n * m + v) / (n + 1)
    const correct = fmt(ans, 2)
    const wrongs = pickWrongs(correct, [
      fmt((m + v) / 2, 2), // averaged the old mean with the new value (ignored the weights)
      fmt((n * m + v) / n, 2), // divided by the old n instead of n + 1
      fmt(m, 2), // assumed the mean is resistant and does not move
      fmt(m + d / n, 2), // shifted by d/n instead of d/(n+1)
    ])
    if (!wrongs) return null
    return {
      prompt: `A sample of ${n} ${c.what} has mean ${m} ${c.unit}. One more value, ${v} ${c.unit}, is added to the sample. What is the new mean?`,
      correct,
      wrongs,
      explanation: `Old total = ${n} × ${m} = ${n * m}. New total = ${n * m} + ${v} = ${n * m + v}, spread over ${n + 1} values: ${correct}. Trap: averaging ${m} and ${v} treats one value as if it weighed as much as all ${n} others.`,
    }
  },
}

// ============================================================================
// CALC 7: shape from mean vs median (concept with numbers)
// ============================================================================
const shapeSpace = QCTX.reduce((s, c) => s + len(c.mean) * len(c.sd) * 33, 0) * 2 // 33 of 41 gaps are asked
const shape = {
  id: 'stats1-shape-from-center',
  concept: 'describing-distributions',
  kind: 'calc',
  space: shapeSpace,
  make(rng) {
    const c = rng.pick(QCTX)
    const med = rng.int(...c.mean)
    const sd = rng.int(...c.sd)
    // gap in units of 0.05·SD: 0 => symmetric-ish, otherwise skew
    const g = rng.int(-20, 20)
    const mean = round(med + g * 0.05 * sd, 1)
    const ask = rng.chance(0.5) ? 'shape' : 'summary'
    let shapeKey
    if (Math.abs(mean - med) < 0.1 * sd) shapeKey = 'sym'
    else if (Math.abs(mean - med) >= 0.3 * sd) shapeKey = mean > med ? 'right' : 'left'
    else return null // ambiguous zone: don't ask
    const SH = { sym: 'Roughly symmetric', right: 'Skewed to the right', left: 'Skewed to the left' }
    if (ask === 'shape') {
      const correct = SH[shapeKey]
      const wrongs = [...Object.keys(SH).filter((k) => k !== shapeKey).map((k) => SH[k]), 'Skewed toward the median, since the median marks the tail'] // misconception: skew points at the median
      return {
        prompt: `A sample of ${c.what} has mean ${fmt(mean, 1)} ${c.unit}, median ${med} ${c.unit}, and standard deviation ${sd} ${c.unit}. Which shape is most consistent with these summaries?`,
        correct,
        wrongs,
        explanation: shapeKey === 'sym'
          ? `The mean and median are within a small fraction of an SD of each other, which is what a roughly symmetric distribution produces. Always confirm with a graph.`
          : `The mean (${fmt(mean, 1)}) is pulled toward the long tail, away from the resistant median (${med}), so the tail is on the ${shapeKey} side. Trap: the skew is named for the TAIL, not for where the bulk of the data sits.`,
      }
    }
    const resist = shapeKey !== 'sym'
    const correct = resist ? 'Median and IQR' : 'Mean and standard deviation'
    const wrongs = resist
      ? ['Mean and standard deviation', 'Mean and IQR', 'Median and range']
      : ['Median and range', 'Mode and standard deviation', 'Mean and range']
    return {
      prompt: `A sample of ${c.what} has mean ${fmt(mean, 1)} ${c.unit}, median ${med} ${c.unit}, and standard deviation ${sd} ${c.unit}, and the graph shows no outliers${resist ? ' but a long tail' : ''}. Which pair of statistics best summarizes center and variability?`,
      correct,
      wrongs,
      explanation: resist
        ? `A mean that far from the median signals a long tail. The median and IQR are resistant to the tail, while the mean and SD are dragged by it. Trap: mixing a resistant center with a non-resistant spread.`
        : `Mean and median are close, so the distribution looks roughly symmetric with no outliers. The mean and SD use every value and are the standard choice here. Trap: the range depends only on the two extremes.`,
    }
  },
}

// ============================================================================
// CONCEPT 8: statistical investigative question vs survey question
// ============================================================================
const TOPICS = [
  { measure: 'number of hours of sleep on school nights', survey: 'How many hours did you sleep on your most recent school night?', single: 'How many hours did the student body president sleep last night?', vague: 'Is sleep important?',
    pops: [['students at a valley high school', 'freshmen and seniors at a valley high school'], ['choir students at a valley high school', 'first-year and returning choir students at a valley high school'], ['AP Statistics students in the district', 'AP Statistics students at two district high schools']] },
  { measure: 'travel time to the hot springs', survey: 'How many minutes did your trip to the springs take today?', single: 'How long did it take the first bus to reach the springs today?', vague: 'Is the road bad?',
    pops: [['guests visiting the springs this season', 'guests who walk and guests who take the bus to the springs'], ['season-pass holders at the springs', 'season-pass holders who live in the valley and those who live outside it'], ['staff who work at the springs', 'kitchen workers and attendants at the springs']] },
  { measure: 'amount spent on snacks per visit', survey: 'How much did you spend on food and drinks during today\'s visit?', single: 'What is the price of a bun basket at the snack stall?', vague: 'Are stall snacks good?',
    pops: [['guests visiting the springs this season', 'morning guests and evening guests'], ['season-pass holders at the springs', 'season-pass holders who visit on weekdays and on weekends'], ['families visiting the springs', 'families with young children and families with teens visiting the springs']] },
  { measure: 'number of visits to the springs per season', survey: 'How many times did you visit the springs this season?', single: 'How many days are the springs open this season?', vague: 'Do people like baths?',
    pops: [['members of the bathing club', 'club members who joined this year and those who joined earlier'], ['adults who live in the county', 'county adults who live in the valley and those who live outside it'], ['students at a valley high school', 'students who garden and students who do not']] },
  { measure: 'minutes spent on homework each night', survey: 'How many minutes did you spend on homework last night?', single: 'How many minutes of homework did your teacher assign for tonight?', vague: 'Is homework useful?',
    pops: [['students at a valley high school', 'juniors and seniors at a valley high school'], ['AP Statistics students in the district', 'AP Statistics students who have jobs and those who do not'], ['choir students at a valley high school', 'choir students during concert weeks and other weeks']] },
  { measure: 'time spent per library visit', survey: 'How many minutes did you stay in the library today?', single: 'What time does the library close tonight?', vague: 'Are libraries fun?',
    pops: [['members of a library reading club', 'weekday and weekend members of a library reading club'], ['visitors to a town library', 'visitors who borrow books and visitors who use computers'], ['first-time visitors to a library', 'first-time visitors who arrive alone and those who arrive in groups']] },
  { measure: 'number of reusable water bottles owned', survey: 'How many reusable water bottles do you own?', single: 'What is the price of the bottle in the gift shop window?', vague: 'Are bottles cool?',
    pops: [['season-pass holders at the springs', 'season-pass holders of over 10 years and those with newer passes'], ['members of the bathing club', 'club members inside the county and those outside it'], ['students at a valley high school', 'freshmen and seniors at a valley high school']] },
  { measure: 'distance traveled to reach the springs', survey: 'How many miles did you travel to get here today?', single: 'How far are the springs from the town post office?', vague: 'Are the springs easy to reach?',
    pops: [['guests visiting the springs this season', 'guests visiting in spring and in autumn'], ['season-pass holders at the springs', 'adult and student season-pass holders'], ['out-of-county guests at the springs', 'out-of-county guests in September and in December']] },
  { measure: 'weekly screen time', survey: 'How many hours of screen time did your phone report last week?', single: 'How wide is the screen in the school library?', vague: 'Is screen time bad?',
    pops: [['students at a valley high school', 'students who garden and students who do not'], ['employees at a small software company', 'remote and in-office employees at a small software company'], ['adults who live in the county', 'county adults under 30 and those 30 or older']] },
  { measure: 'singing volume in decibels', survey: 'What decibel level did your phone app record when you sang today?', single: 'What was the loudest reading on the hall meter at the last concert?', vague: 'Are singers loud?',
    pops: [['singers in the community choir', 'sopranos and altos in the community choir'], ['members of the singing club', 'singing-club members at morning and evening rehearsals'], ['students in a high-school choir', 'students in the front rows and the back rows of the choir']] },
  { measure: 'number of cups of tea bought per week', survey: 'How many cups of tea did you buy last week?', single: 'How much does a cup of ginger tea cost at the porch?', vague: 'Does the valley love tea?',
    pops: [['employees at a small software company', 'remote and in-office employees at a small software company'], ['adults who live in the county', 'county adults who commute by car and those who commute by bus'], ['students at a valley high school', 'students who drive to school and students who do not']] },
  { measure: 'number of bus trips taken per week', survey: 'How many bus trips did you take last week?', single: 'How many stops are on the bus line to the springs?', vague: 'Is the bus good?',
    pops: [['adults who live in the county', 'county adults who own a car and those who do not'], ['employees at a small software company', 'employees who live within 2 miles of a stop and those who live farther'], ['guests visiting the springs this season', 'weekday and weekend guests at the springs']] },
]
const invSpace = TOPICS.reduce((s, t) => s + t.pops.length, 0) * 2 * 2
const investigative = {
  id: 'stats1-investigative-question',
  concept: 'investigative-questions',
  kind: 'concept',
  space: invSpace,
  make(rng) {
    const t = rng.pick(TOPICS)
    const [pop, comp] = rng.pick(t.pops)
    const compare = rng.chance(0.5)
    const inv = compare
      ? `How does the ${t.measure} compare between ${comp}?`
      : `What is the typical ${t.measure} for ${pop}?`
    if (rng.chance(0.5)) {
      return {
        prompt: `A class is planning a study about the ${t.measure} for ${compare ? comp : pop}. Which is a statistical investigative question?`,
        correct: inv,
        wrongs: [t.survey, t.single, t.vague],
        explanation: `A statistical investigative question is about a whole population or group, anticipates variability, and is answered by collecting and analyzing data. "${t.survey}" is a SURVEY question asked of each individual to collect the data; "${t.single}" has one fixed answer; "${t.vague}" is not answerable with data as worded.`,
      }
    }
    return {
      prompt: `The investigative question is "${inv}" Which is a survey question that would collect the data needed to answer it?`,
      correct: t.survey,
      wrongs: [inv, t.single, t.vague],
      explanation: `A survey question is asked of each individual and produces one data value per person. The investigative question itself is answered only after those values are analyzed. "${t.single}" has a single fixed answer and shows no variability.`,
    }
  },
}

// ============================================================================
// CONCEPT 9: scope of inference (random selection × random assignment)
// ============================================================================
const SCOPE_CTX = [
  { units: 'guests', pop: 'all season-pass holders', trt: 'a free-towel giveaway vs no giveaway', resp: 'minutes stayed after sunset' },
  { units: 'students', pop: 'all students at a valley high school', trt: 'a 10-minute review quiz vs a worksheet', resp: 'quiz score' },
  { units: 'readers', pop: 'all members of a library reading club', trt: 'soft background music vs silence', resp: 'minutes spent reading' },
  { units: 'runners', pop: 'all registered runners in a valley half marathon', trt: 'a new energy gel vs a placebo gel', resp: 'finish time' },
  { units: 'commuters', pop: 'all bus pass holders in the county', trt: 'a text reminder vs no reminder', resp: 'number of trips taken' },
  { units: 'snack-stall workers', pop: 'all snack-stall workers in the county', trt: 'a new order screen vs the old screen', resp: 'orders filled per hour' },
  { units: 'swimmers', pop: 'all swimmers at a regional swim camp', trt: 'a new stretching routine vs the usual routine', resp: 'lap time' },
  { units: 'tea servers', pop: 'all servers at a chain of tea houses', trt: 'a 15-minute break schedule vs a 30-minute schedule', resp: 'order errors per shift' },
]
const SCOPES = {
  both: 'A cause-and-effect conclusion that generalizes to the whole population',
  assignOnly: 'A cause-and-effect conclusion only for the subjects in the study',
  selectOnly: 'An association that generalizes to the population, but no cause-and-effect',
  neither: 'An association only for the subjects in the study, with no cause-and-effect',
}
const scope = {
  id: 'stats1-scope-of-inference',
  concept: 'experimental-design',
  kind: 'concept',
  space: SCOPE_CTX.length * 4,
  make(rng) {
    const c = rng.pick(SCOPE_CTX)
    const sel = rng.chance(0.5)
    const asg = rng.chance(0.5)
    const key = sel && asg ? 'both' : asg ? 'assignOnly' : sel ? 'selectOnly' : 'neither'
    const selText = sel ? `randomly selected from ${c.pop}` : `who volunteered from ${c.pop}`
    const asgText = asg ? `Researchers randomly assigned each one to ${c.trt}.` : `Each one chose ${c.trt} for themselves.`
    return {
      prompt: `A study uses 80 ${c.units} ${selText}. ${asgText} The response is ${c.resp}. Which conclusion is appropriate if the difference is statistically significant?`,
      correct: SCOPES[key],
      wrongs: Object.keys(SCOPES).filter((k) => k !== key).map((k) => SCOPES[k]),
      explanation: `Random SELECTION lets you generalize to the population (${sel ? 'present' : 'missing'} here). Random ASSIGNMENT lets you conclude cause and effect (${asg ? 'present' : 'missing'} here). Trap: random assignment does not license generalizing beyond the subjects, and random selection does not license causation.`,
    }
  },
}

// ============================================================================
// SCENARIOS (exactly 5 labels each)
// ============================================================================
const samplingMethod = scen({
  id: 'stats1-sampling-method',
  concept: 'sampling-methods',
  prompt: (ctx) => `${ctx} Which sampling method is this?`,
  answers: [
    { label: 'Simple random sample', why: 'Every group of the chosen size had the same chance to be the sample, because individuals were drawn at random from the whole list with no grouping first.', contexts: [
      'A bathing club numbers all 4,000 members and uses a random number generator to pick 150 distinct numbers to survey.',
      'The pass office puts every season-pass account number into a hat-style randomizer and draws 200 accounts.',
      'A teacher writes all 320 sophomores\' ID numbers into software that randomly selects 40 IDs without repeats.',
      'A transit agency assigns every bus pass a number and randomly generates 500 distinct numbers to contact.',
      'A concert hall manager randomly selects 60 seats from a numbered list of every seat on the ground floor and interviews whoever holds each ticket.',
    ] },
    { label: 'Stratified random sample', why: 'The population was split into groups of similar individuals (strata), and a random sample was taken from EVERY stratum.', contexts: [
      'A school splits students by grade (9, 10, 11, 12) and randomly selects 25 students from each grade.',
      'A theater separates guests into floor, box, and balcony ticket holders and randomly picks 50 from each level.',
      'A bathing club divides members into silver, gold, and platinum tiers and randomly selects 40 members from each tier.',
      'A town survey divides residents by neighborhood district and randomly selects 30 households within every district.',
      'A choir director lists singers by section (soprano, alto, tenor, bass) and randomly selects 5 singers from each section.',
    ] },
    { label: 'Cluster sample', why: 'The population was split into groups that each resemble the whole (clusters), a few clusters were picked at random, and EVERYONE in those clusters was measured.', contexts: [
      'An usher randomly selects 6 seating sections out of 100 and surveys every guest seated in those sections.',
      'A district randomly picks 4 of its 30 homerooms and gives the survey to every student in those homerooms.',
      'A tea house randomly chooses 5 of its 60 porch tables and records the order total of every guest at those tables.',
      'A researcher randomly selects 8 village blocks and interviews every household on those blocks.',
      'An airline randomly picks 3 flights out of one airport on a given day and surveys every passenger on those flights.',
    ] },
    { label: 'Systematic random sample', why: 'A random starting point was chosen, then every k-th individual was taken from an ordered list or stream.', contexts: [
      'At the valley gate, a staffer rolls a die to choose one of the first 6 guests, then surveys every 6th guest after that.',
      'From an alphabetical list of 5,000 members, a random start between 1 and 50 is chosen, then every 50th member is selected.',
      'A quality inspector picks a random number from 1 to 20 and then tests every 20th jar of jam filled that day.',
      'A cafeteria randomly picks one of the first 10 students in line and then surveys every 10th student who comes through.',
      'A boat worker randomly selects one of the first 15 canoes to dock, then inspects every 15th canoe after it.',
    ] },
    { label: 'Convenience sample', why: 'Individuals were chosen because they were easy to reach, not by a chance process, so the sample is likely biased.', contexts: [
      'A reporter interviews the first 30 guests she meets near the front entrance before opening time.',
      'A student surveys the people sitting at his lunch table about the school dress code.',
      'A library manager asks the visitors seated closest to the front door how they feel about the new carpet.',
      'A researcher measures the height of the 25 swimmers who arrive earliest to a practice.',
      'A marketing intern surveys the coworkers who sit near her desk about a new logo design.',
    ] },
  ],
})

const biasType = scen({
  id: 'stats1-bias-type',
  concept: 'bias',
  prompt: (ctx) => `${ctx} Which type of bias is the biggest concern?`,
  answers: [
    { label: 'Voluntary response bias', why: 'People CHOSE whether to respond, and people with strong opinions are much more likely to opt in, so the sample over-represents strong views.', contexts: [
      'A radio host asks listeners to call in and say whether the town should replace its choir director.',
      'A website pop-up invites any visitor to rate a new snack-stall menu.',
      'A tea house puts a comment box by the exit and summarizes the cards that guests chose to drop in.',
      'A school posts a link in the newsletter inviting anyone who wants to share opinions about later start times.',
      'A TV station asks viewers to text YES or NO about building a new bridge.',
    ] },
    { label: 'Undercoverage', why: 'Some part of the population had no chance (or a reduced chance) of being selected, because the sampling frame left them out.', contexts: [
      'A survey about public transit picks phone numbers at random from a list of landlines only, missing people with only cell phones.',
      'A poll about path lighting randomly samples from a list of season-pass holders, but the question is about all guests who visit the springs.',
      'A study of county household income randomly selects addresses from a list that omits apartment buildings.',
      'A school randomly selects students from the list of club members to learn about the whole student body\'s after-school jobs.',
      'A tea house randomly samples from its loyalty-card list to estimate how much ALL visitors spend, even though many visitors never get a card.',
    ] },
    { label: 'Nonresponse bias', why: 'People were selected randomly but many could not be reached or refused, and those who did not respond may differ systematically from those who did.', contexts: [
      'A random sample of 1,000 residents is mailed a long survey about work hours; only 180 return it, mostly retirees.',
      'Researchers randomly select 400 season-pass holders to call, but most calls are made during weekday work hours and go unanswered.',
      'A random sample of students gets a survey by email; 70% never open it, especially students who rarely check school email.',
      'A random sample of spring guests is asked to complete a 40-minute questionnaire, and most busy guests decline.',
      'A town randomly selects 600 households for an in-person interview, but households with two working parents are rarely home and are never interviewed.',
    ] },
    { label: 'Response bias', why: 'The people selected did respond, but the wording, the interviewer, or the sensitivity of the question pushed their answers away from the truth.', contexts: [
      'Randomly selected students are asked by their principal, face to face, whether they have ever cheated on a test.',
      'A random sample of guests is asked, "Don\'t you agree that our wonderful guests deserve a brand-new roof?"',
      'A random sample of drivers is asked how often they exceed the speed limit, and many report less than they actually do.',
      'A choir director asks each randomly chosen singer, in front of the choir, whether they skipped any assigned practice.',
      'Randomly selected guests are asked by the stall owner herself how much they disliked the buns she made.',
    ] },
    { label: 'No bias evident: just ordinary sampling variability', why: 'The sample was chosen at random from a complete list, everyone responded, and the question was neutral. A statistic that misses the parameter a little is expected from chance alone; that is sampling variability, not bias.', contexts: [
      'A random sample of 100 guests is drawn from the complete list of ticket holders for one concert; everyone answers an anonymous, neutral question, and 34% say they walked there when the true figure was 37%.',
      'A tea house randomly selects 80 kettles from its complete inventory and times them; the sample\'s average boiling time is slightly lower than the true average for all kettles.',
      'Two different simple random samples of 50 students from the full school roll, both with complete response to a neutral question, give 41% and 46% who have part-time jobs.',
      'A transit agency takes a simple random sample of 300 trips from its complete trip log and finds that 88% were on time; the full log shows 90%.',
    ] },
  ],
})

const studyDesign = scen({
  id: 'stats1-study-design',
  concept: 'experimental-design',
  prompt: (ctx) => `${ctx} Which best describes this study?`,
  answers: [
    { label: 'Observational study', why: 'No treatment was imposed; researchers only recorded what individuals already did, so cause and effect cannot be concluded.', contexts: [
      'Researchers compare the grades of students who already play an instrument with those who do not.',
      'A library records how long visitors read at desks they chose themselves, comparing bright and dim desks.',
      'A clinic doctor compares the injury rates of hikers who chose to wear a knee brace with those who chose not to.',
      'A survey records whether randomly selected guests own a rain jacket and how many visits they made, and compares the two groups.',
      'Analysts compare the attendance at outdoor concerts held in rain with concerts held in sun over the past five years.',
    ] },
    { label: 'Completely randomized experiment', why: 'Treatments were imposed and every experimental unit was randomly assigned to a treatment with no blocking or pairing.', contexts: [
      'Sixty volunteers are randomly assigned, by drawing names from a hat, to drink either a sports drink or water before a sprint test.',
      'A teacher randomly assigns 40 students to study with either flashcards or practice quizzes and compares test scores.',
      'A tea house randomly assigns 30 identical rooms to play either upbeat or calm music and compares minutes stayed per guest.',
      'Researchers randomly assign 100 snack stalls to use either a new or old menu board and compare sales.',
      'A trainer randomly assigns 24 hikers to one of three stretching routines and compares their flexibility after two weeks.',
    ] },
    { label: 'Randomized block design', why: 'Units were first grouped into blocks by a variable expected to affect the response, then treatments were randomly assigned WITHIN each block.', contexts: [
      'Students are separated by grade level, then within each grade they are randomly assigned to one of two study apps.',
      'Swimmers are split into sprinters and distance swimmers, then within each group randomly assigned to a new or old conditioning plan.',
      'Seed trays are grouped by greenhouse (sunny room vs shady room), then within each room randomly assigned to a new or old soil mix.',
      'Runners are divided into experienced and first-time marathoners, then within each group randomly given one of two energy gels.',
      'Snack stalls are grouped by street level, then on each level randomly assigned to cash-only or cashless payment.',
    ] },
    { label: 'Matched pairs design', why: 'Each unit received both treatments in random order, or similar units were paired and the two treatments were randomly assigned within each pair.', contexts: [
      'Each skipper throws stones from both a flat and a round pile, with a random draw deciding which pile is used first.',
      'Twins are paired; in each pair, a random draw decides which twin gets a new study app.',
      'Each guest tastes two soups in random order and rates both.',
      'Each runner runs a sprint in both of two shoe models, in a randomly chosen order, on the same day.',
      'Runners are paired by their 100-meter time, and within each pair one runner is randomly assigned to a new training plan.',
    ] },
  ],
})

// ============================================================================
// FACT POOLS
// ============================================================================
const poolInvestigative = pool({
  id: 'stats1-facts-investigative',
  concept: 'investigative-questions',
  stem: 'statistical investigative questions, survey questions, and variables',
  truths: [
    'A statistical investigative question asks about a population or group and anticipates variability in the answer.',
    'A survey question is asked of each individual to collect one data value per person.',
    'The answer to a statistical investigative question comes from analyzing data, not from a single measurement.',
    'A categorical variable places each individual into a group or category.',
    'A quantitative variable takes numerical values for which arithmetic, like finding an average, makes sense.',
    'Zip codes and locker numbers are categorical variables even though they are written as numbers.',
    'The statistical problem-solving process is: ask a question, collect data, analyze data, interpret results.',
    'A question with one fixed answer, like "What time does the bath open?", is not a statistical question.',
    'Data collected to answer an investigative question should be planned before collection begins.',
    'A parameter describes a population, while a statistic describes a sample.',
  ],
  falses: [
    'A survey question and a statistical investigative question are the same thing.',
    '"How many hours did you sleep last night?" is a statistical investigative question about the population.',
    'A good statistical investigative question has exactly one correct numerical answer that does not vary.',
    'Any variable recorded with numbers is quantitative.',
    'Locker numbers are quantitative because you can compute their average.',
    'An investigative question should be asked word-for-word to each respondent.',
    'A statistical question never involves comparing two groups.',
    'A categorical variable is best displayed with a histogram.',
    'A statistic describes a population, and a parameter describes a sample.',
    'The investigative question is written after the data are analyzed so that it matches the results.',
    'Variability in the data means the study was done incorrectly.',
  ],
  why: {
    'Any variable recorded with numbers is quantitative.': 'Numbers that are labels (zip codes, locker numbers, phone numbers) are categorical; averaging them is meaningless.',
    '"How many hours did you sleep last night?" is a statistical investigative question about the population.': 'That is a SURVEY question asked of one person. The investigative question would be about the typical sleep of the whole group.',
  },
})

const poolDistributions = pool({
  id: 'stats1-facts-distributions',
  concept: 'describing-distributions',
  stem: 'describing and comparing distributions of one quantitative variable',
  truths: [
    'Describing a distribution means addressing shape, center, variability, and any unusual features such as outliers or gaps, in context.',
    'In a right-skewed distribution, the long tail extends toward the larger values.',
    'A distribution with two clear peaks is called bimodal.',
    'Histograms show the shape of a distribution but hide the individual data values.',
    'A boxplot displays the five-number summary and can mark outliers individually.',
    'When comparing distributions, you should use comparative words such as "greater than" or "less variable than", not just list each one separately.',
    'Bar heights in a histogram can show counts or relative frequencies, and the shape is the same either way.',
    'A dotplot or stemplot keeps every individual data value visible.',
    'Boxplots cannot reveal whether a distribution is bimodal.',
  ],
  falses: [
    'In a right-skewed distribution, most of the data values are on the right side of the graph.',
    'A skewed-left distribution has its long tail toward the larger values.',
    'A boxplot always shows whether a distribution has two peaks.',
    'Bar charts and histograms are interchangeable because both use bars.',
    'In a histogram, the order of the bars can be rearranged without changing the meaning.',
    'Describing a distribution only requires reporting the mean.',
    'A gap in a dotplot always means a data-entry error.',
    'Two distributions with the same median must have the same shape.',
    'When comparing two groups, it is enough to describe each group separately without comparing them.',
    'The width of each box section in a boxplot tells you how many data values are in that section.',
    'A stemplot cannot be used for quantitative data.',
  ],
  why: {
    'In a right-skewed distribution, most of the data values are on the right side of the graph.': 'Skew is named for the TAIL. In a right-skewed distribution, most values pile up on the LEFT and the tail stretches right.',
    'The width of each box section in a boxplot tells you how many data values are in that section.': 'Each section of a boxplot holds about 25% of the data. A wide section means those values are spread out, not that there are more of them.',
  },
})

const poolSummary = pool({
  id: 'stats1-facts-summary',
  concept: 'summary-stats',
  stem: 'summary statistics for center and variability',
  truths: [
    'The median is resistant to outliers, but the mean is not.',
    'The IQR is resistant to outliers, but the standard deviation and range are not.',
    'The standard deviation measures the typical distance of values from the mean.',
    'A standard deviation of 0 means every value in the data set is identical.',
    'The 1.5 × IQR rule flags values below Q1 − 1.5·IQR or above Q3 + 1.5·IQR as outliers.',
    'For a strongly skewed distribution, the median and IQR are usually better summaries than the mean and SD.',
    'In a strongly right-skewed distribution, the mean is usually greater than the median.',
    'Adding an extreme high value to a data set increases the mean more than it moves the median.',
    'The sample standard deviation formula divides by n − 1.',
    'The five-number summary is the minimum, Q1, median, Q3, and maximum.',
  ],
  falses: [
    'The mean is resistant to outliers because it uses every data value.',
    'The standard deviation can be negative when most values are below the mean.',
    'The IQR is the difference between the maximum and the minimum.',
    'The median is always exactly halfway between the minimum and maximum.',
    'If two data sets have the same mean, they must have the same standard deviation.',
    'Removing an outlier changes the median much more than it changes the mean.',
    'A value is an outlier whenever it is more than 1.5 units from the median.',
    'The range is a resistant measure of variability.',
    'The standard deviation is measured in squared units of the variable.',
    'For strongly skewed data, report the mean with the IQR.',
    'In a strongly left-skewed distribution, the mean is usually greater than the median.',
  ],
  why: {
    'The standard deviation is measured in squared units of the variable.': 'The VARIANCE is in squared units. Taking the square root returns the SD to the original units.',
    'For strongly skewed data, report the mean with the IQR.': 'Pair a resistant center with a resistant spread: median with IQR, or mean with SD.',
  },
})

const poolNormal = pool({
  id: 'stats1-facts-normal',
  concept: 'normal-position',
  stem: 'z-scores, percentiles, and normal distributions',
  truths: [
    'A z-score tells how many standard deviations a value is above or below the mean.',
    'A negative z-score means the value is below the mean.',
    'In a normal distribution, about 68% of values are within 1 SD of the mean, about 95% within 2 SDs, and about 99.7% within 3 SDs.',
    'A normal distribution is symmetric and single-peaked, so its mean equals its median.',
    'The pth percentile is the value with p% of the distribution at or below it.',
    'z-scores let you compare values measured on different scales.',
    'In a normal distribution, about 16% of values lie more than 1 SD above the mean.',
    'The empirical rule applies only to distributions that are approximately normal.',
    'Area under a density curve represents a proportion of the population, and the total area is 1.',
  ],
  falses: [
    'A z-score of −2 means the value is 2 units below the mean.',
    'The empirical rule works for any distribution, including strongly skewed ones.',
    'A value at the 90th percentile scored 90% of the possible points.',
    'In a normal distribution, about 95% of values are more than 2 SDs from the mean.',
    'A z-score of 0 means the value is 0.',
    'About 34% of values in a normal distribution lie more than 1 SD above the mean.',
    'The z-score of a value is found by dividing the value by the standard deviation.',
    'A larger standard deviation makes a normal curve taller and narrower.',
    'Any bell-shaped histogram proves the population is exactly normal.',
    'In a normal distribution, the median is greater than the mean.',
  ],
  why: {
    'A z-score of −2 means the value is 2 units below the mean.': 'It is 2 STANDARD DEVIATIONS below the mean, not 2 units.',
    'A value at the 90th percentile scored 90% of the possible points.': 'A percentile is about position: 90% of values are at or below it. It says nothing about percent correct.',
  },
})

const poolSampling = pool({
  id: 'stats1-facts-sampling',
  concept: 'sampling-methods',
  stem: 'sampling methods',
  truths: [
    'In a simple random sample, every group of n individuals has the same chance to be selected.',
    'A stratified random sample takes a separate random sample from every stratum.',
    'A cluster sample randomly selects whole groups and measures every individual in the chosen groups.',
    'Strata should be made of individuals who are similar to each other on a variable related to the response.',
    'Clusters should ideally each look like a small version of the whole population.',
    'Stratified random sampling can produce more precise estimates than an SRS of the same size when the strata differ in the response.',
    'A census collects data from every individual in the population.',
    'A systematic random sample chooses a random starting point and then selects every k-th individual.',
    'Random sampling helps avoid bias in how individuals are chosen.',
  ],
  falses: [
    'In stratified sampling, you randomly choose a few strata and measure everyone in them.',
    'In cluster sampling, you take a random sample from every cluster.',
    'A larger sample size fixes bias caused by a poor sampling method.',
    'A convenience sample is acceptable as long as it is very large.',
    'A simple random sample guarantees the sample will match the population exactly.',
    'Strata should each be a miniature version of the whole population.',
    'Systematic sampling is never random.',
    'Random sampling eliminates all variability between samples.',
    'A voluntary response sample is a type of random sample because anyone can respond.',
    'A census is always more accurate and practical than a well-designed sample.',
  ],
  why: {
    'A larger sample size fixes bias caused by a poor sampling method.': 'A bigger biased sample just gives a more precise WRONG answer. Size reduces variability, not bias.',
    'In stratified sampling, you randomly choose a few strata and measure everyone in them.': 'That describes CLUSTER sampling. Stratified sampling samples randomly from EVERY stratum.',
  },
})

const poolBias = pool({
  id: 'stats1-facts-bias',
  concept: 'bias',
  stem: 'bias in sampling and surveys',
  truths: [
    'Bias is a systematic tendency for a method to overestimate or underestimate the true value.',
    'Undercoverage occurs when some members of the population are less likely, or unable, to be chosen.',
    'Nonresponse bias can occur when randomly chosen individuals cannot be reached or refuse to participate.',
    'Response bias occurs when people give inaccurate answers, often because of question wording or a sensitive topic.',
    'Voluntary response samples tend to over-represent people with strong opinions.',
    'Increasing the sample size does not reduce bias.',
    'A leading question can produce response bias even in a perfectly random sample.',
    'To describe bias on the AP exam, state the direction: whether the estimate is likely too high or too low, and why.',
  ],
  falses: [
    'Bias is the same thing as random sampling variability.',
    'Nonresponse bias happens when people answer a question untruthfully.',
    'Response bias happens when people refuse to take part in a survey.',
    'Undercoverage can be fixed by taking a larger sample from the same incomplete list.',
    'A random sample cannot be biased in any way.',
    'Voluntary response bias is avoided if the voluntary sample is large enough.',
    'Wording a question in a leading way only affects convenience samples.',
    'Bias only matters for experiments, not for surveys.',
    'If a sample statistic differs from the parameter, the sampling method must be biased.',
    'Naming the type of bias is enough on an FRQ; the direction does not need to be explained.',
  ],
  why: {
    'If a sample statistic differs from the parameter, the sampling method must be biased.': 'Even unbiased random samples miss the parameter by chance (sampling variability). Bias means the method misses in the SAME direction over repeated samples.',
    'Nonresponse bias happens when people answer a question untruthfully.': 'That is RESPONSE bias. Nonresponse means selected people did not answer at all.',
  },
})

const poolDesign = pool({
  id: 'stats1-facts-design',
  concept: 'experimental-design',
  stem: 'observational studies and experiments',
  truths: [
    'An experiment deliberately imposes treatments on experimental units; an observational study does not.',
    'Random assignment creates roughly equivalent groups so that a difference in responses can be attributed to the treatments.',
    'A confounding variable is related to the explanatory variable and also affects the response, so their effects cannot be separated.',
    'Blocking groups similar units together to reduce variability from a known source.',
    'In a double-blind experiment, neither the subjects nor the people measuring the response know who received which treatment.',
    'A placebo is a fake treatment used to control for the placebo effect.',
    'Replication means using enough experimental units so that chance variation in the results can be distinguished from a treatment effect.',
    'A control group gives a baseline for comparison, such as a placebo or the current standard treatment.',
    'A matched pairs design is a special case of blocking with blocks of size two.',
    'Random selection supports generalizing to a population; random assignment supports cause-and-effect conclusions.',
  ],
  falses: [
    'Random assignment allows the results to be generalized to the whole population.',
    'Random selection is what allows cause-and-effect conclusions.',
    'Blocking replaces the need for random assignment.',
    'An observational study can establish cause and effect if the sample is large enough.',
    'A confounding variable is any variable that is not measured in a study.',
    'Every experiment must include a placebo group.',
    'In a matched pairs design, the two treatments are always applied in the same order to every subject.',
    'Replication means repeating the entire study at another school.',
    'Blinding is impossible in any experiment where subjects know they are being studied.',
    'A well-designed experiment with volunteers can be generalized to all adults.',
    'Blocks should contain units that are as different from each other as possible.',
  ],
  why: {
    'Random assignment allows the results to be generalized to the whole population.': 'Generalizing needs random SELECTION. Random assignment supports cause and effect only for the units in the study.',
    'Blocking replaces the need for random assignment.': 'Treatments are still randomly assigned WITHIN each block. Blocking adds to randomization; it does not replace it.',
  },
})

export default {
  unitId: 'stats-1',
  generators: [
    zscore, normalProb, pctlValue, empirical, fence, newMean, shape, investigative, scope,
    samplingMethod, biasType, studyDesign,
    poolInvestigative, poolDistributions, poolSummary, poolNormal, poolSampling, poolBias, poolDesign,
  ],
}
