// WILDCARDS: one wild creature per Playbook concept, roaming Lumen Field.
// Plain data, no imports. Keys are `${unitId}/${conceptId}` and must match the
// generator `concept` fields (npm run validate checks both directions).
//
// How they work (engine.js):
//   SCOUT   answer a concept's question correctly in Training Camp and its Wildcard may wander onto the field
//   SIGN    then answer 2 of that concept's questions in a row correctly: skill signs it, not luck
//   EVOLVE  it grows as that concept climbs the review boxes: ROOKIE -> STARTER (box 3) -> ALL-PRO (box 5)
//   RESTLESS when the concept is due for review it gets restless; one rep settles it
//   BUDDY   one signed Wildcard rides the sideline in Boss Kickoff and adds an assist hit
//
// Names are original. Blurbs are one line in the theme voice and must stay
// accurate for their course (blurbs are scanned against the course's bannedTerms, if it has any).

export const WILDCARD_STAGES = [
  null,
  { id: 1, label: 'ROOKIE', box: 1 },
  { id: 2, label: 'STARTER', box: 3 },
  { id: 3, label: 'ALL-PRO', box: 5 },
]

export const WILDCARDS = [
  // ---------- BIO 1: Chemistry of Life ----------
  { key: 'bio-1/water-hydrogen-bonding', name: 'Drizzlebond', blurb: 'Clings to every other Drizzlebond in the stands. Cohesion is just hydrogen bonds holding hands.' },
  { key: 'bio-1/elements-of-life', name: 'Chonpsling', blurb: 'Carries carbon, hydrogen, oxygen, nitrogen, phosphorus and sulfur in a tiny duffel bag.' },
  { key: 'bio-1/dehydration-hydrolysis', name: 'Snapsplash', blurb: 'Snaps monomers together and drips a water molecule; add water back and the bond splits.' },
  { key: 'bio-1/carbs-lipids', name: 'Lardlark', blurb: 'Stores energy in long hydrocarbon tails and refuses to mix with the rain.' },
  { key: 'bio-1/protein-structure', name: 'Foldfin', blurb: 'Its shape is its job: change the fold and the function goes with it.' },
  { key: 'bio-1/nucleic-acids', name: 'Helixhound', blurb: 'Runs 5′ to 3′ on one side and 3′ to 5′ on the other. Antiparallel, always.' },

  // ---------- BIO 2: Cell Structure and Function ----------
  { key: 'bio-2/organelles', name: 'Riboscout', blurb: 'Scouts every room of the cell and knows which crew builds, ships and recycles.' },
  { key: 'bio-2/cell-size-sav', name: 'Cubelet', blurb: 'Stays small on purpose: the smaller it is, the more surface it has per unit of volume.' },
  { key: 'bio-2/membrane-structure', name: 'Mosaicat', blurb: 'Its coat is a fluid mosaic. Proteins drift through it like fans in a concourse.' },
  { key: 'bio-2/membrane-transport', name: 'Pumpkip', blurb: 'Spends ATP to haul ions against their gradient. Diffusion is free; pumping is not.' },
  { key: 'bio-2/tonicity-water-potential', name: 'Osmoat', blurb: 'Water always flows toward the more negative water potential, and Osmoat follows it.' },
  { key: 'bio-2/compartmentalization-endosymbiosis', name: 'Engulfin', blurb: 'Swallowed a bacterium long ago and kept it. Now that bacterium is its mitochondrion.' },

  // ---------- BIO 3: Cellular Energetics ----------
  { key: 'bio-3/enzyme-structure-catalysis', name: 'Lockjaw Ase', blurb: 'Lowers activation energy without being used up. Its active site fits one substrate.' },
  { key: 'bio-3/enzyme-environment', name: 'Feverase', blurb: 'Works best at its optimum. Too hot and it denatures; it does not just slow down.' },
  { key: 'bio-3/energy-coupling-gibbs', name: 'Gibbsling', blurb: 'Pairs an uphill reaction with ATP hydrolysis so the total ΔG comes out negative.' },
  { key: 'bio-3/photosynthesis', name: 'Thylasprout', blurb: 'Splits water in the light reactions and fixes carbon in the Calvin cycle.' },
  { key: 'bio-3/cellular-respiration', name: 'Krebsquito', blurb: 'Buzzes along the electron transport chain while protons rush back through ATP synthase.' },
  { key: 'bio-3/fermentation-variation', name: 'Brewbat', blurb: 'No oxygen, no problem: it regenerates NAD⁺ so glycolysis keeps running.' },

  // ---------- BIO 4: Cell Communication and Cell Cycle ----------
  { key: 'bio-4/cell-signaling', name: 'Pingpup', blurb: 'Sends signals next door, across the room, or through the whole bloodstream.' },
  { key: 'bio-4/signal-transduction', name: 'Cascadoodle', blurb: 'One ligand at the door, thousands of activated molecules inside. Amplification!' },
  { key: 'bio-4/pathway-changes', name: 'Glitchgecko', blurb: 'A single broken relay protein can jam the whole signal, or leave it stuck on.' },
  { key: 'bio-4/feedback', name: 'Loopowl', blurb: 'Negative feedback brings it back to set point. Positive feedback cranks it up.' },
  { key: 'bio-4/cell-cycle-mitosis', name: 'Mitoad', blurb: 'Splits one nucleus into two genetically identical ones. Prophase, metaphase, anaphase, telophase.' },
  { key: 'bio-4/cell-cycle-regulation', name: 'Cyclinx', blurb: 'Guards the checkpoints with cyclins and CDKs. Lose control and growth runs wild.' },

  // ---------- BIO 5: Heredity ----------
  { key: 'bio-5/meiosis', name: 'Halfling Fox', blurb: 'Two divisions, four cells, half the chromosomes in each. Built for fertilization.' },
  { key: 'bio-5/genetic-variation', name: 'Shufflepuff', blurb: 'Crossing over and independent assortment reshuffle its deck every generation.' },
  { key: 'bio-5/mendelian-probability', name: 'Punnetteer', blurb: 'Multiplies for "and", adds for "or", and never forgets the 3:1.' },
  { key: 'bio-5/non-mendelian', name: 'Blendrake', blurb: 'Incomplete dominance, codominance, sex-linked traits: it breaks the simple ratios.' },
  { key: 'bio-5/linkage-mapping', name: 'Linkworm', blurb: 'Genes close together on its chromosome travel together. Recombination maps the gap.' },
  { key: 'bio-5/chi-square', name: 'Squarrel', blurb: 'Compares observed to expected and checks the critical value before it calls a fit.' },
  { key: 'bio-5/pedigrees-chromosomes', name: 'Pedigrouse', blurb: 'Reads family trees like a playbook: skipped generations, affected sons, carriers.' },
  { key: 'bio-5/environment-phenotype', name: 'Hydrangeel', blurb: 'Same genes, different soil, different color. The environment shapes phenotype.' },

  // ---------- BIO 6: Gene Expression and Regulation ----------
  { key: 'bio-6/dna-replication', name: 'Forkfinch', blurb: 'Builds new strands 5′ to 3′ only, so one side goes smooth and one goes in fragments.' },
  { key: 'bio-6/transcription', name: 'Scribbat', blurb: 'Copies DNA into mRNA, then splices out the introns before it leaves the nucleus.' },
  { key: 'bio-6/translation', name: 'Codonut', blurb: 'Starts at AUG, reads three bases at a time, and drops everything at a stop codon.' },
  { key: 'bio-6/operons', name: 'Lacrobat', blurb: 'Lactose shows up, the repressor lets go, and the genes switch on.' },
  { key: 'bio-6/eukaryotic-regulation', name: 'Histowl', blurb: 'Wraps its DNA tight to keep genes quiet; loosen the chromatin and they speak.' },
  { key: 'bio-6/mutations', name: 'Frameshrew', blurb: 'One inserted base and every codon after it reads wrong.' },
  { key: 'bio-6/biotechnology', name: 'Gelapede', blurb: 'Leaves short fragments far down the gel and big ones near the wells.' },

  // ---------- BIO 7: Natural Selection ----------
  { key: 'bio-7/natural-selection', name: 'Fitfinch', blurb: 'Does not try to adapt. The environment picks which variants leave more offspring.' },
  { key: 'bio-7/population-genetics', name: 'Driftwood Moth', blurb: 'In a tiny population, chance alone can wipe out an allele. That is genetic drift.' },
  { key: 'bio-7/hardy-weinberg', name: 'Pequeen', blurb: 'Lives where p² + 2pq + q² = 1 and nothing is evolving. A null model, not real life.' },
  { key: 'bio-7/evidence-ancestry', name: 'Homolark', blurb: 'Same bones, different jobs. Homologous structures point to a shared ancestor.' },
  { key: 'bio-7/phylogeny', name: 'Cladopus', blurb: 'Groups relatives by shared derived traits and reads every branch point as an ancestor.' },
  { key: 'bio-7/speciation-extinction', name: 'Splitail', blurb: 'Two populations, no gene flow, a long time apart: now two species.' },
  { key: 'bio-7/origin-of-life', name: 'Primordipole', blurb: 'Hatched from the RNA-world hypothesis: one molecule that both stored information and catalyzed reactions.' },

  // ---------- BIO 8: Ecology ----------
  { key: 'bio-8/responses-behavior', name: 'Kinesloth', blurb: 'Wanders faster in bad conditions, slower in good ones. Behavior is a survival play.' },
  { key: 'bio-8/energy-flow', name: 'Tenpercenter', blurb: 'Only about a tenth of the energy makes it up each trophic level. Most of the rest is lost as heat.' },
  { key: 'bio-8/population-growth', name: 'Logistisaur', blurb: 'Booms when there is room, then levels off at carrying capacity.' },
  { key: 'bio-8/community-interactions', name: 'Mutualemur', blurb: 'Trades favors with a fungus partner. Both come out ahead: mutualism.' },
  { key: 'bio-8/biodiversity-disruptions', name: 'Keystone Crab', blurb: 'Pull it from the tide pool and the whole community falls apart.' },
  { key: 'bio-8/matter-cycles', name: 'Nitrofox', blurb: 'Runs nitrogen from the air to the soil to the food web and back. Matter cycles; energy flows.' },

  // ---------- STATS 1: Exploring One-Variable Data and Collecting Data ----------
  { key: 'stats-1/investigative-questions', name: 'Quizzard', blurb: 'Only asks questions that data can answer, and expects the answer to vary.' },
  { key: 'stats-1/describing-distributions', name: 'Socslug', blurb: 'Never describes a distribution without shape, outliers, center and spread, in context.' },
  { key: 'stats-1/summary-stats', name: 'Medianaut', blurb: 'Stays put when an outlier crashes the party. The mean gets dragged; the median does not.' },
  { key: 'stats-1/normal-position', name: 'Zeebra', blurb: 'Counts its stripes in standard deviations above or below the mean.' },
  { key: 'stats-1/sampling-methods', name: 'Stratapus', blurb: 'Splits the crowd into similar groups, then samples randomly from each one.' },
  { key: 'stats-1/bias', name: 'Loudmouth Gull', blurb: 'Only hears the fans who shout back. Voluntary response is biased, however large.' },
  { key: 'stats-1/experimental-design', name: 'Placebuck', blurb: 'Randomly assigns treatments so the groups match except for what it changed.' },

  // ---------- STATS 2: Probability, Random Variables, and Probability Distributions ----------
  { key: 'stats-2/probability-basics', name: 'Longrunner', blurb: 'Probability is what happens in the long run. Short runs bounce around a lot.' },
  { key: 'stats-2/probability-rules', name: 'Addsnake', blurb: 'Adds probabilities only after subtracting the overlap it counted twice.' },
  { key: 'stats-2/conditional-probability', name: 'Givenbird', blurb: 'Shrinks its whole world to the "given" row before it divides.' },
  { key: 'stats-2/independence', name: 'Lonewolf Coin', blurb: 'Does not remember its last flip. Independent events do not affect each other.' },
  { key: 'stats-2/discrete-random-variables', name: 'Expectoad', blurb: 'Weights every outcome by its probability. That weighted average is the expected value.' },
  { key: 'stats-2/binomial', name: 'Bincorn', blurb: 'Counts successes in a fixed number of independent trials with the same p each time.' },

  // ---------- STATS 3: Inference for Categorical Data: Proportions ----------
  { key: 'stats-3/sampling-dist-phat', name: 'Phatom', blurb: 'Centers at p, and its spread shrinks as the sample size grows.' },
  { key: 'stats-3/inference-conditions', name: 'Checklist Crow', blurb: 'Will not fly until Random, 10%, and Large Counts are all checked.' },
  { key: 'stats-3/one-prop-interval', name: 'Marginwing', blurb: 'Point estimate plus or minus margin of error. Wider wings, more confidence.' },
  { key: 'stats-3/one-prop-test', name: 'Nullhog', blurb: 'Assumes H₀ until the p-value is small enough to say otherwise. Never says "accept".' },
  { key: 'stats-3/two-prop-inference', name: 'Twinpeck', blurb: 'Pools the two samples only when it is testing that the proportions are equal.' },
  { key: 'stats-3/errors-power', name: 'Typo Two', blurb: 'Fails to reject a false H₀ now and then. Bigger samples raise power and make it miss less.' },

  // ---------- STATS 4: Inference for Quantitative Data: Means ----------
  { key: 'stats-4/t-distribution', name: 'Tailbeast', blurb: 'Has heavier tails than the normal curve, and they slim down as df rises.' },
  { key: 'stats-4/one-sample-t-interval', name: 'Meanmoose', blurb: 'Estimates μ with x̄ ± t* · s/√n and says what the interval means in context.' },
  { key: 'stats-4/one-sample-t-test', name: 'Tee-Rex', blurb: 'Measures how many standard errors x̄ sits from μ₀.' },
  { key: 'stats-4/paired-t', name: 'Pairakeet', blurb: 'Measures the same subjects twice and analyzes the differences, never two columns.' },
  { key: 'stats-4/two-sample-t', name: 'Duodillo', blurb: 'Compares two independent groups and keeps both SDs in the standard error.' },
  { key: 'stats-4/means-conditions', name: 'Normaltoise', blurb: 'Slow and careful: checks for strong skew before trusting a small sample.' },

  // ---------- STATS 5: Regression Analysis ----------
  { key: 'stats-5/scatterplots-correlation', name: 'Scatterpillar', blurb: 'Reads direction, form, strength and unusual points before it says a word about r.' },
  { key: 'stats-5/lsrl-summary', name: 'Leastsquid', blurb: 'Draws the line that makes the sum of squared vertical misses as small as possible.' },
  { key: 'stats-5/prediction-residuals', name: 'Predictopus', blurb: 'Residual = actual minus predicted. Positive means the line guessed low.' },
  { key: 'stats-5/r-squared', name: 'Arsquare', blurb: 'Tells you the share of variation in y the line accounts for. Nothing more.' },
  { key: 'stats-5/slope-intercept-meaning', name: 'Slopelope', blurb: 'For each one-unit step in x, its predicted y changes by the slope.' },
  { key: 'stats-5/regression-cautions', name: 'Extrapolar Bear', blurb: 'Wanders past the data and predicts nonsense. Association is not causation, either.' },
]

export const WILDCARD_BY_KEY = Object.fromEntries(WILDCARDS.map((w) => [w.key, w]))
