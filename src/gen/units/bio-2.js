// bio-2 — Cell Structure and Function. Rival: Latch the Turtle. Stop: The Sandal Shelf.
import { factPool, scenario, fmt } from '../core.js'

// build() keys a question as `genId|prompt|correct`, so a factPool can emit at
// most T+F distinct keys and a scenario at most (total contexts) keys. Count
// those honestly instead of the helpers' distractor-combination totals.
const pool = (cfg) => ({ ...factPool(cfg), space: cfg.truths.length + cfg.falses.length })
const scen = (cfg) => ({ ...scenario(cfg), space: cfg.answers.reduce((s, a) => s + a.contexts.length, 0) })

const R = 0.0831 // L·bar/(mol·K)
const signed = (x, dp = 2) => (x > 0 ? `+${fmt(x, dp)}` : fmt(x, dp))

// ---------------- solute potential ----------------
const SOLUTES = [
  { name: 'sucrose', i: 1 },
  { name: 'glucose', i: 1 },
  { name: 'NaCl', i: 2 },
  { name: 'KCl', i: 2 },
  { name: 'CaCl₂', i: 3 },
  { name: 'MgCl₂', i: 3 },
]
const SOL_CTX = [
  'A beaker on the Sandal Shelf holds',
  'A sports drink being tested in a lab contains',
  'A biology lab group prepares',
  'A rocky-shore tide-pool sample is modeled as',
  'A rainy-day dialysis-tubing lab uses',
  'Latch the Turtle tips over a flask holding',
]

const solutePotential = {
  id: 'bio2-solute-potential',
  concept: 'tonicity-water-potential',
  kind: 'calc',
  // solute (6) × C: 0.05..1.50 step 0.05 (30) × T: 10..40 °C (31) × context (6)
  space: 6 * 30 * 31 * 6,
  make(rng) {
    const s = rng.pick(SOLUTES)
    const C = rng.int(1, 30) * 0.05
    const Tc = rng.int(10, 40)
    const ctx = rng.pick(SOL_CTX)
    const Tk = Tc + 273
    const psi = -s.i * C * R * Tk
    const wrongs = [
      `${fmt(-s.i * C * R * Tc)} bars`, // used °C instead of kelvin
      `${signed(s.i * C * R * Tk)} bars`, // dropped the negative sign
      s.i === 1
        ? `${fmt(-2 * C * R * Tk)} bars` // assumed a covalent solute splits into 2 particles
        : `${fmt(-C * R * Tk)} bars`, // forgot the ionization constant i
    ]
    return {
      prompt: `${ctx} a ${fmt(C, 2)} M ${s.name} solution at ${Tc} °C in an open container. Using Ψs = −iCRT with R = 0.0831 L·bar/(mol·K), what is its solute potential? (${s.name} has i = ${s.i}.)`,
      correct: `${fmt(psi)} bars`,
      wrongs,
      explanation: `Ψs = −(${s.i})(${fmt(C, 2)})(0.0831)(${Tc} + 273 = ${Tk} K) = ${fmt(psi)} bars. Temperature must be in kelvin, and solute potential is always negative or zero because solutes lower water potential.`,
    }
  },
}

// ---------------- water potential & direction ----------------
const CELLS = ['A potato cell', 'An onion epidermal cell', 'An Elodea leaf cell', 'A root hair cell', 'A red beet cell', 'A celery cell', 'A guard cell', 'A carrot cell']
// Count non-tied combos once at load (tiny constant loop) so `space` is honest.
let dirCombos = 0
for (let a = 3; a <= 15; a++) for (let p = 1; p <= 8; p++) for (let o = 1; o <= 15; o++) if (p < a && p - a !== -o) dirCombos++

const waterDirection = {
  id: 'bio2-water-direction',
  concept: 'tonicity-water-potential',
  kind: 'calc',
  // cell Ψs −0.3..−1.5 MPa (13) × Ψp 0.1..0.8 MPa with Ψp < |Ψs| × solution Ψ −0.1..−1.5 MPa (15), ties excluded × cell (8)
  space: dirCombos * CELLS.length,
  make(rng) {
    const a = rng.int(3, 15)
    const p = rng.int(1, Math.min(8, a - 1)) // Ψp < |Ψs|: a turgid cell's Ψ stays negative
    const o = rng.int(1, 15)
    if (p - a === -o) return null // equal Ψ: excluded from space
    const cell = rng.pick(CELLS)
    const psS = -a / 10
    const psP = p / 10
    const out = -o / 10
    const psi = psS + psP
    const dir = (v) => (v > out ? 'water moves out of the cell' : 'water moves into the cell')
    const flip = (v) => (v > out ? 'water moves into the cell' : 'water moves out of the cell')
    const wrongA = psS - psP // subtracted pressure potential
    const wrongB = psS // ignored pressure potential
    const correct = `Ψcell = ${fmt(psi, 1)} MPa; ${dir(psi)}`
    const wrongs = [
      `Ψcell = ${fmt(psi, 1)} MPa; ${flip(psi)}`, // reversed the rule (thought water moves toward higher Ψ)
      `Ψcell = ${fmt(wrongA, 1)} MPa; ${dir(wrongA)}`, // subtracted Ψp instead of adding it
      `Ψcell = ${fmt(wrongB, 1)} MPa; ${dir(wrongB)}`, // ignored Ψp entirely
    ]
    return {
      prompt: `${cell} has a solute potential of ${fmt(psS, 1)} MPa and a pressure potential of ${signed(psP, 1)} MPa. It is placed in an open beaker of solution whose water potential is ${fmt(out, 1)} MPa. What is the cell's water potential, and which way is the net movement of water?`,
      correct,
      wrongs,
      explanation: `Ψ = Ψs + Ψp = ${fmt(psS, 1)} + ${fmt(psP, 1)} = ${fmt(psi, 1)} MPa. Water moves from higher Ψ to lower Ψ, and ${fmt(psi, 1)} is ${psi > out ? 'higher' : 'lower'} than ${fmt(out, 1)}, so ${dir(psi)}. The common trap is subtracting the pressure potential or reversing the direction rule.`,
    }
  },
}

