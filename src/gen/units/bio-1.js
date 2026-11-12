// bio-1 — Chemistry of Life. The Hydrogen-Bond Golem, The Players' Tunnel.
import { factPool, scenario, fmt } from '../core.js'

// build() keys a question as `genId|prompt|correct`, so a factPool can emit at
// most T+F distinct keys and a scenario at most (total contexts) keys. Count
// those honestly instead of the helpers' distractor-combination totals.
const pool = (cfg) => ({ ...factPool(cfg), space: cfg.truths.length + cfg.falses.length })
const scen = (cfg) => ({ ...scenario(cfg), space: cfg.answers.reduce((s, a) => s + a.contexts.length, 0) })

const LABS = [
  'A biochemistry lab at a Seattle university',
  'A student team prepping for the Blue Friday science fair',
  'A food-science group at a Puget Sound startup',
  'A lab working the night before a home game',
  'A research group on the waterfront',
  'A pair of students in a rainy-day AP lab',
]

// Homopolymers built from one repeated monomer (free-monomer molar masses, g/mol, rounded).
const MONOMERS = [
  { name: 'glucose', mass: 180, bond: 'glycosidic', poly: 'a linear glucose chain (like amylose)' },
  { name: 'N-acetylglucosamine', mass: 221, bond: 'glycosidic', poly: 'a chitin chain' },
  { name: 'glycine', mass: 75, bond: 'peptide', poly: 'polyglycine' },
  { name: 'alanine', mass: 89, bond: 'peptide', poly: 'polyalanine' },
  { name: 'serine', mass: 105, bond: 'peptide', poly: 'polyserine' },
  { name: 'valine', mass: 117, bond: 'peptide', poly: 'polyvaline' },
  { name: 'leucine', mass: 131, bond: 'peptide', poly: 'polyleucine' },
  { name: 'lysine', mass: 146, bond: 'peptide', poly: 'polylysine' },
  { name: 'glutamate', mass: 147, bond: 'peptide', poly: 'polyglutamate' },
  { name: 'phenylalanine', mass: 165, bond: 'peptide', poly: 'polyphenylalanine' },
]

const polymerMass = {
  id: 'bio1-polymer-mass',
  concept: 'dehydration-hydrolysis',
  kind: 'calc',
  // n: 3..300 (298) × monomer (10) × ask (3) × lab context (6)
  space: 298 * 10 * 3 * 6,
  make(rng) {
    const n = rng.int(3, 300)
    const m = rng.pick(MONOMERS)
    const lab = rng.pick(LABS)
    const ask = rng.int(0, 2)
    if (ask === 0) {
      const correct = n * m.mass - 18 * (n - 1)
      return {
        prompt: `${lab} links ${n} ${m.name} monomers (${m.mass} g/mol each) by dehydration synthesis into ${m.poly}, a single unbranched chain held by ${m.bond} bonds. Water is 18 g/mol. What is the molar mass of the polymer?`,
        correct: `${correct} g/mol`,
        wrongs: [
          `${n * m.mass} g/mol`, // forgot that water leaves at each bond
          `${n * m.mass - 18 * n} g/mol`, // removed one water per monomer instead of per bond
          `${n * m.mass + 18 * (n - 1)} g/mol`, // added water instead of removing it
        ],
        explanation: `${n} monomers in one chain form ${n - 1} ${m.bond} bonds, and each bond releases one H₂O: ${n}×${m.mass} − ${n - 1}×18 = ${correct}. The trap is subtracting a water per monomer; the chain has one fewer bond than it has monomers.`,
      }
    }
    const hydro = ask === 2
    const verb = hydro
      ? `${lab} completely hydrolyzes ${m.poly}, an unbranched chain of ${n} ${m.name} monomers, back into free monomers. How many water molecules are consumed?`
      : `${lab} builds ${m.poly}, an unbranched chain of ${n} ${m.name} monomers, by dehydration synthesis. How many water molecules are released?`
    return {
      prompt: verb,
      correct: String(n - 1),
      wrongs: [
        String(n), // one water per monomer instead of per bond
        String(n - 2), // subtracted both chain ends
        String(2 * (n - 1)), // counted two waters per bond
      ],
      explanation: `A linear chain of ${n} monomers has ${n - 1} ${m.bond} bonds; each bond ${hydro ? 'takes one H₂O to break (hydrolysis)' : 'releases one H₂O when it forms (dehydration synthesis)'}, so the answer is ${n - 1}. The classic trap is counting monomers (${n}) instead of bonds.`,
    }
  },
}

const DNA_CTX = [
  'a PCR primer region designed by a Seattle biotech',
  'a forensic sample from a crime lab',
  'a gene fragment from Puget Sound salmon',
  'a synthetic DNA barcode printed for a lab',
  'a plasmid insert cloned by a student team',
  'a stretch of orca mitochondrial DNA',
  'a Douglas-fir gene fragment',
  'a bacterial gene isolated from Lake Washington mud',
]

