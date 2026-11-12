// RED ZONE RUSH: AP Statistics free-response templates.
// Each template builds ONE multi-part question from a seeded rng (same seed, same
// question). Parts carry a rubric (self-scored, shown only after you submit) and
// optional numeric checks (auto-scored within a tolerance). All numbers are
// illustrative and generated; no real team statistics.
import { fmt, round, normCdf, choose } from '../core.js'
import { tStar, MEAN_CONTEXTS, drawInRange } from '../units/stats-4.js'

const pctC = (C) => `${Math.round(C * 100)}%`

// ---------------------------------------------------------------------------
// 1. One-sample t interval for a mean
// ---------------------------------------------------------------------------
const tInterval = {
  id: 'frq-stats-t-interval',
  subject: 'stats',
  unitId: 'stats-4',
  concept: 'one-sample-t-interval',
  title: 'Estimate a mean (one-sample t interval)',
  minutes: 12,
  make(rng) {
    const c = rng.pick(MEAN_CONTEXTS)
    const n = rng.int(10, 25)
    const C = rng.pick([0.9, 0.95, 0.99])
    const xbar = drawInRange(rng, c.m, c.dp)
    const s = drawInRange(rng, c.s, c.dp)
    const df = n - 1
    const t = tStar(df, C)
    const se = s / Math.sqrt(n)
    const me = t * se
    const d = c.dp + 1
    const lo = xbar - me
    const hi = xbar + me
    const inside = rng.chance(0.5)
    const K = round(inside ? xbar + me * rng.pick([-0.55, -0.3, 0.3, 0.55]) : xbar + me * rng.pick([-1.6, -1.35, 1.35, 1.6]), c.dp)
    const tol = Math.max(0.6 * 10 ** -c.dp, 0.03 * me)
    return {
      stem: `A manager wants to estimate the mean ${c.what} for all ${c.pop}. A random sample of ${n} ${c.who} gives a sample mean of x̄ = ${fmt(xbar, c.dp)} ${c.unit} and a sample standard deviation of s = ${fmt(s, c.dp)} ${c.unit}. A dotplot of the sample shows no strong skew and no outliers. (Illustrative data.)`,
      parts: [
        {
          prompt: 'Identify the appropriate inference procedure and check the conditions for using it.',
          rubric: [
            `Names a one-sample t interval for μ, the true mean ${c.what} of all ${c.pop}.`,
            `Random and 10%: the sample is random, and ${n} is less than 10% of all ${c.pop}.`,
            `Normal/Large Sample: n = ${n} is less than 30, so it uses the dotplot (no strong skew, no outliers) to justify a roughly Normal sampling distribution of x̄.`,
          ],
          model: `One-sample t interval for μ = the true mean ${c.what} of all ${c.pop}. Random: the ${c.who} were randomly selected. 10%: it is reasonable that ${n} is less than 10% of all ${c.pop}. Normal/Large Sample: n = ${n} < 30, but the sample dotplot shows no strong skew and no outliers, so it is reasonable to use t procedures.`,
        },
        {
          prompt: `Construct the ${pctC(C)} confidence interval for the mean. Show your work.`,
          checks: [
            { label: 'Lower bound', value: lo, tol, dp: d, scale: me },
            { label: 'Upper bound', value: hi, tol, dp: d, scale: me },
          ],
          rubric: [`Uses df = ${df} and t* = ${fmt(t, 3)}, and shows x̄ ± t*·s/√n with the values plugged in.`],
          model: `df = ${n} − 1 = ${df}, so t* = ${fmt(t, 3)}. x̄ ± t*·s/√n = ${fmt(xbar, c.dp)} ± ${fmt(t, 3)}·(${fmt(s, c.dp)}/√${n}) = ${fmt(xbar, c.dp)} ± ${fmt(me, d)} = (${fmt(lo, d)}, ${fmt(hi, d)}) ${c.unit}.`,
        },
        {
          prompt: 'Interpret the interval in context.',
          rubric: [
            `Says "we are ${pctC(C)} confident" without calling it the probability that this particular interval is right.`,
            `Says the interval captures the TRUE (population) mean ${c.what} of all ${c.pop}, not the sample mean or individual values.`,
          ],
          model: `We are ${pctC(C)} confident that the interval from ${fmt(lo, d)} to ${fmt(hi, d)} ${c.unit} captures the true mean ${c.what} of all ${c.pop}.`,
        },
        {
          prompt: `Someone claims the true mean ${c.what} is ${fmt(K, c.dp)} ${c.unit}. Does your interval give convincing evidence that this claim is wrong? Explain.`,
          rubric: [
            `Notes that ${fmt(K, c.dp)} is ${inside ? 'inside' : 'outside'} the interval.`,
            inside
              ? `Concludes there is NOT convincing evidence the claim is wrong: ${fmt(K, c.dp)} is a plausible value for the mean.`
              : `Concludes there IS convincing evidence the claim is wrong: ${fmt(K, c.dp)} is not a plausible value for the mean.`,
          ],
          model: inside
            ? `No. ${fmt(K, c.dp)} is inside the interval (${fmt(lo, d)}, ${fmt(hi, d)}), so it is a plausible value for the true mean. The interval does not give convincing evidence that the claim is wrong (it does not prove the claim is right, either).`
            : `Yes. ${fmt(K, c.dp)} is outside the interval (${fmt(lo, d)}, ${fmt(hi, d)}), so it is not a plausible value for the true mean. The interval gives convincing evidence that the claim is wrong.`,
        },
      ],
    }
  },
}

