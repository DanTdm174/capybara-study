// bio-3 — Cellular Energetics. Synthase-9000, The Generator Room.
import { factPool, scenario, fmt } from '../core.js'

// build() keys a question as `genId|prompt|correct`, so a factPool can emit at
// most T+F distinct keys and a scenario at most (total contexts) keys. Count
// those honestly instead of the helpers' distractor-combination totals.
const pool = (cfg) => ({ ...factPool(cfg), space: cfg.truths.length + cfg.falses.length })
const scen = (cfg) => ({ ...scenario(cfg), space: cfg.answers.reduce((s, a) => s + a.contexts.length, 0) })
const signed = (x, dp = 1) => (x > 0 ? `+${fmt(x, dp)}` : fmt(x, dp))

// ---------------- rate from data ----------------
const RATE_CTX = [
  { what: 'mL of O₂ released as catalase breaks down hydrogen peroxide', unit: 'mL O₂' },
  { what: 'mg of maltose made as amylase digests starch', unit: 'mg maltose' },
  { what: 'µmol of product made by a purified enzyme', unit: 'µmol' },
  { what: 'mL of CO₂ released by yeast fermenting sugar', unit: 'mL CO₂' },
  { what: 'mL of O₂ consumed by germinating peas in a respirometer', unit: 'mL O₂' },
  { what: 'µmol of O₂ released by Elodea under a grow light', unit: 'µmol O₂' },
]

const rateFromData = {
  id: 'bio3-rate-from-data',
  concept: 'enzyme-environment',
  kind: 'calc',
  // t1: 1..10 (10) × Δt: 2..15 (14) × y1: 0.5..20.0 step 0.1 (196) × rate 0.2..5.0 step 0.1 (49) × context (6)
  space: 10 * 14 * 196 * 49 * 6,
  make(rng) {
    const t1 = rng.int(1, 10)
    const dt = rng.int(2, 15)
    const t2 = t1 + dt
    const y1 = rng.int(5, 200) / 10
    const r = rng.int(2, 50) / 10
    const y2 = Math.round((y1 + r * dt) * 10) / 10
    const c = rng.pick(RATE_CTX)
    const rate = (y2 - y1) / dt
    const u = (x) => `${fmt(x, 2)} ${c.unit}/min`
    return {
      prompt: `In the Generator Room, a probe tracks ${c.what}. The reading is ${fmt(y1, 1)} at ${t1} min and ${fmt(y2, 1)} at ${t2} min. What is the average rate over that interval?`,
      correct: u(rate),
      wrongs: [
        u(y2 / t2), // divided the final reading by the final time (ignored the starting point)
        u((y2 - y1) / t2), // subtracted readings but divided by the total time, not the interval
        `${fmt(dt / (y2 - y1), 2)} min per ${c.unit}`, // inverted the ratio (time per amount)
      ],
      explanation: `Rate = Δamount / Δtime = (${fmt(y2, 1)} − ${fmt(y1, 1)}) / (${t2} − ${t1}) = ${fmt(rate, 2)} ${c.unit}/min. On a graph this is the slope between the two points; dividing by the clock time instead of the interval is the trap.`,
    }
  },
}

// ---------------- percent change in rate (temperature / pH away from optimum) ----------------
const ENZ_COND = [
  'Pepsin (optimum near pH 2) is moved from pH 2 to pH 5.',
  'Trypsin (optimum near pH 8) is moved from pH 8 to pH 5.',
  'Salivary amylase (optimum near pH 7) is moved from pH 7 to pH 4.',
  'Catalase from liver is moved from 37 °C to 55 °C.',
  'A human digestive enzyme is moved from 37 °C to 50 °C.',
  'A human digestive enzyme is moved from 37 °C to 15 °C.',
  'Salivary amylase is moved from 37 °C to 5 °C.',
  'An enzyme from a Puget Sound fish (optimum near 12 °C) is moved from 12 °C to 30 °C.',
]

const ratePctChange = {
  id: 'bio3-rate-percent-change',
  concept: 'enzyme-environment',
  kind: 'calc',
  // R1: 10.0..60.0 step 0.1 (501) × drop 5..90 % (86) × condition (8)
  space: 501 * 86 * 8,
  make(rng) {
    const R1 = rng.int(100, 600) / 10
    const drop = rng.int(5, 90)
    const R2 = Math.round(R1 * (1 - drop / 100) * 10) / 10
    const cond = rng.pick(ENZ_COND)
    const ch = ((R2 - R1) / R1) * 100
    const p = (x) => `${x > 0 ? '+' : ''}${fmt(x, 1)}%`
    return {
      prompt: `${cond} Its reaction rate goes from ${fmt(R1, 1)} to ${fmt(R2, 1)} µmol/min. What is the percent change in rate?`,
      correct: p(ch),
      wrongs: [
        p(-ch), // flipped the sign (reported a decrease as an increase)
        p(((R2 - R1) / R2) * 100), // divided by the new rate instead of the original
        `${fmt((R2 / R1) * 100, 1)}%`, // reported the new rate as a percent of the old one
      ],
      explanation: `Percent change = (new − original) / original × 100 = (${fmt(R2, 1)} − ${fmt(R1, 1)}) / ${fmt(R1, 1)} × 100 = ${p(ch)}. Moving away from the optimum lowers the rate: heat or a pH shift disrupts the active site's shape, while cold just slows collisions. Divide by the ORIGINAL rate.`,
    }
  },
}

// ---------------- Q10 ----------------
const Q10_CTX = [
  'germinating peas (CO₂ release)',
  'crickets (O₂ consumption)',
  'a garter snake (O₂ consumption)',
  'yeast (CO₂ production)',
  'goldfish (O₂ consumption)',
  'a banana slug (O₂ consumption)',
  'Daphnia (heart rate)',
  'a Pacific tree frog (O₂ consumption)',
]

