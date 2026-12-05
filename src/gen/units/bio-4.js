// bio-4 · Cell Communication and Cell Cycle — question generators.
// Stop: The Yuzu Grove. Rival: Chatter the Squirrel.
import { factPool, scenario, fmt } from '../core.js'

// ---------------------------------------------------------------------------
// local helpers
// ---------------------------------------------------------------------------
/** Dedupe candidate wrong answers against the key and each other, then draw 3. */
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
const num = (x) => Math.round(x).toLocaleString('en-US')

// factPool / scenario keep their emitted questions, but `space` is reported as
// the number of distinct question KEYS (prompt + key), which is what the engine
// dedupes on. Honest and validator-safe.
const pool = (o) => ({ ...factPool(o), space: o.truths.length + o.falses.length })
const scen = (o) => ({ ...scenario(o), space: o.answers.reduce((s, a) => s + a.contexts.length, 0) })

// ---------------------------------------------------------------------------
// CALC 1 · chromosome number and DNA content through the mitotic cell cycle
// ---------------------------------------------------------------------------
const CYCLE_CTX = [
  'A cell from a newly described tide-pool sea slug',
  'A root-tip cell from a hypothetical rain-forest fern',
  'A cultured cell from a hypothetical highland salamander',
  'A leaf cell from a hypothetical peat-bog moss sporophyte',
  'A cell from a hypothetical deep-sea octopus embryo',
  'A cell from a hypothetical alpine wildflower',
  'A skin cell from a hypothetical marsh tree frog',
  'An intestinal cell from a hypothetical mountain-lake fish',
]
const CYCLE_PHASES = [
  { id: 'G1', text: 'a single cell in G1', c: 1, ch: 1 },
  { id: 'G2', text: 'a single cell in G2 (after S phase is complete)', c: 2, ch: 1 },
  { id: 'pro', text: 'a single cell in prophase of mitosis', c: 2, ch: 1 },
  { id: 'meta', text: 'a single cell in metaphase of mitosis', c: 2, ch: 1 },
  { id: 'ana', text: 'a single cell in anaphase of mitosis (before cytokinesis)', c: 2, ch: 2 },
  { id: 'daughter', text: 'each daughter cell just after mitosis and cytokinesis', c: 1, ch: 1 },
]
const cycleCalc = {
  id: 'bio4-cvalue-mitosis',
  concept: 'cell-cycle-mitosis',
  kind: 'calc',
  // contexts × 2n (4..60 even: 29) × G1 DNA (2.0..15.0 pg by 0.1: 131) × phases
  space: CYCLE_CTX.length * 29 * 131 * CYCLE_PHASES.length,
  make(rng) {
    const ctx = rng.pick(CYCLE_CTX)
    const N = 2 * rng.int(2, 30)
    const Y = rng.int(20, 150) / 10
    const ph = rng.pick(CYCLE_PHASES)
    const s = (n, y) => `${n} chromosomes; ${fmt(y, 2)} pg DNA`
    const correct = s(N * ph.ch, Y * ph.c)
    const wrongs = pickWrongs(rng, correct, [
      s(2 * N, 2 * Y), // counted each sister chromatid as its own chromosome
      s(N, Y), // forgot DNA doubles in S phase
      s(N, 2 * Y), // forgot separated chromatids count as chromosomes (anaphase) / forgot DNA splits at cytokinesis
      s(N / 2, Y / 2), // halved everything as if this were meiosis
      s(2 * N, Y), // doubled chromosomes but not DNA
      s(2 * N, 4 * Y), // doubled DNA a second time in anaphase
    ])
    if (!wrongs) return null
    return {
      prompt: `${ctx} has a diploid number of 2n = ${N}. A nucleus in G1 contains ${fmt(Y, 2)} pg of DNA. Counting chromosomes by centromeres, what are the chromosome number and DNA content of ${ph.text}?`,
      correct,
      wrongs,
      explanation:
        'DNA doubles in S phase, but the chromosome count (counted by centromeres) stays at 2n until sister chromatids separate in anaphase, when it briefly becomes 4n. Cytokinesis then gives each daughter 2n chromosomes and the G1 amount of DNA. The usual trap is counting sister chromatids as separate chromosomes before anaphase.',
    }
  },
}