// ---------------- tissue Ψ from the isotonic point ----------------
const TISSUES = ['potato', 'sweet potato', 'red beet', 'carrot', 'apple', 'turnip']
const tissuePsi = {
  id: 'bio2-tissue-psi',
  concept: 'tonicity-water-potential',
  kind: 'calc',
  // X: 0.10..0.60 step 0.01 (51) × T: 15..35 °C (21) × tissue (6)
  space: 51 * 21 * 6,
  make(rng) {
    const X = rng.int(10, 60) / 100
    const Tc = rng.int(15, 35)
    const t = rng.pick(TISSUES)
    const Tk = Tc + 273
    const psi = -1 * X * R * Tk
    return {
      prompt: `Cores of ${t} soaked in a series of sucrose solutions at ${Tc} °C show no net change in mass at ${fmt(X, 2)} M sucrose. Sucrose does not ionize (i = 1), and R = 0.0831 L·bar/(mol·K). Estimate the water potential of the ${t} tissue.`,
      correct: `${fmt(psi)} bars`,
      wrongs: [
        `${fmt(-X * R * Tc)} bars`, // used °C instead of kelvin
        `${signed(-psi)} bars`, // dropped the negative sign
        `${fmt(-2 * X * R * Tk)} bars`, // treated sucrose as if it ionized into 2 particles (i = 2)
      ],
      explanation: `No net mass change means the tissue and the solution have equal water potential. In an open beaker Ψp = 0, so Ψ = Ψs = −(1)(${fmt(X, 2)})(0.0831)(${Tk}) = ${fmt(psi)} bars. Sucrose is covalent, so i = 1; using kelvin is the other must-do.`,
    }
  },
}

// ---------------- percent change in mass ----------------
const MASS_TISSUE = ['potato cores', 'sweet potato cubes', 'decalcified (shell-less) eggs', 'carrot sticks', 'zucchini cubes', 'dialysis bags filled with 0.4 M sucrose']
const GAIN_M = [0.0, 0.05, 0.1]
const LOSS_M = [0.8, 0.9, 1.0, 1.1, 1.2, 1.4]

const percentChange = {
  id: 'bio2-percent-mass',
  concept: 'tonicity-water-potential',
  kind: 'calc',
  // initial mass 2.00..8.00 g (601) × |p| 2..30 % (29) × molarity (3 gain + 6 loss, sign tied to molarity) (9) × sample (6)
  space: 601 * 29 * 9 * 6,
  make(rng) {
    const i0 = rng.int(200, 800) / 100
    const mag = rng.int(2, 30)
    const gain = rng.chance(1 / 3)
    const M = gain ? rng.pick(GAIN_M) : rng.pick(LOSS_M)
    const samp = rng.pick(MASS_TISSUE)
    const f = Math.round(i0 * (1 + (gain ? mag : -mag) / 100) * 100) / 100
    const ch = ((f - i0) / i0) * 100
    const byFinal = ((f - i0) / f) * 100 // divided by final mass
    const sgn = (x) => `${x > 0 ? '+' : ''}${fmt(x, 1)}%`
    const into = 'water moved into the sample'
    const outOf = 'water moved out of the sample'
    const right = ch > 0 ? into : outOf
    const wrong = ch > 0 ? outOf : into
    return {
      prompt: `${samp[0].toUpperCase() + samp.slice(1)} with an initial mass of ${fmt(i0, 2)} g are soaked overnight in ${fmt(M, 2)} M sucrose and then blotted and reweighed at ${fmt(f, 2)} g. What is the percent change in mass, and what does it show?`,
      correct: `${sgn(ch)}; ${right}`,
      wrongs: [
        `${sgn(-ch)}; ${wrong}`, // subtracted final from initial (sign flipped)
        `${sgn(byFinal)}; ${right}`, // divided by the final mass instead of the initial mass
        `${sgn(ch)}; ${wrong}`, // read the sign of the mass change backward
      ],
      explanation: `Percent change = (final − initial) / initial × 100 = (${fmt(f, 2)} − ${fmt(i0, 2)}) / ${fmt(i0, 2)} × 100 = ${sgn(ch)}. ${ch > 0 ? 'A gain means the solution had higher water potential than the sample, so water entered.' : 'A loss means the solution had lower water potential than the sample, so water left.'} Always divide by the INITIAL mass.`,
    }
  },
}

// ---------------- surface area to volume ----------------
const SAV_CTX = ['an amoeba', 'a yeast cell', 'a bacterium', 'an egg cell', 'a cultured liver cell', 'a model cell made of agar', 'a pollen grain', 'a single-celled alga']