const q10 = {
  id: 'bio3-q10',
  concept: 'enzyme-environment',
  kind: 'calc',
  // R1: 1.0..20.0 step 0.1 (191) × factor 1.2..3.5 step 0.1 (24) × (ΔT=10 with T1 5..25 (21) + ΔT=20 with T1 5..15 (11)) × organism (8)
  space: 191 * 24 * (21 + 11) * 8,
  make(rng) {
    const R1 = rng.int(10, 200) / 10
    const k = rng.int(12, 35) / 10
    const dT = rng.chance(0.5) ? 10 : 20
    const T1 = rng.int(5, dT === 10 ? 25 : 15) // keep T2 ≤ 35 °C, inside a living ectotherm's range
    const T2 = T1 + dT
    const R2 = Math.round(R1 * k * 10) / 10
    const org = rng.pick(Q10_CTX)
    const ratio = R2 / R1
    const Q = ratio ** (10 / dT)
    const wrongs =
      dT === 10
        ? [
            fmt(R1 / R2, 2), // inverted the ratio
            fmt(R2 - R1, 2), // took the difference instead of the ratio
            fmt(ratio / 10, 2), // divided by the 10-degree interval
          ]
        : [
            fmt(ratio, 2), // ignored the 10/ΔT exponent
            fmt(1 / Q, 2), // inverted the ratio
            fmt(ratio / 2, 2), // divided by 2 instead of taking the square root
          ]
    return {
      prompt: `The metabolic rate of ${org} is ${fmt(R1, 1)} units at ${T1} °C and ${fmt(R2, 1)} units at ${T2} °C. Using Q₁₀ = (R₂/R₁)^(10/(T₂ − T₁)), what is Q₁₀?`,
      correct: fmt(Q, 2),
      wrongs,
      explanation: `Q₁₀ = (${fmt(R2, 1)}/${fmt(R1, 1)})^(10/${dT}) = ${fmt(Q, 2)}. ${dT === 20 ? 'Over a 20 °C span the exponent is 1/2, so take the square root of the ratio.' : 'For a 10 °C span the exponent is 1, so Q₁₀ is just the ratio.'} A Q₁₀ near 2 to 3 is typical of enzyme-driven processes in ectotherms within their normal temperature range.`,
    }
  },
}

// ---------------- respiration bookkeeping ----------------
// per-glucose yields; each wrong is a named mistake
const RESP = [
  { stage: 'glycolysis', what: 'net ATP', v: 2, w: [[4, 'counted gross ATP and forgot the 2 invested'], [1, 'counted per pyruvate instead of per glucose'], [6, 'added the 2 invested ATP instead of subtracting']] },
  { stage: 'glycolysis', what: 'NADH', v: 2, w: [[1, 'counted per pyruvate'], [6, 'used the Krebs cycle yield'], [4, 'doubled the per-glucose yield']] },
  { stage: 'pyruvate oxidation', what: 'NADH', v: 2, w: [[1, 'counted per pyruvate instead of per glucose'], [6, 'used the Krebs cycle yield'], [0, 'assumed no NADH before the Krebs cycle']] },
  { stage: 'pyruvate oxidation', what: 'CO₂', v: 2, w: [[1, 'counted per pyruvate'], [4, 'used the Krebs cycle yield'], [6, 'gave the total for all of respiration']] },
  { stage: 'the Krebs cycle', what: 'NADH', v: 6, w: [[3, 'counted one turn instead of two per glucose'], [8, 'added in pyruvate oxidation'], [10, 'gave the total NADH for the whole glucose']] },
  { stage: 'the Krebs cycle', what: 'FADH₂', v: 2, w: [[1, 'counted one turn'], [6, 'confused FADH₂ with NADH'], [4, 'doubled the per-glucose yield']] },
  { stage: 'the Krebs cycle', what: 'ATP (by substrate-level phosphorylation)', v: 2, w: [[1, 'counted one turn'], [4, 'used glycolysis\'s gross ATP'], [0, 'thought all Krebs ATP comes from the ETC']] },
  { stage: 'the Krebs cycle', what: 'CO₂', v: 4, w: [[2, 'counted one turn'], [6, 'included pyruvate oxidation'], [3, 'counted all three pyruvate carbons per turn']] },
  { stage: 'lactic acid fermentation (glycolysis plus pyruvate → lactate)', what: 'net ATP', v: 2, ctx: ['a muscle cell in a sprinting receiver', 'an oxygen-starved thigh muscle cell in the fourth quarter', 'a Lactobacillus cell in yogurt'], w: [[4, 'counted gross ATP'], [0, 'thought fermentation makes no ATP at all'], [1, 'counted per pyruvate']] },
  { stage: 'alcohol fermentation (glycolysis plus pyruvate → ethanol)', what: 'CO₂', v: 2, ctx: ['a yeast cell in bread dough', 'a yeast cell in a sealed fermentation tank', 'a yeast cell in grape juice with no O₂'], w: [[6, 'used complete aerobic oxidation'], [1, 'counted per pyruvate'], [4, 'used the Krebs cycle yield']] },
]
const RESP_CTX = ['a muscle cell in a sprinting receiver', 'a yeast cell in a well-aerated flask', 'a liver cell', 'a heart muscle cell', 'a neuron in a fan screaming in the 12s', 'a cell in a Douglas-fir root']

const respCount = {
  id: 'bio3-resp-count',
  concept: 'cellular-respiration',
  kind: 'calc',
  // glucose 1..250 (250) × (8 aerobic items × 6 contexts + 2 fermentation items × 3 matched contexts)
  space: 250 * RESP.reduce((s, it) => s + (it.ctx ? it.ctx.length : RESP_CTX.length), 0),
  make(rng) {
    const g = rng.int(1, 250)
    const it = rng.pick(RESP)
    const ctx = rng.pick(it.ctx || RESP_CTX) // fermentation items use organisms that actually run that pathway
    const many = g === 1 ? 'one glucose molecule' : `${g} glucose molecules`
    return {
      prompt: `Synthase-9000 audits ${ctx}. If ${many} pass completely through ${it.stage}, how many ${it.what} are produced in that stage alone?`,
      correct: String(g * it.v),
      wrongs: it.w.map(([v]) => String(g * v)), // each: see the named mistake in RESP
      explanation: `${it.stage[0].toUpperCase() + it.stage.slice(1)} yields ${it.v} ${it.what} per glucose, so ${g} × ${it.v} = ${g * it.v}. Top trap: ${it.w[0][1]}. Remember each glucose makes TWO pyruvates, so later stages run twice per glucose.`,
    }
  },
}

