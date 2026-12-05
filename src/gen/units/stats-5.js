// AP Statistics (2026–27 framework) Unit 5: Regression Analysis (descriptive only).
// Stop: The Stepping Stones. Rival: Stilts the Heron.
// Every numeric distractor comes from a named mistake (see comments).
import { factPool, scenario, fmt, round } from '../core.js'

// Engine keys = generator|prompt|correct, so factPools yield T + F keys and
// scenarios yield (total contexts) keys. Count them honestly.
const pool = (o) => ({ ...factPool({ ...o, why: { ...(WHY[o.id] || {}), ...(o.why || {}) } }), space: o.truths.length + o.falses.length })
const scen = (o) => ({ ...scenario(o), space: o.answers.reduce((s, a) => s + a.contexts.length, 0) })

// ---------------------------------------------------------------------------
// Bivariate contexts (all numbers illustrative). xr = observed x range;
// a, b = ranges for a fitted line (b in hundredths); my, sy = summary ranges for y.
// ---------------------------------------------------------------------------
const CTX = [
  { x: 'practice laps per week', xs: 'laps', y: 'nonstop swimming distance', yu: 'yards', xr: [20, 60], a: [5, 30], b: [80, 250], my: [50, 110], sy: [10, 30], sign: 1 },
  { x: 'garden size in square meters', xs: 'square meters', y: 'weekly produce sales', yu: 'dollars', xr: [5, 50], a: [2, 20], b: [150, 400], my: [40, 150], sy: [15, 50], sign: 1 },
  { x: 'afternoon temperature in °F', xs: '°F', y: 'hot cocoa cups sold per stand', yu: 'cups', xr: [35, 75], a: [400, 550], b: [200, 500], my: [150, 350], sy: [30, 80], sign: -1 },
  { x: 'minutes spent at the market', xs: 'minutes', y: 'dollars spent', yu: 'dollars', xr: [30, 240], a: [5, 40], b: [20, 90], my: [40, 140], sy: [15, 45], sign: 1 },
  { x: 'distance from school in miles', xs: 'miles', y: 'travel time', yu: 'minutes', xr: [1, 30], a: [5, 20], b: [150, 350], my: [25, 70], sy: [8, 25], sign: 1 },
  { x: 'boat-tour ticket price in dollars', xs: 'dollars', y: 'tour tickets sold per hour', yu: 'tickets', xr: [80, 250], a: [80, 120], b: [10, 30], my: [40, 90], sy: [8, 25], sign: -1 },
  { x: 'hours of map study', xs: 'hours', y: 'trail quiz score', yu: 'points', xr: [2, 20], a: [40, 55], b: [100, 220], my: [55, 85], sy: [6, 15], sign: 1 },
  { x: 'pages per print order', xs: 'pages', y: 'total cost of the order', yu: 'dollars', xr: [50, 500], a: [0, 10], b: [5, 20], my: [15, 60], sy: [6, 20], sign: 1 },
  { x: 'guest age in years', xs: 'years', y: 'bathhouse visits per month', yu: 'visits', xr: [18, 70], a: [1, 3], b: [3, 10], my: [3, 7], sy: [1, 3], sign: 1 },
  { x: 'hours of sleep the night before', xs: 'hours', y: 'reaction time', yu: 'milliseconds', xr: [4, 9], a: [300, 400], b: [500, 2000], my: [230, 300], sy: [15, 40], sign: -1 },
  { x: 'people in the snack-stall line', xs: 'people', one: 'person', y: 'wait time', yu: 'minutes', xr: [5, 60], a: [1, 4], b: [20, 50], my: [6, 20], sy: [2, 7], sign: 1 },
  { x: 'rainfall before the boat tours open in mm', xs: 'mm', y: 'same-day boat-tour tickets sold', yu: 'tickets', xr: [0, 30], a: [400, 800], b: [300, 1200], my: [350, 650], sy: [60, 150], sign: -1 },
]
const span = (r) => r[1] - r[0] + 1
// Summary statistics: x̄ in the middle 40% of the observed range (tenths), s_x from w/8 to w/4 (tenths)
const mxRange = (c) => { const w = c.xr[1] - c.xr[0]; return [Math.round((c.xr[0] + 0.3 * w) * 10), Math.round((c.xr[1] - 0.3 * w) * 10)] }
const sxRange = (c) => { const w = c.xr[1] - c.xr[0]; return [Math.max(5, Math.round((w / 8) * 10)), Math.round((w / 4) * 10)] }
const R_MAGS = 69 // |r| = 0.30 … 0.98
const drawR = (rng, c) => (c.sign * rng.int(30, 98)) / 100
const drawSummary = (rng, c) => {
  const [mxl, mxh] = mxRange(c)
  const [sxl, sxh] = sxRange(c)
  return {
    mx: rng.int(mxl, mxh) / 10,
    sx: rng.int(sxl, sxh) / 10,
    my: rng.int(c.my[0] * 10, c.my[1] * 10) / 10,
    sy: rng.int(c.sy[0] * 10, c.sy[1] * 10) / 10,
  }
}
const SUMMARY_GRID = (c) => span(mxRange(c)) * span(sxRange(c)) * (span(c.my) * 10 - 9) * (span(c.sy) * 10 - 9)
const SXSY_GRID = (c) => span(sxRange(c)) * (span(c.sy) * 10 - 9)
const drawLine = (rng, c) => ({ a: rng.int(c.a[0] * 10, c.a[1] * 10) / 10, b: (c.sign * rng.int(c.b[0], c.b[1])) / 100 })
const LINE_GRID = (c) => (span(c.a) * 10 - 9) * span(c.b)
const eq = (c, a, b) => `predicted ${c.y} = ${fmt(a, 2)} ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 3)}(${c.x})`
const sumOver = (f) => CTX.reduce((s, c) => s + f(c), 0)