const hBonds = {
  id: 'bio1-dna-hbonds',
  concept: 'nucleic-acids',
  kind: 'calc',
  // a: 4..300 (297) × g: 4..300 with g ≠ a (296) × context (8) × phrasing (2)
  space: 297 * 296 * 8 * 2,
  make(rng) {
    const a = rng.int(4, 300)
    let g = rng.int(4, 299)
    if (g >= a) g += 1 // g ≠ a by construction, so swapped weights never tie
    const ctx = rng.pick(DNA_CTX)
    const prompt = rng.chance(0.5)
      ? `A double-stranded DNA segment from ${ctx} contains ${a} A–T base pairs and ${g} G–C base pairs. How many hydrogen bonds hold the two strands together?`
      : `A double-stranded DNA segment from ${ctx} is ${a + g} base pairs long, and ${g} of those base pairs are G–C. How many hydrogen bonds hold the two strands together?`
    return {
      prompt,
      correct: String(2 * a + 3 * g),
      wrongs: [
        String(3 * a + 2 * g), // swapped: 3 for A–T, 2 for G–C
        String(2 * (a + g)), // used 2 for every pair
        String(3 * (a + g)), // used 3 for every pair
      ],
      explanation: `A–T pairs share 2 hydrogen bonds and G–C pairs share 3: 2×${a} + 3×${g} = ${2 * a + 3 * g}. Swapping the 2 and 3 is the top trap. More G–C means more hydrogen bonds, so more heat is needed to separate the strands.`,
    }
  },
}

const ORGS = ['a Pacific salmon', 'a Douglas fir', 'baker\'s yeast', 'E. coli', 'a sea star', 'a gray wolf', 'a sword fern', 'a Dungeness crab', 'a red-tailed hawk', 'an orca', 'a banana slug', 'a chanterelle mushroom']
const BASES = ['A', 'T', 'G', 'C']
const PARTNER = { A: 'T', T: 'A', G: 'C', C: 'G' }
const BASE_NAME = { A: 'adenine (A)', T: 'thymine (T)', G: 'guanine (G)', C: 'cytosine (C)' }

const chargaff = {
  id: 'bio1-chargaff',
  concept: 'nucleic-acids',
  kind: 'calc',
  // p: 10.0..39.5 step 0.5 minus 25.0 (59) × given base (4) × asked base (3) × organism (12)
  space: 59 * 4 * 3 * 12,
  make(rng) {
    let k = rng.int(0, 58) // 59 values of p, skipping 25.0 (all bases equal) and 40.0 (two wrongs tie)
    if (k >= 30) k += 1
    const p = 10 + k * 0.5
    const given = rng.pick(BASES)
    const asked = rng.pick(BASES.filter((b) => b !== given))
    const org = rng.pick(ORGS)
    const isPartner = PARTNER[given] === asked
    const P = (x) => `${fmt(x, 1)}%`
    const correct = isPartner ? p : 50 - p
    const wrongs = isPartner
      ? [
          P(50 - p), // treated the partner base as a non-partner
          P(100 - p), // subtracted from 100 and forgot the other three bases
          P((100 - p) / 3), // split the remainder evenly among the other three bases
        ]
      : [
          P(p), // paired the given base with the wrong partner
          P(100 - 2 * p), // gave the combined total of the other base pair, not one base
          P((100 - p) / 3), // split the remainder evenly among the other three bases
        ]
    return {
      prompt: `In the double-stranded DNA of ${org}, ${BASE_NAME[given]} makes up ${P(p)} of the bases. What percentage of the bases are ${BASE_NAME[asked]}?`,
      correct: P(correct),
      wrongs,
      explanation: `Chargaff's rule: in double-stranded DNA, ${given} = ${PARTNER[given]} = ${P(p)}, so that pair is ${P(2 * p)} and the other pair splits the remaining ${P(100 - 2 * p)}, ${P(50 - p)} each. ${isPartner ? `${asked} pairs with ${given}, so it matches exactly.` : `${asked} is not ${given}'s partner, so it gets half of what is left.`} Splitting the rest three ways ignores base pairing.`,
    }
  },
}

const PROT_CTX = [
  'A blood-transport protein',
  'A muscle protein studied by a sports-medicine lab',
  'An enzyme complex from a salmon liver',
  'A channel protein from a nerve cell',
]

const peptideBonds = {
  id: 'bio1-peptide-bonds',
  concept: 'protein-structure',
  kind: 'calc',
  // n: 60..1200 (1141) × k: 2..6 (5) × context (4) × ask (2)
  space: 1141 * 5 * 4 * 2,
  make(rng) {
    const n = rng.int(60, 1200)
    const k = rng.int(2, 6)
    const ctx = rng.pick(PROT_CTX)
    const water = rng.chance(0.5)
    return {
      prompt: `${ctx} has quaternary structure: ${k} separate polypeptide chains containing ${n} amino acids in total. How many ${water ? 'water molecules were released by dehydration synthesis while the chains were built' : 'peptide bonds does the protein contain'}?`,
      correct: String(n - k),
      wrongs: [
        String(n - 1), // treated the protein as one continuous chain
        String(n), // counted amino acids instead of bonds
        String(n + k), // added one per chain instead of subtracting
      ],
      explanation: `Each chain of m amino acids has m − 1 peptide bonds, so ${k} chains lose one bond each: ${n} − ${k} = ${n - k}${water ? ', and each bond released one water' : ''}. The subunits of a quaternary protein are held together by R-group interactions, not peptide bonds, so n − 1 is the trap.`,
    }
  },
}