// ---------------- Calvin cycle bookkeeping ----------------
const CALVIN_CTX = ['a spinach leaf cell', 'a kelp cell in Puget Sound', 'a Douglas-fir needle cell', 'a moss cell on the stadium roof', 'a cell of a phytoplankton alga', 'a grass blade on the practice field']

const calvinCount = {
  id: 'bio3-calvin-count',
  concept: 'photosynthesis',
  kind: 'calc',
  // (60 G3P targets + 30 glucose targets) × ask (3) × context (6)
  space: (60 + 30) * 3 * 6,
  make(rng) {
    const glucose = rng.chance(0.4)
    const n = glucose ? rng.int(1, 30) : rng.int(1, 60)
    const ask = rng.int(0, 2)
    const ctx = rng.pick(CALVIN_CTX)
    const per = glucose ? { CO2: 6, ATP: 18, NADPH: 12 } : { CO2: 3, ATP: 9, NADPH: 6 }
    const target = glucose ? `${n} glucose-equivalent${n === 1 ? '' : 's'} (each from 2 exported G3P)` : `${n} net G3P molecule${n === 1 ? '' : 's'} for export`
    let correct, wrongs, name
    if (ask === 0) {
      name = 'CO₂ molecules must be fixed'
      correct = per.CO2 * n
      wrongs = glucose
        ? [3 * n /* used per-G3P numbers */, 12 * n /* used NADPH count */, 18 * n /* used ATP count */]
        : [6 * n /* used per-glucose numbers */, 1 * n /* one CO₂ per G3P */, 9 * n /* used ATP count */]
    } else if (ask === 1) {
      name = 'ATP molecules are consumed'
      correct = per.ATP * n
      wrongs = glucose
        ? [12 * n /* swapped ATP and NADPH */, 9 * n /* used per-G3P numbers */, 6 * n /* one ATP per CO₂ */]
        : [6 * n /* swapped ATP and NADPH */, 3 * n /* one ATP per CO₂ */, 18 * n /* used per-glucose numbers */]
    } else {
      name = 'NADPH molecules are consumed'
      correct = per.NADPH * n
      wrongs = glucose
        ? [18 * n /* swapped ATP and NADPH */, 6 * n /* used per-G3P numbers */, 24 * n /* doubled twice */]
        : [9 * n /* swapped ATP and NADPH */, 3 * n /* one NADPH per CO₂ */, 12 * n /* used per-glucose numbers */]
    }
    return {
      prompt: `In the stroma of ${ctx}, the Calvin cycle makes ${target}. How many ${name}?`,
      correct: String(correct),
      wrongs: wrongs.map(String),
      explanation: `Each net G3P takes 3 CO₂, 9 ATP, and 6 NADPH (3 turns of the cycle); a glucose-equivalent needs 2 G3P, so 6 CO₂, 18 ATP, 12 NADPH. Here that gives ${correct}. Swapping the ATP and NADPH counts is the classic slip.`,
    }
  },
}

// ---------------- ΔG coupling ----------------
const DG_CTX = [
  'A muscle cell builds a polymer in a step',
  'A liver cell runs a biosynthetic step',
  'A root cell drives an uphill transport step',
  'A neuron runs an endergonic step',
  'A yeast cell runs a synthesis step',
  'A cell in a salmon\'s gill runs a step',
  'A sprinter\'s muscle cell runs a step',
  'A leaf cell runs an assembly step',
]

const gibbs = {
  id: 'bio3-gibbs-coupling',
  concept: 'energy-coupling-gibbs',
  kind: 'calc',
  // ΔG 1.0..60.0 step 0.5 (119) × ATP count 1..3 (3), minus the one tie (30.5 with 1 ATP) × context (8)
  space: (119 * 3 - 1) * 8,
  make(rng) {
    const x = rng.int(2, 120) / 2
    const n = rng.int(1, 3)
    if (x === 30.5 && n === 1) return null // net ΔG = 0: excluded from space
    const ctx = rng.pick(DG_CTX)
    const net = x - 30.5 * n
    const EXER = 'exergonic overall, so the coupled process can now proceed' // exactly as long as ENDER
    const ENDER = 'endergonic overall, so the coupled process cannot proceed' // same length/register as EXER
    const label = (v) => (v < 0 ? EXER : ENDER)
    const flip = (v) => (v < 0 ? ENDER : EXER)
    const atp = n === 1 ? 'one ATP' : `${n} ATP`
    const wA = x + 30.5 * n // treated ATP hydrolysis as +30.5 (added energy as a positive ΔG)
    const wB = -x - 30.5 * n // flipped the sign of the reaction's own ΔG
    return {
      prompt: `${ctx} with ΔG = ${signed(x)} kJ/mol. The cell couples it to the hydrolysis of ${atp} (ΔG = −30.5 kJ/mol per ATP). What is the overall ΔG, and what does it mean?`,
      correct: `${signed(net)} kJ/mol; ${label(net)}`,
      // 3 of 4 named mistakes; −net keeps the key from always being the smallest number on screen
      wrongs: rng.sample([
        `${signed(net)} kJ/mol; ${flip(net)}`, // mixed up exergonic and endergonic
        `${signed(wA)} kJ/mol; ${label(wA)}`, // added ATP's ΔG as a positive number
        `${signed(wB)} kJ/mol; ${label(wB)}`, // flipped the sign of the reaction's ΔG
        `${signed(-net)} kJ/mol; ${label(-net)}`, // subtracted in the wrong order (ATP total minus the reaction)
      ], 3),
      explanation: `ΔG values of coupled reactions add: ${signed(x)} + ${n} × (−30.5) = ${signed(net)} kJ/mol. A negative total is exergonic (releases free energy) and can proceed; a positive total is endergonic. The trap is reading ATP hydrolysis as +30.5.`,
    }
  },
}

