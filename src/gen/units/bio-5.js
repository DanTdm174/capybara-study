// bio-5 · Heredity — question generators.
// Stop: The Stepping Stones. Rival: Speckle the Ladybug.
import { factPool, scenario, fmt } from '../core.js'

// ---------------------------------------------------------------------------
// local helpers
// ---------------------------------------------------------------------------
function pickWrongs(rng, correct, cands) {
  const seen = new Set([String(correct).trim().toLowerCase()])
  const uniq = []
  for (const c of cands) {
    if (c == null) continue
    const k = String(c).trim().toLowerCase()
    if (!seen.has(k)) { seen.add(k); uniq.push(String(c)) }
  }
  if (uniq.length < 3) return null
  return rng.sample(uniq, 3)
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
/** fraction as [num, den], reduced */
const F = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g] }
const mul = (a, b) => F(a[0] * b[0], a[1] * b[1])
const add = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1])
const sub = (a, b) => F(a[0] * b[1] - b[0] * a[1], a[1] * b[1])
const ONE = [1, 1]
const powF = (a, k) => { let r = ONE; for (let i = 0; i < k; i++) r = mul(r, a); return r } // k ≤ 4
const fs = (a) => (a[0] === 0 ? '0' : a[0] === a[1] ? '1' : `${a[0]}/${a[1]}`)
/** fraction string, or null if outside [0,1] (not a probability) */
const fp = (a) => (a[0] < 0 || a[0] > a[1] ? null : fs(a))
const big = (x) => x.toLocaleString('en-US')

const pool = (o) => ({ ...factPool(o), space: o.truths.length + o.falses.length })
const scen = (o) => ({ ...scenario(o), space: o.answers.reduce((s, a) => s + a.contexts.length, 0) })

const COUPLES = [
  'Maya and Jordan', 'Priya and Sam', 'Leilani and Marcus', 'Ana and Dev', 'Grace and Tomás', 'Keiko and Andre',
  'Rosa and Eli', 'Hana and Malik', 'Nadia and Chris', 'Imani and Theo', 'Sofia and Ravi', 'Jess and Luis',
]

// ---------------------------------------------------------------------------
// CALC 1 · multi-gene cross probability (product rule), 2–4 unlinked genes
// ---------------------------------------------------------------------------
const CROSS_CTX = [
  { org: 'a hypothetical tide-pool sea slug', genes: [['A', 'orange', 'white'], ['B', 'banded', 'plain'], ['C', 'long-horned', 'short-horned'], ['D', 'spiky', 'smooth']] },
  { org: 'a hypothetical cloud-forest frog', genes: [['R', 'red', 'yellow'], ['S', 'spotted', 'unspotted'], ['L', 'long-toed', 'short-toed'], ['W', 'webbed', 'unwebbed']] },
  { org: 'a hypothetical alpine wildflower', genes: [['P', 'purple', 'white'], ['T', 'tall', 'dwarf'], ['F', 'fragrant', 'unscented'], ['H', 'hairy-leaved', 'smooth-leaved']] },
  { org: 'a hypothetical mountain beetle', genes: [['G', 'green', 'bronze'], ['M', 'matte', 'glossy'], ['N', 'notched-wing', 'round-wing'], ['E', 'large-eyed', 'small-eyed']] },
  { org: 'a hypothetical orchard pigeon', genes: [['K', 'checkered', 'barred'], ['C', 'crested', 'uncrested'], ['V', 'violet-necked', 'gray-necked'], ['Z', 'feather-footed', 'bare-footed']] },
  { org: 'a hypothetical coral-reef crab', genes: [['B', 'blue', 'brown'], ['J', 'jagged-shelled', 'smooth-shelled'], ['Q', 'large-clawed', 'small-clawed'], ['U', 'striped', 'solid']] },
]
const GENOS = ['AA', 'Aa', 'aa'] // h = number of dominant alleles in a parent: 2,1,0
const H = { AA: 2, Aa: 1, aa: 0 }
function geneProb(p1, p2, target) {
  const h1 = H[p1]
  const h2 = H[p2]
  const AA = F(h1 * h2, 4)
  const aa = F((2 - h1) * (2 - h2), 4)
  const Aa = sub(sub(ONE, AA), aa)
  return { AA, Aa, aa, dom: sub(ONE, aa), rec: aa }[target]
}
// all (p1, p2, target) with nonzero probability; precomputed once (constant-size loop at module load)
const OPTS = []
for (const p1 of GENOS) for (const p2 of GENOS) for (const t of ['AA', 'Aa', 'aa', 'dom', 'rec']) {
  const pr = geneProb(p1, p2, t)
  if (pr[0] > 0) OPTS.push({ p1, p2, t, pr, trivial: pr[0] === pr[1] })
}
const NTRIV = OPTS.filter((o) => o.trivial).length
const geneStr = (L, g) => g.replace(/A/g, L).replace(/a/g, L.toLowerCase())
const productRule = {
  id: 'bio5-product-rule',
  concept: 'mendelian-probability',
  kind: 'calc',
  // contexts × Σ_{g=2..4} (|OPTS|^g − |trivial|^g)  [all-trivial crosses (answer 1) are excluded]
  space: CROSS_CTX.length * [2, 3, 4].reduce((s, g) => s + OPTS.length ** g - NTRIV ** g, 0),
  make(rng) {
    const ctx = rng.pick(CROSS_CTX)
    const g = rng.int(2, 4)
    const picks = []
    for (let i = 0; i < g; i++) picks.push(rng.pick(OPTS))
    if (picks.every((o) => o.trivial)) return null
    const genes = ctx.genes.slice(0, g)
    const mom = picks.map((o, i) => geneStr(genes[i][0], o.p1)).join('')
    const dad = picks.map((o, i) => geneStr(genes[i][0], o.p2)).join('')
    const want = picks.map((o, i) => {
      const [L, dom, rec] = genes[i]
      if (o.t === 'dom') return `${dom} (dominant)`
      if (o.t === 'rec') return `${rec} (recessive)`
      return geneStr(L, o.t)
    }).join(', ')
    const probs = picks.map((o) => o.pr)
    const prod = probs.reduce(mul, ONE)
    const correct = fs(prod)
    // het mistake: Aa from Aa × Aa counted as 1/4 (only one of the two ways)
    const hetMiss = picks.map((o) => (o.t === 'Aa' && o.p1 === 'Aa' && o.p2 === 'Aa' ? F(1, 4) : o.pr)).reduce(mul, ONE)
    // genotype/phenotype swap: used P(dominant phenotype) for AA, or P(AA) for "dominant phenotype"
    const swap = picks.map((o) => (o.t === 'AA' ? geneProb(o.p1, o.p2, 'dom') : o.t === 'dom' ? geneProb(o.p1, o.p2, 'AA') : o.pr)).reduce(mul, ONE)
    const wrongs = pickWrongs(rng, correct, [
      fp(probs.reduce(add, [0, 1])), // added per-gene probabilities instead of multiplying
      fs(hetMiss), // forgot Aa can form two ways
      swap[0] > 0 ? fs(swap) : null, // confused genotype with phenotype
      fs(probs.slice(0, -1).reduce(mul, ONE)), // dropped the last gene
      fp(sub(ONE, prod)), // gave the complement
      fs(probs.slice(1).reduce(mul, ONE)), // dropped the first gene
      fs(powF(F(1, 4), g)), // assumed every gene is a 1/4 box, as in Aa × Aa → aa
      fs(powF(F(1, 2), g)), // treated every gene as a 1/2 coin flip
    ])
    if (!wrongs) return null
    return {
      prompt: `In ${ctx.org}, these ${g} genes assort independently and each shows complete dominance (${genes.map(([L, d, r]) => `${L}: ${d} > ${r}`).join('; ')}). In the cross ${mom} × ${dad}, what is the probability that an offspring is ${want}?`,
      correct,
      wrongs,
      explanation: `Treat each gene as its own Punnett square, then multiply (product rule): ${probs.map(fs).join(' × ')} = ${correct}. Adding the per-gene probabilities, or forgetting that Aa from Aa × Aa forms two ways (1/2, not 1/4), are the classic traps.`,
    }
  },
}