const savSingle = {
  id: 'bio2-sav-single',
  concept: 'cell-size-sav',
  kind: 'calc',
  // dimension 1..150 µm (150) × shape (2) × context (8); a few ties are rejected by build()
  space: 150 * 2 * 8 - 3 * 8,
  make(rng) {
    const d = rng.int(1, 150)
    const cube = rng.chance(0.5)
    const ctx = rng.pick(SAV_CTX)
    const v = (x) => `${fmt(x, 3)} µm⁻¹`
    const correct = 6 / d
    const wrongs = cube
      ? [
          v(1 / d), // used one face (s²) as the surface area
          v(d / 6), // inverted the ratio (V:SA)
          v(4 / d), // counted only 4 side faces
        ]
      : [
          v(3 / d), // used the diameter as the radius in 3/r
          v(d / 6), // inverted the ratio (V:SA)
          v(1.5 / d), // used cross-section area πr² instead of 4πr²
        ]
    const shape = cube ? `a cube with sides of ${d} µm` : `a sphere with a diameter of ${d} µm`
    return {
      prompt: `Model ${ctx} as ${shape}. What is its surface-area-to-volume ratio? ${cube ? '(Cube: SA = 6s², V = s³.)' : '(Sphere: SA = 4πr², V = (4/3)πr³.)'}`,
      correct: v(correct),
      wrongs,
      explanation: cube
        ? `SA:V = 6s² / s³ = 6/s = 6/${d} = ${fmt(correct, 3)} µm⁻¹. Using one face, or flipping to V:SA, are the usual slips.`
        : `SA:V = 4πr² / (4/3)πr³ = 3/r, and r = ${d}/2, so 3/${fmt(d / 2, 1)} = ${fmt(correct, 3)} µm⁻¹. Plugging the diameter in as the radius halves the answer.`,
    }
  },
}

const savCompare = {
  id: 'bio2-sav-compare',
  concept: 'cell-size-sav',
  kind: 'calc',
  // pairs a<b from 1..150 (C(150,2) = 11175) × shape (2) × context (8)
  space: 11175 * 2 * 8,
  make(rng) {
    const a = rng.int(1, 149)
    const b = rng.int(a + 1, 150)
    const cube = rng.chance(0.5)
    const ctx = rng.pick(SAV_CTX)
    const r = b / a
    const x = (k) => `${fmt(k, 2)} times`
    const dim = cube ? 'side length' : 'diameter'
    return {
      prompt: `A lab models two cells as ${cube ? 'cubes' : 'spheres'} (think ${ctx}): cell A has a ${dim} of ${a} µm and cell B a ${dim} of ${b} µm. The SA:V ratio of cell A is how many times the SA:V ratio of cell B?`,
      correct: x(r),
      wrongs: [
        x(r * r), // compared surface areas (squared)
        x(r * r * r), // compared volumes (cubed)
        x(1 / r), // inverted the ratio
      ],
      explanation: `For ${cube ? 'cubes SA:V = 6/s' : 'spheres SA:V = 6/d'}, so the ratio is ${b}/${a} = ${fmt(r, 2)}. The smaller cell has the larger SA:V, so it exchanges materials with its surroundings more efficiently per unit of volume. Squaring or cubing compares SA or V alone, not the ratio.`,
    }
  },
}

// ---------------- fact pools ----------------
const organellePool = pool({
  id: 'bio2-organelle-facts',
  concept: 'organelles',
  stem: 'cell structures and organelles',
  truths: [
    'Ribosomes are found in all cells and are made of rRNA and protein.',
    'Prokaryotic cells lack a nucleus and membrane-bound organelles.',
    'Rough ER ribosomes make proteins destined for secretion, membranes, or lysosomes.',
    'Smooth ER synthesizes lipids and detoxifies drugs.',
    'The Golgi complex modifies, sorts, and packages proteins into vesicles.',
    'Lysosomes contain hydrolytic enzymes that work best at acidic pH.',
    'The folded inner mitochondrial membrane (cristae) increases surface area for the electron transport chain.',
    'Thylakoid membranes in chloroplasts hold the light-capturing pigments.',
    'The large central vacuole of plant cells stores water and helps maintain turgor pressure.',
    'The nuclear envelope is a double membrane perforated by pores.',
  ],
  falses: [
    'Prokaryotic cells have mitochondria but no nucleus.',
    'Ribosomes are found only on the rough ER.',
    'The Golgi complex translates mRNA into proteins.',
    'Smooth ER is studded with ribosomes.',
    'Lysosomes produce most of the cell\'s ATP.',
    'Plant cells have chloroplasts instead of mitochondria.',
    'Cristae reduce the inner membrane\'s surface area to slow respiration.',
    'Animal cells have a large central vacuole and a cellulose cell wall.',
    'Proteins made by free cytosolic ribosomes are normally secreted from the cell.',
    'Chloroplasts are found in all eukaryotic cells.',
    'The nucleolus is the site where proteins are translated.',
  ],
  why: {
    "Prokaryotic cells have mitochondria but no nucleus.": "False: prokaryotes have no membrane-bound organelles at all, including mitochondria.",
    "The Golgi complex translates mRNA into proteins.": "False: ribosomes translate mRNA. The Golgi modifies, sorts, and packages proteins that the rough ER has already made.",
    "Smooth ER is studded with ribosomes.": "False: that is rough ER. Smooth ER lacks ribosomes and makes lipids and detoxifies drugs.",
    "Lysosomes produce most of the cell's ATP.": "False: mitochondria make most ATP. Lysosomes digest macromolecules and worn-out organelles.",
    "Cristae reduce the inner membrane's surface area to slow respiration.": "False: the folds INCREASE surface area, giving room for more electron transport chains and ATP synthases.",
    "Animal cells have a large central vacuole and a cellulose cell wall.": "False: those are plant cell features. Animal cells lack a cell wall and a large central vacuole.",
    "Proteins made by free cytosolic ribosomes are normally secreted from the cell.": "False: free ribosomes mostly make proteins that stay in the cytosol; secreted proteins are made on the rough ER.",
    "Chloroplasts are found in all eukaryotic cells.": "False: only plants and algae (and some protists) have chloroplasts; animal and fungal cells do not.",
    "The nucleolus is the site where proteins are translated.": "False: the nucleolus assembles ribosomal subunits. Translation happens at ribosomes in the cytoplasm.",
    'Plant cells have chloroplasts instead of mitochondria.': 'False: plant cells have BOTH. Chloroplasts make sugar; mitochondria break it down to make ATP, day and night.',
    'Ribosomes are found only on the rough ER.': 'False: many ribosomes are free in the cytosol (making proteins that stay there), and prokaryotes have ribosomes with no ER at all.',
  },
})