// ---------------- fact pools ----------------
const enzymePool = pool({
  id: 'bio3-enzyme-facts',
  concept: 'enzyme-structure-catalysis',
  stem: 'enzyme structure and catalysis',
  truths: [
    'Enzymes are biological catalysts, and most are proteins.',
    'Enzymes speed reactions by lowering the activation energy.',
    'Enzymes do not change the ΔG of the reaction they catalyze.',
    'The shape and charge of the active site determine which substrate an enzyme binds.',
    'An enzyme is not consumed by the reaction, so it can be used again.',
    'In induced fit, substrate binding causes the active site to change shape slightly and grip the substrate more snugly.',
    'Some enzymes need cofactors such as Mg²⁺ or organic coenzymes to work.',
    'Enzymes speed the forward and reverse reactions without changing the equilibrium.',
    'Some RNA molecules (ribozymes) act as catalysts.',
  ],
  falses: [
    'Enzymes supply the energy that makes a reaction exergonic.',
    'Enzymes are used up after a single reaction.',
    'Enzymes raise the activation energy so reactions happen only when needed.',
    'An enzyme alone can make an endergonic reaction spontaneous.',
    'Any substrate can fit into any enzyme\'s active site.',
    'Enzymes shift a reaction\'s equilibrium toward the products.',
    'All enzymes are lipids.',
    'Enzymes make the ΔG of a reaction more negative.',
    'The active site is rigid and never changes shape when substrate binds.',
    'Enzymes work by heating up their substrates.',
  ],
  why: {
    "Enzymes supply the energy that makes a reaction exergonic.": "False: enzymes add no energy and do not change ΔG; they only lower the activation energy.",
    "Enzymes raise the activation energy so reactions happen only when needed.": "False: enzymes LOWER activation energy, which is how they speed reactions.",
    "Any substrate can fit into any enzyme's active site.": "False: the active site's shape and charge fit a specific substrate, which is why enzymes are specific.",
    "Enzymes shift a reaction's equilibrium toward the products.": "False: enzymes speed forward and reverse reactions equally, so equilibrium is reached faster but not moved.",
    "All enzymes are lipids.": "False: most enzymes are proteins, and a few (ribozymes) are RNA.",
    "Enzymes make the ΔG of a reaction more negative.": "False: ΔG depends only on the reactants and products; enzymes change the path (activation energy), not ΔG.",
    "The active site is rigid and never changes shape when substrate binds.": "False: in induced fit, the active site shifts slightly to grip the substrate more snugly.",
    "Enzymes work by heating up their substrates.": "False: enzymes lower activation energy by binding and positioning substrates; heating would denature most enzymes.",
    'Enzymes are used up after a single reaction.': 'False: this is Synthase-9000\'s taunt. An enzyme comes out of the reaction unchanged and can catalyze the reaction again and again.',
    'An enzyme alone can make an endergonic reaction spontaneous.': 'False: enzymes lower activation energy but do not change ΔG. Endergonic reactions need coupling to an exergonic one, such as ATP hydrolysis.',
  },
})

const envPool = pool({
  id: 'bio3-enzyme-env-facts',
  concept: 'enzyme-environment',
  stem: 'how environment and inhibitors affect enzymes',
  truths: [
    'Raising temperature toward the optimum increases rate because molecules collide more often.',
    'Above the optimum temperature, rate falls because the enzyme denatures.',
    'Each enzyme has an optimal pH; pepsin works best in the acidic stomach.',
    'A pH change alters the charges on R groups, which can change the active site\'s shape.',
    'A competitive inhibitor binds the active site, and its effect can be overcome by adding more substrate.',
    'A noncompetitive inhibitor binds elsewhere on the enzyme and changes its shape, so adding substrate does not restore the maximum rate.',
    'At high substrate concentration the rate levels off because all active sites are occupied.',
    'Adding more enzyme raises the maximum rate when substrate is plentiful.',
    'Cold slows an enzyme, but activity usually returns on rewarming, unlike heat denaturation.',
  ],
  falses: [
    'All enzymes work best at 37 °C and pH 7.',
    'A competitive inhibitor binds an allosteric site away from the active site.',
    'Adding more substrate overcomes a noncompetitive inhibitor.',
    'Low temperatures permanently denature most enzymes.',
    'Rate keeps rising without limit as more substrate is added.',
    'Denaturation breaks an enzyme\'s peptide bonds.',
    'Raising the temperature always increases enzyme activity.',
    'Pepsin works best at a neutral pH of 7.',
    'Every inhibitor binds permanently with a covalent bond.',
    'A pH change affects only the substrate, never the enzyme.',
  ],
  why: {
    "All enzymes work best at 37 °C and pH 7.": "False: optima vary. Pepsin works best near pH 2, and enzymes from cold-water fish or hot-spring bacteria have very different temperature optima.",
    "A competitive inhibitor binds an allosteric site away from the active site.": "False: a competitive inhibitor binds the active site itself; binding elsewhere describes noncompetitive (allosteric) inhibition.",
    "Rate keeps rising without limit as more substrate is added.": "False: once all active sites are occupied, the enzyme is saturated and the rate levels off.",
    "Denaturation breaks an enzyme's peptide bonds.": "False: denaturation disrupts the weak interactions holding the 3-D shape; peptide bonds and sequence stay intact.",
    "Raising the temperature always increases enzyme activity.": "False: activity rises only up to the optimum; past it, the enzyme denatures and activity drops.",
    "Pepsin works best at a neutral pH of 7.": "False: pepsin works in the acidic stomach, with an optimum near pH 2.",
    "Every inhibitor binds permanently with a covalent bond.": "False: many inhibitors, including most competitive inhibitors, bind reversibly with weak interactions.",
    "A pH change affects only the substrate, never the enzyme.": "False: pH changes alter the charges on the enzyme's R groups, which can change its active site shape.",
    'Adding more substrate overcomes a noncompetitive inhibitor.': 'False: a noncompetitive inhibitor changes the enzyme\'s shape from another site, so extra substrate cannot outcompete it. That trick works only for competitive inhibitors.',
    'Low temperatures permanently denature most enzymes.': 'False: cold mostly slows molecular motion. Heat is what typically unfolds an enzyme irreversibly.',
  },
})