// ---------------------------------------------------------------------------
// CALC 2 · family probabilities: independence, sum rule, carrier 2/3
// ---------------------------------------------------------------------------
const TRAITS = [
  { name: 'cystic fibrosis', mode: 'AR', L: 'F' },
  { name: 'sickle cell disease', mode: 'AR', L: 'S' },
  { name: 'Tay-Sachs disease', mode: 'AR', L: 'T' },
  { name: 'phenylketonuria (PKU)', mode: 'AR', L: 'P' },
  { name: 'albinism', mode: 'AR', L: 'A' },
  { name: 'Huntington\'s disease', mode: 'AD', L: 'H' },
  { name: 'Marfan syndrome', mode: 'AD', L: 'M' },
  { name: 'achondroplasia', mode: 'AD', L: 'D' },
]
// [description, p(affected child)]
function familyCross(tr, which) {
  const L = tr.L
  const l = L.toLowerCase()
  if (tr.mode === 'AR') {
    return which === 0
      ? [`both parents are unaffected carriers (${L}${l} × ${L}${l})`, F(1, 4), true]
      : [`one parent is an unaffected carrier (${L}${l}) and the other is affected (${l}${l})`, F(1, 2), false]
  }
  return which === 0
    ? [`one parent is affected and heterozygous (${L}${l}) and the other is unaffected (${l}${l})`, F(1, 2), false]
    : [`both parents are affected and heterozygous (${L}${l} × ${L}${l})`, F(3, 4), false]
}
const family = {
  id: 'bio5-family-probability',
  concept: 'mendelian-probability',
  kind: 'calc',
  // couples × traits × 2 crosses × question types (next-child: 4 k × 2 histories; both; first-yes-second-no; exactly one; at least one of n=2..4) + carrier-2/3 items
  space: COUPLES.length * (TRAITS.length * 2 * (8 + 1 + 1 + 1 + 3) + 5),
  make(rng) {
    const couple = rng.pick(COUPLES)
    const tr = rng.pick(TRAITS)
    const which = rng.int(0, 1)
    const [desc, p, carrierCross] = familyCross(tr, which)
    const q = sub(ONE, p)
    const head = `${couple} are planning a family. For ${tr.name} (${tr.mode === 'AR' ? 'autosomal recessive' : 'autosomal dominant'}), ${desc}.`
    const mode = carrierCross && rng.chance(0.12) ? 'carrier' : rng.pick(['next', 'next', 'both', 'yesno', 'exactly', 'atleast'])
    if (mode === 'carrier') {
      return {
        prompt: `${head} Their first child is unaffected. What is the probability that this child is a carrier?`,
        correct: '2/3',
        wrongs: ['1/2', '1/4', '3/4'], // forgot to remove affected (aa) from the sample space; P(carrier and unaffected) among all; P(unaffected)
        explanation: 'Knowing the child is unaffected removes the aa box: the remaining boxes are 1 AA : 2 Aa, so P(carrier) = 2/3. The trap is 1/2, which forgets to condition on the child being unaffected.',
      }
    }
    if (mode === 'next') {
      const k = rng.int(1, 4)
      const prevAff = rng.chance(0.5)
      const hist = `They already have ${k} child${k > 1 ? 'ren' : ''}, and ${k > 1 ? 'all are' : 'that child is'} ${prevAff ? 'affected' : 'unaffected'}.`
      const correct = fs(p)
      const wrongs = pickWrongs(rng, correct, [
        fs(powF(p, k + 1)), // multiplied in the earlier children
        fs(q), // gave the probability of the opposite outcome
        prevAff ? '0' : '1', // the it's-due fallacy: earlier children "used up" an outcome
        fs(mul(p, F(1, 2))), // multiplied by 1/2 for sex
        '1/4', '3/4', // used the Aa × Aa ratio no matter what the parents' genotypes are
      ])
      if (!wrongs) return null
      return {
        prompt: `${head} ${hist} What is the probability that their next child is affected?`,
        correct,
        wrongs,
        explanation: `Each child is an independent event: the earlier children do not change the odds, so P = ${correct}. Thinking an outcome is "due" (or "used up") is a classic fallacy: independent events have no memory.`,
      }
    }
    if (mode === 'both') {
      const correct = fs(mul(p, p))
      const wrongs = pickWrongs(rng, correct, [fs(p), fp(add(p, p)), fs(mul(p, q)), fp(mul(F(2, 1), mul(p, q))), fp(sub(ONE, mul(p, p)))])
      // single-child probability; added instead of multiplied; mixed up outcomes; counted orders; complement
      if (!wrongs) return null
      return {
        prompt: `${head} What is the probability that their first two children are both affected?`,
        correct,
        wrongs,
        explanation: `Independent events that must BOTH happen: multiply (product rule), ${fs(p)} × ${fs(p)} = ${correct}. Adding is the trap.`,
      }
    }
    if (mode === 'yesno') {
      const correct = fs(mul(p, q))
      const wrongs = pickWrongs(rng, correct, [fs(mul(F(2, 1), mul(p, q))), fs(mul(p, p)), fs(p), fs(mul(q, q)), fp(add(p, q)), fp(sub(ONE, mul(p, q)))])
      // counted both orders; used p for both; single event; used q for both; added instead of multiplied; complement
      if (!wrongs) return null
      return {
        prompt: `${head} What is the probability that their first child is affected AND their second child is unaffected?`,
        correct,
        wrongs,
        explanation: `A specific order: P(affected) × P(unaffected) = ${fs(p)} × ${fs(q)} = ${correct}. Multiplying by 2 would count the opposite order too, which the question excludes.`,
      }
    }
    if (mode === 'exactly') {
      const correct = fs(mul(F(2, 1), mul(p, q)))
      const wrongs = pickWrongs(rng, correct, [fs(mul(p, q)), fs(mul(p, p)), fp(sub(ONE, mul(p, p))), fs(p), fp(mul(F(2, 1), p))])
      // only one order; both affected; complement of both affected; single child; added both children's P(affected)
      if (!wrongs) return null
      return {
        prompt: `${head} If they have two children, what is the probability that exactly one of them is affected?`,
        correct,
        wrongs,
        explanation: `Two mutually exclusive orders (affected-unaffected, unaffected-affected): add them (sum rule), 2 × ${fs(p)} × ${fs(q)} = ${correct}. Counting only one order is the trap.`,
      }
    }
    const n = rng.int(2, 4)
    const correct = fs(sub(ONE, powF(q, n)))
    const wrongs = pickWrongs(rng, correct, [
      fp(mul(F(n, 1), p)), // added the per-child probabilities
      fs(powF(p, n)), // probability ALL are affected
      fs(powF(q, n)), // probability NONE are affected
      fs(p), // single child
      fs(sub(ONE, powF(p, n))), // complement of "all affected" instead of "none affected"
    ])
    if (!wrongs) return null
    return {
      prompt: `${head} If they have ${n} children, what is the probability that at least one is affected?`,
      correct,
      wrongs,
      explanation: `Use the complement: 1 − P(none affected) = 1 − (${fs(q)})^${n} = ${correct}. Simply adding ${n} × ${fs(p)} overcounts the overlapping outcomes.`,
    }
  },
}

// ---------------------------------------------------------------------------
// CALC 3 · X-linked recessive crosses
// ---------------------------------------------------------------------------
const XL = [
  { name: 'hemophilia A', D: 'ᴴ', r: 'ʰ', son: 'son', dau: 'daughter', kid: 'child', who: 'a couple' },
  { name: 'red-green color blindness', D: 'ᴮ', r: 'ᵇ', son: 'son', dau: 'daughter', kid: 'child', who: 'a couple' },
  { name: 'white eyes in fruit flies', D: 'ᵂ', r: 'ʷ', son: 'male offspring', dau: 'female offspring', kid: 'offspring', who: 'a pair of flies' },
]
// homozygous-unaffected mothers are left out: every question about them has key 0 and too few distinct distractors
const MOMS = [['Dr', 0.5, 'a carrier'], ['rr', 1, 'affected']]
const DADS = [['D', 0, 'unaffected'], ['r', 1, 'affected']]
const sexLinked = {
  id: 'bio5-sex-linked',
  concept: 'non-mendelian',
  kind: 'calc',
  // (human traits × couples + fly trait) × mothers × fathers × 6 question types
  space: (XL.filter((t) => t.who === 'a couple').length * COUPLES.length + XL.filter((t) => t.who !== 'a couple').length) * MOMS.length * DADS.length * 6,
  make(rng) {
    const tr = rng.pick(XL)
    const [mg, mrec, mdesc] = rng.pick(MOMS)
    const [dg, f, ddesc] = rng.pick(DADS)
    const couple = rng.pick(COUPLES)
    const al = (c) => `X${c === 'D' ? tr.D : tr.r}`
    const momG = al(mg[0]) + al(mg[1])
    const dadG = `${al(dg)}Y`
    const m = F(mrec * 2, 2) // P(mother passes recessive)
    const fF = F(f, 1)
    const half = F(1, 2)
    const vals = {
      sonAff: m,
      dauAff: mul(m, fF),
      childAffSon: mul(m, half),
      childAffDau: mul(mul(m, fF), half),
      dauCarrier: add(mul(m, sub(ONE, fF)), mul(sub(ONE, m), fF)),
      anyAff: mul(add(m, mul(m, fF)), half),
    }
    const Q = {
      sonAff: `If they have a ${tr.son}, what is the probability that the ${tr.son} has the trait?`,
      dauAff: `If they have a ${tr.dau}, what is the probability that the ${tr.dau} has the trait?`,
      childAffSon: `What is the probability that their next ${tr.kid} is a ${tr.son} with the trait?`,
      childAffDau: `What is the probability that their next ${tr.kid} is a ${tr.dau} with the trait?`,
      dauCarrier: `If they have a ${tr.dau}, what is the probability that the ${tr.dau} is a heterozygous carrier?`,
      anyAff: `What is the probability that their next ${tr.kid} (of either sex) has the trait?`,
    }
    const key = rng.pick(Object.keys(Q))
    const correct = fs(vals[key])
    // autosomal mistake: treated as an autosomal Punnett square
    const auto = mul(F(mrec * 2, 2), F(f, 1))
    const wrongs = pickWrongs(rng, correct, [
      fs(vals.sonAff), fs(vals.childAffSon), // confused "given a son" with "child is an affected son"
      fs(vals.dauAff), fs(vals.anyAff),
      fs(fF), // assumed sons get their X from the father
      fs(auto), // treated the gene as autosomal
      fp(sub(ONE, vals[key])), // complement
      '1/4', '3/4', // applied the autosomal Aa × Aa ratios (1/4 recessive, 3/4 dominant) instead of tracking X and Y
    ])
    if (!wrongs) return null
    const label = tr.who === 'a couple' ? `${couple} are a couple.` : 'In a lab cross,'
    return {
      prompt: `${tr.name[0].toUpperCase() + tr.name.slice(1)} is X-linked recessive. ${label} The mother is ${mdesc} (${momG}) and the father is ${ddesc} (${dadG}). ${Q[key]}`,
      correct,
      wrongs,
      explanation: `Sons get their only X from the mother (Y from the father); daughters get one X from each parent. "Given a ${tr.son}" uses only the mother's X, while "the next ${tr.kid} is an affected ${tr.son}" also multiplies by 1/2 for sex. The key here is ${correct}.`,
    }
  },
}