// ---------------------------------------------------------------------------
// CALC GENERATORS
// ---------------------------------------------------------------------------
const calc = [
  {
    id: 'stats5-slope',
    concept: 'lsrl-summary',
    kind: 'calc',
    space: sumOver(SXSY_GRID) * R_MAGS,
    make(rng) {
      const c = rng.pick(CTX)
      const r = drawR(rng, c)
      const { sx, sy } = drawSummary(rng, c)
      const b = (r * sy) / sx
      return {
        prompt: `For a set of data on ${c.x} (x) and ${c.y} (y), r = ${fmt(r, 2)}, s_x = ${fmt(sx, 1)}, and s_y = ${fmt(sy, 1)}. What is the slope of the least-squares regression line of y on x?`,
        correct: fmt(b, 3),
        wrongs: [
          fmt((r * sx) / sy, 3), // flipped the ratio (s_x / s_y)
          fmt(sy / (r * sx), 3), // divided by r instead of multiplying
          fmt((r * r * sy) / sx, 3), // used r² instead of r
        ],
        explanation: `b = r·(s_y/s_x) = ${fmt(r, 2)}·(${fmt(sy, 1)}/${fmt(sx, 1)}) ≈ ${fmt(b, 3)}. The y spread goes on top because the slope is in ${c.yu} per unit of x; flipping the ratio is the most common slip.`,
      }
    },
  },
  {
    id: 'stats5-intercept',
    concept: 'lsrl-summary',
    kind: 'calc',
    space: sumOver((c) => span(mxRange(c)) * (span(c.my) * 10 - 9) * span(c.b)),
    make(rng) {
      const c = rng.pick(CTX)
      const { mx, my } = drawSummary(rng, c)
      const b = (c.sign * rng.int(c.b[0], c.b[1])) / 100
      const a = my - b * mx
      return {
        prompt: `The least-squares line predicting ${c.y} from ${c.x} has slope ${fmt(b, 2)}. The data have x̄ = ${fmt(mx, 1)} and ȳ = ${fmt(my, 1)}. What is the y-intercept?`,
        correct: fmt(a, 2),
        wrongs: [
          fmt(my + b * mx, 2), // added b·x̄ instead of subtracting
          fmt(mx - b * my, 2), // swapped the roles of x̄ and ȳ
          fmt(my - b, 2), // forgot to multiply the slope by x̄
        ],
        explanation: `The LSRL always passes through (x̄, ȳ), so a = ȳ − b·x̄ = ${fmt(my, 1)} − (${fmt(b, 2)})(${fmt(mx, 1)}) ≈ ${fmt(a, 2)}. Watch the sign when b is negative.`,
      }
    },
  },
  {
    id: 'stats5-full-lsrl',
    concept: 'lsrl-summary',
    kind: 'calc',
    space: sumOver(SUMMARY_GRID) * R_MAGS,
    make(rng) {
      const c = rng.pick(CTX)
      const r = drawR(rng, c)
      const { mx, sx, my, sy } = drawSummary(rng, c)
      const b = (r * sy) / sx
      const a = my - b * mx
      const bFlip = (r * sx) / sy // flipped the SD ratio
      const aFlip = my - bFlip * mx
      return {
        prompt: `Summary statistics: ${c.x} has x̄ = ${fmt(mx, 1)}, s_x = ${fmt(sx, 1)}; ${c.y} has ȳ = ${fmt(my, 1)}, s_y = ${fmt(sy, 1)}; r = ${fmt(r, 2)}. Which is the least-squares regression line?`,
        correct: eq(c, a, b),
        wrongs: [
          eq(c, aFlip, bFlip), // used s_x/s_y for the slope
          eq(c, my + b * mx, b), // added b·x̄ when finding a
          eq(c, my, b), // used ȳ as the intercept (forgot a = ȳ − b·x̄)
        ],
        explanation: `b = r·s_y/s_x = ${fmt(r, 2)}·${fmt(sy, 1)}/${fmt(sx, 1)} ≈ ${fmt(b, 3)}; a = ȳ − b·x̄ = ${fmt(my, 1)} − (${fmt(b, 3)})(${fmt(mx, 1)}) ≈ ${fmt(a, 2)}. The intercept is ȳ only if x̄ = 0, so using ȳ directly is a trap.`,
      }
    },
  },
  {
    id: 'stats5-predict',
    concept: 'prediction-residuals',
    kind: 'calc',
    space: sumOver((c) => LINE_GRID(c) * span(c.xr)),
    make(rng) {
      const c = rng.pick(CTX)
      const { a, b } = drawLine(rng, c)
      const x = rng.int(c.xr[0], c.xr[1])
      const yhat = a + b * x
      return {
        prompt: `Data on ${c.x} from ${c.xr[0]} to ${c.xr[1]} ${c.xs} give the line: ${eq(c, a, b)}. What is the predicted ${c.y} when ${c.x} is ${x}?`,
        correct: `${fmt(yhat, 2)} ${c.yu}`,
        wrongs: [
          `${fmt(b + a * x, 2)} ${c.yu}`, // swapped slope and intercept
          `${fmt(b * x, 2)} ${c.yu}`, // dropped the intercept
          `${fmt(a - b * x, 2)} ${c.yu}`, // sign error on the slope term
        ],
        explanation: `Substitute x = ${x}: ŷ = ${fmt(a, 2)} + (${fmt(b, 3)})(${x}) = ${fmt(yhat, 2)}. Since ${x} is inside the observed x-range, this is interpolation, not extrapolation.`,
      }
    },
  },
  {
    id: 'stats5-residual',
    concept: 'prediction-residuals',
    kind: 'calc',
    space: sumOver((c) => LINE_GRID(c) * span(c.xr) * 40),
    make(rng) {
      const c = rng.pick(CTX)
      const { a, b } = drawLine(rng, c)
      const x = rng.int(c.xr[0], c.xr[1])
      const yhat = a + b * x
      const stepY = Math.max(0.1, round(Math.abs(yhat) / 100, 1))
      const k = rng.int(1, 20) * (rng.chance(0.5) ? 1 : -1)
      const y = round(yhat + k * stepY, 1)
      if (y < 0) return null
      const res = y - yhat
      return {
        prompt: `Using ${eq(c, a, b)}, one observation has ${c.x} = ${x} and an actual ${c.y} of ${fmt(y, 1)} ${c.yu}. What is its residual?`,
        correct: fmt(res, 2),
        wrongs: [
          fmt(yhat - y, 2), // computed predicted − actual
          fmt(yhat, 2), // reported the predicted value instead of the residual
          fmt(y - b * x, 2), // forgot the intercept when computing ŷ
        ],
        explanation: `ŷ = ${fmt(a, 2)} + (${fmt(b, 3)})(${x}) = ${fmt(yhat, 2)}; residual = y − ŷ = ${fmt(y, 1)} − ${fmt(yhat, 2)} = ${fmt(res, 2)}. ${res > 0 ? 'Positive: the point lies above the line, so the line underpredicted.' : 'Negative: the point lies below the line, so the line overpredicted.'}`,
      }
    },
  },
  {
    id: 'stats5-r-from-r2',
    concept: 'r-squared',
    kind: 'calc',
    space: CTX.length * 90 * 2,
    make(rng) {
      const c = rng.pick(CTX)
      const r2 = rng.int(5, 94) / 100
      const r = c.sign * Math.sqrt(r2)
      const showEq = rng.chance(0.5)
      const lineText = showEq ? `the fitted line has a ${c.sign > 0 ? 'positive' : 'negative'} slope` : `${c.y} tends to ${c.sign > 0 ? 'increase' : 'decrease'} as ${c.x} increases`
      return {
        prompt: `For a linear model predicting ${c.y} from ${c.x}, r² = ${fmt(r2, 2)} and ${lineText}. What is the correlation r?`,
        correct: fmt(r, 3),
        wrongs: [
          fmt(-r, 3), // ignored the direction (wrong sign)
          fmt(c.sign * r2, 3), // used r² as r (forgot the square root)
          fmt(c.sign * r2 * r2, 3), // squared r² again instead of taking the root
        ],
        explanation: `r = ±√r² = ±√${fmt(r2, 2)} ≈ ±${fmt(Math.abs(r), 3)}, and r takes the sign of the slope, so r ≈ ${fmt(r, 3)}. r² alone never tells you the direction.`,
      }
    },
  },
  {
    id: 'stats5-r2-meaning',
    concept: 'r-squared',
    kind: 'calc',
    space: CTX.length * 69,
    make(rng) {
      const c = rng.pick(CTX)
      const r = drawR(rng, c)
      const pctR2 = Math.round(r * r * 1000) / 10
      const pctR = Math.round(Math.abs(r) * 1000) / 10
      return {
        prompt: `The correlation between ${c.x} and ${c.y} is r = ${fmt(r, 2)}. Which is a correct interpretation of the coefficient of determination?`,
        correct: `About ${fmt(pctR2, 1)}% of the variation in ${c.y} is accounted for by the linear model using ${c.x}.`,
        wrongs: [
          `About ${fmt(pctR, 1)}% of the variation in ${c.y} is accounted for by the linear model using ${c.x}.`, // forgot to square r
          `About ${fmt(pctR2, 1)}% of the predictions of ${c.y} will be exactly correct.`, // r² is not an accuracy rate
          `${c.x[0].toUpperCase() + c.x.slice(1)} causes about ${fmt(pctR2, 1)}% of the ${c.y}.`, // causal reading
        ],
        explanation: `r² = (${fmt(r, 2)})² ≈ ${fmt(r * r, 3)}: about ${fmt(pctR2, 1)}% of the variation in y is accounted for by the linear relationship with x. Using |r| without squaring, or reading r² as causation or a hit rate, are the traps.`,
      }
    },
  },
  {
    id: 'stats5-slope-meaning',
    concept: 'slope-intercept-meaning',
    kind: 'calc',
    space: sumOver(LINE_GRID) * 2,
    make(rng) {
      const c = rng.pick(CTX)
      const { a, b } = drawLine(rng, c)
      const askSlope = rng.chance(0.6)
      const dirWord = b > 0 ? 'increases' : 'decreases'
      const B = fmt(Math.abs(b), 3)
      const one = c.one || c.xs.replace(/s$/, '')
      const oneY = c.yu.replace(/s$/, '')
      const slopeOk = `For each 1-${one} increase in ${c.x}, the predicted ${c.y} ${dirWord} by about ${B} ${c.yu}.`
      const slopeExact = `For every individual, each 1-${one} increase in ${c.x} ${dirWord} ${c.y} by exactly ${B} ${c.yu}.` // deterministic/causal reading
      const slopeSwap = `For each 1-${oneY} increase in ${c.y}, the predicted ${c.x} ${dirWord} by about ${B}.` // swapped x and y
      const interOk = `When ${c.x} is 0, the predicted ${c.y} is ${fmt(a, 2)} ${c.yu}.`
      const interAsSlope = `When ${c.x} is 0, the predicted ${c.y} is ${fmt(b, 3)} ${c.yu}.` // confused slope with intercept
      const slopeAsInter = `For each 1-${one} increase in ${c.x}, the predicted ${c.y} changes by ${fmt(a, 2)} ${c.yu}.` // used the intercept as a rate
      return {
        prompt: `Using ${eq(c, a, b)}, which is a correct interpretation of the ${askSlope ? 'slope' : 'y-intercept'}?`,
        correct: askSlope ? slopeOk : interOk,
        wrongs: askSlope ? [slopeExact, slopeSwap, slopeAsInter] : [interAsSlope, slopeOk, `The actual ${c.y} for anyone is always ${fmt(a, 2)} ${c.yu}.`],
        explanation: askSlope
          ? `The slope ${fmt(b, 3)} is the PREDICTED change in ${c.y} per one-unit increase in ${c.x}. It describes the average trend, not an exact or causal effect for each individual.`
          : `The intercept ${fmt(a, 2)} is the predicted ${c.y} when ${c.x} = 0. It may have no practical meaning if x = 0 is outside the observed data (${c.xr[0]}–${c.xr[1]}).`,
      }
    },
  },
  {
    id: 'stats5-extrapolation',
    concept: 'regression-cautions',
    kind: 'calc',
    space: sumOver((c) => LINE_GRID(c) * (span(c.xr) + 20)),
    make(rng) {
      const c = rng.pick(CTX)
      const { a, b } = drawLine(rng, c)
      const w = c.xr[1] - c.xr[0]
      const inside = rng.chance(0.5)
      let x
      if (inside) x = rng.int(c.xr[0], c.xr[1])
      else {
        const far = rng.int(1, 10) * Math.max(1, Math.round(w / 5))
        x = rng.chance(0.5) || c.xr[0] - far < 0 ? c.xr[1] + far : c.xr[0] - far
      }
      const yhat = a + b * x
      const wrongY = b * x // dropped the intercept
      const ok = 'reasonable, since it is within the range of the data'
      const bad = 'unreliable extrapolation, since it is outside the range of the data'
      const opt = (y, t) => `ŷ = ${fmt(y, 2)}; ${t}`
      return {
        prompt: `A line fit to data with ${c.x} from ${c.xr[0]} to ${c.xr[1]} ${c.xs} is ${eq(c, a, b)}. Predict ${c.y} at ${x} ${c.xs} and judge the prediction.`,
        correct: opt(yhat, inside ? ok : bad),
        wrongs: [opt(yhat, inside ? bad : ok), opt(wrongY, inside ? ok : bad), opt(wrongY, inside ? bad : ok)], // wrong judgment; dropped intercept (both judgments)
        explanation: inside
          ? `ŷ = ${fmt(a, 2)} + (${fmt(b, 3)})(${x}) = ${fmt(yhat, 2)}. x = ${x} lies inside ${c.xr[0]}–${c.xr[1]}, so the prediction is reasonable.`
          : `ŷ = ${fmt(yhat, 2)}, but x = ${x} lies outside the observed ${c.xr[0]}–${c.xr[1]}. Extrapolation assumes the pattern continues where we have no data, so the prediction is unreliable.`,
      }
    },
  },
  {
    id: 'stats5-sd-units',
    concept: 'lsrl-summary',
    kind: 'calc',
    // |r| (69) × k = 0.5..3.0 SDs in halves (6) × above/below (2) × ȳ, s_y grid × contexts
    space: sumOver((c) => (span(c.my) * 10 - 9) * (span(c.sy) * 10 - 9)) * R_MAGS * 6 * 2,
    make(rng) {
      const c = rng.pick(CTX)
      const r = drawR(rng, c)
      const { my, sy } = drawSummary(rng, c)
      const k = (rng.int(1, 6) / 2) * (rng.chance(0.5) ? 1 : -1)
      const yhat = my + r * k * sy
      return {
        prompt: `For ${c.x} (x) and ${c.y} (y): r = ${fmt(r, 2)}, ȳ = ${fmt(my, 1)}, s_y = ${fmt(sy, 1)}. A value of x is ${Math.abs(k)} standard deviations ${k > 0 ? 'above' : 'below'} x̄. What is the predicted ${c.y} from the least-squares line?`,
        correct: fmt(yhat, 2),
        wrongs: [
          fmt(my + k * sy, 2), // forgot to multiply by r (assumed y moves the same number of SDs)
          fmt(my + r * r * k * sy, 2), // used r² instead of r
          fmt(my + (k * sy) / r, 2), // divided by r instead of multiplying
        ],
        explanation: `On the LSRL, x being k SDs from x̄ predicts y to be r·k SDs from ȳ: ŷ = ${fmt(my, 1)} + (${fmt(r, 2)})(${k})(${fmt(sy, 1)}) ≈ ${fmt(yhat, 2)}. Because |r| < 1, the prediction is closer to the mean in SD units than x is.`,
      }
    },
  },
]