const membranePool = pool({
  id: 'bio2-membrane-facts',
  concept: 'membrane-structure',
  stem: 'membrane structure and permeability',
  truths: [
    'The plasma membrane is a phospholipid bilayer with hydrophilic heads facing out and hydrophobic tails facing in.',
    'The fluid mosaic model describes proteins embedded in, and able to drift within, a fluid phospholipid bilayer.',
    'Integral (transmembrane) proteins have hydrophobic regions that span the membrane\'s interior.',
    'Peripheral proteins are loosely bound to the membrane surface.',
    'Cholesterol helps regulate membrane fluidity in animal cells as temperature changes.',
    'Small nonpolar molecules such as O₂ and CO₂ cross the bilayer directly.',
    'Ions and large polar molecules need transport proteins to cross the membrane at useful rates.',
    'Glycoproteins and glycolipids on the outer surface take part in cell recognition.',
    'Unsaturated fatty acid tails increase membrane fluidity.',
    'Cell walls of plants (cellulose), fungi (chitin), and bacteria (peptidoglycan) give structural support outside the membrane.',
  ],
  falses: [
    'Phospholipid tails face the watery cytoplasm and the extracellular fluid.',
    'Membrane proteins are locked in fixed positions and never move sideways.',
    'Ions cross the lipid bilayer easily because they are small.',
    'Cholesterol is a key component of bacterial plasma membranes.',
    'Saturated fatty acid tails make membranes more fluid.',
    'The cell wall is as selectively permeable as the plasma membrane.',
    'Integral proteins sit only on the membrane surface, held by weak bonds.',
    'Glucose diffuses through the phospholipid bilayer as quickly as O₂ does.',
    'Carbohydrate chains on membrane proteins face into the cytoplasm.',
    'The membrane is a rigid sheet of protein with a few lipids stuck in it.',
  ],
  why: {
    "Phospholipid tails face the watery cytoplasm and the extracellular fluid.": "False: the hydrophilic heads face the water on both sides; the hydrophobic tails face each other in the middle.",
    "Membrane proteins are locked in fixed positions and never move sideways.": "False: the fluid mosaic model says many proteins drift laterally in the fluid bilayer.",
    "Cholesterol is a key component of bacterial plasma membranes.": "False: cholesterol is characteristic of animal cell membranes; bacteria generally lack it.",
    "Saturated fatty acid tails make membranes more fluid.": "False: straight saturated tails pack tightly and make membranes LESS fluid; kinked unsaturated tails increase fluidity.",
    "Integral proteins sit only on the membrane surface, held by weak bonds.": "False: that describes peripheral proteins. Integral proteins have hydrophobic regions embedded in or spanning the bilayer.",
    "Glucose diffuses through the phospholipid bilayer as quickly as O₂ does.": "False: glucose is large and polar, so it crosses mainly through carrier proteins; small nonpolar O₂ crosses the bilayer directly.",
    "Carbohydrate chains on membrane proteins face into the cytoplasm.": "False: glycoprotein and glycolipid carbohydrate chains face the outside, where they act in cell recognition.",
    "The membrane is a rigid sheet of protein with a few lipids stuck in it.": "False: the membrane is a fluid phospholipid bilayer with proteins embedded in it, not a protein sheet.",
    'Ions cross the lipid bilayer easily because they are small.': 'False: charge, not size, is the problem. The hydrophobic core repels ions, so they need channels or carriers.',
    'The cell wall is as selectively permeable as the plasma membrane.': 'False: the wall is a porous structural layer. Selective permeability is the plasma membrane\'s job.',
  },
})