const energyPool = pool({
  id: 'bio3-energy-facts',
  concept: 'energy-coupling-gibbs',
  stem: 'free energy, ATP, and energy coupling',
  truths: [
    'An exergonic reaction has a negative ΔG and releases free energy.',
    'An endergonic reaction has a positive ΔG and requires an input of free energy.',
    'Cells drive endergonic reactions by coupling them to exergonic ones, often ATP hydrolysis.',
    'Hydrolysis of ATP to ADP and phosphate releases free energy (about −30.5 kJ/mol under standard conditions).',
    'Transferring a phosphate from ATP to another molecule can make that molecule more reactive.',
    'Energy-releasing pathways such as respiration help power energy-requiring work such as biosynthesis and active transport.',
    'Organisms need a constant input of energy because every energy transformation loses some energy as heat.',
    'Building polymers from monomers is generally endergonic.',
    'Cells regenerate ATP from ADP and phosphate using energy from exergonic reactions.',
  ],
  falses: [
    'Exergonic reactions have a positive ΔG.',
    'A negative ΔG means the reaction will happen quickly.',
    'ATP stores its usable energy in the bond between ribose and adenine.',
    'In coupling, an endergonic reaction donates energy to an exergonic one.',
    'Energy is recycled inside a cell with no loss, so cells need no outside source.',
    'Endergonic reactions release free energy into the cell.',
    'Hydrolysis of polymers into monomers is generally endergonic.',
    'Enzymes turn endergonic reactions into exergonic ones.',
    'Cells stockpile ATP for weeks and rarely need to regenerate it.',
    'ATP hydrolysis absorbs energy from its surroundings.',
  ],
  why: {
    "Exergonic reactions have a positive ΔG.": "False: exergonic reactions release free energy, so their ΔG is negative.",
    "ATP stores its usable energy in the bond between ribose and adenine.": "False: the energy released comes from hydrolyzing the bonds to its phosphate groups, producing ADP and inorganic phosphate.",
    "In coupling, an endergonic reaction donates energy to an exergonic one.": "False: it is the reverse. The exergonic reaction (such as ATP hydrolysis) provides the energy that drives the endergonic one.",
    "Endergonic reactions release free energy into the cell.": "False: endergonic reactions absorb free energy (ΔG positive).",
    "Hydrolysis of polymers into monomers is generally endergonic.": "False: breaking polymers by hydrolysis generally releases free energy; it is building them that requires energy.",
    "Enzymes turn endergonic reactions into exergonic ones.": "False: enzymes do not change ΔG. Coupling to an exergonic reaction is what lets an endergonic one proceed.",
    "Cells stockpile ATP for weeks and rarely need to regenerate it.": "False: cells hold only a small amount of ATP and regenerate it constantly from ADP and phosphate.",
    "ATP hydrolysis absorbs energy from its surroundings.": "False: ATP hydrolysis is exergonic and releases free energy (about −30.5 kJ/mol under standard conditions).",
    'A negative ΔG means the reaction will happen quickly.': 'False: ΔG tells direction (spontaneous or not), not speed. Speed depends on activation energy, which is what enzymes lower.',
    'Energy is recycled inside a cell with no loss, so cells need no outside source.': 'False: matter cycles but energy does not. Each transformation releases some heat, so cells need continual input from food or light.',
  },
})

const photoPool = pool({
  id: 'bio3-photosynthesis-facts',
  concept: 'photosynthesis',
  stem: 'photosynthesis',
  truths: [
    'The light-dependent reactions occur in the thylakoid membranes and produce ATP, NADPH, and O₂.',
    'The O₂ released by photosynthesis comes from splitting water.',
    'The Calvin cycle in the stroma uses ATP and NADPH to fix CO₂ into G3P.',
    'Rubisco attaches CO₂ to RuBP.',
    'During the light reactions H⁺ builds up in the thylakoid space, and ATP synthase uses that gradient to make ATP.',
    'Chlorophyll absorbs mostly red and blue light and reflects green.',
    'Electrons lost from photosystem II are replaced by electrons from water.',
    'NADP⁺ is the final electron acceptor of linear electron flow in the light reactions.',
    'Photosynthesis first evolved in prokaryotes, and it added O₂ to Earth\'s early atmosphere.',
  ],
  falses: [
    'The O₂ released by photosynthesis comes from CO₂.',
    'The Calvin cycle occurs in the thylakoid membrane.',
    'The light reactions produce glucose directly.',
    'Chlorophyll absorbs mostly green light.',
    'The Calvin cycle produces the ATP that powers the light reactions.',
    'Rubisco splits water to release O₂.',
    'Plants photosynthesize instead of carrying out cellular respiration.',
    'During the light reactions H⁺ builds up in the stroma.',
    'NADPH is made in the Calvin cycle and used up in the light reactions.',
    'The Calvin cycle keeps running indefinitely in the dark because it does not use light directly.',
  ],
  why: {
    "The Calvin cycle occurs in the thylakoid membrane.": "False: the Calvin cycle runs in the stroma; the light reactions are in the thylakoid membrane.",
    "The light reactions produce glucose directly.": "False: the light reactions make ATP, NADPH, and O₂; sugar is made in the Calvin cycle.",
    "Chlorophyll absorbs mostly green light.": "False: chlorophyll absorbs mostly red and blue light and reflects green, which is why leaves look green.",
    "The Calvin cycle produces the ATP that powers the light reactions.": "False: the light reactions make ATP and NADPH, and the Calvin cycle spends them.",
    "Rubisco splits water to release O₂.": "False: water is split at photosystem II in the light reactions. Rubisco fixes CO₂ onto RuBP in the Calvin cycle.",
    "During the light reactions H⁺ builds up in the stroma.": "False: H⁺ builds up in the thylakoid space and flows out to the stroma through ATP synthase.",
    "NADPH is made in the Calvin cycle and used up in the light reactions.": "False: NADPH is made in the light reactions and used in the Calvin cycle.",
    'Plants photosynthesize instead of carrying out cellular respiration.': 'False: this is Synthase-9000\'s taunt. Plant cells have mitochondria and respire all the time; photosynthesis makes the sugar that respiration breaks down.',
    'The Calvin cycle keeps running indefinitely in the dark because it does not use light directly.': 'False: it depends on ATP and NADPH from the light reactions, so it slows and stops once those run out in the dark.',
    'The O₂ released by photosynthesis comes from CO₂.': 'False: isotope experiments show the O₂ comes from water split at photosystem II. The oxygen of CO₂ ends up in sugar (and water).',
  },
})