// ---------------------------------------------------------------------------
// FACT POOLS
// ---------------------------------------------------------------------------
// Why each tempting false is false (merged into the factPools below).
const WHY = {
  'stats5-facts-correlation': {
    'It can be greater than 1 for very strong relationships.': 'r is always between −1 and 1. Even a perfect line gives r = ±1.',
    'Its units are the units of y divided by the units of x.': 'r is unitless. y-units per x-unit is the unit of the SLOPE.',
    'Swapping x and y changes its sign.': 'r is symmetric in x and y, so swapping them leaves r unchanged.',
    'r = 0.60 is stronger than r = −0.85 because it is positive.': 'Strength is |r|. |−0.85| > 0.60; the sign only gives direction.',
    'A correlation of 0.9 proves that x causes y.': 'Correlation measures association. A lurking variable could explain it. Only experiments show causation.',
    'r = 0.5 means half of the points lie on the line.': 'r measures how tightly points cluster around a line. It does not count points on the line.',
    'It can describe the association between favorite color and favorite food.': 'r needs two quantitative variables. Favorite color and favorite food are categorical.',
    'A negative r means a weak relationship.': 'The sign gives direction only. r = −0.95 is a very strong negative relationship.',
  },
  'stats5-facts-lsrl': {
    'It minimizes the sum of the residuals (not squared).': 'For the LSRL the residuals always sum to 0. What it minimizes is the sum of the SQUARED residuals.',
    'It passes through the first and last data points.': 'It must pass through (x̄, ȳ). It need not pass through any actual data point.',
    'Its slope is b = r·s_x/s_y.': 'The ratio is flipped. b = r·s_y/s_x, with the y spread on top.',
    'Its intercept is a = x̄ − b·ȳ.': 'x and y are swapped. a = ȳ − b·x̄.',
    'It must pass through the origin.': 'It passes through (x̄, ȳ). It passes through the origin only if a = 0.',
    'It makes every residual equal to zero.': 'That happens only if all points lie on a line (r = ±1). Usually residuals are nonzero but sum to 0.',
    'Its slope always equals r.': 'b = r·s_y/s_x, which equals r only when s_y = s_x.',
    'Its intercept is always ȳ.': 'a = ȳ − b·x̄, which equals ȳ only if b = 0 or x̄ = 0.',
  },
  'stats5-facts-residuals': {
    'A residual equals the predicted y minus the actual y.': 'The order matters: residual = actual − predicted = y − ŷ.',
    'A positive residual means the line overpredicted.': 'Positive means y > ŷ: the point is above the line, so the line UNDERpredicted.',
    'Residuals are measured horizontally, in the units of x.': 'Residuals are vertical gaps between y and ŷ, in the units of y.',
    'A large residual means the slope was computed incorrectly.': 'A large residual means that one point is far from the line. The LSRL can still be computed correctly.',
    'Predicted values are always actual data values.': 'ŷ comes from the line. It usually differs from the observed y.',
    'A negative residual means the point lies above the line.': 'Negative means y < ŷ, so the point lies BELOW the line.',
    'Residuals are measured perpendicular to the line.': 'Least squares uses vertical distances (y − ŷ), not perpendicular ones.',
    'The predicted value is the exact y every individual with that x will have.': 'ŷ estimates the AVERAGE y at that x. Individuals scatter around it.',
    'Residuals always have the units of x.': 'A residual is y − ŷ, so it has the units of y.',
  },
  'stats5-facts-r2': {
    'It is the percent of predictions that are exactly correct.': 'r² is the fraction of the variation in y accounted for by the line. It is not a hit rate.',
    'It can be negative when the slope is negative.': 'A square is never negative, so 0 ≤ r² ≤ 1.',
    'r² = 0.64 means r = 0.64.': 'r = ±√0.64 = ±0.8. You need the slope\'s sign to choose.',
    'It shows that x causes the variation in y.': '"Accounted for" describes association. It is not causation.',
    'It tells you the slope of the line.': 'r² says nothing about the slope\'s size or sign. The slope is r·s_y/s_x.',
    'If r = −0.9, then r² = −0.81.': '(−0.9)² = +0.81.',
    'An r² of 0.36 means 36% of the points lie on the line.': 'r² describes the share of the variation in y that the line accounts for. It does not count points on the line.',
    'It equals the percent of individuals whose y increases with x.': 'r² is a share of variation, not a count of individuals.',
    'It equals 1 − r.': 'r² is r times r. For r = 0.5, r² = 0.25 but 1 − r = 0.5.',
  },
  'stats5-facts-cautions': {
    'A strong correlation proves that x causes y.': 'Strong association can come from a lurking variable. Causation needs a randomized experiment.',
    'A line that fits well from ages 3–10 will predict well at age 40.': 'Age 40 is far outside the data. The pattern almost certainly does not continue (growth stops).',
    'Lurking variables cannot affect observational data.': 'Lurking variables are the main reason observational associations can mislead.',
    'The intercept always has a meaningful interpretation in context.': 'If x = 0 is impossible or far outside the data, the intercept is just where the line crosses the axis.',
    'If r is near 1, the line predicts every individual exactly.': 'Even a strong line has nonzero residuals. ŷ predicts the average, not each individual.',
    'A regression line built from past swims guarantees the next swim\'s distance.': 'The line describes an average pattern. Individual results vary around it, so nothing is guaranteed.',
    'Observational data with r = 0.95 show cause and effect.': 'No r value can show causation without random assignment.',
    'Predictions are equally reliable for any x-value.': 'Predictions outside the observed x-range are extrapolation and are unreliable.',
    'Increasing x will always increase y if r is positive.': 'A positive r describes a tendency on average, not a guarantee for every case, and it is not a causal lever.',
  },
  'stats5-facts-interpret': {
    'The slope is the actual change in y for every individual.': 'The slope is the PREDICTED (average) change. Individuals vary around the line.',
    'The intercept is the predicted x when y = 0.': 'The intercept is the predicted y when x = 0.',
    'The slope is the predicted change in x for each one-unit increase in y.': 'x and y are reversed. The slope is the change in predicted y per unit of x.',
    'The slope is the value of y when x = 1.': 'At x = 1, ŷ = a + b. The slope is a rate of change, not a value of y.',
    'The intercept is always a meaningful value in context.': 'It can be meaningless when x = 0 is impossible or outside the data.',
    'A negative slope means a weak relationship.': 'The sign shows direction. Strength comes from |r|.',
    'The slope is the correlation between x and y.': 'b = r·s_y/s_x. It has units; r does not.',
    'The slope tells you what percent of y is explained by x.': 'That is r², not the slope.',
    'A slope of 2.5 means every extra hour causes a 2.5-point increase for everyone.': 'The slope is an average predicted change. It does not show causation or describe every individual.',
    'The intercept is always the average of the y-values.': 'a = ȳ − b·x̄, which equals ȳ only when b = 0 or x̄ = 0.',
  },
}