const transportPool = pool({
  id: 'bio2-transport-facts',
  concept: 'membrane-transport',
  stem: 'membrane transport',
  truths: [
    'Passive transport moves substances down their concentration gradient without directly using ATP.',
    'Facilitated diffusion uses channel or carrier proteins but no ATP.',
    'Active transport moves substances against their concentration gradient and requires energy.',
    'The Na⁺/K⁺ pump moves 3 Na⁺ out and 2 K⁺ in per ATP, helping build the membrane potential.',
    'In cotransport, one solute moving down its gradient powers another solute\'s movement against its gradient.',
    'Endocytosis and exocytosis move large molecules or particles in vesicles and require energy.',
    'The rate of facilitated diffusion levels off at high solute concentration because the transport proteins become saturated.',
    'Aquaporins greatly increase the rate at which water crosses a membrane.',
    'Concentration gradients store potential energy that cells can use to do work.',
  ],
  falses: [
    'Facilitated diffusion requires ATP because a protein is involved.',
    'Active transport moves substances down their concentration gradient.',
    'Once concentrations are equal, molecules stop moving across the membrane entirely.',
    'The Na⁺/K⁺ pump moves 3 K⁺ out and 2 Na⁺ in.',
    'Exocytosis brings large molecules into the cell.',
    'The rate of simple diffusion through the bilayer levels off because the membrane runs out of channels.',
    'Cotransporters hydrolyze ATP directly every time they move a solute.',
    'Channel proteins can move solutes against their concentration gradient.',
    'Phagocytosis is a type of exocytosis.',
    'Passive transport always requires a transport protein.',
  ],
  why: {
    "Active transport moves substances down their concentration gradient.": "False: active transport moves substances AGAINST their gradient, which is why it needs energy.",
    "The Na⁺/K⁺ pump moves 3 K⁺ out and 2 Na⁺ in.": "False: it moves 3 Na⁺ out and 2 K⁺ in per ATP.",
    "Exocytosis brings large molecules into the cell.": "False: exocytosis releases materials out of the cell; endocytosis brings them in.",
    "The rate of simple diffusion through the bilayer levels off because the membrane runs out of channels.": "False: simple diffusion uses no proteins, so its rate keeps rising with the gradient. Saturation is a sign of facilitated diffusion or active transport.",
    "Channel proteins can move solutes against their concentration gradient.": "False: channels only let solutes flow down their gradient. Moving against it needs a pump and energy.",
    "Phagocytosis is a type of exocytosis.": "False: phagocytosis (\"cell eating\") is a type of endocytosis that brings particles in.",
    "Passive transport always requires a transport protein.": "False: simple diffusion is passive and uses no protein; only facilitated diffusion uses one.",
    'Facilitated diffusion requires ATP because a protein is involved.': 'False: the protein only provides a path. Movement is still down the gradient, so no ATP is spent. This is Latch\'s "nothing rides free" mix-up.',
    'Once concentrations are equal, molecules stop moving across the membrane entirely.': 'False: molecules keep moving in both directions; there is just no NET movement at equilibrium.',
    'Cotransporters hydrolyze ATP directly every time they move a solute.': 'False: cotransport is secondary active transport. It uses a gradient built earlier by an ATP-driven pump, not ATP directly.',
  },
})

const waterPotentialPool = pool({
  id: 'bio2-water-potential-facts',
  concept: 'tonicity-water-potential',
  stem: 'osmosis and water potential',
  truths: [
    'Water moves from higher water potential to lower water potential.',
    'Adding solute makes solute potential more negative and lowers water potential.',
    'Pure water at atmospheric pressure has a water potential of 0.',
    'In an open container pressure potential is 0, so water potential equals solute potential.',
    'A hypertonic solution has a higher solute concentration than the cell it surrounds.',
    'Turgor pressure from the cell wall pushing back raises a plant cell\'s pressure potential.',
    'Freshwater protists such as Paramecium use contractile vacuoles to pump out excess water.',
    'Plant cells are usually turgid, their healthiest state, in a hypotonic environment.',
    'When solutes cannot cross and there is no pressure difference, net water movement is toward the side with higher solute concentration.',
  ],
  falses: [
    'Water moves from lower water potential to higher water potential.',
    'Adding solute raises water potential.',
    'Pure water has the most negative water potential possible.',
    'In osmosis, solutes move toward the side with less water.',
    'A hypertonic solution has a lower solute concentration than the cell it surrounds.',
    'Animal cells are healthiest in a hypotonic environment.',
    'Plant cells in distilled water burst just as red blood cells do.',
    'Pressure potential is negative in a turgid plant cell.',
    '1 M NaCl lowers water potential less than 1 M sucrose does.',
    'Water stops crossing the membrane once the solutions are isotonic.',
    'Water always rushes toward the side with less solute.',
  ],
  why: {
    "Water moves from lower water potential to higher water potential.": "False: water moves from HIGHER to LOWER water potential.",
    "Adding solute raises water potential.": "False: solute makes solute potential more negative, which lowers water potential.",
    "Pure water has the most negative water potential possible.": "False: pure water at atmospheric pressure has Ψ = 0, the highest value for an open solution; adding solute lowers it.",
    "In osmosis, solutes move toward the side with less water.": "False: in osmosis it is WATER that moves across the membrane; the solutes are the ones that cannot cross.",
    "A hypertonic solution has a lower solute concentration than the cell it surrounds.": "False: hypertonic means MORE solute than the cell. Hypotonic means less.",
    "Animal cells are healthiest in a hypotonic environment.": "False: animal cells do best in isotonic surroundings; in hypotonic solution water rushes in and they can burst.",
    "Pressure potential is negative in a turgid plant cell.": "False: in a turgid cell the wall pushes back on the contents, so pressure potential is positive.",
    "Water stops crossing the membrane once the solutions are isotonic.": "False: water keeps crossing in both directions; isotonic just means there is no NET movement.",
    'Water always rushes toward the side with less solute.': 'False: this is Latch\'s mix-up. Water moves toward MORE solute (lower water potential) when pressure is equal.',
    '1 M NaCl lowers water potential less than 1 M sucrose does.': 'False: NaCl dissociates into two particles (i = 2), so it lowers solute potential about twice as much as sucrose (i = 1).',
    'Plant cells in distilled water burst just as red blood cells do.': 'False: the cell wall pushes back, building pressure potential until Ψ inside matches Ψ outside, so the cell becomes turgid instead of bursting.',
  },
})