// ---------------------------------------------------------------------------
// CALC 2 · mitotic index (and time in mitosis)
// ---------------------------------------------------------------------------
const MI_CTX = [
  'an onion root-tip squash',
  'a whitefish blastula slide',
  'a garlic root tip treated with a test compound',
  'a culture of skin cells in a research lab',
  'a control onion root tip grown in plain water',
  'a hypothetical sea-star embryo slide',
]
const mitoticIndex = {
  id: 'bio4-mitotic-index',
  concept: 'cell-cycle-mitosis',
  kind: 'calc',
  // contexts × interphase(120..480) × P(8..40) × M(4..20) × A(2..12) × T(2..12) × (MI question + time question with H 12..30)
  space: MI_CTX.length * 361 * 33 * 17 * 11 * 11 * (1 + 19),
  make(rng) {
    const ctx = rng.pick(MI_CTX)
    const I = rng.int(120, 480)
    const P = rng.int(8, 40)
    const M = rng.int(4, 20)
    const A = rng.int(2, 12)
    const T = rng.int(2, 12)
    const D = P + M + A + T
    const tot = I + D
    const askTime = rng.chance(0.4)
    const counts = `interphase ${I}, prophase ${P}, metaphase ${M}, anaphase ${A}, telophase ${T}`
    if (!askTime) {
      const f = (x) => `${fmt(x * 100, 1)}%`
      const correct = f(D / tot)
      const wrongs = pickWrongs(rng, correct, [
        f(D / I), // divided by interphase cells instead of the total
        f(I / tot), // reported the fraction in interphase
        f((P + M + A) / tot), // left telophase cells out of the dividing count
        f(P / tot), // counted only prophase as "dividing"
      ])
      if (!wrongs) return null
      return {
        prompt: `A student scores cells in ${ctx}: ${counts}. What is the mitotic index?`,
        correct,
        wrongs,
        explanation: `Mitotic index = cells in any stage of mitosis ÷ total cells = ${D}/${tot}. The common trap is dividing by the interphase count instead of the total.`,
      }
    }
    const H = rng.int(12, 30)
    const h = (x) => `${fmt(x, 1)} h`
    const correct = h((D / tot) * H)
    const wrongs = pickWrongs(rng, correct, [
      h((D / I) * H), // divided by interphase cells instead of the total
      h((I / tot) * H), // computed time in interphase
      h(((P + M + A) / tot) * H), // left telophase out
      h(D / H), // divided count by cycle length
    ])
    if (!wrongs) return null
    return {
      prompt: `A student scores cells in ${ctx}: ${counts}. Say the full cell cycle in this tissue takes ${H} hours. Assuming the fraction of cells in a stage is proportional to the time spent in it, about how long does mitosis last?`,
      correct,
      wrongs,
      explanation: `Fraction in mitosis = ${D}/${tot}; multiply by the ${H}-hour cycle. The trap is dividing by interphase cells only, which overstates the fraction.`,
    }
  },
}

// ---------------------------------------------------------------------------
// CALC 3 · signal amplification
// ---------------------------------------------------------------------------
const AMP_TEMPLATES = [
  (k, a, b, c) =>
    `In a simplified liver-cell model (illustrative numbers), ${k} epinephrine molecule(s) each activate one G protein-coupled receptor. Each active receptor activates ${a} G proteins, each of which turns on one adenylyl cyclase. Each adenylyl cyclase makes ${b} cAMP molecules, each cAMP leads to one active protein kinase A, and each protein kinase A phosphorylates ${c} enzyme molecules. How many enzyme molecules are phosphorylated?`,
  (k, a, b, c) =>
    `In a simplified growth-factor pathway (illustrative numbers), ${k} growth-factor molecule(s) each activate one receptor tyrosine kinase. Each active receptor activates ${a} Ras proteins, each Ras activates one Raf kinase, each Raf activates ${b} MEK kinases, and each MEK activates ${c} MAP kinases. How many MAP kinases are activated?`,
  (k, a, b, c) =>
    `Say ${k} signal molecule(s) bind receptors in a cell, and each bound receptor activates ${a} copies of kinase 1. Each kinase 1 phosphorylates ${b} copies of kinase 2, and each kinase 2 phosphorylates ${c} copies of a transcription factor. How many transcription-factor molecules are phosphorylated?`,
]
const amplification = {
  id: 'bio4-amplification',
  concept: 'signal-transduction',
  kind: 'calc',
  // templates × k(1..12) × a(2..20) × b(5..50) × c(5..50)
  space: AMP_TEMPLATES.length * 12 * 19 * 46 * 46,
  make(rng) {
    const t = rng.pick(AMP_TEMPLATES)
    const k = rng.int(1, 12)
    const a = rng.int(2, 20)
    const b = rng.int(5, 50)
    const c = rng.int(5, 50)
    const correct = num(k * a * b * c)
    const wrongs = pickWrongs(rng, correct, [
      num(k + a + b + c), // added the branching factors instead of multiplying
      num(a * b * c), // ignored the number of ligand molecules
      num(k * a * b), // dropped the last step of the cascade
      num(k * a * a * a), // assumed every step had the first step's branching factor
      num(k * a * b * c * c), // applied the final step's branching factor twice
      num(k * a * b * c * b), // double-counted the middle step
    ])
    if (!wrongs) return null
    return {
      prompt: t(k, a, b, c),
      correct,
      wrongs,
      explanation: `Each step multiplies: ${k} × ${a} × ${b} × ${c} = ${correct}. That multiplication is signal amplification. Adding the numbers, or skipping a step, badly undercounts the response.`,
    }
  },
}