// ---------------------------------------------------------------------------
// 2. Two-proportion z test (randomized experiment)
// ---------------------------------------------------------------------------
const TWO_PROP = [
  { units: 'volunteer fans', t1: 'the new express-entry app', t2: 'the standard ticket scan', success: 'got through the gate in under 10 minutes' },
  { units: 'rooftop tomato seedlings', t1: 'the new compost blend', t2: 'the standard potting soil', success: 'produced fruit by August' },
  { units: 'student volunteers', t1: 'a spaced-review schedule', t2: 'a one-night cram schedule', success: 'passed the practice quiz a week later' },
  { units: 'loyalty-club members', t1: 'a short subject line', t2: 'a long subject line', success: 'opened the promo email' },
  { units: 'volunteer commuters', t1: 'a text reminder the night before', t2: 'no reminder', success: 'arrived before kickoff' },
]
const twoPropTest = {
  id: 'frq-stats-two-prop-test',
  subject: 'stats',
  unitId: 'stats-3',
  concept: 'two-prop-inference',
  title: 'Compare two treatments (two-proportion z test)',
  minutes: 14,
  make(rng) {
    const c = rng.pick(TWO_PROP)
    const oneSided = rng.chance(0.5)
    let n1, n2, x1, x2, z, P, pc
    for (let tries = 0; tries < 40; tries++) {
      n1 = rng.int(80, 160)
      n2 = rng.int(80, 160)
      const base = rng.real(0.3, 0.65, 2)
      const diff = rng.real(-0.04, 0.18, 2)
      x1 = Math.round(n1 * Math.min(0.9, base + diff))
      x2 = Math.round(n2 * base)
      pc = (x1 + x2) / (n1 + n2)
      z = (x1 / n1 - x2 / n2) / Math.sqrt(pc * (1 - pc) * (1 / n1 + 1 / n2))
      P = oneSided ? 1 - normCdf(z) : 2 * (1 - normCdf(Math.abs(z)))
      if (Math.abs(P - 0.05) > 0.012 && (!oneSided || z > 0)) break // keep the decision clear-cut
    }
    const p1 = x1 / n1
    const p2 = x2 / n2
    const reject = P < 0.05
    const ha = oneSided ? 'p₁ > p₂' : 'p₁ ≠ p₂'
    const counts = [n1 * pc, n1 * (1 - pc), n2 * pc, n2 * (1 - pc)]
    return {
      stem: `${oneSided ? `To test whether ${c.t1} works better than ${c.t2}` : `To compare ${c.t1} with ${c.t2}`}, ${n1 + n2} ${c.units} were randomly assigned: ${n1} to ${c.t1} and ${n2} to ${c.t2}. In the first group, ${x1} ${c.success}; in the second group, ${x2} did. ${oneSided ? `Do the data give convincing evidence that ${c.t1} leads to a higher proportion who ${c.success}?` : `Do the data give convincing evidence that the proportions who ${c.success} differ between the two treatments?`} Use α = 0.05. (Illustrative data.)`,
      parts: [
        {
          prompt: 'State the hypotheses, defining any parameters you use.',
          rubric: [
            `Defines p₁ and p₂ as the TRUE proportions of ${c.units} like these who ${c.success} with ${c.t1} and with ${c.t2}.`,
            `H₀: p₁ = p₂ and Hₐ: ${ha}.`,
          ],
          model: `Let p₁ = the true proportion of ${c.units} like these who ${c.success} with ${c.t1}, and p₂ = the same with ${c.t2}. H₀: p₁ = p₂ (equivalently p₁ − p₂ = 0). Hₐ: ${ha}.`,
        },
        {
          prompt: 'Name the test and check its conditions.',
          rubric: [
            'Names a two-sample z test for a difference in proportions, and cites random assignment for the Random condition.',
            `Large Counts with the pooled proportion p̂c = ${fmt(pc, 3)}: all four expected counts (${counts.map((x) => fmt(x, 1)).join(', ')}) are at least 10.`,
          ],
          model: `Two-sample z test for p₁ − p₂. Random: treatments were randomly assigned. (The 10% condition is not needed for an experiment with random assignment.) Large Counts: p̂c = (${x1} + ${x2})/(${n1} + ${n2}) = ${fmt(pc, 3)}; n₁p̂c = ${fmt(counts[0], 1)}, n₁(1 − p̂c) = ${fmt(counts[1], 1)}, n₂p̂c = ${fmt(counts[2], 1)}, n₂(1 − p̂c) = ${fmt(counts[3], 1)}, all at least 10.`,
        },
        {
          prompt: 'Calculate the test statistic and the P-value.',
          checks: [
            { label: 'z', value: z, tol: 0.04, dp: 2 },
            { label: 'P-value', value: P, tol: Math.max(0.004, P * 0.04), dp: 4 },
          ],
          rubric: ['Shows the formula with values: z = (p̂₁ − p̂₂) / √(p̂c(1 − p̂c)(1/n₁ + 1/n₂)).'],
          model: `p̂₁ = ${x1}/${n1} = ${fmt(p1, 3)}, p̂₂ = ${x2}/${n2} = ${fmt(p2, 3)}. z = (${fmt(p1, 3)} − ${fmt(p2, 3)}) / √(${fmt(pc, 3)}·${fmt(1 - pc, 3)}·(1/${n1} + 1/${n2})) ≈ ${fmt(z, 2)}. ${oneSided ? `P-value = P(Z ≥ ${fmt(z, 2)})` : `P-value = 2·P(Z ≥ ${fmt(Math.abs(z), 2)})`} ≈ ${fmt(P, 4)}.`,
        },
        {
          prompt: 'State your conclusion in context.',
          rubric: [
            `Compares the P-value to α: ${fmt(P, 4)} ${reject ? '<' : '>'} 0.05, so ${reject ? 'reject' : 'fail to reject'} H₀.`,
            reject
              ? `Says there IS convincing evidence ${oneSided ? `that ${c.t1} leads to a higher proportion who ${c.success}` : 'that the true proportions differ'}, and (because of random assignment) that the treatment causes the difference.`
              : `Says there is NOT convincing evidence ${oneSided ? `that ${c.t1} leads to a higher proportion who ${c.success}` : 'that the true proportions differ'}. Does not claim the proportions are equal.`,
          ],
          model: reject
            ? `Because the P-value (${fmt(P, 4)}) is less than α = 0.05, we reject H₀. There is convincing evidence ${oneSided ? `that ${c.t1} leads to a higher proportion of ${c.units} who ${c.success}` : `that the true proportion who ${c.success} differs between ${c.t1} and ${c.t2}`}. Because the treatments were randomly assigned, we can conclude the treatment caused the difference.`
            : `Because the P-value (${fmt(P, 4)}) is greater than α = 0.05, we fail to reject H₀. There is not convincing evidence ${oneSided ? `that ${c.t1} leads to a higher proportion of ${c.units} who ${c.success}` : `that the true proportion who ${c.success} differs between the two treatments`}. (That is not proof the proportions are equal.)`,
        },
      ],
    }
  },
}