// ---------------------------------------------------------------------------
// CALC 4 · recombination frequency → map distance from a test cross
// ---------------------------------------------------------------------------
const LINK_CTX = [
  { org: 'a hypothetical meadow beetle', A: ['G', 'green body', 'tan body'], B: ['W', 'wide wings', 'narrow wings'] },
  { org: 'a hypothetical marsh fern', A: ['R', 'red stems', 'green stems'], B: ['L', 'lobed fronds', 'smooth fronds'] },
  { org: 'a hypothetical orchard fruit fly strain', A: ['E', 'dark eyes', 'pale eyes'], B: ['C', 'curly bristles', 'straight bristles'] },
  { org: 'a hypothetical hillside corn variety', A: ['P', 'purple kernels', 'yellow kernels'], B: ['S', 'smooth kernels', 'shrunken kernels'] },
]
const recombination = {
  id: 'bio5-map-distance',
  concept: 'linkage-mapping',
  kind: 'calc',
  // contexts × 2 arrangements × parental1 (150..450) × parental2 (150..450) × rec1 (10..90) × rec2 (10..90)
  space: LINK_CTX.length * 2 * 301 * 301 * 81 * 81,
  make(rng) {
    const ctx = rng.pick(LINK_CTX)
    const cis = rng.chance(0.5)
    const p1 = rng.int(150, 450)
    const p2 = rng.int(150, 450)
    const r1 = rng.int(10, 90)
    const r2 = rng.int(10, 90)
    const [La, da, ra] = ctx.A
    const [Lb, db, rb] = ctx.B
    const a = La.toLowerCase()
    const b = Lb.toLowerCase()
    const cls = {
      DD: `${da}, ${db}`, DR: `${da}, ${rb}`, RD: `${ra}, ${db}`, RR: `${ra}, ${rb}`,
    }
    // parental classes depend on how alleles were arranged in the dihybrid
    const par = cis ? ['DD', 'RR'] : ['DR', 'RD']
    const rec = cis ? ['DR', 'RD'] : ['DD', 'RR']
    const counts = { [par[0]]: p1, [par[1]]: p2, [rec[0]]: r1, [rec[1]]: r2 }
    const tot = p1 + p2 + r1 + r2
    const arr = cis
      ? `received ${La}${Lb} from one parent and ${a}${b} from the other (${La}${Lb}/${a}${b})`
      : `received ${La}${b} from one parent and ${a}${Lb} from the other (${La}${b}/${a}${Lb})`
    const list = ['DD', 'DR', 'RD', 'RR'].map((k) => `${cls[k]}: ${counts[k]}`).join('; ')
    const mu = (x) => `${fmt(x, 1)} map units`
    const RF = ((r1 + r2) / tot) * 100
    const correct = mu(RF)
    const wrongs = pickWrongs(rng, correct, [
      mu(((r1 + r2) / (p1 + p2)) * 100), // divided recombinants by parentals instead of the total
      mu(((p1 + p2) / tot) * 100), // counted the parental classes as recombinants
      mu((r1 / tot) * 100), // counted only one recombinant class
      mu(((r1 + r2) / tot) * 50), // halved the frequency
    ])
    if (!wrongs) return null
    return {
      prompt: `In ${ctx.org}, ${da} (${La}) is dominant to ${ra} (${a}) and ${db} (${Lb}) is dominant to ${rb} (${b}). A dihybrid that ${arr} is test-crossed to a ${a}${a}${b}${b} individual. Offspring: ${list}. What is the approximate distance between the two genes?`,
      correct,
      wrongs,
      explanation: `The recombinants are the two classes that differ from the dihybrid's parental arrangement (the two smallest): (${r1} + ${r2}) / ${tot} × 100 ≈ ${fmt(RF, 1)}%, and 1% recombination ≈ 1 map unit. Dividing by the parental count instead of the total is the trap.`,
    }
  },
}

// ---------------------------------------------------------------------------
// CALC 5 · gene order from three pairwise distances
// ---------------------------------------------------------------------------
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'G', 'K', 'M', 'R', 'T']
const geneOrder = {
  id: 'bio5-gene-order',
  concept: 'linkage-mapping',
  kind: 'calc',
  // ordered letter triples (10·9·8) × d1 (3..24) × d2 (3..24) × shortfall (0..2, always < min distance) × listing orders (6)
  space: 720 * 22 * 22 * 3 * 6,
  make(rng) {
    const [x, y, z] = rng.sample(LETTERS, 3) // y is the true middle gene
    const d1 = rng.int(3, 24)
    const d2 = rng.int(3, 24)
    const short = rng.int(0, 2) // double crossovers make the outer distance slightly less than the sum
    const pairs = rng.sample([[`${x}–${y}`, d1], [`${y}–${z}`, d2], [`${x}–${z}`, d1 + d2 - short]], 3)
    const ord = (a, m, c) => `${a}–${m}–${c} (${m} in the middle)`
    const correct = ord(x, y, z)
    return {
      prompt: `Three linked genes in a hypothetical streamside fruit fly give these recombination frequencies: ${pairs.map(([p, d]) => `${p}: ${d}%`).join(', ')}. Which gene order fits the data?`,
      correct,
      wrongs: [
        ord(y, x, z), // put a gene from the shortest pair in the middle
        ord(x, z, y), // put the gene from the largest pair in the middle
        `${x}, ${y}, and ${z} assort independently, so order cannot be determined`, // thought unequal % means unlinked
      ],
      explanation: `The two genes with the largest recombination frequency (${x} and ${z}) are farthest apart, so ${y} sits between them; the outer distance is roughly the sum of the two inner distances (slightly less when double crossovers go undetected). All values are under 50%, so the genes are linked.`,
    }
  },
}

// ---------------------------------------------------------------------------
// CALC 6 & 7 · chi-square goodness of fit (value, and decision)
// ---------------------------------------------------------------------------
const CRIT = { 1: 3.84, 2: 5.99, 3: 7.81, 4: 9.49 }
const TABLE = 'Critical values at p = 0.05: df 1 = 3.84, df 2 = 5.99, df 3 = 7.81, df 4 = 9.49.'
const RATIOS = [
  { r: [3, 1], name: '3:1', cross: 'an F2 from two heterozygous pea plants (Pp × Pp)', classes: ['purple flowers', 'white flowers'] },
  { r: [1, 1], name: '1:1', cross: 'a test cross of a heterozygous hypothetical moth (Tt × tt)', classes: ['tan wings', 'gray wings'] },
  { r: [1, 2, 1], name: '1:2:1', cross: 'an F2 from pink-flowered snapdragons (incomplete dominance)', classes: ['red', 'pink', 'white'] },
  { r: [9, 3, 3, 1], name: '9:3:3:1', cross: 'an F2 from dihybrid pea plants (RrYy × RrYy)', classes: ['round yellow', 'round green', 'wrinkled yellow', 'wrinkled green'] },
  { r: [1, 1, 1, 1], name: '1:1:1:1', cross: 'a dihybrid test cross in a hypothetical beetle (AaBb × aabb)', classes: ['A_B_', 'A_bb', 'aaB_', 'aabb'] },
  { r: [9, 3, 4], name: '9:3:4', cross: 'an F2 of a hypothetical mouse in which ee masks the coat-color gene (recessive epistasis)', classes: ['black', 'brown', 'white'] },
  { r: [1, 4, 6, 4, 1], name: '1:4:6:4:1', cross: 'an F2 for a hypothetical flower color controlled by two additive genes', classes: ['darkest', 'dark', 'medium', 'light', 'lightest'] },
  { r: [2, 1], name: '2:1', cross: 'a cross of two heterozygous hypothetical mice in which the dominant allele is lethal when homozygous', classes: ['yellow', 'agouti'] },
]
// multipliers so that total N stays roughly 80–800
const kRange = (sum) => [Math.max(2, Math.ceil(80 / sum)), Math.floor(800 / sum)]
const devRange = (E) => Math.max(2, Math.ceil(1.6 * Math.sqrt(E)))
// count observed-count tuples (first n−1 classes vary; last is forced): constant-size loop at module load
let CHI_SPACE = 0
for (const R of RATIOS) {
  const s = R.r.reduce((a, b) => a + b, 0)
  const [k0, k1] = kRange(s)
  for (let k = k0; k <= k1; k++) {
    let prod = 1
    const big = R.r.indexOf(Math.max(...R.r))
    for (let i = 0; i < R.r.length; i++) if (i !== big) prod *= 2 * devRange(R.r[i] * k) + 1
    CHI_SPACE += prod
  }
}
CHI_SPACE = Math.floor(CHI_SPACE * 0.9) // conservative: a few draws are rejected (near-critical or impossible counts)