// ---------------------------------------------------------------------------
// CALC/SCENARIO 4 · positive vs negative feedback (2 × 2 grid of type × reason)
// ---------------------------------------------------------------------------
const FEEDBACK = [
  ['neg', 'After a meal, rising blood glucose triggers insulin release, and cells take up glucose from the blood.'],
  ['neg', 'When blood glucose falls between meals, the pancreas releases glucagon and the liver releases glucose into the blood.'],
  ['neg', 'When body temperature rises, sweating and widening of skin blood vessels increase heat loss.'],
  ['neg', 'When body temperature drops, shivering generates heat.'],
  ['neg', 'High levels of thyroid hormone in the blood inhibit release of the pituitary hormone that stimulates the thyroid.'],
  ['neg', 'When blood becomes too concentrated, ADH is released and the kidneys reabsorb more water.'],
  ['neg', 'When blood CO₂ rises during exercise, breathing rate increases and more CO₂ is exhaled.'],
  ['neg', 'The amino acid isoleucine builds up and inhibits the first enzyme in the pathway that makes isoleucine.'],
  ['neg', 'When a plant is losing water, abscisic acid builds up and causes stomata to close.'],
  ['neg', 'When blood calcium falls, parathyroid hormone is released and raises blood calcium.'],
  ['pos', 'During labor, contractions push the baby against the cervix, which triggers oxytocin release, which causes stronger contractions.'],
  ['pos', 'Activated platelets at a wound release chemicals that activate more platelets until a clot forms.'],
  ['pos', 'A ripening fruit releases ethylene, which speeds ripening in nearby fruit, which then release more ethylene.'],
  ['pos', 'Nursing stimulates oxytocin release, which causes milk ejection, which encourages more nursing.'],
  ['pos', 'In a neuron, a small depolarization opens voltage-gated Na⁺ channels, and the Na⁺ influx depolarizes the membrane further, opening more channels.'],
]
const FB_CHOICES = {
  negOK: 'Negative feedback: the response counteracts the change and moves the variable back toward its set point.',
  posOK: 'Positive feedback: the response amplifies the original change, pushing the system further in the same direction.',
  negBad: 'Negative feedback: the response amplifies the original change, pushing the system further in the same direction.',
  posBad: 'Positive feedback: the response counteracts the change and moves the variable back toward its set point.',
}
const feedback = {
  id: 'bio4-feedback-type',
  concept: 'feedback',
  kind: 'scenario',
  space: FEEDBACK.length,
  make(rng) {
    const [type, ctx] = rng.pick(FEEDBACK)
    const neg = type === 'neg'
    return {
      prompt: `${ctx} Which description fits this regulation?`,
      correct: neg ? FB_CHOICES.negOK : FB_CHOICES.posOK,
      // other type, right definition / right type, wrong definition / both wrong
      wrongs: neg ? [FB_CHOICES.posOK, FB_CHOICES.negBad, FB_CHOICES.posBad] : [FB_CHOICES.negOK, FB_CHOICES.posBad, FB_CHOICES.negBad],
      explanation: neg
        ? 'The response reverses the stimulus, which makes this negative feedback, the basis of homeostasis. Negative does not mean harmful; it means the loop opposes the change.'
        : 'The response makes the stimulus stronger, which makes this positive feedback. It runs until an outside event (birth, a sealed wound, ripe fruit) ends it. Positive does not mean good.',
    }
  },
}

// ---------------------------------------------------------------------------
// 5 · effects of a pathway mutation / drug (rule-based key)
// ---------------------------------------------------------------------------
const PATHWAYS = [
  {
    name: 'the epinephrine → G protein-coupled receptor → G protein → adenylyl cyclase → cAMP → protein kinase A pathway that triggers glycogen breakdown in liver cells',
    resp: 'glycogen breakdown',
    parts: [
      ['the receptor can no longer bind epinephrine', 'the receptor holds its active shape even with no epinephrine bound'],
      ['the G protein cannot exchange GDP for GTP', 'the G protein stays bound to GTP and cannot hydrolyze it'],
      ['adenylyl cyclase is catalytically inactive', 'adenylyl cyclase is permanently active'],
      ['protein kinase A cannot be activated by cAMP', 'protein kinase A is permanently active even without cAMP'],
    ],
    stops: ['a drug blocks phosphodiesterase, the enzyme that converts cAMP to AMP', 'the protein phosphatases that dephosphorylate the cascade enzymes are missing'],
  },
  {
    name: 'the growth factor → receptor tyrosine kinase → Ras → MAP kinase cascade → transcription factor pathway that stimulates cell division',
    resp: 'cell division',
    parts: [
      ['the receptor cannot bind the growth factor', 'the receptor is phosphorylated and active even with no growth factor present'],
      ['Ras cannot bind GTP', 'Ras stays bound to GTP and cannot hydrolyze it'],
      ['a MAP kinase in the cascade is catalytically dead', 'a kinase in the cascade is permanently active'],
      ['the transcription factor cannot bind DNA', 'the transcription factor activates its target genes without being phosphorylated'],
    ],
    stops: ['the phosphatase that inactivates the MAP kinases is missing'],
  },
  {
    name: 'the acetylcholine → ligand-gated ion channel pathway that triggers contraction of a muscle cell',
    resp: 'muscle contraction',
    parts: [
      ['the channel can no longer bind acetylcholine', 'the channel stays open even when no acetylcholine is bound'],
    ],
    stops: ['a drug blocks acetylcholinesterase, the enzyme that breaks down acetylcholine in the synapse'],
  },
  {
    name: 'the steroid hormone → intracellular receptor → gene expression pathway in a target cell',
    resp: 'transcription of the target genes',
    parts: [
      ['the intracellular receptor cannot bind the hormone', 'the receptor binds DNA and activates its target genes with no hormone present'],
    ],
    stops: [],
  },
]
const OUT = {
  off: 'No response, even when the signal is present',
  on: 'The response occurs even when the signal is absent',
  long: 'A normal response starts when the signal arrives but lasts much longer than normal',
  normal: 'A normal response, because the other pathway components compensate',
}
const MUTS = []
for (const p of PATHWAYS) {
  for (const [lof, gof] of p.parts) {
    MUTS.push([p, `a mutation means ${lof}`, 'off'])
    MUTS.push([p, `a mutation means ${gof}`, 'on'])
  }
  for (const s of p.stops) MUTS.push([p, s, 'long'])
}
const pathwayChange = {
  id: 'bio4-pathway-mutation',
  concept: 'pathway-changes',
  kind: 'scenario',
  space: MUTS.length,
  make(rng) {
    const [p, change, out] = rng.pick(MUTS)
    const why = {
      off: 'A broken link anywhere in the relay stops the message, so the response cannot occur even with plenty of ligand.',
      on: 'A component stuck in its active form sends the message downstream without any ligand. This is how many oncogenic Ras and receptor mutations drive uncontrolled division.',
      long: 'The pathway still needs the signal to start, but the step that normally switches it off is gone, so the response is prolonged.',
    }[out]
    return {
      prompt: `Consider ${p.name}. In one cell, ${change}. What is the most likely effect on ${p.resp}?`,
      correct: OUT[out],
      wrongs: Object.keys(OUT).filter((k) => k !== out).map((k) => OUT[k]),
      explanation: `${why} Pathways do not "compensate" for a missing or stuck relay protein.`,
    }
  },
}