// ---------------- fact pools ----------------
const waterPool = pool({
  id: 'bio1-water-facts',
  concept: 'water-hydrogen-bonding',
  stem: 'water and hydrogen bonding',
  truths: [
    'A hydrogen bond forms between the partially positive hydrogen of one water molecule and the partially negative oxygen of a neighboring molecule.',
    'Each water molecule can hydrogen-bond with up to four neighbors.',
    'Water is polar because oxygen is more electronegative than hydrogen and the molecule is bent.',
    'Cohesion and surface tension result from hydrogen bonds among water molecules.',
    'Adhesion is the attraction of water to other polar or charged surfaces, such as the walls of xylem.',
    'Water\'s high specific heat lets large bodies of water moderate the temperature of nearby land.',
    'Evaporative cooling works because the fastest-moving molecules are the ones that escape as gas.',
    'Ice is less dense than liquid water because hydrogen bonds hold the molecules in a spread-out lattice.',
    'Ions and polar molecules dissolve in water because water molecules surround them in hydration shells.',
    'Nonpolar molecules such as oils do not dissolve well in water because they cannot form hydrogen bonds or ionic attractions with it.',
  ],
  falses: [
    'Hydrogen bonds hold the two hydrogen atoms to the oxygen within a single water molecule.',
    'Water is polar because hydrogen is more electronegative than oxygen.',
    'A single hydrogen bond is stronger than a covalent bond.',
    'Water has a low specific heat, so its temperature changes quickly when heat is added.',
    'Ice floats because it contains trapped air bubbles.',
    'Cohesion is the attraction of water molecules to a different substance, such as glass.',
    'Nonpolar molecules like oil dissolve easily because water is the universal solvent.',
    'Water molecules are linear, and that straight shape is what makes them polar.',
    'Evaporation warms the liquid left behind because the slowest molecules escape first.',
    'Hydrogen bonds in liquid water are permanent: they form once and never break.',
    'Water\'s high heat of vaporization means very little energy is needed to evaporate it.',
    'Ice is denser than liquid water, so lakes freeze from the bottom up.',
  ],
  why: {
    "Water is polar because hydrogen is more electronegative than oxygen.": "False: oxygen is the more electronegative atom, so it pulls the shared electrons and carries the partial negative charge.",
    "A single hydrogen bond is stronger than a covalent bond.": "False: one hydrogen bond is much weaker than a covalent bond. Water's strength comes from huge numbers of hydrogen bonds acting together.",
    "Water has a low specific heat, so its temperature changes quickly when heat is added.": "False: water has a high specific heat, because heat must first break hydrogen bonds before molecules speed up. That is why oceans moderate climate.",
    "Ice floats because it contains trapped air bubbles.": "False: ice floats because stable hydrogen bonds lock molecules into an open lattice that is less dense than liquid water.",
    "Cohesion is the attraction of water molecules to a different substance, such as glass.": "False: that is adhesion. Cohesion is water sticking to other water molecules.",
    "Water molecules are linear, and that straight shape is what makes them polar.": "False: water is bent. If it were linear, the two O–H dipoles would cancel and the molecule would be nonpolar.",
    "Hydrogen bonds in liquid water are permanent: they form once and never break.": "False: in liquid water hydrogen bonds constantly break and re-form; only in ice are they held in a stable lattice.",
    "Water's high heat of vaporization means very little energy is needed to evaporate it.": "False: a HIGH heat of vaporization means a LOT of energy is needed, which is why evaporation (sweating) cools so well.",
    "Ice is denser than liquid water, so lakes freeze from the bottom up.": "False: ice is less dense, so it floats and lakes freeze from the top down, insulating the water below.",
    'Hydrogen bonds hold the two hydrogen atoms to the oxygen within a single water molecule.': 'False: the O–H bonds inside one water molecule are polar covalent bonds. Hydrogen bonds are the weaker attractions BETWEEN neighboring molecules, which is the Golem\'s favorite lie.',
    'Nonpolar molecules like oil dissolve easily because water is the universal solvent.': 'False: "universal solvent" is an exaggeration. Water dissolves ions and polar molecules; nonpolar molecules are hydrophobic and separate out.',
    'Evaporation warms the liquid left behind because the slowest molecules escape first.': 'False: the highest-energy molecules escape, so the average kinetic energy of what remains drops. That is evaporative cooling.',
  },
})