const respPool = pool({
  id: 'bio3-respiration-facts',
  concept: 'cellular-respiration',
  stem: 'aerobic cellular respiration',
  truths: [
    'Glycolysis occurs in the cytosol and yields a net 2 ATP, 2 NADH, and 2 pyruvate per glucose.',
    'In eukaryotes, pyruvate oxidation and the Krebs cycle occur in the mitochondrial matrix.',
    'The Krebs cycle releases CO₂ and produces NADH, FADH₂, and a small amount of ATP.',
    'The electron transport chain sits in the inner mitochondrial membrane and pumps H⁺ into the intermembrane space.',
    'O₂ is the final electron acceptor and is reduced to water.',
    'ATP synthase makes ATP as H⁺ flows back into the matrix (chemiosmosis).',
    'Most of the ATP from aerobic respiration comes from oxidative phosphorylation.',
    'Uncouplers make the inner membrane leaky to H⁺, so energy is released as heat instead of making ATP.',
    'The CO₂ released in respiration comes from the carbon atoms of glucose.',
  ],
  falses: [
    'Glycolysis occurs in the mitochondrial matrix.',
    'Glycolysis requires O₂.',
    'The O₂ you breathe in leaves your body as CO₂.',
    'The electron transport chain makes ATP mainly by substrate-level phosphorylation.',
    'NAD⁺ is the final electron acceptor of aerobic respiration.',
    'H⁺ is pumped into the matrix, and ATP synthase moves it out to the intermembrane space.',
    'The Krebs cycle directly makes most of the cell\'s ATP.',
    'Cyanide boosts ATP production by speeding up the electron transport chain.',
    'Prokaryotes cannot carry out aerobic respiration because they lack mitochondria.',
    'Plant cells do not carry out cellular respiration.',
  ],
  why: {
    "Glycolysis occurs in the mitochondrial matrix.": "False: glycolysis happens in the cytosol; pyruvate then enters the mitochondrion.",
    "Glycolysis requires O₂.": "False: glycolysis needs no O₂, which is why it can continue with fermentation when O₂ is absent.",
    "The electron transport chain makes ATP mainly by substrate-level phosphorylation.": "False: the ETC drives oxidative phosphorylation: it builds an H⁺ gradient that ATP synthase uses (chemiosmosis).",
    "NAD⁺ is the final electron acceptor of aerobic respiration.": "False: NAD⁺ is an electron carrier early in the pathway. O₂ is the final electron acceptor, forming water.",
    "H⁺ is pumped into the matrix, and ATP synthase moves it out to the intermembrane space.": "False: the ETC pumps H⁺ OUT of the matrix into the intermembrane space, and H⁺ flows back INTO the matrix through ATP synthase.",
    "The Krebs cycle directly makes most of the cell's ATP.": "False: the Krebs cycle makes only 2 ATP per glucose directly; most ATP comes from oxidative phosphorylation.",
    "Cyanide boosts ATP production by speeding up the electron transport chain.": "False: cyanide blocks the final transfer of electrons to O₂, stopping the ETC and most ATP production.",
    "Plant cells do not carry out cellular respiration.": "False: plant cells have mitochondria and respire constantly, day and night.",
    'The O₂ you breathe in leaves your body as CO₂.': 'False: this is Synthase-9000\'s taunt. Inhaled O₂ picks up electrons and H⁺ at the end of the ETC and becomes water; the CO₂ you exhale carries carbon from your food.',
    'Prokaryotes cannot carry out aerobic respiration because they lack mitochondria.': 'False: many prokaryotes respire aerobically using electron transport chains in their plasma membrane.',
  },
})

const fermPool = pool({
  id: 'bio3-fermentation-facts',
  concept: 'fermentation-variation',
  stem: 'fermentation and variation in energy pathways',
  truths: [
    'Fermentation regenerates NAD⁺ so glycolysis can keep making ATP without O₂.',
    'Lactic acid fermentation reduces pyruvate to lactate.',
    'Alcohol fermentation in yeast produces ethanol and CO₂.',
    'Fermentation yields only the 2 net ATP from glycolysis per glucose.',
    'Fermentation takes place in the cytosol.',
    'Glycolysis occurs in nearly all organisms, which suggests it evolved early.',
    'Some prokaryotes carry out anaerobic respiration using a final electron acceptor other than O₂.',
    'Brown fat cells use an uncoupling protein to release energy as heat, helping some mammals stay warm.',
    'Yeast can carry out aerobic respiration when O₂ is present and fermentation when it is not.',
  ],
  falses: [
    'Fermentation makes large amounts of ATP through the electron transport chain.',
    'The main purpose of fermentation is to make CO₂.',
    'Lactic acid fermentation produces ethanol and CO₂.',
    'Fermentation takes place in the mitochondrial matrix.',
    'Without O₂, glycolysis stops completely in every cell.',
    'Fermentation converts NAD⁺ into NADH.',
    'Yeast can only ferment and never respire aerobically.',
    'Fermentation produces more ATP per glucose than aerobic respiration.',
    'Fermentation requires an electron transport chain.',
    'Glycolysis is found only in animals.',
  ],
  why: {
    "The main purpose of fermentation is to make CO₂.": "False: the purpose is to regenerate NAD⁺ for glycolysis. CO₂ is a byproduct of alcohol fermentation only.",
    "Lactic acid fermentation produces ethanol and CO₂.": "False: lactic acid fermentation makes lactate. Ethanol and CO₂ come from alcohol fermentation.",
    "Fermentation takes place in the mitochondrial matrix.": "False: fermentation happens in the cytosol, alongside glycolysis.",
    "Without O₂, glycolysis stops completely in every cell.": "False: fermentation regenerates NAD⁺, so glycolysis can keep running without O₂.",
    "Yeast can only ferment and never respire aerobically.": "False: yeast respire aerobically when O₂ is present and ferment when it is not.",
    "Fermentation produces more ATP per glucose than aerobic respiration.": "False: fermentation yields only 2 ATP per glucose; aerobic respiration yields far more.",
    "Fermentation requires an electron transport chain.": "False: fermentation uses no ETC; electrons from NADH go directly to pyruvate or a product of it.",
    "Glycolysis is found only in animals.": "False: glycolysis occurs in nearly all organisms, from bacteria to plants, suggesting it evolved early.",
    'Fermentation converts NAD⁺ into NADH.': 'False: it is the reverse. Fermentation oxidizes NADH back to NAD⁺ so glycolysis has the electron acceptor it needs.',
    'Fermentation makes large amounts of ATP through the electron transport chain.': 'False: fermentation uses no ETC; its only ATP is the 2 net ATP from glycolysis.',
  },
})