const compartPool = pool({
  id: 'bio2-compartment-facts',
  concept: 'compartmentalization-endosymbiosis',
  stem: 'compartmentalization and the origin of organelles',
  truths: [
    'Membrane-bound compartments let incompatible reactions, such as digestion and synthesis, run at the same time in one cell.',
    'Folded internal membranes increase the surface area available for membrane-bound reactions.',
    'Mitochondria and chloroplasts have their own circular DNA, as bacteria do.',
    'Mitochondria and chloroplasts have double membranes, consistent with having been engulfed by a host cell.',
    'Ribosomes inside mitochondria and chloroplasts resemble bacterial ribosomes more than cytosolic eukaryotic ribosomes.',
    'Mitochondria and chloroplasts divide by a process similar to binary fission.',
    'Endosymbiont theory proposes that mitochondria descended from engulfed aerobic prokaryotes.',
    'Chloroplasts are thought to descend from engulfed photosynthetic prokaryotes similar to cyanobacteria.',
    'Prokaryotes can run specialized reactions on infoldings of their plasma membrane.',
  ],
  falses: [
    'The endoplasmic reticulum builds new mitochondria from scratch whenever a cell needs them.',
    'Mitochondrial DNA is linear and packaged into chromosomes like nuclear DNA.',
    'Endosymbiont theory says the nucleus came from an engulfed bacterium.',
    'Mitochondrial ribosomes are identical to the ribosomes in the eukaryotic cytosol.',
    'Compartmentalization slows reactions by keeping enzymes and their substrates in separate cells.',
    'Prokaryotes cannot carry out any membrane-based reactions because they lack organelles.',
    'Single-membrane organelles such as lysosomes are the main evidence for endosymbiosis.',
    'Mitochondria still contain all the genes they need to live independently outside the host cell.',
    'Only plant cells are compartmentalized by internal membranes.',
    'Mitochondria descended from engulfed photosynthetic bacteria.',
  ],
  why: {
    "The endoplasmic reticulum builds new mitochondria from scratch whenever a cell needs them.": "False: new mitochondria come only from the division of existing mitochondria, as expected for descendants of bacteria.",
    "Mitochondrial DNA is linear and packaged into chromosomes like nuclear DNA.": "False: mitochondrial DNA is circular, like a bacterial chromosome, which is evidence for endosymbiosis.",
    "Endosymbiont theory says the nucleus came from an engulfed bacterium.": "False: endosymbiont theory explains mitochondria and chloroplasts, not the nucleus.",
    "Mitochondrial ribosomes are identical to the ribosomes in the eukaryotic cytosol.": "False: mitochondrial ribosomes resemble bacterial ribosomes, part of the evidence for endosymbiosis.",
    "Compartmentalization slows reactions by keeping enzymes and their substrates in separate cells.": "False: compartments concentrate enzymes and substrates together within one cell and separate incompatible reactions, which makes metabolism more efficient.",
    "Prokaryotes cannot carry out any membrane-based reactions because they lack organelles.": "False: prokaryotes run reactions such as electron transport on their plasma membrane and its infoldings.",
    "Single-membrane organelles such as lysosomes are the main evidence for endosymbiosis.": "False: the evidence comes from the double-membrane organelles, mitochondria and chloroplasts, with their own DNA and ribosomes.",
    "Only plant cells are compartmentalized by internal membranes.": "False: all eukaryotic cells, including animal and fungal cells, have internal membrane-bound compartments.",
    "Mitochondria descended from engulfed photosynthetic bacteria.": "False: mitochondria descended from aerobic (respiring) prokaryotes; chloroplasts came from photosynthetic ones.",
    'Mitochondria still contain all the genes they need to live independently outside the host cell.': 'False: most of their original genes moved to the nucleus over evolutionary time, so mitochondria depend on proteins the host cell makes.',
  },
})