function chiDraw(rng) {
  const R = rng.pick(RATIOS)
  const s = R.r.reduce((a, b) => a + b, 0)
  const [k0, k1] = kRange(s)
  const k = rng.int(k0, k1)
  const N = s * k
  const E = R.r.map((x) => x * k)
  // every class but the largest varies; the largest absorbs the difference so the total stays N
  const absorb = R.r.indexOf(Math.max(...R.r))
  const O = E.map((e, i) => (i !== absorb ? e + rng.int(-devRange(e), devRange(e)) : 0))
  O[absorb] = N - O.reduce((a, b) => a + b, 0)
  if (O.some((o) => o < 1)) return null
  const chi = O.reduce((acc, o, i) => acc + (o - E[i]) ** 2 / E[i], 0)
  const noDiv = O.reduce((acc, o, i) => acc + (o - E[i]) ** 2, 0)
  const byO = O.reduce((acc, o, i) => acc + (o - E[i]) ** 2 / o, 0)
  const noSq = O.reduce((acc, o, i) => acc + Math.abs(o - E[i]) / E[i], 0)
  const byN = noDiv / N
  const firstOnly = (O[0] - E[0]) ** 2 / E[0]
  const data = R.classes.map((c, i) => `${c} ${O[i]}`).join(', ')
  return { R, N, E, O, chi, noDiv, byO, noSq, byN, firstOnly, data, df: R.r.length - 1 }
}
const chiValue = {
  id: 'bio5-chi-square-value',
  concept: 'chi-square',
  kind: 'calc',
  space: CHI_SPACE,
  make(rng) {
    const d = chiDraw(rng)
    if (!d) return null
    const correct = fmt(d.chi, 2)
    const wrongs = pickWrongs(rng, correct, [
      fmt(d.noDiv, 2), // forgot to divide by expected
      fmt(d.byO, 2), // divided by observed instead of expected
      fmt(d.noSq, 2), // used |O − E| instead of squaring
      fmt(d.byN, 2), // divided by the total count instead of each expected count
      fmt(d.firstOnly, 2), // stopped after the first class instead of summing all classes
    ])
    if (!wrongs) return null
    return {
      prompt: `A student counts ${d.N} offspring from ${d.R.cross}, expecting a ${d.R.name} ratio: ${d.data}. What is the chi-square (χ²) value?`,
      correct,
      wrongs,
      explanation: `Expected counts: ${d.E.join(', ')}. χ² = Σ (O − E)² / E = ${correct}. Divide by EXPECTED, not observed, and square each deviation before dividing.`,
    }
  },
}
const chiDecision = {
  id: 'bio5-chi-square-decision',
  concept: 'chi-square',
  kind: 'calc',
  space: CHI_SPACE,
  make(rng) {
    const d = chiDraw(rng)
    if (!d) return null
    const crit = CRIT[d.df]
    if (Math.abs(d.chi - crit) < 0.06) return null
    const REJ = 'reject the null hypothesis; the deviation is too large to be due to chance alone'
    const FTR = 'fail to reject the null hypothesis; the deviation can be explained by chance'
    const line = (x, df, c, rej) => `χ² ≈ ${fmt(x, 2)} ${x > c ? '>' : '<'} ${fmt(c, 2)} (df = ${df}), so ${rej ? REJ : FTR}`
    const rej = d.chi > crit
    const correct = line(d.chi, d.df, crit, rej)
    const cands = [
      `χ² ≈ ${fmt(d.chi, 2)} ${rej ? '>' : '<'} ${fmt(crit, 2)} (df = ${d.df}), so ${rej ? FTR : REJ}`, // reversed the decision rule
      CRIT[d.df + 1] ? line(d.chi, d.df + 1, CRIT[d.df + 1], d.chi > CRIT[d.df + 1]) : null, // used number of classes as df
      line(d.noDiv, d.df, crit, d.noDiv > crit), // forgot to divide by expected
      line(d.byO, d.df, crit, d.byO > crit), // divided by observed instead of expected
      rej ? null : `χ² ≈ ${fmt(d.chi, 2)} < ${fmt(crit, 2)} (df = ${d.df}), so the data prove the ${d.R.name} hypothesis is true`, // treated "fail to reject" as proof
    ]
    const wrongs = pickWrongs(rng, correct, cands)
    if (!wrongs) return null
    return {
      prompt: `A student counts ${d.N} offspring from ${d.R.cross} and tests the null hypothesis that they fit a ${d.R.name} ratio: ${d.data}. ${TABLE} Which conclusion is correct?`,
      correct,
      wrongs,
      explanation: `Expected counts: ${d.E.join(', ')}; χ² ≈ ${fmt(d.chi, 2)} with df = classes − 1 = ${d.df}. ${rej ? 'It exceeds' : 'It is below'} ${fmt(crit, 2)}, so we ${rej ? 'reject' : 'fail to reject'} the null. A small χ² never PROVES the hypothesis, and df is not the number of classes.`,
    }
  },
}

// ---------------------------------------------------------------------------
// CALC 8 · meiosis counts, 2^n gamete combinations, nondisjunction
// ---------------------------------------------------------------------------
const MEI_CTX = [
  'a hypothetical tide-pool sea slug', 'a hypothetical highland salamander', 'a hypothetical alpine wildflower',
  'a hypothetical mountain beetle', 'a hypothetical coral-reef crab', 'a hypothetical mountain-lake fish',
]
const MEI_STAGES = [
  ['a cell in metaphase I', (n2, Y) => [n2, 2 * Y]],
  ['each cell just after meiosis I and cytokinesis', (n2, Y) => [n2 / 2, Y]],
  ['each gamete at the end of meiosis II', (n2, Y) => [n2 / 2, Y / 2]],
]
const meiosisCalc = {
  id: 'bio5-meiosis-counts',
  concept: 'meiosis',
  kind: 'calc',
  // contexts × 2n (6..48 even: 22) × [stages (3) × G1 DNA (2.0..12.0 by 0.1: 101) + 2^n + gamete n + ND I/II (2) + zygote ±1 (2) + %abnormal I/II (2)]
  // + zygote-combination item (context-free prompt, 2n = 4..24 even: 11)
  space: MEI_CTX.length * 22 * (3 * 101 + 8) + 11,
  make(rng) {
    const org = rng.pick(MEI_CTX)
    const n2 = 2 * rng.int(3, 24)
    const n = n2 / 2
    const head = `In ${org}, body cells are diploid with 2n = ${n2}.`
    const type = rng.pick(['stage', 'stage', 'stage', 'combos', 'zygotes', 'gamete', 'nd', 'zyg', 'pct'])
    if (type === 'stage') {
      const Y = rng.int(20, 120) / 10
      const [txt, f] = rng.pick(MEI_STAGES)
      const s = ([c, y]) => `${c} chromosomes; ${fmt(y, 2)} pg DNA`
      const correct = s(f(n2, Y))
      const wrongs = pickWrongs(rng, correct, [
        s([n2, Y]), // forgot DNA replicated before meiosis I
        s([n, Y / 2]), // thought sister chromatids separate in meiosis I
        s([n2 * 2, 2 * Y]), // counted chromatids as chromosomes
        s([n, 2 * Y]), // halved chromosomes but not DNA
        s([n2, 2 * Y]), // no reduction yet
      ])
      if (!wrongs) return null
      return {
        prompt: `${head} A nucleus in G1 has ${fmt(Y, 2)} pg of DNA. Counting chromosomes by centromeres, what are the chromosome number and DNA content of ${txt}?`,
        correct,
        wrongs,
        explanation: 'DNA doubles in S before meiosis. Meiosis I separates homologs (2n → n, but each chromosome still has two chromatids, so DNA returns to the G1 amount). Meiosis II separates sister chromatids, halving the DNA again in each gamete.',
      }
    }
    if (type === 'combos') {
      const correct = big(2 ** n)
      const wrongs = pickWrongs(rng, correct, [big(2 * n), big(n * n), big(2 ** n2), big(2 ** (n - 1))])
      // multiplied instead of exponent; squared n; used diploid number as exponent; off by one
      if (!wrongs) return null
      return {
        prompt: `${head} Ignoring crossing over, how many chromosome combinations are possible in its gametes from independent assortment alone?`,
        correct,
        wrongs,
        explanation: `Each of the n = ${n} homologous pairs lines up independently in metaphase I, giving 2ⁿ = 2^${n} = ${correct}. Use the haploid number n, not 2n.`,
      }
    }
    if (type === 'zygotes') {
      const nn = rng.int(2, 12)
      const correct = big(4 ** nn)
      const wrongs = pickWrongs(rng, correct, [big(2 ** nn), big(2 * 2 ** nn), big(4 * nn), big(2 ** (4 * nn))])
      // one parent only; added the parents; multiplied instead of exponent; doubled the exponent twice
      if (!wrongs) return null
      return {
        prompt: `A hypothetical organism has 2n = ${2 * nn}. Ignoring crossing over, how many different chromosome combinations could a zygote receive from two parents, through independent assortment in each parent plus random fertilization?`,
        correct,
        wrongs,
        explanation: `Each parent makes 2^${nn} kinds of gamete, and any egg can meet any sperm: 2^${nn} × 2^${nn} = ${correct}.`,
      }
    }
    if (type === 'gamete') {
      const correct = `${n}`
      const wrongs = pickWrongs(rng, correct, [`${n2}`, `${n2 * 2}`, '4', `${n + 1}`])
      // kept the diploid number; counted chromatids; reported number of cells; added one
      if (!wrongs) return null
      return {
        prompt: `${head} How many chromosomes are in each normal gamete it produces?`,
        correct,
        wrongs,
        explanation: `Meiosis halves the chromosome number: n = ${n}. Fertilization restores 2n = ${n2}.`,
      }
    }
    if (type === 'nd') {
      const inI = rng.chance(0.5)
      const A = `two gametes with ${n + 1} chromosomes and two with ${n - 1}`
      const B = `one gamete with ${n + 1}, one with ${n - 1}, and two with ${n}`
      const C = `all four gametes with ${n + 1} chromosomes`
      const D = `two gametes with ${n + 1} chromosomes and two with ${n}`
      return {
        prompt: `${head} During meiosis ${inI ? 'I, one pair of homologous chromosomes fails to separate' : 'II, the sister chromatids of one chromosome fail to separate in one of the two cells'} (nondisjunction); everything else proceeds normally. What gametes result?`,
        correct: inI ? A : B,
        wrongs: inI ? [B, C, D] : [A, C, D], // mixed up meiosis I vs II; assumed all gametes gain; forgot a cell must lose what another gains
        explanation: inI
          ? 'Both homologs go to one cell, so both of its gametes are n + 1 and both gametes from the other cell are n − 1: all four are abnormal.'
          : 'Only one meiosis II division fails: it yields one n + 1 and one n − 1 gamete, while the other cell divides normally (two n gametes).',
      }
    }
    if (type === 'zyg') {
      const extra = rng.chance(0.5)
      const correct = `${extra ? n2 + 1 : n2 - 1} (${extra ? 'trisomy' : 'monosomy'})`
      const wrongs = pickWrongs(rng, correct, [
        `${extra ? n2 + 2 : n2 - 2} (${extra ? 'tetrasomy' : 'nullisomy'})`, // assumed both gametes abnormal
        `${extra ? n + 1 : n - 1} (${extra ? 'trisomy' : 'monosomy'})`, // forgot to add the normal gamete
        `${n2} (normal)`, // assumed the zygote corrects the error
        `${extra ? n2 - 1 : n2 + 1} (${extra ? 'monosomy' : 'trisomy'})`, // mixed up which gamete was used
      ])
      if (!wrongs) return null
      return {
        prompt: `${head} A gamete with ${extra ? n + 1 : n - 1} chromosomes (from nondisjunction) is fertilized by a normal gamete. How many chromosomes does the zygote have?`,
        correct,
        wrongs,
        explanation: `${extra ? n + 1 : n - 1} + ${n} = ${extra ? n2 + 1 : n2 - 1}: an aneuploid zygote with ${extra ? 'three copies' : 'one copy'} of one chromosome. Trisomy 21 (Down syndrome) arises this way.`,
      }
    }
    const inI = rng.chance(0.5)
    const correct = inI ? '100%' : '50%'
    return {
      prompt: `${head} Nondisjunction of one chromosome occurs in meiosis ${inI ? 'I' : 'II (in only one of the two cells)'}. What percentage of the four resulting gametes have an abnormal chromosome number?`,
      correct,
      wrongs: [inI ? '50%' : '100%', '25%', '0%'], // swapped I and II; counted only the n+1 gamete; thought the error is corrected
      explanation: inI
        ? 'A meiosis I error makes both daughter cells abnormal, so all four gametes are abnormal (two n + 1, two n − 1).'
        : 'A meiosis II error in one cell affects only that cell\'s two gametes; the other two are normal.',
    }
  },
}