// ---------------- scenarios ----------------
const inhibitionScenario = scen({
  id: 'bio3-enzyme-effect',
  concept: 'enzyme-environment',
  prompt: (ctx) => `Synthase-9000 fires a Competitive Inhibitor... or does it? ${ctx} What best explains the result?`,
  answers: [
    {
      label: 'Competitive inhibition',
      contexts: [
        'A molecule shaped like the substrate binds the active site, and flooding the reaction with substrate restores the maximum rate.',
        'Malonate, which resembles succinate, slows succinate dehydrogenase, but adding lots of succinate brings the rate back up to its normal maximum.',
        'At high substrate concentrations the inhibitor\'s effect nearly disappears.',
        'A drug that mimics the substrate briefly occupies the active site and blocks the substrate from binding.',
      ],
      why: 'A competitive inhibitor competes for the active site, so enough substrate outcompetes it and the maximum rate is restored.',
    },
    {
      label: 'Noncompetitive (allosteric) inhibition',
      contexts: [
        'A molecule binds a site away from the active site and changes the enzyme\'s shape; adding more substrate does not restore the maximum rate.',
        'With the inhibitor present, the rate plateaus at a lower maximum no matter how much substrate is added.',
        'The end product of a pathway binds the first enzyme at a separate regulatory site and changes its shape, slowing the pathway.',
        'A heavy-metal ion binds the enzyme away from the active site and distorts it; extra substrate does not help.',
      ],
      why: 'A noncompetitive inhibitor binds elsewhere and changes the enzyme\'s shape, lowering the maximum rate; more substrate cannot outcompete it.',
    },
    {
      label: 'Denaturation by high temperature',
      contexts: [
        'A human enzyme\'s rate drops to near zero at 70 °C and does not recover when the tube is cooled back to 37 °C.',
        'Heat disrupts the hydrogen bonds and other weak interactions that hold the active site\'s shape.',
        'Boiling a liver extract destroys its ability to break down hydrogen peroxide.',
        'Well above body temperature, a typical human enzyme\'s rate falls steeply as the protein unfolds.',
      ],
      why: 'High heat breaks the weak interactions holding the enzyme\'s 3-D shape, so the active site no longer fits the substrate, usually irreversibly.',
    },
    {
      label: 'Denaturation by a pH change',
      contexts: [
        'Pepsin, an acidic-stomach enzyme, loses its activity when moved to pH 8.',
        'Trypsin from the small intestine stops working when placed at pH 2.',
        'Adding strong acid changes the charges on R groups in the active site, and the enzyme stops binding substrate.',
        'Moving an enzyme far from its optimal pH disrupts the ionic bonds that hold its active site together.',
      ],
      why: 'pH changes alter which R groups carry charges, disrupting ionic and hydrogen bonds and changing the active site\'s shape.',
    },
    {
      label: 'Substrate saturation',
      contexts: [
        'With no inhibitor present, adding more substrate no longer increases the rate because every active site is occupied.',
        'The rate curve flattens at high substrate concentration, and only adding more enzyme raises it further.',
        'Doubling the substrate concentration at the plateau of the curve leaves the rate unchanged.',
        'All enzyme molecules are working as fast as they can, so extra substrate just waits.',
      ],
      why: 'At saturation every active site is busy, so the rate is limited by the amount of enzyme, not substrate.',
    },
    {
      label: 'Low temperature slowing molecular motion',
      contexts: [
        'An enzyme works slowly at 4 °C but regains full activity when warmed to 37 °C.',
        'In the cold, enzyme and substrate molecules collide less often, so the rate drops without the enzyme unfolding.',
        'Refrigerating a reaction mix slows product formation, and the rate recovers at room temperature.',
        'A fish enzyme in icy water works more slowly because molecules move with less kinetic energy.',
      ],
      why: 'Cold reduces kinetic energy and collision frequency; the enzyme keeps its shape, so activity recovers on warming. That is the key difference from heat denaturation.',
    },
  ],
})