// ---------------------------------------------------------------------------
// 3. Regression: interpret slope, residual, r², and extrapolation
// ---------------------------------------------------------------------------
const REG = [
  { who: 'students', x: 'hours studied the week before', xu: 'hours', y: 'practice-test score', yu: 'points', xr: [1, 12], a: [48, 62], b: [2.2, 4.4], r: [0.68, 0.9], far: 40, sign: 1 },
  { who: 'game days', x: 'kickoff temperature', xu: '°F', y: 'hot-cocoa cups sold at one stand', yu: 'cups', xr: [35, 70], a: [520, 640], b: [-6.5, -3.5], r: [-0.88, -0.66], far: 100, sign: -1 },
  { who: 'commuters', x: 'distance from the stadium', xu: 'miles', y: 'game-day commute time', yu: 'minutes', xr: [2, 25], a: [9, 16], b: [1.6, 2.6], r: [0.72, 0.93], far: 120, sign: 1 },
  { who: 'tailgate groups', x: 'group size', xu: 'people', y: 'food spending', yu: 'dollars', xr: [2, 14], a: [15, 35], b: [9, 15], r: [0.7, 0.92], far: 60, sign: 1 },
]
const regression = {
  id: 'frq-stats-regression',
  subject: 'stats',
  unitId: 'stats-5',
  concept: 'slope-intercept-meaning',
  title: 'Read a regression line',
  minutes: 12,
  make(rng) {
    const c = rng.pick(REG)
    const n = rng.int(14, 30)
    const a = rng.real(c.a[0], c.a[1], 1)
    const b = rng.real(c.b[0], c.b[1], 2)
    const r = rng.real(c.r[0], c.r[1], 2)
    const x0 = rng.int(Math.ceil(c.xr[0] + 1), Math.floor(c.xr[1] - 1))
    const yhat = a + b * x0
    const res = round(rng.pick([-1, 1]) * rng.real(0.04, 0.12, 2) * Math.abs(yhat), 1) || 1.5
    const yobs = round(yhat + res, 1)
    const resid = yobs - yhat
    const r2 = r * r
    const up = b > 0
    return {
      stem: `For a random sample of ${n} ${c.who}, the least-squares regression line relating ${c.y} (${c.yu}) to ${c.x} (${c.xu}) is\n\nŷ = ${fmt(a, 1)} ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}x\n\nwhere x is ${c.x}. The correlation is r = ${fmt(r, 2)}, and the values of x in the sample range from ${c.xr[0]} to ${c.xr[1]} ${c.xu}. (Illustrative data.)`,
      parts: [
        {
          prompt: 'Interpret the slope of the line in context.',
          rubric: [
            `Says the PREDICTED ${c.y} ${up ? 'increases' : 'decreases'} by ${fmt(Math.abs(b), 2)} ${c.yu} (uses "predicted" or "on average", not a certainty).`,
            `…for each additional 1 ${c.xu.replace(/s$/, '')} of ${c.x}.`,
          ],
          model: `For each additional 1 ${c.xu.replace(/s$/, '')} of ${c.x}, the predicted ${c.y} ${up ? 'increases' : 'decreases'} by ${fmt(Math.abs(b), 2)} ${c.yu}.`,
        },
        {
          prompt: `One of the ${c.who} in the sample had x = ${x0} ${c.xu} and an actual ${c.y} of ${fmt(yobs, 1)} ${c.yu}. Calculate and interpret the residual.`,
          checks: [
            { label: 'Predicted ŷ', value: yhat, tol: 0.06, dp: 2 },
            { label: 'Residual', value: resid, tol: 0.06, dp: 2 },
          ],
          rubric: [`Interprets: the actual ${c.y} was ${fmt(Math.abs(resid), 2)} ${c.yu} ${resid > 0 ? 'ABOVE' : 'BELOW'} what the line predicts for x = ${x0}.`],
          model: `ŷ = ${fmt(a, 1)} ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}(${x0}) = ${fmt(yhat, 2)} ${c.yu}. Residual = y − ŷ = ${fmt(yobs, 1)} − ${fmt(yhat, 2)} = ${fmt(resid, 2)} ${c.yu}. The actual ${c.y} was ${fmt(Math.abs(resid), 2)} ${c.yu} ${resid > 0 ? 'more' : 'less'} than predicted by the line.`,
        },
        {
          prompt: 'Calculate and interpret the coefficient of determination, r².',
          checks: [{ label: 'r² (as a decimal)', value: r2, tol: 0.006, dp: 3 }],
          rubric: [`Interprets: about ${fmt(100 * r2, 1)}% of the variation in ${c.y} is accounted for by the linear model relating ${c.y} to ${c.x}.`],
          model: `r² = (${fmt(r, 2)})² ≈ ${fmt(r2, 3)}. About ${fmt(100 * r2, 1)}% of the variation in ${c.y} is accounted for by the linear relationship with ${c.x}.`,
        },
        {
          prompt: `Would it be reasonable to use this line to predict ${c.y} when x = ${c.far} ${c.xu}? Explain.`,
          rubric: [
            `No: x = ${c.far} is far outside the x-values in the sample (${c.xr[0]} to ${c.xr[1]}), so this is extrapolation.`,
            'Explains that the linear pattern may not continue outside the observed x-values, so the prediction could be very wrong.',
          ],
          model: `No. The sample only includes x-values from ${c.xr[0]} to ${c.xr[1]} ${c.xu}, so predicting at x = ${c.far} is extrapolation. We have no evidence the linear relationship continues that far, and the prediction (${fmt(a + b * c.far, 1)} ${c.yu}) may be unrealistic.`,
        },
      ],
    }
  },
}