// ---------------------------------------------------------------------------
// SCENARIOS
// ---------------------------------------------------------------------------
const pedigree = scen({
  id: 'bio5-pedigree-pattern',
  concept: 'pedigrees-chromosomes',
  prompt: (ctx) => `Pedigree clue: ${ctx} Which inheritance pattern is most consistent with this, assuming complete penetrance?`,
  answers: [
    { label: 'Autosomal recessive', contexts: [
      'Two unaffected parents have an affected daughter.',
      'Unaffected first cousins marry and have an affected son and an affected daughter.',
      'An affected woman has two unaffected parents, and males and females in the family are affected about equally.',
      'The trait skips generations, and an unaffected father and unaffected mother have an affected daughter.',
    ], why: 'Unaffected parents with an affected child means the parents are carriers (recessive). An affected daughter of an unaffected father rules out X-linked recessive.' },
    { label: 'Autosomal dominant', contexts: [
      'Two affected parents have an unaffected daughter, and every affected person in the family has an affected parent.',
      'Two affected parents have an unaffected son and an unaffected daughter.',
      'Across three generations every affected person has an affected parent; an affected man with an unaffected wife has an affected son, and an affected woman has an unaffected son.',
      'The trait appears in every generation, two affected parents have an unaffected child, and affected men pass it to about half of their sons.',
    ], why: 'Two affected parents with an unaffected child means both are heterozygous for a dominant allele. Father-to-son passage or an unaffected daughter of an affected father rules out X-linked dominant.' },
    { label: 'X-linked recessive', contexts: [
      'An affected woman and an unaffected man have only affected sons and only unaffected daughters.',
      'Nearly all affected people are male; affected men have unaffected children, but their daughters\' sons are often affected.',
      'The trait passes from an affected grandfather, through his unaffected daughter, to about half of her sons.',
      'Across many families, unaffected mothers have affected sons but no affected daughters, and the mothers\' brothers are often affected.',
    ], why: 'Males have one X, so recessive X-linked alleles show up mostly in males and pass through carrier daughters to grandsons. An affected mother gives the allele to every son.' },
    { label: 'X-linked dominant', contexts: [
      'An affected man and an unaffected woman have only affected daughters and only unaffected sons.',
      'Every daughter of an affected father is affected and none of his sons are, while affected mothers pass it to about half of their sons and daughters.',
      'Affected fathers always pass the trait to all daughters and never to sons, and the trait never skips a generation.',
      'Across many families, affected females outnumber affected males, and an affected man\'s daughters are always affected.',
    ], why: 'A father gives his X to every daughter and to no son, so an X-linked dominant trait in a father shows up in all his daughters and none of his sons.' },
    { label: 'Mitochondrial (maternal) inheritance', contexts: [
      'An affected woman\'s children are all affected, while an affected man\'s children are all unaffected.',
      'The trait passes from mothers to all of their children, sons and daughters alike, and never from fathers.',
      'A disorder of ATP production passes from an affected mother to every child; an affected father\'s children are never affected.',
      'All children of affected mothers show the trait regardless of the father, and children of affected fathers with unaffected mothers never do.',
    ], why: 'Mitochondria (and their DNA) come from the egg cytoplasm, so the trait passes from a mother to all her children and never from a father.' },
    { label: 'Y-linked inheritance', contexts: [
      'Only males are ever affected, and every son of an affected man is affected.',
      'An affected man has all affected sons and all unaffected daughters, and his sons\' sons are also all affected.',
      'The trait passes strictly from father to son for five generations and never appears in a female.',
      'No female in the family shows the trait, and every affected male has an affected father.',
    ], why: 'The Y chromosome passes only from father to son, so a Y-linked trait goes to every son and no daughter.' },
  ],
})