// ---------------------------------------------------------------------------
// SCENARIOS
// ---------------------------------------------------------------------------
const signalType = scen({
  id: 'bio4-signal-type',
  concept: 'cell-signaling',
  prompt: (ctx) => `${ctx} Which type of cell signaling is this?`,
  answers: [
    {
      label: 'Direct contact through cell junctions (gap junctions or plasmodesmata)',
      contexts: [
        'Ions and small molecules pass directly between adjacent heart muscle cells through protein channels that connect their cytoplasm.',
        'Signal molecules move between neighboring plant cells through channels that pass through their cell walls.',
        'cAMP diffuses from one liver cell directly into the cytoplasm of its neighbor through connecting channels.',
        'An electrical signal spreads from one smooth muscle cell to the next through pores that join their cytoplasm.',
      ],
      why: 'Gap junctions (animals) and plasmodesmata (plants) let substances pass straight from one cytoplasm to the next with no secreted signal.',
    },
    {
      label: 'Direct contact by cell-surface molecules',
      contexts: [
        'A helper T cell recognizes an antigen fragment displayed on the surface of an antigen-presenting cell that it is touching.',
        'In an embryo, a membrane-bound signal protein on one cell binds a receptor on the adjacent cell and directs that cell\'s fate.',
        'A cytotoxic T cell binds a surface protein on an infected cell it is touching.',
        'Two adjacent cells recognize each other through surface glycoproteins that never leave either membrane.',
      ],
      why: 'The signal stays attached to the signaling cell\'s membrane, so the cells must touch. Nothing is secreted.',
    },
    {
      label: 'Local (paracrine) signaling',
      contexts: [
        'A cell secretes a growth factor that diffuses a short distance and stimulates nearby cells to divide.',
        'Mast cells release histamine, which acts on nearby capillaries in the same tissue.',
        'Cells at a wound release local regulators that cause neighboring cells to divide and close the gap.',
        'Prostaglandins released by cells act on other cells in the same tissue.',
      ],
      why: 'Local regulators are secreted and diffuse a short distance to nearby target cells, with no bloodstream involved.',
    },
    {
      label: 'Synaptic signaling',
      contexts: [
        'A motor neuron releases acetylcholine across a narrow gap onto a muscle fiber.',
        'A neuron releases serotonin into the gap between it and the next neuron.',
        'A neurotransmitter crosses the cleft and binds receptors on the postsynaptic membrane.',
        'An electrical signal reaching an axon terminal triggers neurotransmitter release onto a target cell.',
      ],
      why: 'A neuron releases neurotransmitter across a synapse to one specific target cell.',
    },
    {
      label: 'Endocrine (long-distance hormone) signaling',
      contexts: [
        'The pancreas releases insulin into the blood, and it acts on liver and muscle cells throughout the body.',
        'The pituitary secretes growth hormone, which travels in the bloodstream to bones and muscles.',
        'The adrenal glands release epinephrine into the blood, which speeds the heart and acts on the liver.',
        'The thyroid releases thyroxine into the blood, raising metabolic rate in cells throughout the body.',
      ],
      why: 'Hormones travel in the circulatory system to distant target cells that carry the right receptor.',
    },
  ],
})