const elementPool = pool({
  id: 'bio1-element-facts',
  concept: 'elements-of-life',
  stem: 'the elements in biological molecules',
  truths: [
    'Common carbohydrates such as glucose, starch, and cellulose are made only of carbon, hydrogen, and oxygen.',
    'Nitrogen is found in both proteins (amino groups) and nucleic acids (nitrogenous bases).',
    'Phosphorus is found in nucleic acids, ATP, and phospholipids.',
    'Sulfur appears in proteins in the amino acids cysteine and methionine.',
    'Organisms must take in nitrogen to build amino acids and nucleotides.',
    'Carbon can form four covalent bonds, which lets it build chains, branches, and rings.',
    'Triglycerides contain carbon, hydrogen, and oxygen but no phosphorus.',
    'Plants obtain the carbon in their sugars from atmospheric CO₂.',
    'Atoms in biological molecules cycle between organisms and the environment.',
  ],
  falses: [
    'DNA contains sulfur but no phosphorus.',
    'Proteins, not nucleic acids, have a phosphate backbone.',
    'Every carbohydrate contains nitrogen.',
    'Fatty acids are a cell\'s main source of nitrogen.',
    'Carbon can form only two covalent bonds, so it makes only straight chains.',
    'Plants get the carbon in their sugars mainly from the soil through their roots.',
    'Radioactive sulfur labels DNA more strongly than it labels proteins.',
    'Nitrogen is found in carbohydrates and fats but not in proteins.',
    'Most amino acids contain phosphorus in their R groups.',
    'Animals fix nitrogen gas from the air directly into their amino acids.',
    'Triglycerides store the phosphorus a cell uses to build DNA.',
  ],
  why: {
    "DNA contains sulfur but no phosphorus.": "False: it is the reverse. DNA has phosphorus in its sugar-phosphate backbone and no sulfur.",
    "Proteins, not nucleic acids, have a phosphate backbone.": "False: nucleic acids have the sugar-phosphate backbone. A protein backbone is a chain of amino acids linked by peptide bonds.",
    "Every carbohydrate contains nitrogen.": "False: common carbohydrates such as glucose, starch, and cellulose contain only C, H, and O.",
    "Fatty acids are a cell's main source of nitrogen.": "False: fatty acids are hydrocarbon chains with a carboxyl group and contain no nitrogen. Nitrogen is in amino acids and nucleotides.",
    "Carbon can form only two covalent bonds, so it makes only straight chains.": "False: carbon forms four covalent bonds, which is why it can build chains, branches, and rings.",
    "Nitrogen is found in carbohydrates and fats but not in proteins.": "False: every amino acid has an amino group containing nitrogen, while typical carbohydrates and fats lack it.",
    "Most amino acids contain phosphorus in their R groups.": "False: amino acids are built from C, H, O, N (and S in two of them). Phosphorus is the signature of nucleic acids, ATP, and phospholipids.",
    "Animals fix nitrogen gas from the air directly into their amino acids.": "False: only certain prokaryotes can fix N₂. Animals get nitrogen by eating proteins and nucleic acids.",
    "Triglycerides store the phosphorus a cell uses to build DNA.": "False: triglycerides contain only C, H, and O. They store energy, not phosphorus.",
    'Plants get the carbon in their sugars mainly from the soil through their roots.': 'False: the carbon comes from CO₂ fixed in the Calvin cycle. Roots supply water and minerals such as nitrogen and phosphorus, not the carbon skeleton.',
    'Radioactive sulfur labels DNA more strongly than it labels proteins.': 'False: DNA has no sulfur. Sulfur is in cysteine and methionine, which is why ³⁵S labels protein and ³²P labels DNA.',
  },
})