const nonMendelianScen = scen({
  id: 'bio5-pattern-scenario',
  concept: 'non-mendelian',
  prompt: (ctx) => `${ctx} Which pattern of inheritance or gene expression does this best illustrate?`,
  answers: [
    { label: 'Incomplete dominance', contexts: [
      'Red-flowered × white-flowered snapdragons give all pink offspring, and the F2 is 1 red : 2 pink : 1 white.',
      'Long radishes crossed with round radishes give all oval radishes.',
      'In a hypothetical rodent, curly × straight fur gives wavy-furred heterozygotes intermediate between the parents.',
      'A heterozygous plant makes half as much pigment as the dominant homozygote, so its flowers are a lighter, intermediate shade.',
    ], why: 'The heterozygote is intermediate between the two homozygotes, and the parental types reappear in the F2.' },
    { label: 'Codominance', contexts: [
      'Roan cattle have a mix of separate red hairs and white hairs.',
      'In the MN blood group, heterozygotes carry both M and N glycoproteins on their red blood cells.',
      'A heterozygous hypothetical chicken shows distinct black feathers and white feathers side by side, not gray.',
      'A heterozygous hypothetical flower has separate red patches and white patches instead of pink petals.',
    ], why: 'Both alleles are fully and separately expressed in the heterozygote; nothing is blended.' },
    { label: 'Polygenic inheritance', contexts: [
      'Human skin color varies continuously and is controlled by several genes with additive effects.',
      'Human height shows a bell-shaped distribution in a population and is influenced by many genes.',
      'Wheat kernel color shows seven shades in an F2 because three genes each add pigment.',
      'An F2 shows a continuous range of phenotypes rather than a few distinct classes because several genes each add a small effect.',
    ], why: 'Many genes each add a small effect, giving continuous variation.' },
    { label: 'Epistasis', contexts: [
      'In Labrador retrievers, a dog that is ee is yellow no matter which alleles it has at the B (black/brown) gene.',
      'An F2 shows a 9:3:4 ratio because the homozygous recessive genotype at one gene blocks the pigment controlled by another gene.',
      'An albino animal cannot show the coat pattern encoded by its pattern genes, because it makes no pigment at all.',
      'In a hypothetical flower, gene C must make a precursor before gene P can make purple pigment, so every cc plant is white regardless of its P alleles.',
    ], why: 'One gene\'s genotype masks or controls the expression of a different gene.' },
    { label: 'Pleiotropy', contexts: [
      'A single defective gene in cystic fibrosis affects the lungs, the pancreas, and the sweat glands.',
      'One mutated gene in Marfan syndrome affects height, the eyes, and the heart.',
      'A single mutation in a hypothetical frog both changes its skin color and reduces its fertility.',
      'The sickle-cell allele causes anemia, pain episodes, and organ damage, and also provides some resistance to malaria.',
    ], why: 'One gene affects several different traits.' },
    { label: 'Sex-linked inheritance', contexts: [
      'Red-green color blindness is far more common in males than in females.',
      'In fruit flies, a white-eyed female crossed with a red-eyed male gives all red-eyed daughters and all white-eyed sons.',
      'Hemophilia appears mainly in males and is passed on through unaffected carrier mothers.',
      'A recessive trait appears in about half the sons but none of the daughters of a carrier mother and an unaffected father.',
    ], why: 'The gene is on the X chromosome, so males (with one X) show recessive alleles far more often and inheritance depends on the sex of parent and offspring.' },
    { label: 'Genetic linkage', contexts: [
      'A dihybrid test cross gives mostly the two parental phenotypes and few recombinants instead of a 1:1:1:1 ratio.',
      'Two genes are inherited together far more often than independent assortment predicts because they sit close together on one chromosome.',
      'Recombinant offspring make up 8% of a test cross, far below the 50% expected for genes on different chromosomes.',
      'Alleles at two loci about 2 map units apart almost always end up in the same gamete.',
    ], why: 'Genes close together on the same chromosome travel together, so recombinants are rare (under 50%).' },
    { label: 'Extranuclear (mitochondrial or chloroplast) inheritance', contexts: [
      'Leaf variegation in a plant is inherited only from the seed (maternal) parent, through its chloroplasts.',
      'A disorder caused by a mutation in mitochondrial DNA passes from a mother to all of her children.',
      'In reciprocal crosses, the offspring always match the mother for the trait, whether they are male or female.',
      'A chloroplast DNA mutation that causes pale leaves passes through the egg cytoplasm, not the pollen.',
    ], why: 'Mitochondria and chloroplasts carry their own DNA and are usually passed on through the egg, so the trait follows the mother.' },
    { label: 'Environmental effect on phenotype', contexts: [
      'Hydrangeas with the same genotype have blue flowers in acidic soil and pink flowers in basic soil.',
      'Himalayan rabbits grow dark fur on their cold ears and paws because a pigment enzyme works only at lower temperatures.',
      'In many turtle species, nest temperature determines whether an embryo develops as male or female.',
      'Snowshoe hares grow white fur in winter and brown fur in summer in response to changing day length.',
    ], why: 'One genotype produces different phenotypes depending on environmental conditions (phenotypic plasticity).' },
  ],
})

const meiosisStage = scen({
  id: 'bio5-meiosis-stage',
  concept: 'meiosis',
  prompt: (ctx) => `${ctx} Which stage of meiosis is this?`,
  answers: [
    { label: 'Prophase I', contexts: [
      'Homologous chromosomes pair up (synapsis), and nonsister chromatids exchange segments.',
      'Chiasmata become visible where crossing over has occurred between homologs.',
      'Replicated homologous chromosomes pair up to form tetrads.',
      'A protein zipper (the synaptonemal complex) holds each pair of homologs tightly together along their length.',
    ], why: 'Synapsis and crossing over happen in prophase I.' },
    { label: 'Metaphase I', contexts: [
      'Homologous pairs line up side by side at the metaphase plate, and each pair\'s orientation is random.',
      'Tetrads align at the cell\'s equator, the step that sets up independent assortment.',
      'Pairs of homologs, not single chromosomes, sit along the middle of the cell.',
      'Spindle fibers from one pole attach to one homolog and fibers from the other pole attach to its partner, while the pairs sit at the center.',
    ], why: 'In metaphase I, homologous PAIRS line up, and their random orientation is the basis of independent assortment.' },
    { label: 'Anaphase I', contexts: [
      'Homologous chromosomes separate and move to opposite poles while sister chromatids stay joined.',
      'Each pole receives one chromosome from each homologous pair, each still made of two chromatids.',
      'Nondisjunction at this point would send both members of a homologous pair to the same pole.',
      'Homologs are pulled apart while cohesion between sister chromatids is kept at the centromeres.',
    ], why: 'Anaphase I separates homologs; sisters stay together until anaphase II.' },
    { label: 'Metaphase II', contexts: [
      'In a haploid cell, chromosomes made of two sister chromatids line up single-file at the metaphase plate.',
      'Two haploid cells each have their chromosomes aligned single-file in the middle, with no homologous partners present.',
      'Chromosomes whose sister chromatids are no longer identical (because of crossing over) line up singly in a cell with no homologs.',
      'A cell with n chromosomes, each with two chromatids, has them lined up at its center.',
    ], why: 'Metaphase II looks like mitotic metaphase, but in a haploid cell.' },
    { label: 'Anaphase II', contexts: [
      'Sister chromatids separate in each of two haploid cells.',
      'An error at this point could give one gamete with an extra chromosome, one missing it, and two normal gametes.',
      'The proteins joining sister chromatids at their centromeres are cut, and chromatids move apart in a cell with no homologous pairs.',
      'In cells produced by the first meiotic division, each chromatid is pulled away from its sister and becomes its own chromosome.',
    ], why: 'Anaphase II separates sister chromatids in haploid cells.' },
    { label: 'Telophase II and cytokinesis', contexts: [
      'Nuclei re-form and cytokinesis produces four haploid cells.',
      'The final division ends, leaving four genetically distinct cells, each with one set of unreplicated chromosomes.',
      'Chromosomes decondense inside four nuclei, each with half the original chromosome number and one chromatid per chromosome.',
      'Four haploid nuclei form at the end of the second division.',
    ], why: 'Telophase II and cytokinesis finish meiosis with four haploid cells.' },
  ],
})

// ---------------------------------------------------------------------------
// FACT POOLS
// ---------------------------------------------------------------------------
const meiosisPool = pool({
  id: 'bio5-fact-meiosis',
  concept: 'meiosis',
  stem: 'meiosis',
  truths: [
    'Meiosis consists of one round of DNA replication followed by two rounds of nuclear division.',
    'Homologous chromosomes separate in anaphase I, and sister chromatids separate in anaphase II.',
    'Meiosis I reduces the chromosome number from diploid to haploid.',
    'Each normal human gamete contains 23 chromosomes, one from each homologous pair.',
    'Homologous chromosomes carry the same genes in the same order but may carry different alleles.',
    'Fertilization restores the diploid number by combining two haploid gametes.',
    'Synapsis, the pairing of homologous chromosomes, happens in meiosis but not in mitosis.',
    'Cells at the end of meiosis I are haploid even though each chromosome still has two chromatids.',
    'DNA is not replicated between meiosis I and meiosis II.',
    'A complete meiosis yields four haploid nuclei that are typically all genetically different.',
  ],
  falses: [
    'Meiosis produces two genetically identical diploid cells.',
    'Sister chromatids separate during anaphase I.',
    'DNA replicates again between meiosis I and meiosis II.',
    'Meiosis II is the division that reduces the chromosome number from diploid to haploid.',
    'Homologous chromosomes are identical copies of each other made during S phase.',
    'Normal human gametes contain 46 chromosomes.',
    'Crossing over occurs during anaphase II.',
    'Meiosis occurs in all body cells to replace damaged tissue.',
    'Homologous chromosomes pair up during prophase of mitosis.',
    'Each gamete receives both chromosomes of every homologous pair.',
    'Meiosis II starts with diploid cells, just as mitosis does.',
  ],
  why: {
    "Meiosis produces two genetically identical diploid cells.": "That describes mitosis. Meiosis produces four haploid cells that are usually all genetically different.",
    "Sister chromatids separate during anaphase I.": "Homologs separate in anaphase I; sister chromatids stay together until anaphase II.",
    "DNA replicates again between meiosis I and meiosis II.": "There is only one S phase, before meiosis I. That is why the chromosome number can be halved.",
    "Normal human gametes contain 46 chromosomes.": "46 is the diploid number. Gametes are haploid, with 23.",
    "Crossing over occurs during anaphase II.": "Crossing over happens in prophase I, while homologs are paired.",
    "Meiosis occurs in all body cells to replace damaged tissue.": "Tissue repair uses mitosis. Meiosis occurs only in cells that make gametes (or spores).",
    "Homologous chromosomes pair up during prophase of mitosis.": "Homologs pair (synapsis) only in prophase I of meiosis. In mitosis each chromosome acts on its own.",
    "Each gamete receives both chromosomes of every homologous pair.": "Each gamete gets ONE chromosome from each homologous pair. That is the law of segregation.",
    "Meiosis II starts with diploid cells, just as mitosis does.": "Meiosis II starts with the haploid cells made by meiosis I.",
    'Homologous chromosomes are identical copies of each other made during S phase.': 'That describes sister chromatids. Homologs come one from each parent and can carry different alleles.',
    'Meiosis II is the division that reduces the chromosome number from diploid to haploid.': 'The reduction happens in meiosis I, when homologs separate. Meiosis II separates sister chromatids, like mitosis.',
  },
})