const stageScenario = scen({
  id: 'bio3-stage-id',
  concept: 'cellular-respiration',
  prompt: (ctx) => `A cable in the Generator Room is labeled only with this: ${ctx} Which process or stage is it?`,
  answers: [
    {
      label: 'Glycolysis',
      contexts: [
        'Splits one glucose into two pyruvate, for a net gain of 2 ATP and 2 NADH.',
        'Runs in the cytosol of nearly every organism, with or without O₂.',
        'Invests 2 ATP, then makes 4 ATP by substrate-level phosphorylation.',
        'Phosphorylates glucose with ATP before splitting the six-carbon sugar into two three-carbon molecules.',
      ],
      why: 'Glycolysis splits glucose into 2 pyruvate in the cytosol, netting 2 ATP and 2 NADH, and it needs no O₂.',
    },
    {
      label: 'Pyruvate oxidation',
      contexts: [
        'Converts pyruvate to acetyl-CoA, releasing one CO₂ and making one NADH per pyruvate.',
        'Links glycolysis to the Krebs cycle.',
        'Pyruvate enters the mitochondrion, loses a carbon as CO₂, and is attached to coenzyme A.',
        'The first point where carbon from glucose leaves as CO₂.',
      ],
      why: 'Pyruvate oxidation turns each pyruvate into acetyl-CoA plus CO₂ and NADH, linking glycolysis to the Krebs cycle.',
    },
    {
      label: 'Krebs (citric acid) cycle',
      contexts: [
        'Acetyl-CoA combines with oxaloacetate to form citrate.',
        'Each turn yields 3 NADH, 1 FADH₂, 1 ATP, and 2 CO₂.',
        'Regenerates oxaloacetate at the end of every turn.',
        'Produces most of the NADH made from one glucose, in the mitochondrial matrix.',
      ],
      why: 'The Krebs cycle oxidizes acetyl-CoA in the matrix, releasing CO₂ and loading NADH and FADH₂ with electrons.',
    },
    {
      label: 'Oxidative phosphorylation (ETC + chemiosmosis)',
      contexts: [
        'O₂ accepts electrons at the end of a chain of proteins, forming water.',
        'NADH and FADH₂ drop off electrons, and the energy pumps H⁺ into the intermembrane space.',
        'ATP synthase makes ATP as H⁺ flows back into the mitochondrial matrix.',
        'Cyanide blocks the last electron transfer here and halts most ATP production.',
      ],
      why: 'Oxidative phosphorylation uses electron transport to build an H⁺ gradient across the inner membrane, and ATP synthase spends it to make most of the cell\'s ATP.',
    },
    {
      label: 'Light-dependent reactions',
      contexts: [
        'Photosystem II splits water and releases O₂.',
        'Light excites chlorophyll electrons that eventually reduce NADP⁺ to NADPH.',
        'H⁺ is pumped into the thylakoid space, and ATP synthase makes ATP as it flows out to the stroma.',
        'A herbicide that blocks electron flow out of photosystem II stops O₂ release.',
      ],
      why: 'The light reactions in the thylakoid membrane convert light energy into ATP and NADPH and release O₂ from split water.',
    },
    {
      label: 'Calvin cycle',
      contexts: [
        'Rubisco attaches CO₂ to RuBP.',
        'ATP and NADPH reduce 3-PGA to G3P.',
        'RuBP is regenerated so carbon fixation can continue.',
        'Every 3 CO₂ fixed produce 1 net G3P for the cell to use.',
      ],
      why: 'The Calvin cycle in the stroma fixes CO₂ into sugar (G3P) using ATP and NADPH from the light reactions.',
    },
    {
      label: 'Fermentation',
      contexts: [
        'Pyruvate is reduced to lactate, regenerating NAD⁺.',
        'Yeast in bread dough with no O₂ produce ethanol and CO₂.',
        'A sprinter\'s muscle cells make lactate when O₂ delivery cannot keep up.',
        'Regenerates NAD⁺ so glycolysis can keep making 2 ATP per glucose without O₂.',
      ],
      why: 'Fermentation recycles NADH to NAD⁺ by reducing pyruvate (to lactate or ethanol plus CO₂), keeping glycolysis running without O₂.',
    },
  ],
})

const locationScenario = scen({
  id: 'bio3-location-id',
  concept: 'photosynthesis',
  prompt: (ctx) => `Where in the cell does this happen? ${ctx}`,
  answers: [
    {
      label: 'Cytosol',
      contexts: [
        'Glucose is split into two pyruvate molecules.',
        'Yeast convert pyruvate into ethanol and CO₂.',
        'Muscle cells convert pyruvate into lactate.',
        'The 2 net ATP of glycolysis are made.',
      ],
      why: 'Glycolysis and fermentation both happen in the cytosol, outside the mitochondria.',
    },
    {
      label: 'Mitochondrial matrix',
      contexts: [
        'Acetyl-CoA joins oxaloacetate to form citrate.',
        'Pyruvate is converted to acetyl-CoA in a eukaryotic cell.',
        'Most of the CO₂ from aerobic respiration is released.',
        'H⁺ flowing through ATP synthase arrives here as ATP is made in the mitochondrion.',
      ],
      why: 'The matrix hosts pyruvate oxidation and the Krebs cycle, and it is the low-H⁺ side that ATP synthase delivers protons into.',
    },
    {
      label: 'Inner mitochondrial membrane',
      contexts: [
        'The proteins of the respiratory electron transport chain are embedded here.',
        'O₂ is reduced to water by the last protein complex of the chain.',
        'Mitochondrial ATP synthase is anchored here.',
        'NADH hands its electrons to the first complex of the respiratory chain.',
      ],
      why: 'The ETC complexes and ATP synthase of respiration are embedded in the folded inner membrane (cristae).',
    },
    {
      label: 'Intermembrane space',
      contexts: [
        'H⁺ pumped by the respiratory electron transport chain accumulates here.',
        'This compartment of the mitochondrion has the lowest pH while respiration runs.',
        'An uncoupler lets the H⁺ stored here leak back across the membrane without making ATP.',
        'The high-H⁺ side of the mitochondrial ATP synthase faces this space.',
      ],
      why: 'The ETC pumps H⁺ from the matrix into the intermembrane space, building the gradient that ATP synthase uses.',
    },
    {
      label: 'Thylakoid membrane',
      contexts: [
        'Photosystems I and II and their chlorophyll are embedded here.',
        'Light energy excites electrons that pass along an electron transport chain to NADP⁺.',
        'The chloroplast\'s ATP synthase is anchored here.',
        'Photosystem II, which pulls electrons from water, is embedded here.',
      ],
      why: 'The light-capturing photosystems, the photosynthetic ETC, and chloroplast ATP synthase are all embedded in the thylakoid membrane.',
    },
    {
      label: 'Thylakoid space (lumen)',
      contexts: [
        'H⁺ accumulates here during the light reactions.',
        'This chloroplast compartment has the lowest pH in the light.',
        'The O₂ and H⁺ from split water are released on this side of photosystem II.',
        'The high-H⁺ side of chloroplast ATP synthase faces this compartment.',
      ],
      why: 'In chloroplasts the H⁺ gradient builds inside the thylakoid space, and H⁺ flows out through ATP synthase into the stroma.',
    },
    {
      label: 'Stroma',
      contexts: [
        'Rubisco fixes CO₂ onto RuBP.',
        'G3P is made using ATP and NADPH.',
        'RuBP is regenerated during the Calvin cycle.',
        'Newly made ATP and NADPH from the light reactions are spent here.',
      ],
      why: 'The stroma is the fluid around the thylakoids, where the Calvin cycle fixes CO₂ into sugar.',
    },
  ],
})

export default {
  unitId: 'bio-3',
  generators: [
    rateFromData,
    ratePctChange,
    q10,
    respCount,
    calvinCount,
    gibbs,
    enzymePool,
    envPool,
    energyPool,
    photoPool,
    respPool,
    fermPool,
    inhibitionScenario,
    stageScenario,
    locationScenario,
  ],
}