const cyclePhase = scen({
  id: 'bio4-cycle-phase',
  concept: 'cell-cycle-mitosis',
  prompt: (ctx) => `${ctx} Which phase of the cell cycle is this?`,
  answers: [
    { label: 'G1', contexts: [
      'A newly formed daughter cell grows larger and makes proteins and organelles before it commits to copying its DNA.',
      'The cell is growing, each chromosome is a single unreplicated DNA molecule, and it is approaching the checkpoint that commits it to DNA synthesis.',
      'A cell with its normal unreplicated DNA content is actively growing and checking for growth factors before entering S phase.',
      'A cell has just finished cytokinesis and is building up its supply of proteins and organelles.',
    ], why: 'G1 is the growth phase before DNA replication; the G1 checkpoint decides whether the cell goes on to S.' },
    { label: 'S', contexts: [
      'DNA polymerase copies each chromosome, and the cell\'s DNA content rises toward double its G1 amount.',
      'Radioactive thymidine added to the culture is being built into the nucleus\'s new DNA.',
      'Each chromosome goes from a single DNA molecule to two sister chromatids joined at the centromere.',
      'Replication forks are active throughout the nucleus, and new histones are packaging the newly made DNA.',
    ], why: 'S (synthesis) phase is when DNA is replicated, doubling the DNA content.' },
    { label: 'G2', contexts: [
      'DNA replication is finished, chromatin is still uncondensed, and the cell checks the copies for errors before mitosis.',
      'The nucleus holds double the G1 DNA content, the nuclear envelope is intact, and chromosomes are not yet visible.',
      'After replicating its DNA, the cell makes the proteins it needs for mitosis before chromosomes condense.',
      'A cell with fully replicated DNA is held at a checkpoint because some DNA damage remains unrepaired, before it can enter mitosis.',
    ], why: 'G2 follows S: DNA is already doubled, but the chromosomes have not condensed and mitosis has not begun.' },
    { label: 'Prophase', contexts: [
      'Chromatin condenses into visible chromosomes and the mitotic spindle begins to form.',
      'Nucleoli disappear and each replicated chromosome becomes visible as two joined sister chromatids.',
      'Centrosomes move apart as spindle microtubules begin to grow between them, and chromosomes condense.',
      'Under the microscope, thread-like condensed chromosomes first appear in a nucleus that has not yet lined them up.',
    ], why: 'Prophase is the first stage of mitosis: chromosomes condense and the spindle forms.' },
    { label: 'Metaphase', contexts: [
      'Chromosomes line up single-file at the cell\'s equator, each attached to spindle fibers from both poles.',
      'The spindle checkpoint is confirming that every kinetochore is attached before sister chromatids are allowed to separate.',
      'Under the microscope, all the chromosomes sit in a single plane across the middle of the cell.',
      'Chromosomes are fully condensed and aligned at the center, the stage most often used to photograph a karyotype.',
    ], why: 'Metaphase = chromosomes aligned at the metaphase plate; the M checkpoint acts here.' },
    { label: 'Anaphase', contexts: [
      'Sister chromatids separate and are pulled toward opposite poles.',
      'The proteins holding sister chromatids together are cut, and the number of chromosomes in the cell temporarily doubles.',
      'Kinetochore microtubules shorten, dragging V-shaped chromosomes toward the poles while the cell elongates.',
      'Two identical sets of chromosomes move apart toward opposite ends of the cell.',
    ], why: 'Anaphase is when sister chromatids split apart, so each becomes its own chromosome.' },
    { label: 'Telophase and cytokinesis', contexts: [
      'Nuclear envelopes re-form around two sets of chromosomes and a cleavage furrow pinches the cell in two.',
      'In a plant cell, a cell plate forms between two newly formed nuclei.',
      'Chromosomes decondense at the two poles as two new nuclei form.',
      'A ring of actin filaments contracts and divides the cytoplasm between two daughter cells.',
    ], why: 'Telophase rebuilds two nuclei, and cytokinesis divides the cytoplasm (cleavage furrow in animals, cell plate in plants).' },
    { label: 'G0', contexts: [
      'A mature neuron stays alive and active for decades but no longer divides.',
      'A differentiated cell receives no growth signals and leaves the cycle into a nondividing state, though it stays metabolically active.',
      'Liver cells that rarely divide can be stimulated to re-enter the cell cycle after part of the liver is injured.',
      'A cell has exited the cycle from G1 and is carrying out its specialized job without preparing to divide.',
    ], why: 'G0 is a nondividing state outside the cycle; cells there are active but not preparing to divide.' },
  ],
})

// ---------------------------------------------------------------------------
// FACT POOLS
// ---------------------------------------------------------------------------
const signalingPool = pool({
  id: 'bio4-fact-signaling',
  concept: 'cell-signaling',
  stem: 'cell signaling and signal reception',
  truths: [
    'A ligand binds its receptor with specificity, much as a substrate fits an enzyme\'s active site.',
    'Hydrophilic ligands such as peptide hormones usually bind receptors on the plasma membrane surface.',
    'Small nonpolar ligands such as steroid hormones can cross the membrane and bind receptors in the cytoplasm or nucleus.',
    'Ligand binding typically changes the shape (conformation) of the receptor.',
    'A cell responds to a signal only if it has a receptor for that ligand.',
    'Quorum sensing lets bacteria coordinate behavior based on the concentration of signal molecules they release.',
    'In endocrine signaling, hormones travel through the circulatory system to distant target cells.',
    'Gap junctions in animals and plasmodesmata in plants let signals pass directly between adjacent cells.',
    'Ligand-gated ion channels open when a ligand binds, letting specific ions cross the membrane.',
    'The same ligand can cause different responses in different cell types.',
  ],
  falses: [
    'Every signaling molecule must enter the cell to produce a response.',
    'Steroid hormones usually act by binding G protein-coupled receptors on the cell surface.',
    'Every cell in the body responds to every hormone circulating in the blood.',
    'A ligand is chemically converted into a product when it binds its receptor, just as a substrate is.',
    'Local regulators travel through the bloodstream to reach distant targets.',
    'Synaptic signaling relies on hormones carried in the bloodstream.',
    'Quorum sensing occurs only in multicellular eukaryotes.',
    'A receptor will bind any ligand of similar size.',
    'Polar peptide hormones diffuse freely through the phospholipid bilayer to reach intracellular receptors.',
    'Plasmodesmata connect animal cells, while gap junctions connect plant cells.',
    'Ligand binding leaves the receptor\'s shape unchanged; only the ligand changes shape.',
  ],
  why: {
    "Steroid hormones usually act by binding G protein-coupled receptors on the cell surface.": "Steroids are small and nonpolar, so they cross the membrane and bind receptors in the cytoplasm or nucleus.",
    "Every cell in the body responds to every hormone circulating in the blood.": "Only target cells that make the matching receptor respond; every other cell ignores the hormone.",
    "Local regulators travel through the bloodstream to reach distant targets.": "Local (paracrine) regulators diffuse a short distance to nearby cells. Traveling in the blood is endocrine signaling.",
    "Synaptic signaling relies on hormones carried in the bloodstream.": "Synaptic signaling uses neurotransmitters released across a tiny gap onto one target cell; no blood transport is involved.",
    "Quorum sensing occurs only in multicellular eukaryotes.": "Quorum sensing is the classic bacterial example: bacteria sense population density through signal-molecule concentration.",
    "A receptor will bind any ligand of similar size.": "Binding depends on a specific complementary shape and chemistry, not just size.",
    "Polar peptide hormones diffuse freely through the phospholipid bilayer to reach intracellular receptors.": "Polar molecules cannot cross the hydrophobic core of the bilayer, so peptide hormones bind receptors on the cell surface.",
    "Plasmodesmata connect animal cells, while gap junctions connect plant cells.": "Swapped: plasmodesmata cross plant cell walls, and gap junctions link animal cells.",
    "Ligand binding leaves the receptor's shape unchanged; only the ligand changes shape.": "Ligand binding changes the RECEPTOR's shape. That change is what starts transduction.",
    'Every signaling molecule must enter the cell to produce a response.': 'Most signals bind surface receptors and never enter; the receptor relays the message inside through transduction.',
    'A ligand is chemically converted into a product when it binds its receptor, just as a substrate is.': 'Ligand binding is reversible, and the ligand is not chemically changed. Receptors are not enzymes acting on the ligand.',
  },
})