const variationPool = pool({
  id: 'bio5-fact-variation',
  concept: 'genetic-variation',
  stem: 'sources of genetic variation in sexual reproduction',
  truths: [
    'Crossing over in prophase I creates chromosomes with new combinations of alleles.',
    'Independent assortment in metaphase I gives 2ⁿ possible chromosome combinations in gametes, where n is the haploid number.',
    'In humans, independent assortment alone can produce about 8.4 million (2²³) chromosome combinations in gametes.',
    'Random fertilization multiplies variation further, because any sperm can fuse with any egg.',
    'Sexual reproduction produces genetically varied offspring, providing variation that natural selection can act on.',
    'Genes far apart on the same chromosome are more likely to be separated by crossing over than genes close together.',
    'After crossing over, the two sister chromatids of a chromosome are no longer genetically identical.',
    'Mutation is the original source of new alleles; meiosis and fertilization reshuffle existing alleles.',
    'For genes on different chromosomes, how one homologous pair lines up in metaphase I does not affect how the others line up.',
  ],
  falses: [
    'Independent assortment happens because sister chromatids separate randomly in anaphase II.',
    'Crossing over between identical sister chromatids is what creates new allele combinations.',
    'Mitosis generates as much genetic variation as meiosis.',
    'Crossing over takes place during metaphase II.',
    'Genes close together on the same chromosome assort independently, just like genes on different chromosomes.',
    'The number of chromosome combinations from independent assortment is 2n, where n is the haploid number.',
    'Random fertilization decreases genetic variation because only one sperm fuses with the egg.',
    'Meiosis creates brand-new alleles every time it occurs.',
    'Offspring made asexually by mitosis differ from the parent because of independent assortment.',
    'Genes on different chromosomes are inherited together as a unit.',
  ],
  why: {
    "Independent assortment happens because sister chromatids separate randomly in anaphase II.": "Independent assortment comes from the random orientation of homologous PAIRS in metaphase I.",
    "Mitosis generates as much genetic variation as meiosis.": "Mitosis makes identical copies. Only meiosis has crossing over and independent assortment.",
    "Crossing over takes place during metaphase II.": "Crossing over happens in prophase I, when homologs are paired.",
    "Genes close together on the same chromosome assort independently, just like genes on different chromosomes.": "Close genes are linked and tend to be inherited together. Recombinants are rare, well below 50%.",
    "Random fertilization decreases genetic variation because only one sperm fuses with the egg.": "Any one of millions of genetically different sperm can fuse with the egg, which multiplies the possible combinations.",
    "Meiosis creates brand-new alleles every time it occurs.": "Meiosis reshuffles existing alleles. New alleles arise by mutation.",
    "Offspring made asexually by mitosis differ from the parent because of independent assortment.": "Independent assortment happens only in meiosis. Asexual offspring are clones, barring mutation.",
    "Genes on different chromosomes are inherited together as a unit.": "Genes on different chromosomes assort independently, because each homologous pair orients randomly in metaphase I.",
    'Crossing over between identical sister chromatids is what creates new allele combinations.': 'Swapping between identical copies changes nothing. New combinations come from exchange between NONSISTER chromatids of homologs.',
    'The number of chromosome combinations from independent assortment is 2n, where n is the haploid number.': 'It is 2 to the power n (2ⁿ), not 2 × n. For humans, 2²³ ≈ 8.4 million.',
  },
})

const mendelPool = pool({
  id: 'bio5-fact-mendel',
  concept: 'mendelian-probability',
  stem: 'Mendelian genetics and probability',
  truths: [
    'By the law of segregation, the two alleles of a gene separate during gamete formation, so each gamete carries one allele.',
    'The law of independent assortment applies to genes on different chromosomes or far apart on the same chromosome.',
    'A test cross mates an individual with the dominant phenotype to a homozygous recessive individual to reveal its genotype.',
    'The product rule gives the probability that two independent events both occur.',
    'The sum rule gives the probability that either of two mutually exclusive events occurs.',
    'With complete dominance, Aa × Aa gives a 3:1 phenotypic ratio.',
    'A cross of two double heterozygotes for unlinked genes gives a 9:3:3:1 phenotypic ratio.',
    'Each child\'s genotype is an independent event; earlier children do not change the odds for the next child.',
    'Among the dominant-phenotype offspring of Aa × Aa, 2/3 are expected to be heterozygous.',
    'The law of segregation reflects the separation of homologous chromosomes during meiosis.',
  ],
  falses: [
    'A dominant allele is always the most common allele in a population.',
    'In a heterozygote, the dominant allele destroys the recessive allele so it cannot be passed on.',
    'If two carrier parents have a child with a recessive disorder, their next three children are sure to be unaffected.',
    'The product rule gives the probability that either of two mutually exclusive outcomes occurs.',
    'A test cross uses a homozygous dominant individual as the tester.',
    'With complete dominance, Aa × Aa gives a 1:2:1 phenotypic ratio.',
    'A cross of two double heterozygotes gives a 9:3:3:1 ratio even for tightly linked genes.',
    'A test cross of a heterozygote (Aa × aa) gives a 3:1 phenotypic ratio.',
    'Two parents with the dominant phenotype cannot have a child with the recessive phenotype.',
    'Each gamete carries both alleles of every gene.',
    'Genotype is the observable trait, and phenotype is the allele combination.',
  ],
  why: {
    "In a heterozygote, the dominant allele destroys the recessive allele so it cannot be passed on.": "The recessive allele is still there, unchanged, and goes into half the gametes. It is simply not expressed in the phenotype.",
    "The product rule gives the probability that either of two mutually exclusive outcomes occurs.": "That is the sum rule. The product rule is for independent events that must BOTH happen.",
    "A test cross uses a homozygous dominant individual as the tester.": "The tester is homozygous RECESSIVE, so the unknown parent's alleles show directly in the offspring.",
    "With complete dominance, Aa × Aa gives a 1:2:1 phenotypic ratio.": "1:2:1 is the GENOTYPE ratio. With complete dominance, AA and Aa look alike, giving a 3:1 phenotype ratio.",
    "A cross of two double heterozygotes gives a 9:3:3:1 ratio even for tightly linked genes.": "9:3:3:1 requires independent assortment. Tightly linked genes give mostly parental combinations.",
    "A test cross of a heterozygote (Aa × aa) gives a 3:1 phenotypic ratio.": "Aa × aa gives 1/2 Aa and 1/2 aa, a 1:1 ratio.",
    "Two parents with the dominant phenotype cannot have a child with the recessive phenotype.": "Two heterozygous (Aa) parents have a 1/4 chance of an aa child with each birth.",
    "Each gamete carries both alleles of every gene.": "By the law of segregation, each gamete carries only ONE allele of each gene.",
    "Genotype is the observable trait, and phenotype is the allele combination.": "Swapped: genotype is the allele combination, and phenotype is the observable trait.",
    'A dominant allele is always the most common allele in a population.': 'Dominance describes how alleles interact in a heterozygote, not their frequency. Many dominant alleles (e.g., for Huntington\'s disease) are rare.',
    'If two carrier parents have a child with a recessive disorder, their next three children are sure to be unaffected.': 'Each child is an independent 1/4 chance. Earlier children do not "use up" the risk; independent events have no memory.',
  },
})