const carbLipidPool = pool({
  id: 'bio1-carb-lipid-facts',
  concept: 'carbs-lipids',
  stem: 'carbohydrates and lipids',
  truths: [
    'Starch and glycogen are energy-storage polysaccharides built from α-glucose.',
    'Cellulose is built from β-glucose, and its straight chains hydrogen-bond into strong fibers.',
    'Most animals cannot digest cellulose on their own because their enzymes do not break its β-glycosidic linkages.',
    'A triglyceride is glycerol joined to three fatty acids by ester linkages.',
    'Unsaturated fatty acids have at least one C=C double bond, which can kink the chain.',
    'Phospholipids are amphipathic: a hydrophilic phosphate head and hydrophobic fatty acid tails.',
    'Steroids such as cholesterol are lipids built from four fused carbon rings.',
    'Lipids are grouped together because they are hydrophobic, not because they share a monomer.',
    'Chitin is a structural polysaccharide in arthropod exoskeletons and fungal cell walls.',
  ],
  falses: [
    'Triglycerides are polymers made of many repeating fatty acid monomers.',
    'Starch is made of glucose, but cellulose is made of fructose.',
    'Saturated fatty acids contain many C=C double bonds.',
    'Unsaturated fats are usually solid at room temperature because their kinked tails pack tightly.',
    'Phospholipid tails are hydrophilic and face the watery environment.',
    'Cholesterol is a carbohydrate that stores energy in animal cells.',
    'Glycogen is the main structural polysaccharide of plant cell walls.',
    'Fats store less energy per gram than carbohydrates.',
    'All lipids are built from the same monomer, the fatty acid.',
    'Sucrose is a polysaccharide made of hundreds of glucose units.',
    'Plants store glucose mainly as glycogen.',
  ],
  why: {
    "Starch is made of glucose, but cellulose is made of fructose.": "False: both are glucose polymers. Starch uses α-linkages and cellulose uses β-linkages, which changes their shape and function.",
    "Saturated fatty acids contain many C=C double bonds.": "False: saturated means \"saturated with hydrogen\": no C=C double bonds. Unsaturated fatty acids have them.",
    "Phospholipid tails are hydrophilic and face the watery environment.": "False: the fatty acid tails are hydrophobic and face each other inside the bilayer; the phosphate heads face the water.",
    "Cholesterol is a carbohydrate that stores energy in animal cells.": "False: cholesterol is a steroid lipid (four fused rings) used in membranes and as a hormone precursor, not an energy store.",
    "Glycogen is the main structural polysaccharide of plant cell walls.": "False: cellulose builds plant cell walls. Glycogen is the animal energy-storage polysaccharide.",
    "Fats store less energy per gram than carbohydrates.": "False: fats store roughly twice as much energy per gram because of their many C–H bonds.",
    "All lipids are built from the same monomer, the fatty acid.": "False: lipids are grouped by being hydrophobic. Steroids, for example, have no fatty acids at all.",
    "Sucrose is a polysaccharide made of hundreds of glucose units.": "False: sucrose is a disaccharide of one glucose and one fructose.",
    "Plants store glucose mainly as glycogen.": "False: plants store glucose as starch; glycogen is the animal (and fungal) storage form.",
    'Triglycerides are polymers made of many repeating fatty acid monomers.': 'False: a triglyceride is one glycerol plus exactly three fatty acids. Lipids are not true polymers.',
    'Unsaturated fats are usually solid at room temperature because their kinked tails pack tightly.': 'False: kinks keep unsaturated tails from packing, so those fats are usually liquid (oils). Straight saturated tails pack tightly and are solid.',
  },
})

const proteinPool = pool({
  id: 'bio1-protein-facts',
  concept: 'protein-structure',
  stem: 'protein structure',
  truths: [
    'Primary structure is the sequence of amino acids, held together by peptide bonds.',
    'α-helices and β-pleated sheets are stabilized by hydrogen bonds between backbone atoms.',
    'Tertiary structure comes from R-group interactions, including hydrophobic interactions, ionic bonds, hydrogen bonds, and disulfide bridges.',
    'Only proteins made of two or more polypeptide chains have quaternary structure.',
    'An amino acid\'s R group determines whether it is nonpolar, polar, or charged.',
    'Denaturation by heat or extreme pH changes a protein\'s shape without breaking its peptide bonds.',
    'Changing one amino acid can change a protein\'s folding and function, as in sickle cell hemoglobin.',
    'A polypeptide has directionality, with an amino (N) terminus and a carboxyl (C) terminus.',
    'In a water-soluble protein, nonpolar R groups tend to cluster in the interior, away from water.',
  ],
  falses: [
    'Secondary structure is determined mainly by interactions between R groups.',
    'Denaturing a protein with heat breaks its peptide bonds and scrambles its amino acid sequence.',
    'Every protein has quaternary structure.',
    'Peptide bonds form between the R groups of neighboring amino acids.',
    'All amino acids share the same R group and differ only in their amino group.',
    'Disulfide bridges form between methionine residues.',
    'Nonpolar R groups usually face the outside of a water-soluble protein to contact water.',
    'As long as the amino acid sequence is unchanged, a protein keeps its function no matter what happens to its shape.',
    'Peptide bonds form by hydrolysis, which adds a water molecule.',
    'Changing a single amino acid can never alter a protein\'s function.',
    'Proteins are built from only four kinds of amino acids.',
  ],
  why: {
    "Every protein has quaternary structure.": "False: quaternary structure exists only when two or more polypeptide chains associate. Single-chain proteins stop at tertiary.",
    "Peptide bonds form between the R groups of neighboring amino acids.": "False: a peptide bond links the carboxyl group of one amino acid to the amino group of the next, along the backbone.",
    "All amino acids share the same R group and differ only in their amino group.": "False: all amino acids share the same backbone (amino group, carboxyl group); the R group is what differs.",
    "Nonpolar R groups usually face the outside of a water-soluble protein to contact water.": "False: hydrophobic R groups cluster in the interior, away from water; polar and charged R groups face outward.",
    "As long as the amino acid sequence is unchanged, a protein keeps its function no matter what happens to its shape.": "False: function depends on 3-D shape. A denatured protein with an intact sequence still loses function.",
    "Peptide bonds form by hydrolysis, which adds a water molecule.": "False: peptide bonds form by dehydration synthesis, which releases water. Hydrolysis breaks them.",
    "Changing a single amino acid can never alter a protein's function.": "False: one substitution can change folding and function, as in sickle cell hemoglobin.",
    "Proteins are built from only four kinds of amino acids.": "False: proteins are built from 20 kinds of amino acids. Four is the number of DNA bases.",
    'Denaturing a protein with heat breaks its peptide bonds and scrambles its amino acid sequence.': 'False: heat disrupts the weak interactions that hold the 3-D shape. The covalent peptide bonds and the primary sequence survive, which is the Golem\'s "scrambled order" lie.',
    'Disulfide bridges form between methionine residues.': 'False: disulfide bridges form between two cysteine R groups. Methionine contains sulfur but does not form these bridges.',
    'Secondary structure is determined mainly by interactions between R groups.': 'False: that describes tertiary structure. Secondary structure comes from hydrogen bonds along the backbone.',
  },
})