const transductionPool = pool({
  id: 'bio4-fact-transduction',
  concept: 'signal-transduction',
  stem: 'signal transduction pathways',
  truths: [
    'A phosphorylation cascade amplifies a signal because each activated kinase can phosphorylate many substrate molecules.',
    'Protein kinases transfer phosphate groups from ATP to specific proteins, often changing their activity.',
    'Protein phosphatases remove phosphate groups, which helps turn a pathway off.',
    'cAMP is a second messenger that adenylyl cyclase makes from ATP.',
    'A G protein is active when bound to GTP and becomes inactive when it hydrolyzes GTP to GDP.',
    'Second messengers such as cAMP and Ca²⁺ are small, diffuse quickly, and spread the signal through the cytoplasm.',
    'Many signaling pathways end by activating transcription factors that change gene expression.',
    'After binding their ligand, receptor tyrosine kinases pair up and phosphorylate each other.',
    'Having several steps in a pathway gives more points where the response can be amplified and regulated.',
    'Phosphodiesterase converts cAMP to AMP, which helps end a cAMP-dependent response.',
  ],
  falses: [
    'Each step of a phosphorylation cascade activates exactly one molecule of the next, so the signal is never amplified.',
    'A G protein is active when it is bound to GDP.',
    'cAMP is the first messenger that binds the cell-surface receptor.',
    'Protein kinases add phosphate groups to DNA to switch genes on.',
    'Phosphatases add phosphate groups to proteins to keep a pathway active.',
    'Signal transduction pathways always end in gene expression changes and never alter the activity of existing proteins.',
    'Once activated, a signaling pathway stays on permanently because no enzymes reverse its steps.',
    'The ligand itself travels through the cytoplasm and carries out every step of the cascade.',
    'Adenylyl cyclase breaks cAMP down into AMP.',
    'Amplification means the ligand molecule is copied many times inside the cell.',
    'Ca²⁺ cannot act as a second messenger because it is an ion rather than an organic molecule.',
  ],
  why: {
    "Each step of a phosphorylation cascade activates exactly one molecule of the next, so the signal is never amplified.": "Each activated kinase is an enzyme that acts on many substrate molecules, so the signal is amplified at every step.",
    "cAMP is the first messenger that binds the cell-surface receptor.": "The ligand is the first messenger. cAMP is a second messenger made inside the cell after the receptor is activated.",
    "Protein kinases add phosphate groups to DNA to switch genes on.": "Protein kinases phosphorylate PROTEINS. Genes change only indirectly, for example through a phosphorylated transcription factor.",
    "Phosphatases add phosphate groups to proteins to keep a pathway active.": "Phosphatases REMOVE phosphates, which usually switches the pathway off. Kinases add them.",
    "Signal transduction pathways always end in gene expression changes and never alter the activity of existing proteins.": "Many responses change existing proteins directly, such as activating glycogen phosphorylase or opening ion channels.",
    "Once activated, a signaling pathway stays on permanently because no enzymes reverse its steps.": "Phosphatases, GTP hydrolysis, and phosphodiesterase actively switch pathways off so the cell can respond to new signals.",
    "The ligand itself travels through the cytoplasm and carries out every step of the cascade.": "Most ligands never enter the cell; relay proteins and second messengers carry the message inside.",
    "Adenylyl cyclase breaks cAMP down into AMP.": "Adenylyl cyclase MAKES cAMP from ATP. Phosphodiesterase breaks cAMP down to AMP.",
    "Ca²⁺ cannot act as a second messenger because it is an ion rather than an organic molecule.": "Ca²⁺ is a major second messenger; its concentration in the cytosol rises sharply when a signal arrives.",
    'Amplification means the ligand molecule is copied many times inside the cell.': 'Amplification comes from enzymes: each activated relay protein activates many of the next, so one ligand yields many product molecules. The ligand is never copied.',
    'A G protein is active when it is bound to GDP.': 'Backwards: GTP-bound means ON, and hydrolysis to GDP switches it OFF.',
  },
})