// ---------------------------------------------------------------------------
// 4. Experimental design: units, randomization, blocking, scope of inference
// ---------------------------------------------------------------------------
const DESIGN = [
  { units: 'volunteer students', unit1: 'student', tA: 'studying with noise-cancelling headphones', tB: 'studying without headphones', resp: 'score on a 50-point quiz', block: 'prior GPA (above or below 3.0)', why: 'students with higher prior GPAs tend to score higher on quizzes regardless of headphones' },
  { units: 'tomato seedlings from one supplier', unit1: 'seedling', tA: 'fertilizer A', tB: 'fertilizer B', resp: 'height after six weeks', block: 'greenhouse side (sunny side or shaded side)', why: 'seedlings on the sunny side tend to grow taller regardless of fertilizer' },
  { units: 'volunteer season-ticket holders', unit1: 'fan', tA: 'the new padded seat cushion', tB: 'the current cushion', resp: 'comfort rating on a 1–10 scale after one game', block: 'age group (under 40 or 40 and over)', why: 'older and younger fans may rate seat comfort differently regardless of the cushion' },
  { units: 'volunteer adults', unit1: 'adult', tA: 'a 10-minute daily walk after lunch', tB: 'no walk', resp: 'change in resting heart rate after eight weeks', block: 'current activity level (active or inactive)', why: 'people who are already active may change differently from inactive people regardless of the walk' },
]
const design = {
  id: 'frq-stats-design',
  subject: 'stats',
  unitId: 'stats-1',
  concept: 'experimental-design',
  title: 'Design an experiment',
  minutes: 12,
  make(rng) {
    const c = rng.pick(DESIGN)
    const N = rng.pick([30, 40, 48, 50, 60, 80])
    return {
      stem: `A researcher has ${N} ${c.units} and wants to know whether ${c.tA} leads to a different ${c.resp} than ${c.tB}.`,
      parts: [
        {
          prompt: 'Identify the experimental units, the treatments, and the response variable.',
          rubric: [`Experimental units: the ${N} ${c.units}.`, `Treatments: ${c.tA} and ${c.tB}.`, `Response variable: ${c.resp}.`],
          model: `Experimental units: the ${N} ${c.units}. Treatments: ${c.tA}; ${c.tB}. Response variable: ${c.resp}.`,
        },
        {
          prompt: 'Describe how to randomly assign the treatments using a completely randomized design.',
          rubric: [
            `Labels the ${c.unit1}s 1 to ${N} and uses a specific random process (a random number generator with no repeats, or ${N} equal slips drawn from a hat).`,
            `Gives the first ${N / 2} distinct numbers selected one treatment and the remaining ${N / 2} the other.`,
            `Says to compare the ${c.resp} between the two groups at the end.`,
          ],
          model: `Number the ${c.unit1}s 1 to ${N}. Use a random number generator to choose ${N / 2} different numbers from 1 to ${N} (ignoring repeats). Those ${c.unit1}s get ${c.tA}; the other ${N / 2} get ${c.tB}. At the end, compare the mean ${c.resp} for the two groups.`,
        },
        {
          prompt: `The researcher considers blocking by ${c.block}. Explain why this might be better than a completely randomized design.`,
          rubric: [
            `Explains that ${c.block} is likely related to the response: ${c.why}.`,
            'Says blocking accounts for that variation, which makes a treatment effect easier to detect (smaller variability in the comparison).',
            'Treatments are still randomly assigned within each block.',
          ],
          model: `Blocking makes sense if ${c.why}. Form the blocks, then randomly assign half of each block to each treatment. Comparing treatments within blocks removes the variation due to ${c.block.split(' (')[0]}, so a real difference between treatments is easier to detect.`,
        },
        {
          prompt: `Suppose the results show a statistically significant difference. Can the researcher conclude the treatment caused the difference? To whom can the results be generalized? Explain.`,
          rubric: [
            'Yes, cause and effect: the treatments were randomly assigned.',
            `Generalize only to ${c.units} like these, because the units were not randomly selected from a larger population.`,
          ],
          model: `Because the treatments were randomly assigned, a significant difference can be attributed to the treatment (cause and effect). But the ${c.units} were not a random sample from a larger population, so the results apply only to ${c.units} similar to those in the study.`,
        },
      ],
    }
  },
}