const nucleicPool = pool({
  id: 'bio1-nucleic-facts',
  concept: 'nucleic-acids',
  stem: 'nucleic acids',
  truths: [
    'A nucleotide consists of a five-carbon sugar, a phosphate group, and a nitrogenous base.',
    'DNA contains deoxyribose and thymine; RNA contains ribose and uracil.',
    'The two strands of double-stranded DNA are antiparallel.',
    'A pairs with T using two hydrogen bonds, and G pairs with C using three.',
    'Covalent phosphodiester bonds link nucleotides into a sugar-phosphate backbone.',
    'Purines (A and G) have two rings and pair with pyrimidines (C, T, and U), which have one ring.',
    'New nucleotides are added to the 3′ end of a growing strand.',
    'Hydrogen bonds between bases let the two strands separate without breaking the backbone.',
    'DNA with a higher share of G–C pairs generally needs more heat to separate its strands.',
  ],
  falses: [
    'Adenine pairs with guanine, and cytosine pairs with thymine.',
    'The two strands of DNA run parallel, both 5′ to 3′ in the same direction.',
    'RNA contains thymine and deoxyribose.',
    'Complementary bases are joined by covalent phosphodiester bonds.',
    'In double-stranded DNA, the percentage of A always equals the percentage of G.',
    'Nucleotides are added to the 5′ end of a growing strand.',
    'Purines pair with purines, which keeps the helix a uniform width.',
    'A–T pairs are held by three hydrogen bonds and G–C pairs by two.',
    'The sugar-phosphate backbone is held together by hydrogen bonds.',
    'Thymine and cytosine are purines.',
    'Chargaff\'s A = T and G = C rule also holds for single-stranded RNA.',
  ],
  why: {
    "Adenine pairs with guanine, and cytosine pairs with thymine.": "False: A pairs with T and G pairs with C. A–G would be two purines, which do not fit.",
    "The two strands of DNA run parallel, both 5′ to 3′ in the same direction.": "False: the strands are antiparallel; one runs 5′→3′ and its partner runs 3′→5′.",
    "RNA contains thymine and deoxyribose.": "False: RNA contains ribose and uracil; DNA contains deoxyribose and thymine.",
    "Complementary bases are joined by covalent phosphodiester bonds.": "False: complementary bases are held by hydrogen bonds. Phosphodiester bonds link nucleotides along one strand.",
    "In double-stranded DNA, the percentage of A always equals the percentage of G.": "False: A equals T and G equals C. A and G are only equal in the special case where each is 25%.",
    "Nucleotides are added to the 5′ end of a growing strand.": "False: new nucleotides are added to the 3′ end, so strands grow 5′→3′.",
    "A–T pairs are held by three hydrogen bonds and G–C pairs by two.": "False: it is the reverse. A–T has two hydrogen bonds and G–C has three.",
    "The sugar-phosphate backbone is held together by hydrogen bonds.": "False: the backbone is held by covalent phosphodiester bonds; hydrogen bonds hold the two strands to each other.",
    "Thymine and cytosine are purines.": "False: thymine and cytosine are one-ring pyrimidines; the purines are adenine and guanine.",
    'Chargaff\'s A = T and G = C rule also holds for single-stranded RNA.': 'False: the rule comes from complementary pairing between two strands. A single strand has no partner strand, so its base percentages need not match.',
    'Purines pair with purines, which keeps the helix a uniform width.': 'False: a two-ring purine always pairs with a one-ring pyrimidine; that pairing is what keeps the width uniform.',
  },
})