const nonMendelPool = pool({
  id: 'bio5-fact-nonmendel',
  concept: 'non-mendelian',
  stem: 'non-Mendelian inheritance',
  truths: [
    'In incomplete dominance the heterozygote has an intermediate phenotype, as in pink snapdragons from red and white parents.',
    'In codominance both alleles are fully expressed in the heterozygote, as in roan cattle with red and white hairs.',
    'Human ABO blood type involves multiple alleles, and the Iᴬ and Iᴮ alleles are codominant.',
    'Polygenic traits such as human height show continuous variation because many genes contribute.',
    'In epistasis, the genotype at one gene masks or modifies the phenotypic effect of another gene.',
    'Pleiotropy occurs when one gene affects multiple phenotypic traits.',
    'X-linked recessive traits appear more often in males because males have only one X chromosome.',
    'Mitochondrial and chloroplast genes are usually inherited from the mother and do not follow Mendelian ratios.',
    'Genes close together on the same chromosome tend to be inherited together rather than assorting independently.',
    'A son inherits his X chromosome from his mother.',
  ],
  falses: [
    'In incomplete dominance the alleles blend permanently, so the parental phenotypes can never reappear.',
    'In codominance the heterozygote shows a phenotype intermediate between the two parents.',
    'A father passes his X-linked alleles to his sons.',
    'Polygenic traits fall into a few discrete categories, like round vs. wrinkled peas.',
    'Mitochondrial disorders are inherited equally from both parents.',
    'Epistasis is when one gene affects many different traits.',
    'Pleiotropy is when many genes together control one trait.',
    'X-linked recessive disorders are more common in females because females have two X chromosomes.',
    'Linked genes on the same chromosome always assort independently in meiosis.',
    'Type AB blood results from incomplete dominance, producing a single intermediate antigen.',
    'Recessive X-linked traits can never appear in females.',
  ],
  why: {
    "In codominance the heterozygote shows a phenotype intermediate between the two parents.": "Intermediate is incomplete dominance. In codominance BOTH phenotypes show fully, as in red and white roan hairs.",
    "A father passes his X-linked alleles to his sons.": "Sons get the father's Y chromosome. A father's X goes only to his daughters.",
    "Polygenic traits fall into a few discrete categories, like round vs. wrinkled peas.": "Many genes with additive effects give continuous variation, such as the range of human heights.",
    "Mitochondrial disorders are inherited equally from both parents.": "Mitochondria come from the egg, so mitochondrial traits pass from the mother to all her children.",
    "Pleiotropy is when many genes together control one trait.": "Many genes controlling one trait is polygenic inheritance. Pleiotropy is ONE gene affecting many traits.",
    "X-linked recessive disorders are more common in females because females have two X chromosomes.": "Females need two recessive copies. Males need only one, so X-linked recessive disorders are more common in males.",
    "Linked genes on the same chromosome always assort independently in meiosis.": "Linked genes tend to stay together; only crossing over between them creates recombinants.",
    "Type AB blood results from incomplete dominance, producing a single intermediate antigen.": "Iᴬ and Iᴮ are codominant: AB red cells carry both the A and the B antigen.",
    "Recessive X-linked traits can never appear in females.": "A female who inherits a recessive allele from each parent (for example, an affected father and a carrier mother) shows the trait.",
    'In incomplete dominance the alleles blend permanently, so the parental phenotypes can never reappear.': 'Alleles stay distinct: crossing two pink snapdragons gives 1 red : 2 pink : 1 white.',
    'Epistasis is when one gene affects many different traits.': 'That is pleiotropy. Epistasis is one gene masking or modifying the effect of a DIFFERENT gene.',
  },
})

const chromPool = pool({
  id: 'bio5-fact-chromosomal',
  concept: 'pedigrees-chromosomes',
  stem: 'chromosomal inheritance, nondisjunction, and pedigrees',
  truths: [
    'Nondisjunction is the failure of homologous chromosomes or sister chromatids to separate properly.',
    'Down syndrome is most often caused by trisomy 21, an extra copy of chromosome 21.',
    'Klinefelter syndrome (XXY) and Turner syndrome (XO) result from nondisjunction of sex chromosomes.',
    'Nondisjunction in meiosis I makes all four gametes abnormal, while nondisjunction in one cell in meiosis II makes two of the four abnormal.',
    'A karyotype can reveal aneuploidies such as a trisomy or a monosomy.',
    'In a pedigree, two unaffected parents with an affected child show that the trait is recessive.',
    'In a pedigree, two affected parents with an unaffected child show that the trait is dominant.',
    'Sickle cell disease and cystic fibrosis are inherited as autosomal recessive traits.',
    'Huntington\'s disease is inherited as an autosomal dominant trait.',
    'The risk of trisomy 21 increases with the mother\'s age.',
  ],
  falses: [
    'Nondisjunction can occur only in meiosis I.',
    'Down syndrome is caused by a missing copy of chromosome 21.',
    'People with Turner syndrome have an extra X chromosome.',
    'Nondisjunction in one cell during meiosis II makes all four gametes abnormal.',
    'A trait that skips a generation in a pedigree must be dominant.',
    'Two unaffected parents with an affected child show that the trait is dominant.',
    'Aneuploidy means having an extra complete set of chromosomes.',
    'Sickle cell disease is inherited as an X-linked dominant trait.',
    'Huntington\'s disease is autosomal recessive, so heterozygous carriers are unaffected.',
    'A karyotype can reveal a single-base substitution in a gene.',
    'Klinefelter syndrome results from an extra copy of chromosome 21.',
  ],
  why: {
    "Nondisjunction can occur only in meiosis I.": "It can also happen in meiosis II (sister chromatids fail to separate), and even in mitosis.",
    "Down syndrome is caused by a missing copy of chromosome 21.": "Down syndrome is usually trisomy 21, an EXTRA copy of chromosome 21.",
    "People with Turner syndrome have an extra X chromosome.": "Turner syndrome is XO, a MISSING sex chromosome. XXY is Klinefelter syndrome.",
    "Nondisjunction in one cell during meiosis II makes all four gametes abnormal.": "A meiosis II error in one cell affects only that cell's two gametes; the other two are normal. A meiosis I error affects all four.",
    "A trait that skips a generation in a pedigree must be dominant.": "Skipping generations is typical of RECESSIVE traits, which are hidden in carriers.",
    "Two unaffected parents with an affected child show that the trait is dominant.": "With a dominant trait, at least one parent would be affected. Unaffected parents with an affected child are carriers of a recessive allele.",
    "Sickle cell disease is inherited as an X-linked dominant trait.": "Sickle cell disease is autosomal recessive; the gene is on chromosome 11.",
    "Huntington's disease is autosomal recessive, so heterozygous carriers are unaffected.": "Huntington's disease is autosomal DOMINANT: one copy of the allele causes the disease.",
    "Klinefelter syndrome results from an extra copy of chromosome 21.": "Klinefelter syndrome is XXY, an extra X chromosome in a male. An extra chromosome 21 causes Down syndrome.",
    'Aneuploidy means having an extra complete set of chromosomes.': 'An extra complete set is polyploidy. Aneuploidy is an abnormal number of ONE (or a few) chromosomes, such as 2n + 1.',
    'A karyotype can reveal a single-base substitution in a gene.': 'A karyotype shows whole chromosomes (number and large structural changes), not individual base pairs.',
  },
})

const envPool = pool({
  id: 'bio5-fact-environment',
  concept: 'environment-phenotype',
  stem: 'environmental effects on phenotype',
  truths: [
    'Phenotype results from the interaction of genotype and environment.',
    'Hydrangeas with the same genotype can have blue or pink flowers depending on soil pH.',
    'In many reptiles, including some turtles, incubation temperature determines the sex of the offspring.',
    'Phenotypic plasticity is the ability of one genotype to produce different phenotypes in different environments.',
    'People with the genotype for PKU can avoid severe symptoms with a diet low in phenylalanine.',
    'Himalayan rabbits have darker fur on their cooler extremities because a pigment enzyme is temperature-sensitive.',
    'Identical twins share a genotype but can differ in traits influenced by diet and other environmental factors.',
    'Seasonal changes in day length can trigger changes such as coat color in some mammals.',
    'A hydrangea that changes flower color in acidic soil has not changed its DNA sequence.',
  ],
  falses: [
    'An organism\'s phenotype is determined entirely by its genotype.',
    'Hydrangea flower color is controlled only by genes, so soil pH has no effect.',
    'Temperature-dependent sex determination works through X and Y chromosomes.',
    'Phenotypic plasticity means an organism\'s genotype changes in response to its environment.',
    'Because PKU is genetic, diet has no effect on its symptoms.',
    'Identical twins always have identical phenotypes because they have identical DNA.',
    'Himalayan rabbits have dark ears because the cells in their ears carry different alleles from the rest of the body.',
    'Muscles built through exercise are passed to offspring through changes in DNA.',
    'The environment can affect phenotype in plants but not in animals.',
    'A new mutation is required for an organism to change its phenotype in response to temperature.',
  ],
  why: {
    "An organism's phenotype is determined entirely by its genotype.": "Phenotype comes from genotype AND environment, as hydrangea color, Himalayan rabbit fur, and turtle sex all show.",
    "Hydrangea flower color is controlled only by genes, so soil pH has no effect.": "Plants with the same genotype bloom blue in acidic soil and pink in basic soil.",
    "Temperature-dependent sex determination works through X and Y chromosomes.": "In animals with temperature-dependent sex determination, incubation temperature, not sex chromosomes, sets the sex.",
    "Because PKU is genetic, diet has no effect on its symptoms.": "A low-phenylalanine diet prevents most PKU symptoms, a classic example of environment shaping phenotype.",
    "Identical twins always have identical phenotypes because they have identical DNA.": "Twins share a genotype, but diet, exercise, and other environmental factors make their phenotypes differ.",
    "Himalayan rabbits have dark ears because the cells in their ears carry different alleles from the rest of the body.": "Every cell has the same alleles. The pigment enzyme works only at the cooler temperature of the extremities.",
    "Muscles built through exercise are passed to offspring through changes in DNA.": "Acquired traits like exercise-built muscle do not change the DNA sequence in gametes, so they are not inherited.",
    "The environment can affect phenotype in plants but not in animals.": "Animal examples include Himalayan rabbit fur, turtle sex determination, and seasonal coat color.",
    "A new mutation is required for an organism to change its phenotype in response to temperature.": "Phenotypic plasticity uses the SAME genotype; no mutation is needed.",
    'Phenotypic plasticity means an organism\'s genotype changes in response to its environment.': 'The genotype stays the same; the SAME genotype produces different phenotypes in different conditions.',
  },
})

export default {
  unitId: 'bio-5',
  generators: [
    productRule,
    family,
    sexLinked,
    recombination,
    geneOrder,
    chiValue,
    chiDecision,
    meiosisCalc,
    pedigree,
    nonMendelianScen,
    meiosisStage,
    meiosisPool,
    variationPool,
    mendelPool,
    nonMendelPool,
    chromPool,
    envPool,
  ],
}