// ---------------------------------------------------------------------------
// 5. Binomial distribution
// ---------------------------------------------------------------------------
const BINOM = [
  { trial: 'randomly selected fans entering Lumen Field', who: 'fans', success: 'carry an umbrella', pop: 'fans at the game' },
  { trial: 'randomly selected Seattle ferry commuters', who: 'commuters', success: 'own a 12 flag', pop: 'ferry commuters' },
  { trial: 'randomly selected season-ticket holders', who: 'ticket holders', success: 'take light rail to the game', pop: 'season-ticket holders' },
  { trial: 'randomly selected seeds from a large shipment', who: 'seeds', success: 'germinate within a week', pop: 'seeds in the shipment' },
]
const binomPmf = (n, p, k) => choose(n, k) * p ** k * (1 - p) ** (n - k)
const binomial = {
  id: 'frq-stats-binomial',
  subject: 'stats',
  unitId: 'stats-2',
  concept: 'binomial',
  title: 'Count successes (binomial)',
  minutes: 11,
  make(rng) {
    const c = rng.pick(BINOM)
    const n = rng.int(8, 20)
    const p = rng.pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8])
    const mu = n * p
    const k = Math.max(1, Math.min(n - 1, Math.round(mu) + rng.pick([-1, 0, 1])))
    const k2 = Math.max(2, Math.min(n, Math.round(mu) + rng.pick([1, 2])))
    const pk = binomPmf(n, p, k)
    let below = 0
    for (let i = 0; i < k2; i++) below += binomPmf(n, p, i)
    const pge = 1 - below
    const sd = Math.sqrt(n * p * (1 - p))
    return {
      stem: `Suppose ${Math.round(p * 100)}% of all ${c.pop} ${c.success} (illustrative). You select ${n} ${c.trial}. Let X = the number of ${c.who} in the sample who ${c.success}.`,
      parts: [
        {
          prompt: 'Explain why X has (approximately) a binomial distribution.',
          rubric: [
            `Binary and fixed n: each ${c.who.replace(/s$/, '')} either does or does not ${c.success}, and n = ${n} is fixed.`,
            `Same p and independence: p = ${p} for each, and sampling without replacement is OK because ${n} is less than 10% of all ${c.pop}.`,
          ],
          model: `Binary: each ${c.who.replace(/s$/, '')} either does or does not ${c.success}. Independent: the selection is random and ${n} < 10% of all ${c.pop}, so trials are approximately independent. Number: n = ${n} is fixed. Same probability: p = ${p} for each selection.`,
        },
        {
          prompt: `Find P(X = ${k}).`,
          checks: [{ label: `P(X = ${k})`, value: pk, tol: 0.0025, dp: 4 }],
          rubric: [`Shows the setup: (${n} choose ${k})(${p})^${k}(${fmt(1 - p, 2)})^${n - k}, or names the calculator command binompdf(n = ${n}, p = ${p}, x = ${k}).`],
          model: `P(X = ${k}) = (${n} choose ${k})(${p})^${k}(${fmt(1 - p, 2)})^${n - k} = ${choose(n, k)}·(${p})^${k}·(${fmt(1 - p, 2)})^${n - k} ≈ ${fmt(pk, 4)}.`,
        },
        {
          prompt: `Find P(X ≥ ${k2}).`,
          checks: [{ label: `P(X ≥ ${k2})`, value: pge, tol: 0.003, dp: 4 }],
          rubric: [`Uses the complement correctly: P(X ≥ ${k2}) = 1 − P(X ≤ ${k2 - 1}) (not 1 − P(X ≤ ${k2})).`],
          model: `P(X ≥ ${k2}) = 1 − P(X ≤ ${k2 - 1}) = 1 − binomcdf(n = ${n}, p = ${p}, x = ${k2 - 1}) ≈ 1 − ${fmt(below, 4)} = ${fmt(pge, 4)}.`,
        },
        {
          prompt: 'Calculate the mean and standard deviation of X, and interpret the mean in context.',
          checks: [
            { label: 'Mean μ', value: mu, tol: 0.02, dp: 2 },
            { label: 'Standard deviation σ', value: sd, tol: 0.02, dp: 3 },
          ],
          rubric: [`Interprets the mean: over many random samples of ${n} ${c.who}, the average number who ${c.success} is about ${fmt(mu, 2)}.`],
          model: `μ = np = ${n}(${p}) = ${fmt(mu, 2)}. σ = √(np(1 − p)) = √(${n}·${p}·${fmt(1 - p, 2)}) ≈ ${fmt(sd, 3)}. If we took many random samples of ${n} ${c.who}, the number who ${c.success} would average about ${fmt(mu, 2)} per sample.`,
        },
      ],
    }
  },
}

export default [tInterval, twoPropTest, regression, design, binomial]