const facts = [
  pool({
    id: 'stats5-facts-correlation',
    concept: 'scatterplots-correlation',
    stem: 'the correlation coefficient r',
    truths: [
      'It is always between −1 and 1.',
      'It measures the direction and strength of a linear relationship between two quantitative variables.',
      'It has no units.',
      'It stays the same if you swap which variable is x and which is y.',
      'Its sign matches the sign of the least-squares slope.',
      'r = −0.85 shows a stronger linear relationship than r = 0.60.',
      'r = 1 or r = −1 means all points lie exactly on a line.',
      'A strong correlation alone does not show that x causes y.',
      'It applies only to quantitative variables, not categorical ones.',
    ],
    falses: [
      'It can be greater than 1 for very strong relationships.',
      'Its units are the units of y divided by the units of x.',
      'Swapping x and y changes its sign.',
      'r = 0.60 is stronger than r = −0.85 because it is positive.',
      'A correlation of 0.9 proves that x causes y.',
      'It equals the slope of the least-squares line.',
      'r = 0.5 means half of the points lie on the line.',
      'It can describe the association between favorite color and favorite food.',
      'A negative r means a weak relationship.',
      'It is the percent of variation in y explained by x.',
    ],
    why: {
      'It equals the slope of the least-squares line.': 'The slope is b = r·s_y/s_x; it equals r only when s_y = s_x.',
      'It is the percent of variation in y explained by x.': 'That is r², not r.',
    },
  }),
  pool({
    id: 'stats5-facts-lsrl',
    concept: 'lsrl-summary',
    stem: 'the least-squares regression line',
    truths: [
      'It minimizes the sum of the squared residuals.',
      'It always passes through the point (x̄, ȳ).',
      'Its slope is b = r·s_y/s_x.',
      'Its intercept is a = ȳ − b·x̄.',
      'The residuals from it always sum to 0.',
      'Regressing y on x generally gives a different line than regressing x on y.',
      'If r = 0, its slope is 0 and it predicts ȳ for every x.',
      'Its slope has units of y per unit of x.',
    ],
    falses: [
      'It minimizes the sum of the residuals (not squared).',
      'It passes through the first and last data points.',
      'Its slope is b = r·s_x/s_y.',
      'Its intercept is a = x̄ − b·ȳ.',
      'It must pass through the origin.',
      'Swapping x and y gives the same line.',
      'It makes every residual equal to zero.',
      'Its slope always equals r.',
      'Its intercept is always ȳ.',
    ],
    why: {
      'Swapping x and y gives the same line.': 'The LSRL minimizes vertical errors in y; predicting x from y minimizes errors in x, a different line (r is the same, the line is not).',
    },
  }),
  pool({
    id: 'stats5-facts-residuals',
    concept: 'prediction-residuals',
    stem: 'predicted values and residuals',
    truths: [
      'A residual equals the actual y minus the predicted y.',
      'A positive residual means the point lies above the line.',
      'A negative residual means the line overpredicted that observation.',
      'Predicted values come from plugging x into the regression equation.',
      'The residual is measured vertically, in the units of y.',
      'A residual of 0 means the point lies exactly on the line.',
      'The predicted value ŷ estimates the average y for that x.',
      'Residuals measure how far each actual y is from the line\'s prediction.',
    ],
    falses: [
      'A residual equals the predicted y minus the actual y.',
      'A positive residual means the line overpredicted.',
      'Residuals are measured horizontally, in the units of x.',
      'A large residual means the slope was computed incorrectly.',
      'Predicted values are always actual data values.',
      'A negative residual means the point lies above the line.',
      'Residuals are measured perpendicular to the line.',
      'If ŷ = 50 and y = 45, the residual is 5.',
      'The predicted value is the exact y every individual with that x will have.',
      'Residuals always have the units of x.',
    ],
    why: {
      'If ŷ = 50 and y = 45, the residual is 5.': 'Residual = y − ŷ = 45 − 50 = −5; the line overpredicted.',
    },
  }),
  pool({
    id: 'stats5-facts-r2',
    concept: 'r-squared',
    stem: 'the coefficient of determination r²',
    truths: [
      'It is the proportion of the variation in y accounted for by the linear model with x.',
      'It equals the square of the correlation r.',
      'It is always between 0 and 1.',
      'If r = −0.8, then r² = 0.64.',
      'It does not tell you the direction of the relationship.',
      'r² = 0.81 means about 81% of the variation in y is accounted for by the linear relationship with x.',
      'To get r from r², take the square root and use the sign of the slope.',
      'It stays the same if x and y are swapped.',
    ],
    falses: [
      'It is the percent of predictions that are exactly correct.',
      'It can be negative when the slope is negative.',
      'r² = 0.64 means r = 0.64.',
      'It shows that x causes the variation in y.',
      'r² = 0.49 means r must be 0.7.',
      'It tells you the slope of the line.',
      'If r = −0.9, then r² = −0.81.',
      'An r² of 0.36 means 36% of the points lie on the line.',
      'It equals the percent of individuals whose y increases with x.',
      'It equals 1 − r.',
    ],
    why: {
      'r² = 0.49 means r must be 0.7.': 'r could be 0.7 or −0.7; you need the slope\'s sign to choose.',
    },
  }),
  pool({
    id: 'stats5-facts-cautions',
    concept: 'regression-cautions',
    stem: 'cautions when using regression and correlation',
    truths: [
      'Extrapolation means predicting for x-values outside the range of the data, and it is unreliable.',
      'Association does not imply causation, especially in observational studies.',
      'A lurking variable can create an association between x and y.',
      'Only a well-designed experiment with random assignment can show that changing x causes changes in y.',
      'A regression line describes the average pattern, not every individual.',
      'Correlation and the LSRL describe linear relationships only.',
      'An interpolated prediction (inside the data range) is generally more trustworthy than an extrapolated one.',
      'The y-intercept may have no practical meaning if x = 0 is far outside the observed data.',
    ],
    falses: [
      'A strong correlation proves that x causes y.',
      'Extrapolation is reliable if r is close to 1.',
      'A line that fits well from ages 3–10 will predict well at age 40.',
      'Lurking variables cannot affect observational data.',
      'The intercept always has a meaningful interpretation in context.',
      'If r is near 1, the line predicts every individual exactly.',
      'A regression line built from past swims guarantees the next swim\'s distance.',
      'Observational data with r = 0.95 show cause and effect.',
      'Predictions are equally reliable for any x-value.',
      'Increasing x will always increase y if r is positive.',
    ],
    why: {
      'Extrapolation is reliable if r is close to 1.': 'A great fit inside the data says nothing about whether the pattern continues outside it.',
    },
  }),
  pool({
    id: 'stats5-facts-interpret',
    concept: 'slope-intercept-meaning',
    stem: 'interpreting the slope and intercept of a regression line',
    truths: [
      'The slope is the predicted change in y for each one-unit increase in x.',
      'The intercept is the predicted y when x = 0.',
      'Interpretations should use the word "predicted" (or "on average") and the context.',
      'A negative slope means predicted y decreases as x increases.',
      'The slope has units of y per unit of x.',
      'The intercept can be meaningless when x = 0 is outside the data.',
      'A slope of 2.5 points per hour means each extra hour is associated with a 2.5-point higher predicted score.',
      'The slope interpretation should not claim that x causes y unless the data came from an experiment.',
    ],
    falses: [
      'The slope is the actual change in y for every individual.',
      'The intercept is the predicted x when y = 0.',
      'The slope is the predicted change in x for each one-unit increase in y.',
      'The slope is the value of y when x = 1.',
      'The intercept is always a meaningful value in context.',
      'A negative slope means a weak relationship.',
      'The slope is the correlation between x and y.',
      'The slope tells you what percent of y is explained by x.',
      'A slope of 2.5 means every extra hour causes a 2.5-point increase for everyone.',
      'The intercept is always the average of the y-values.',
    ],
  }),
]