const feedbackPool = pool({
  id: 'bio4-fact-feedback',
  concept: 'feedback',
  stem: 'feedback mechanisms',
  truths: [
    'Negative feedback reduces or reverses the original stimulus, returning a variable toward its set point.',
    'Positive feedback amplifies the original change and moves the system further from its starting state.',
    'Most homeostatic mechanisms, such as blood glucose regulation, rely on negative feedback.',
    'A positive feedback loop usually ends when an outside event stops it, such as the birth of a baby.',
    'Oxytocin release during labor, which strengthens contractions that trigger more oxytocin, is positive feedback.',
    'Insulin and glucagon have opposite effects that keep blood glucose within a narrow range.',
    'Blood clotting, in which activated platelets release chemicals that activate more platelets, is positive feedback.',
    'Ethylene released by ripening fruit triggers more ripening and more ethylene release, a positive feedback loop.',
    'In type 1 diabetes, the immune system destroys insulin-producing beta cells, so the loop that lowers blood glucose fails.',
    'Feedback inhibition, in which a pathway\'s end product inhibits an early enzyme, is a form of negative feedback.',
  ],
  falses: [
    'Negative feedback is harmful to the organism, while positive feedback is beneficial.',
    'Positive feedback maintains homeostasis by holding a variable at its set point.',
    'Negative feedback amplifies the original stimulus.',
    'Shivering when body temperature drops is an example of positive feedback.',
    'Insulin raises blood glucose by stimulating the liver to break down glycogen.',
    'Glucagon is released when blood glucose is high.',
    'Labor contractions are controlled by negative feedback that weakens each contraction.',
    'Type 2 diabetes is always caused by the immune system destroying the beta cells.',
    'Positive feedback loops continue forever because nothing can stop them.',
    'A thermostat that turns the heater off when a room warms up is an example of positive feedback.',
    'Ethylene-triggered fruit ripening is an example of negative feedback.',
  ],
  why: {
    "Positive feedback maintains homeostasis by holding a variable at its set point.": "Holding a set point is negative feedback. Positive feedback pushes the variable further from where it started.",
    "Negative feedback amplifies the original stimulus.": "Negative feedback opposes the stimulus. Amplifying it is positive feedback.",
    "Shivering when body temperature drops is an example of positive feedback.": "Shivering makes heat that counteracts the temperature drop, so it is negative feedback.",
    "Glucagon is released when blood glucose is high.": "Glucagon is released when glucose is LOW; it raises blood glucose. Insulin responds to high glucose.",
    "Labor contractions are controlled by negative feedback that weakens each contraction.": "Oxytocin makes each contraction stronger, which releases more oxytocin: positive feedback that ends with birth.",
    "Type 2 diabetes is always caused by the immune system destroying the beta cells.": "That describes type 1 diabetes. Type 2 mainly involves cells responding poorly to insulin.",
    "Positive feedback loops continue forever because nothing can stop them.": "Positive loops end when an outside event breaks the cycle, such as birth or a sealed wound.",
    "A thermostat that turns the heater off when a room warms up is an example of positive feedback.": "Turning the heater off counteracts the warming and returns the room toward its set point, so this is negative feedback.",
    "Ethylene-triggered fruit ripening is an example of negative feedback.": "Ripening fruit releases ethylene, which causes more ripening and more ethylene release. That amplification is positive feedback.",
    'Negative feedback is harmful to the organism, while positive feedback is beneficial.': '"Negative" and "positive" describe direction (oppose vs. amplify the change), not whether the loop is good or bad.',
    'Insulin raises blood glucose by stimulating the liver to break down glycogen.': 'That is glucagon. Insulin lowers blood glucose by promoting uptake and glycogen synthesis.',
  },
})

const cyclePool = pool({
  id: 'bio4-fact-cycle',
  concept: 'cell-cycle-mitosis',
  stem: 'the cell cycle and mitosis',
  truths: [
    'DNA is replicated during the S phase of interphase, not during mitosis.',
    'Mitosis produces two nuclei that are genetically identical to the parent nucleus, barring mutation.',
    'A typical dividing cell spends most of the cell cycle in interphase.',
    'After S phase, each chromosome consists of two sister chromatids joined at a centromere.',
    'During anaphase, sister chromatids separate and move to opposite poles.',
    'Plant cells divide their cytoplasm by building a cell plate, while animal cells form a cleavage furrow.',
    'Cells that leave the cycle and stop dividing, such as most mature nerve cells, are in G₀.',
    'Mitosis functions in growth, tissue repair, and asexual reproduction.',
    'A cell in G2 has twice as much DNA as the same cell in G1.',
    'Spindle microtubules attach to chromosomes at the kinetochores.',
  ],
  falses: [
    'DNA replication occurs during prophase.',
    'Interphase is a resting stage in which the cell is metabolically inactive.',
    'Mitosis halves the chromosome number of the daughter cells.',
    'Homologous chromosomes pair up and cross over during mitosis.',
    'Sister chromatids separate during metaphase.',
    'Cytokinesis is the division of the nucleus.',
    'A cell in G2 has twice as many chromosomes as the same cell in G1.',
    'Cells in G₀ have lost their DNA and can never divide again.',
    'Plant cells divide their cytoplasm by forming a cleavage furrow.',
    'In humans, mitosis produces the gametes.',
    'Daughter cells from mitosis differ genetically because of crossing over.',
  ],
  why: {
    "DNA replication occurs during prophase.": "DNA is replicated in S phase of interphase. By prophase the chromosomes are already duplicated and are condensing.",
    "Mitosis halves the chromosome number of the daughter cells.": "Mitosis keeps the chromosome number the same. Halving happens in meiosis I.",
    "Homologous chromosomes pair up and cross over during mitosis.": "Synapsis and crossing over happen only in prophase I of meiosis.",
    "Sister chromatids separate during metaphase.": "In metaphase the chromosomes line up. Sister chromatids separate in anaphase.",
    "Cytokinesis is the division of the nucleus.": "Cytokinesis divides the cytoplasm. Mitosis is the division of the nucleus.",
    "Cells in G₀ have lost their DNA and can never divide again.": "G₀ cells keep their full genome; some, such as liver cells, can re-enter the cycle when stimulated.",
    "Plant cells divide their cytoplasm by forming a cleavage furrow.": "Plant cells have rigid walls and build a cell plate. Animal cells form a cleavage furrow.",
    "In humans, mitosis produces the gametes.": "Human gametes are made by meiosis, which halves the chromosome number.",
    "Daughter cells from mitosis differ genetically because of crossing over.": "Crossing over is a meiosis event. Mitosis gives genetically identical daughters, barring mutation.",
    'A cell in G2 has twice as many chromosomes as the same cell in G1.': 'G2 has twice the DNA, but chromosomes are counted by centromeres: each replicated chromosome is still ONE chromosome made of two sister chromatids.',
    'Interphase is a resting stage in which the cell is metabolically inactive.': 'Interphase is the busiest stretch: the cell grows, replicates DNA, and makes proteins for division.',
  },
})