// ---------------- scenarios ----------------
const waterScenario = scen({
  id: 'bio1-water-property',
  concept: 'water-hydrogen-bonding',
  prompt: (ctx) => `In the Players' Tunnel, the Golem points at this: ${ctx} Which property of water does this MOST directly show?`,
  answers: [
    {
      label: 'Cohesion (water molecules hydrogen-bonded to each other)',
      contexts: [
        'A water strider skates across the surface of a pond without sinking.',
        'As water evaporates from leaves, each molecule in the xylem column tugs the one below it upward.',
        'Rain beads into tall domed drops on a freshly waxed car hood.',
        'You can fill a glass slightly above its rim before the water spills.',
      ],
      why: 'Cohesion is water sticking to water through hydrogen bonds; it causes surface tension and lets a xylem column hold together under tension. Adhesion is the look-alike, but that means sticking to a different surface.',
    },
    {
      label: 'Adhesion (water attracted to other polar surfaces)',
      contexts: [
        'Water creeps up along the inside of a narrow glass tube, attracted to the glass.',
        'Water clings to the cellulose walls of xylem vessels, helping resist gravity.',
        'The meniscus in a glass graduated cylinder curves upward where the water touches the glass.',
        'A drop of water spreads out flat on clean glass instead of beading up.',
      ],
      why: 'Adhesion is attraction between water and a different polar or charged surface such as glass or cellulose. Cohesion is the distractor; it is water-to-water attraction.',
    },
    {
      label: 'High specific heat',
      contexts: [
        'Seattle\'s winters are milder than those of inland cities at a similar latitude, because Puget Sound releases stored heat slowly.',
        'Over one sunny day, a lake\'s temperature barely changes while the air above it swings widely.',
        'An organism made mostly of water resists rapid swings in body temperature.',
        'Raising 1 g of water by 1 °C takes more energy than raising 1 g of most other common liquids by 1 °C.',
      ],
      why: 'Many hydrogen bonds must be broken before water molecules speed up, so water absorbs or releases a lot of heat with only a small temperature change. Do not confuse it with heat of vaporization, which is about evaporating.',
    },
    {
      label: 'High heat of vaporization (evaporative cooling)',
      contexts: [
        'Sweat evaporating from a linebacker\'s skin cools him down in August practice.',
        'Transpiration from leaves keeps a sunlit plant from overheating.',
        'A panting dog cools itself as water evaporates from its tongue.',
        'A wet jersey feels cold in the wind as the water evaporates from it.',
      ],
      why: 'Changing liquid water to gas takes a lot of energy, and the fastest molecules leave first, so evaporation carries heat away. Specific heat is the trap; that is about warming water without a phase change.',
    },
    {
      label: 'Lower density of ice',
      contexts: [
        'A mountain lake freezes from the top down, and fish survive in the liquid water below.',
        'A layer of floating ice insulates the water beneath it during a cold snap.',
        'When water freezes, hydrogen bonds lock the molecules into an open lattice.',
        'Ice cubes float in a cooler at a tailgate.',
      ],
      why: 'In ice each molecule is locked into four stable hydrogen bonds that space the molecules apart, so solid water is less dense than liquid and floats. It is not trapped air.',
    },
    {
      label: 'Versatility as a solvent',
      contexts: [
        'Table salt dissociates as water molecules surround Na⁺ and Cl⁻ ions.',
        'Blood plasma carries dissolved glucose, ions, and amino acids around the body.',
        'Sugar stirred into hot coffee disappears as water molecules hydrogen-bond to it.',
        'Hydration shells form around the charged R groups of a protein.',
      ],
      why: 'Water\'s polarity lets it surround ions and polar molecules (hydration shells) and dissolve them. It does not dissolve nonpolar substances such as oil.',
    },
  ],
})

const macroScenario = scen({
  id: 'bio1-macromolecule-id',
  concept: 'carbs-lipids',
  prompt: (ctx) => `The Golem tosses you an unlabeled brick: ${ctx} Which kind of molecule is it?`,
  answers: [
    {
      label: 'Polysaccharide',
      contexts: [
        'A plant stores it in its roots; it is a long chain of α-glucose joined by glycosidic linkages.',
        'Its straight β-glucose chains hydrogen-bond side by side into tough plant cell wall fibers.',
        'It is a polymer of monosaccharides, made only of C, H, and O in roughly a 1:2:1 ratio.',
        'It is a highly branched glucose polymer that liver and muscle cells store for quick energy.',
      ],
      why: 'Polysaccharides are polymers of monosaccharides linked by glycosidic bonds (starch, glycogen, cellulose, chitin). Lipids are the trap, but lipids are not polymers of sugars.',
    },
    {
      label: 'Triglyceride (fat)',
      contexts: [
        'It is one glycerol joined by ester linkages to three fatty acids.',
        'A harbor seal stores it under its skin as long-term energy and insulation.',
        'It is hydrophobic, is not a polymer, and has three long hydrocarbon tails.',
        'It has no phosphate, and its three fatty acid tails are all saturated, so it is solid at room temperature.',
      ],
      why: 'A triglyceride is glycerol plus three fatty acids: nonpolar, energy-rich, and not a polymer. A phospholipid has only two tails plus a phosphate head.',
    },
    {
      label: 'Phospholipid',
      contexts: [
        'It has glycerol, two fatty acid tails, and a phosphate-containing head.',
        'It is amphipathic and spontaneously forms a bilayer in water.',
        'Its hydrophilic head faces the water while its two hydrophobic tails hide inside the membrane.',
        'It is the main building block of the plasma membrane and contains phosphorus.',
      ],
      why: 'Phospholipids have a polar phosphate head and two nonpolar tails, so they self-assemble into bilayers. A triglyceride has three tails and no phosphate.',
    },
    {
      label: 'Steroid',
      contexts: [
        'Its carbon skeleton is four fused rings, and animal membranes use it to buffer fluidity.',
        'It is a hydrophobic hormone such as testosterone, built on four fused carbon rings.',
        'It is cholesterol, a precursor for several sex hormones.',
        'It is a lipid with no fatty acid tails at all, only a fused four-ring core.',
      ],
      why: 'Steroids are lipids defined by four fused carbon rings (cholesterol, estrogen, testosterone). They count as lipids because they are hydrophobic, not because they contain fatty acids.',
    },
    {
      label: 'Protein',
      contexts: [
        'Its monomers each have an amino group, a carboxyl group, and a variable R group.',
        'It contains sulfur, and two of its cysteines form a disulfide bridge.',
        'Heat makes it lose function by unfolding it, but its sequence of monomers is unchanged.',
        'It folds into α-helices and β-pleated sheets held by backbone hydrogen bonds.',
      ],
      why: 'Proteins are polymers of amino acids joined by peptide bonds; their R groups drive folding. Sulfur (cysteine, methionine) is a protein tell.',
    },
    {
      label: 'Nucleic acid',
      contexts: [
        'It has a sugar-phosphate backbone with nitrogenous bases sticking off it.',
        'Its monomers are joined by phosphodiester bonds and it has a 5′ end and a 3′ end.',
        'It stores heritable information, and every monomer has a pentose sugar, a phosphate, and a base.',
        'It contains both nitrogen and phosphorus in every one of its repeating monomers.',
      ],
      why: 'Nucleic acids (DNA, RNA) are polymers of nucleotides linked by phosphodiester bonds. Phosphorus plus nitrogen in every monomer points here, not to proteins.',
    },
  ],
})