// ---------------------------------------------------------------------------
// SCENARIOS
// ---------------------------------------------------------------------------
const scenarios = [
  scen({
    id: 'stats5-scn-scatter',
    concept: 'scatterplots-correlation',
    prompt: (ctx) => `${ctx} Which correlation best fits this description?`,
    answers: [
      {
        label: 'r ≈ 0.95',
        why: 'Strong, positive, linear: points hug an upward line, so r is close to +1.',
        contexts: [
          'A scatterplot of miles from school vs travel time shows points tightly clustered around an upward-sloping line.',
          'Pages per print order vs total cost: the points rise steadily and stay very close to a straight line.',
          'Practice laps vs nonstop swimming distance: a very tight upward linear pattern with little scatter.',
          'People in the snack line vs wait time: an almost perfect upward line.',
        ],
      },
      {
        label: 'r ≈ 0.45',
        why: 'Positive and linear but with lots of scatter: a moderate-to-weak positive r.',
        contexts: [
          'Guest age vs monthly visits: a slight upward trend with a lot of scatter.',
          'Garden size vs weekly produce sales: points drift upward but are widely spread.',
          'Hours of map study vs quiz score: an upward trend you can see, but many points far from any line.',
          'Minutes at the market vs dollars spent: a loose upward cloud.',
        ],
      },
      {
        label: 'r ≈ 0',
        why: 'No linear trend at all: the points form a shapeless cloud.',
        contexts: [
          'Locker number vs nonstop swimming distance: a round, patternless cloud.',
          'Cushion row number vs dollars spent on buns: no visible trend.',
          'Last digit of a ticket barcode vs travel time: random scatter.',
          'Birth month vs hours of sleep the night before: no pattern.',
        ],
      },
      {
        label: 'r ≈ −0.45',
        why: 'Negative and linear but loosely scattered: a moderate-to-weak negative r.',
        contexts: [
          'Tour ticket price vs tickets sold per hour: a downward drift with lots of scatter.',
          'Hours of sleep vs reaction time: points tend to fall but are widely spread.',
          'Rainfall vs same-day tickets: a loose downward cloud.',
          'Temperature vs hot cocoa sales: a visible but noisy downward trend.',
        ],
      },
      {
        label: 'r ≈ −0.95',
        why: 'Strong, negative, linear: points hug a downward line, so r is close to −1.',
        contexts: [
          'Temperature vs hot cocoa cups sold: points fall along an almost perfect downward line.',
          'Rainfall vs same-day tickets sold: a very tight downward linear pattern.',
          'Minutes since the gate opened vs guests still waiting outside: a very tight downward line.',
          'Fuel left in a delivery van vs miles driven on a road trip: points fall almost exactly on a downward line.',
        ],
      },
    ],
  }),
  scen({
    id: 'stats5-scn-caution',
    concept: 'regression-cautions',
    prompt: (ctx) => `${ctx} What is the best response?`,
    answers: [
      {
        label: 'Extrapolation: the x-value is outside the data, so the prediction is unreliable',
        why: 'The line was built only from the observed x-range; using it far outside that range assumes the pattern continues where there is no data.',
        contexts: [
          'A line fit to guests aged 18–70 is used to predict monthly visits by a 95-year-old.',
          'A line fit to gardens of 5–50 square meters is used to predict sales for a 500-square-meter garden.',
          'A line fit to temperatures of 35–75°F predicts cocoa sales at 110°F.',
          'A line fit to 2–20 hours of map study predicts the quiz score for 60 hours.',
        ],
      },
      {
        label: 'Lurking variable: the association may not be causal',
        why: 'In observational data, a third variable can drive both x and y, so causation cannot be concluded.',
        contexts: [
          'Neighborhoods with more bike racks have more bakeries (r = 0.8). A blogger says racks cause bakeries.',
          'Guests who buy more towels visit more often, so a shop claims towels make people visit.',
          'Days with more umbrella sales have more picnic cancellations, so someone blames the umbrellas.',
          'Children with bigger shoe sizes have higher reading scores, so a parent buys bigger shoes.',
        ],
      },
      {
        label: 'Interpretation error: the slope is a predicted average change, not exact for each individual',
        why: 'The slope describes the average trend; individuals scatter around the line.',
        contexts: [
          'A student says that because the slope is 2.4 minutes per mile, his commute must be exactly 2.4 minutes longer than his neighbor\'s.',
          'A swimmer is told that each extra practice lap will add exactly 1.3 yards to his next swim.',
          'A gardener insists each extra square meter adds precisely $3.10 to her sales every week.',
          'A vendor promises that each degree colder sells exactly 4.2 more cups at every stand.',
        ],
      },
      {
        label: 'Intercept has no practical meaning here',
        why: 'x = 0 is far outside the data, so the intercept is just where the line crosses the axis, not a meaningful prediction.',
        contexts: [
          'For predicting reaction time from hours of sleep (data 4–9 hours), someone interprets the intercept as the reaction time for 0 hours of sleep.',
          'For predicting tour ticket sales from ticket price ($80–$250), someone reads the intercept as sales at a $0 price.',
          'For predicting monthly visits from guest age (18–70 years), someone reads the intercept as the visits made by a newborn.',
          'For predicting cocoa sales from temperature (35–75°F), someone reads the intercept as sales at 0°F.',
        ],
      },
      {
        label: 'No problem: a reasonable prediction inside the data range',
        why: 'The x-value is within the observed range and the line is used only to predict an average, so the prediction is reasonable.',
        contexts: [
          'A line fit to guests aged 18–70 predicts monthly visits for a 40-year-old.',
          'A line fit to 5–50 square meter gardens predicts sales for a 25-square-meter garden.',
          'A line fit to 35–75°F predicts cocoa sales at 50°F.',
          'A line fit to 1–30 miles predicts travel time for a 12-mile trip.',
        ],
      },
    ],
  }),
]

export default {
  unitId: 'stats-5',
  generators: [...calc, ...facts, ...scenarios],
}