// ---------------- scenarios ----------------
const organelleScenario = scen({
  id: 'bio2-organelle-id',
  concept: 'organelles',
  prompt: (ctx) => `On the Sandal Shelf, Latch tucks one structure inside his shell. Clue: ${ctx} Which structure is it?`,
  answers: [
    {
      label: 'Ribosome',
      contexts: [
        'It translates mRNA into protein inside a bacterium, which has no ER at all.',
        'It is the only structure on this list found in every cell, prokaryote or eukaryote, and is made of rRNA and protein.',
        'It floats free in the cytosol, building enzymes that will stay in the cytosol.',
        'Some antibiotics target the bacterial version because it differs from the one in human cytosol.',
      ],
      why: 'Ribosomes are the protein-synthesis machines in every cell. They are not membrane-bound, so prokaryotes have them too. Rough ER is the trap: it is ribosomes plus a membrane system that only eukaryotes have.',
    },
    {
      label: 'Rough endoplasmic reticulum',
      contexts: [
        'A pancreatic cell exporting insulin has a huge network of these ribosome-studded membranes.',
        'Proteins destined for secretion are threaded into its interior as they are being made.',
        'An antibody-secreting B cell greatly expands this organelle.',
        'It is a ribosome-studded membrane system continuous with the nuclear envelope.',
      ],
      why: 'Rough ER has ribosomes on its surface and makes proteins bound for secretion, membranes, or lysosomes. Smooth ER looks similar but has no ribosomes and makes lipids.',
    },
    {
      label: 'Smooth endoplasmic reticulum',
      contexts: [
        'Liver cells that detoxify alcohol and drugs are packed with it.',
        'Cells in the testes use it to make steroid hormones.',
        'In muscle cells a specialized version stores Ca²⁺ ions.',
        'It is a ribosome-free membrane network that synthesizes phospholipids.',
      ],
      why: 'Smooth ER lacks ribosomes and handles lipid synthesis, detoxification, and calcium storage. The rough ER, with ribosomes, is the protein-making look-alike.',
    },
    {
      label: 'Golgi complex',
      contexts: [
        'It receives vesicles from the ER, adds carbohydrate tags to proteins, and ships them out in new vesicles.',
        'It has a cis face that receives cargo and a trans face that ships it.',
        'A mucus-secreting goblet cell has an unusually large stack of these flattened sacs.',
        'It sorts proteins and tags them for delivery to lysosomes or the plasma membrane.',
      ],
      why: 'The Golgi modifies, sorts, and packages products from the ER: the wrapping counter labeling and shipping parcels. It does not make proteins itself.',
    },
    {
      label: 'Lysosome',
      contexts: [
        'An acidic sac of hydrolytic enzymes digests a bacterium a white blood cell just engulfed.',
        'It breaks down a worn-out mitochondrion during autophagy.',
        'In Tay-Sachs disease one of its hydrolytic enzymes is missing, so lipids build up inside it.',
        'Its membrane pumps H⁺ inward to keep its interior near pH 5.',
      ],
      why: 'Lysosomes are membrane-bound bags of hydrolytic enzymes that work at low pH, digesting food particles, invaders, and worn-out parts (the bin that eats worn-out sandals).',
    },
    {
      label: 'Mitochondrion',
      contexts: [
        'Its inner membrane is folded into cristae that hold the electron transport chain.',
        'Heart muscle cells contain thousands of them to meet constant ATP demand.',
        'It has its own circular DNA and makes most of a cell\'s ATP in aerobic respiration.',
        'Its matrix is where the Krebs cycle runs.',
      ],
      why: 'Mitochondria carry out the Krebs cycle (matrix) and oxidative phosphorylation (inner membrane) and still carry circular DNA from their bacterial ancestors.',
    },
    {
      label: 'Chloroplast',
      contexts: [
        'Its thylakoid membranes, stacked into grana, capture light energy.',
        'Its stroma is where CO₂ is fixed into sugar.',
        'A palisade cell just under a leaf\'s upper surface is packed with them.',
        'It has two envelope membranes plus a third internal membrane system of thylakoids.',
      ],
      why: 'Chloroplasts do photosynthesis: light reactions in the thylakoids, the Calvin cycle in the stroma. Plant cells have mitochondria too, so do not confuse the two.',
    },
    {
      label: 'Nucleus',
      contexts: [
        'It is wrapped in a double membrane with pores and houses the cell\'s chromosomes.',
        'In eukaryotes, transcription happens inside it.',
        'Its nucleolus assembles ribosomal subunits.',
        'Mature mammalian red blood cells lack it, so they cannot make new mRNA.',
      ],
      why: 'The nucleus stores the DNA and is the site of transcription and ribosome subunit assembly (the head attendant\'s ledger room holding the master list).',
    },
    {
      label: 'Central vacuole',
      contexts: [
        'This large water-filled sac presses the cytoplasm against the cell wall, producing turgor.',
        'When a plant wilts, this compartment loses water and shrinks.',
        'In petal cells it stores colorful pigments.',
        'It takes up most of the volume of a mature plant cell and stores water, ions, and waste.',
      ],
      why: 'The plant central vacuole stores water and solutes and keeps the cell turgid. Animal cells do not have one large central vacuole.',
    },
  ],
})