const isotopeScenario = scen({
  id: 'bio1-isotope-label',
  concept: 'elements-of-life',
  prompt: (ctx) => `A researcher wants to use an isotope label ${ctx} Which element should be labeled?`,
  answers: [
    {
      label: 'Sulfur (³⁵S)',
      contexts: [
        'to tag a phage\'s protein coat but not its DNA.',
        'to tag the disulfide bridges of a folded antibody.',
        'to tag the amino acids cysteine and methionine.',
        'to tag proteins while leaving nucleic acids and carbohydrates unlabeled.',
      ],
      why: 'Sulfur occurs in cysteine and methionine, so it labels proteins but not DNA, RNA, sugars, or triglycerides.',
    },
    {
      label: 'Phosphorus (³²P)',
      contexts: [
        'to tag a phage\'s DNA but not its protein coat.',
        'to tag the heads of membrane phospholipids but not cholesterol.',
        'to tag ATP and RNA while leaving starch unlabeled.',
        'to tag the sugar-phosphate backbone of DNA.',
      ],
      why: 'Phosphorus is in phosphate groups: nucleic acids, ATP, and phospholipids. Most proteins and all simple carbohydrates lack it.',
    },
    {
      label: 'Nitrogen (¹⁵N)',
      contexts: [
        'to tag both proteins and nucleic acids but neither carbohydrates nor triglycerides.',
        'to make newly made DNA heavier so a density gradient can reveal how DNA replicates.',
        'to tag the amino group of every amino acid.',
        'to tag the nitrogenous bases of DNA along with the amino groups of proteins.',
      ],
      why: 'Nitrogen is in amino groups and nitrogenous bases, so it labels proteins and nucleic acids but not sugars or fats.',
    },
    {
      label: 'Carbon (¹⁴C)',
      contexts: [
        'to follow CO₂ as the Calvin cycle fixes it into sugar.',
        'to tag the hydrocarbon tails of fatty acids.',
        'to follow the atoms of glucose that leave as CO₂ during respiration.',
        'to tag the skeleton of every class of organic molecule at once.',
      ],
      why: 'Carbon forms the backbone of every organic molecule, and it is the atom tracked when CO₂ is fixed or released.',
    },
    {
      label: 'Oxygen (¹⁸O)',
      contexts: [
        'to show that the O₂ released by photosynthesis comes from water, not CO₂.',
        'to show that inhaled O₂ ends up in the water made at the end of the electron transport chain.',
        'to show that the water released when a peptide bond forms takes its oxygen from a carboxyl group.',
        'to follow whether the oxygen gas a runner consumes leaves in CO₂ or in water.',
      ],
      why: 'Heavy oxygen tracks where oxygen atoms go: O₂ from photosynthesis comes from split water, and O₂ consumed in respiration ends up in water.',
    },
  ],
})

export default {
  unitId: 'bio-1',
  generators: [
    polymerMass,
    hBonds,
    chargaff,
    peptideBonds,
    waterPool,
    elementPool,
    carbLipidPool,
    proteinPool,
    nucleicPool,
    waterScenario,
    macroScenario,
    isotopeScenario,
  ],
}