const regulationPool = pool({
  id: 'bio4-fact-regulation',
  concept: 'cell-cycle-regulation',
  stem: 'cell cycle regulation, cancer, and apoptosis',
  truths: [
    'Cyclins bind and activate cyclin-dependent kinases (CDKs), which drive the cell into the next phase.',
    'Cyclin levels rise and fall during the cell cycle, while CDK levels stay fairly constant.',
    'MPF, a cyclin–CDK complex, triggers the cell\'s passage from G2 into mitosis.',
    'At the G1 checkpoint the cell checks size, nutrients, growth factors, and DNA damage before committing to S phase.',
    'The M (spindle) checkpoint delays anaphase until all chromosomes are attached to the spindle.',
    'Proto-oncogenes normally promote cell division, and gain-of-function mutations can turn them into oncogenes.',
    'Tumor-suppressor proteins such as p53 normally halt the cycle or trigger apoptosis when DNA is damaged.',
    'Apoptosis is programmed cell death, such as the removal of tissue between developing fingers.',
    'Cancer usually requires several mutations that disrupt normal cell cycle control.',
    'Growth factors are external signals that can stimulate cells to divide.',
  ],
  falses: [
    'CDKs are active on their own at all times, so cyclins are not needed.',
    'Cyclin concentrations stay constant throughout the cell cycle.',
    'Tumor-suppressor genes normally speed up cell division.',
    'Oncogenes are normal genes whose job is to prevent cancer.',
    'Apoptosis is uncontrolled cell death caused only by injury.',
    'A cell that fails the G1 checkpoint goes directly into mitosis without replicating its DNA.',
    'Cancer cells divide only when they receive growth factors, just like normal cells.',
    'A single mutation in any gene always causes cancer.',
    'The M checkpoint checks whether DNA should be replicated before S phase.',
    'Loss of p53 function makes cells more likely to undergo apoptosis after DNA damage.',
    'Cancer cells stop dividing when crowded, showing strong density-dependent inhibition.',
  ],
  why: {
    "CDKs are active on their own at all times, so cyclins are not needed.": "CDKs are active only when bound to a cyclin. Cyclin binding is what times their activity.",
    "Tumor-suppressor genes normally speed up cell division.": "Tumor suppressors are the brakes: they slow division or trigger apoptosis. Proto-oncogenes promote division.",
    "Oncogenes are normal genes whose job is to prevent cancer.": "Oncogenes are mutated, overactive forms of proto-oncogenes that drive division and promote cancer.",
    "Apoptosis is uncontrolled cell death caused only by injury.": "Apoptosis is orderly, signal-driven programmed death. Uncontrolled death from injury is necrosis.",
    "A cell that fails the G1 checkpoint goes directly into mitosis without replicating its DNA.": "A cell that does not pass G1 does not proceed. It may pause, enter G₀, or undergo apoptosis.",
    "Cancer cells divide only when they receive growth factors, just like normal cells.": "Cancer cells often divide without external growth factors, for example because a pathway protein such as Ras is stuck on.",
    "A single mutation in any gene always causes cancer.": "Cancer usually needs several mutations, often in both proto-oncogenes and tumor-suppressor genes. Most mutations are not in cell-cycle genes at all.",
    "The M checkpoint checks whether DNA should be replicated before S phase.": "The M (spindle) checkpoint checks that chromosomes are attached to the spindle before anaphase. The decision to enter S is made at G1.",
    "Cancer cells stop dividing when crowded, showing strong density-dependent inhibition.": "Cancer cells typically LOSE density-dependent inhibition and keep dividing when crowded, piling up into tumors.",
    'Loss of p53 function makes cells more likely to undergo apoptosis after DNA damage.': 'Backwards: p53 is what triggers arrest or apoptosis, so losing it lets damaged cells keep dividing.',
    'Cyclin concentrations stay constant throughout the cell cycle.': 'It is CDK levels that stay roughly constant; cyclins are made and destroyed each cycle, which is what times CDK activity.',
  },
})

export default {
  unitId: 'bio-4',
  generators: [
    cycleCalc,
    mitoticIndex,
    amplification,
    feedback,
    pathwayChange,
    signalType,
    cyclePhase,
    signalingPool,
    transductionPool,
    feedbackPool,
    cyclePool,
    regulationPool,
  ],
}