const transportScenario = scen({
  id: 'bio2-transport-type',
  concept: 'membrane-transport',
  prompt: (ctx) => `At the sliding door: ${ctx} Which type of transport is this?`,
  answers: [
    {
      label: 'Simple diffusion',
      contexts: [
        'O₂ crosses into a red blood cell directly through the phospholipid bilayer.',
        'CO₂ leaves a working muscle cell down its gradient, straight through the bilayer.',
        'A steroid hormone slips through the plasma membrane with no protein involved.',
        'A small nonpolar anesthetic dissolves through the lipid bilayer down its gradient.',
      ],
      why: 'Small nonpolar molecules pass straight through the hydrophobic core down their gradient, with no protein and no ATP.',
    },
    {
      label: 'Facilitated diffusion',
      contexts: [
        'Glucose enters a red blood cell down its gradient through a carrier protein, with no ATP spent.',
        'K⁺ leaks out of a neuron through an open channel, down its gradient.',
        'Water rushes through aquaporins in a kidney cell.',
        'Na⁺ floods into a neuron through voltage-gated channels when they open.',
      ],
      why: 'A channel or carrier protein provides the path, but the movement is down the gradient, so no energy is spent. The trap is assuming any protein means ATP.',
    },
    {
      label: 'Primary active transport',
      contexts: [
        'The Na⁺/K⁺ pump hydrolyzes ATP to move 3 Na⁺ out and 2 K⁺ in.',
        'A plant root cell uses ATP to pump H⁺ out of the cell.',
        'An ATP-powered pump moves Ca²⁺ into the muscle cell\'s internal storage against its gradient.',
        'An ATP-driven pump loads H⁺ into a lysosome to keep it acidic.',
      ],
      why: 'Primary active transport uses ATP directly to drive a pump that moves a solute against its gradient.',
    },
    {
      label: 'Secondary active transport (cotransport)',
      contexts: [
        'A sucrose–H⁺ cotransporter loads sucrose into a phloem cell against its gradient as H⁺ flows back in.',
        'Intestinal cells use Na⁺ flowing down its gradient to pull glucose in against glucose\'s gradient.',
        'A transporter spends no ATP itself but depends on a gradient that an ATP-powered pump built.',
        'Root cells take up nitrate against its gradient by coupling it to H⁺ flowing in.',
      ],
      why: 'Cotransport couples one solute\'s downhill flow to another\'s uphill movement; the ATP was spent earlier, building the first gradient.',
    },
    {
      label: 'Endocytosis',
      contexts: [
        'A macrophage wraps its membrane around a bacterium and engulfs it.',
        'LDL particles bind receptors and are pulled in through coated pits.',
        'A cell gulps droplets of extracellular fluid in small vesicles.',
        'The membrane folds inward to form a vesicle carrying large molecules into the cell.',
      ],
      why: 'Endocytosis (phagocytosis, pinocytosis, receptor-mediated) brings large materials IN by pinching off vesicles from the plasma membrane, which takes energy.',
    },
    {
      label: 'Exocytosis',
      contexts: [
        'A nerve terminal releases neurotransmitter from vesicles into the synapse.',
        'Pancreatic cells release insulin when vesicles fuse with the plasma membrane.',
        'A plant cell sends wall polysaccharides out by vesicle fusion.',
        'A goblet cell releases mucus from vesicles at its surface.',
      ],
      why: 'Exocytosis moves material OUT as vesicles fuse with the plasma membrane. Endocytosis is the mirror image.',
    },
  ],
})

const tonicityScenario = scen({
  id: 'bio2-tonicity-outcome',
  concept: 'tonicity-water-potential',
  prompt: (ctx) => `Latch runs a bathhouse osmosis test: ${ctx} What is the most likely result?`,
  answers: [
    {
      label: 'The cell swells and bursts (lysis)',
      contexts: [
        'A red blood cell is dropped into distilled water.',
        'An animal cell is placed in a solution with a much lower solute concentration than its cytoplasm.',
        'A human cheek cell is placed in pure water.',
        'A red blood cell is put into a solution with a much higher water potential than its cytoplasm.',
      ],
      why: 'In a hypotonic solution water flows in, and with no cell wall to push back, an animal cell can burst.',
    },
    {
      label: 'The cell shrivels (crenation)',
      contexts: [
        'A red blood cell is placed in concentrated salt water.',
        'An animal cell\'s surrounding fluid has a lower water potential than its cytoplasm.',
        'A red blood cell is dropped into seawater.',
        'A frog\'s red blood cells are placed in a strongly hypertonic saline solution.',
      ],
      why: 'In a hypertonic solution water leaves an animal cell (toward lower Ψ), and the cell shrinks.',
    },
    {
      label: 'The plant cell becomes turgid',
      contexts: [
        'An Elodea leaf cell is placed in distilled water.',
        'A wilted lettuce leaf is soaked in fresh tap water and crisps up.',
        'In a hypotonic solution, a plant cell\'s vacuole presses the membrane firmly against the wall.',
        'A root hair cell sits in soil soaked by fresh rainwater.',
      ],
      why: 'Water flows into the plant cell, and the wall pushes back, raising pressure potential until net flow stops. The cell is firm, not burst.',
    },
    {
      label: 'The plant cell plasmolyzes',
      contexts: [
        'An onion epidermal cell is placed in concentrated salt solution, and its membrane pulls away from the wall.',
        'A plant cell is placed in a strongly hypertonic solution.',
        'Celery stalks soaked in salty brine go limp as their membranes pull away from their walls.',
        'An Elodea leaf is placed in 1 M NaCl.',
      ],
      why: 'Water leaves the plant cell for the lower-Ψ solution, the vacuole shrinks, and the membrane pulls away from the wall.',
    },
    {
      label: 'No net movement of water',
      contexts: [
        'A red blood cell is placed in an isotonic saline solution.',
        'An animal cell\'s cytoplasm and the surrounding solution have equal water potential.',
        'A cell sits in a solution with exactly the same total solute concentration as its cytoplasm (and solutes cannot cross).',
        'Potato cores sit in the sucrose concentration at which their mass does not change.',
      ],
      why: 'With equal water potentials, water molecules still cross both ways, but there is no NET movement.',
    },
  ],
})

export default {
  unitId: 'bio-2',
  generators: [
    solutePotential,
    waterDirection,
    tissuePsi,
    percentChange,
    savSingle,
    savCompare,
    organellePool,
    membranePool,
    transportPool,
    waterPotentialPool,
    compartPool,
    organelleScenario,
    transportScenario,
    tonicityScenario,
  ],
}
