// FRIENDS (the engine calls them wildcards): one small critter per concept, who
// comes to hang out with the capybara. Plain data, no imports. Keys are
// `${unitId}/${conceptId}` and must match the generator `concept` fields
// (npm run validate checks both directions).
//
// How they work (engine.js):
//   SPOT      a correct answer on a concept may bring its friend by the pond
//   BEFRIEND  then answer 2 of that concept's questions in a row correctly: skill befriends it, not luck
//   GROW      it grows closer as that concept climbs the review boxes: SHY -> REGULAR (box 3) -> BEST FRIEND (box 5)
//   MISS YOU  when the concept is due for review it misses you; one good rep and it is content again
//   BUDDY     one befriended friend sits beside you on the Debate Deck (your soak buddy) and adds a little to each point
//
// Names are original, one or two words, built from the concept. Blurbs are one line in the theme voice and must stay
// accurate for their course (blurbs are scanned against the course's bannedTerms, if it has any).

export const WILDCARD_STAGES = [
  null,
  { id: 1, label: 'SHY', box: 1 },
  { id: 2, label: 'REGULAR', box: 3 },
  { id: 3, label: 'BEST FRIEND', box: 5 },
]

export const WILDCARDS = [
  // ---------- BIO 1: Chemistry of Life ----------
  { key: 'bio-1/water-hydrogen-bonding', name: 'Clingdrop', blurb: 'Holds hands with every other drop in the pool. Cohesion is hydrogen bonds doing the holding.' },
  { key: 'bio-1/elements-of-life', name: 'Pantry Wren', blurb: 'Packs carbon, hydrogen, oxygen, nitrogen, phosphorus and sulfur into one tidy basket.' },
  { key: 'bio-1/dehydration-hydrolysis', name: 'Stitchsnail', blurb: 'Stitches monomers together and lets a drop of water go; add water back and the seam splits.' },
  { key: 'bio-1/carbs-lipids', name: 'Tallowtoad', blurb: 'Stores energy in long hydrocarbon tails and will not mix with the rain.' },
  { key: 'bio-1/protein-structure', name: 'Origami Ferret', blurb: 'Its shape is its job: change the fold and the function goes with it.' },
  { key: 'bio-1/nucleic-acids', name: 'Ladderlynx', blurb: 'Runs 5′ to 3′ on one strand and 3′ to 5′ on the other. Antiparallel, always.' },

  // ---------- BIO 2: Cell Structure and Function ----------
  { key: 'bio-2/organelles', name: 'Cellmate Mole', blurb: 'Visits every room of the cell and knows which crew builds, ships and recycles.' },
  { key: 'bio-2/cell-size-sav', name: 'Thimblet', blurb: 'Stays small on purpose: the smaller it is, the more surface it has for its volume.' },
  { key: 'bio-2/membrane-structure', name: 'Quiltback', blurb: 'Its coat is a fluid mosaic. Proteins drift through it like guests in a crowded hot spring.' },
  { key: 'bio-2/membrane-transport', name: 'Bucketbeetle', blurb: 'Spends ATP to haul ions uphill against their gradient. Diffusion is free; hauling is not.' },
  { key: 'bio-2/tonicity-water-potential', name: 'Sogsnout', blurb: 'Water always drifts toward the more negative water potential, and Sogsnout drifts with it.' },
  { key: 'bio-2/compartmentalization-endosymbiosis', name: 'Lodgerling', blurb: 'Took in a bacterium long ago and kept it as a guest. That guest is now its mitochondrion.' },

  // ---------- BIO 3: Cellular Energetics ----------
  { key: 'bio-3/enzyme-structure-catalysis', name: 'Keyhollow', blurb: 'Lowers activation energy without being used up. Its active site fits one substrate like a key.' },
  { key: 'bio-3/enzyme-environment', name: 'Thermowort', blurb: 'Works best at its optimum. Too hot and it denatures; it does not just slow down.' },
  { key: 'bio-3/energy-coupling-gibbs', name: 'Pairlink Newt', blurb: 'Pairs an uphill reaction with ATP hydrolysis so the total ΔG comes out negative.' },
  { key: 'bio-3/photosynthesis', name: 'Lightsprout', blurb: 'Splits water in the light reactions and fixes carbon in the Calvin cycle.' },
  { key: 'bio-3/cellular-respiration', name: 'Breathnat', blurb: 'Passes electrons down the transport chain while protons rush back through ATP synthase.' },
  { key: 'bio-3/fermentation-variation', name: 'Sourbat', blurb: 'No oxygen, no problem: it regenerates NAD⁺ so glycolysis keeps running.' },

  // ---------- BIO 4: Cell Communication and Cell Cycle ----------
  { key: 'bio-4/cell-signaling', name: 'Echopup', blurb: 'Sends signals to the next door, across the room, or through the whole bloodstream.' },
  { key: 'bio-4/signal-transduction', name: 'Ripplecub', blurb: 'One signal at the door becomes thousands of activated molecules inside. That is amplification.' },
  { key: 'bio-4/pathway-changes', name: 'Jamgecko', blurb: 'One broken relay protein can jam the whole signal or leave it stuck on.' },
  { key: 'bio-4/feedback', name: 'Setpoint Heron', blurb: 'Negative feedback brings it back to its set point. Positive feedback cranks it up.' },
  { key: 'bio-4/cell-cycle-mitosis', name: 'Splitling', blurb: 'Splits one nucleus into two genetically identical ones. Prophase, metaphase, anaphase, telophase.' },
  { key: 'bio-4/cell-cycle-regulation', name: 'Checkpike', blurb: 'Guards the checkpoints with cyclins and CDKs. Lose control and growth runs wild.' },

  // ---------- BIO 5: Heredity ----------
  { key: 'bio-5/meiosis', name: 'Halvefox', blurb: 'Two divisions, four cells, half the chromosomes in each. Built for fertilization.' },
  { key: 'bio-5/genetic-variation', name: 'Mixbadger', blurb: 'Crossing over and independent assortment reshuffle its genes every generation.' },
  { key: 'bio-5/mendelian-probability', name: 'Tallysnail', blurb: 'Multiplies for "and", adds for "or", and never forgets the 3:1.' },
  { key: 'bio-5/non-mendelian', name: 'Mottlefrog', blurb: 'Incomplete dominance, codominance, sex-linked traits: it breaks the simple ratios.' },
  { key: 'bio-5/linkage-mapping', name: 'Tethertwig', blurb: 'Genes close together on its chromosome travel together. Recombination maps the gap.' },
  { key: 'bio-5/chi-square', name: 'Gaugehare', blurb: 'Compares observed counts to expected counts and checks the critical value before it calls a fit.' },
  { key: 'bio-5/pedigrees-chromosomes', name: 'Kinpup', blurb: 'Reads family trees one generation at a time: skipped generations, affected sons, carriers.' },
  { key: 'bio-5/environment-phenotype', name: 'Soilbloom', blurb: 'Same genes, different soil, different color. The environment shapes phenotype.' },

  // ---------- BIO 6: Gene Expression and Regulation ----------
  { key: 'bio-6/dna-replication', name: 'Zipperwren', blurb: 'Builds new strands 5′ to 3′ only, so one side goes smooth and one goes in fragments.' },
  { key: 'bio-6/transcription', name: 'Quillbat', blurb: 'Copies DNA into mRNA, then splices out the introns before it leaves the nucleus.' },
  { key: 'bio-6/translation', name: 'Triplenut', blurb: 'Starts at AUG, reads three bases at a time, and drops everything at a stop codon.' },
  { key: 'bio-6/operons', name: 'Unlatchbat', blurb: 'Lactose shows up, the repressor lets go, and the genes switch on.' },
  { key: 'bio-6/eukaryotic-regulation', name: 'Spoolowl', blurb: 'Wraps its DNA tight to keep genes quiet; loosen the chromatin and they speak.' },
  { key: 'bio-6/mutations', name: 'Misstep Shrew', blurb: 'One inserted base and every codon after it reads wrong.' },
  { key: 'bio-6/biotechnology', name: 'Bandwalker', blurb: 'Leaves short fragments far down the gel and big ones near the wells.' },

  // ---------- BIO 7: Natural Selection ----------
  { key: 'bio-7/natural-selection', name: 'Pickfinch', blurb: 'Does not try to adapt. The environment picks which variants leave more offspring.' },
  { key: 'bio-7/population-genetics', name: 'Driftmoth', blurb: 'In a tiny population, chance alone can wipe out an allele. That is genetic drift.' },
  { key: 'bio-7/hardy-weinberg', name: 'Stillpond Eel', blurb: 'Lives where p² + 2pq + q² = 1 and nothing is evolving. A null model, not real life.' },
  { key: 'bio-7/evidence-ancestry', name: 'Kinbone Lark', blurb: 'Same bones, different jobs. Homologous structures point to a shared ancestor.' },
  { key: 'bio-7/phylogeny', name: 'Branchpaw', blurb: 'Groups relatives by shared derived traits and reads every branch point as an ancestor.' },
  { key: 'bio-7/speciation-extinction', name: 'Divergeon', blurb: 'Two populations, no gene flow, a long time apart: now two species.' },
  { key: 'bio-7/origin-of-life', name: 'Ribomote', blurb: 'Hatched from the RNA-world hypothesis: one molecule that both stored information and catalyzed reactions.' },

  // ---------- BIO 8: Ecology ----------
  { key: 'bio-8/responses-behavior', name: 'Dartlet', blurb: 'Wanders faster in bad conditions, slower in good ones. Behavior is a survival play.' },
  { key: 'bio-8/energy-flow', name: 'Tenthbite', blurb: 'Only about a tenth of the energy makes it up each trophic level. Most of the rest is lost as heat.' },
  { key: 'bio-8/population-growth', name: 'Capdrake', blurb: 'Booms when there is room, then levels off at carrying capacity.' },
  { key: 'bio-8/community-interactions', name: 'Pactlemur', blurb: 'Trades favors with a fungus partner. Both come out ahead: mutualism.' },
  { key: 'bio-8/biodiversity-disruptions', name: 'Anchorcrab', blurb: 'Lift it out of the tide pool and the whole community falls apart.' },
  { key: 'bio-8/matter-cycles', name: 'Cyclefox', blurb: 'Runs nitrogen from the air to the soil to the food web and back. Matter cycles; energy flows.' },

  // ---------- STATS 1: Exploring One-Variable Data and Collecting Data ----------
  { key: 'stats-1/investigative-questions', name: 'Askwren', blurb: 'Only asks questions that data can answer, and expects the answer to vary.' },
  { key: 'stats-1/describing-distributions', name: 'Shapesnail', blurb: 'Never describes a distribution without shape, outliers, center and spread, in context.' },
  { key: 'stats-1/summary-stats', name: 'Medianeel', blurb: 'Stays put when an outlier crashes the party. The mean gets dragged; the median does not.' },
  { key: 'stats-1/normal-position', name: 'Stripecat', blurb: 'Counts its stripes in standard deviations above or below the mean.' },
  { key: 'stats-1/sampling-methods', name: 'Layerpus', blurb: 'Splits the crowd into similar groups, then samples randomly from each one.' },
  { key: 'stats-1/bias', name: 'Echogull', blurb: 'Only hears the friends who shout back. Voluntary response is biased, however large.' },
  { key: 'stats-1/experimental-design', name: 'Matchbuck', blurb: 'Randomly assigns treatments so the groups match except for what it changed.' },

  // ---------- STATS 2: Probability, Random Variables, and Probability Distributions ----------
  { key: 'stats-2/probability-basics', name: 'Longhaul Hare', blurb: 'Probability is what happens in the long run. Short runs bounce around a lot.' },
  { key: 'stats-2/probability-rules', name: 'Unionsnake', blurb: 'Adds probabilities only after subtracting the overlap it counted twice.' },
  { key: 'stats-2/conditional-probability', name: 'Narrowjay', blurb: 'Shrinks its whole world to the "given" row before it divides.' },
  { key: 'stats-2/independence', name: 'Solofrog', blurb: 'Does not remember its last flip. Independent events do not affect each other.' },
  { key: 'stats-2/discrete-random-variables', name: 'Weighttoad', blurb: 'Weights every outcome by its probability. That weighted average is the expected value.' },
  { key: 'stats-2/binomial', name: 'Pecktally', blurb: 'Counts successes in a fixed number of independent trials with the same p each time.' },

  // ---------- STATS 3: Inference for Categorical Data: Proportions ----------
  { key: 'stats-3/sampling-dist-phat', name: 'Centerheron', blurb: 'Centers at p, and its spread shrinks as the sample size grows.' },
  { key: 'stats-3/inference-conditions', name: 'Tickcrow', blurb: 'Will not fly until Random, 10%, and Large Counts are all checked.' },
  { key: 'stats-3/one-prop-interval', name: 'Rangewing', blurb: 'Point estimate plus or minus margin of error. Wider wings, more confidence.' },
  { key: 'stats-3/one-prop-test', name: 'Baselinehog', blurb: 'Assumes H₀ until the p-value is small enough to say otherwise. Never says "accept".' },
  { key: 'stats-3/two-prop-inference', name: 'Pairwren', blurb: 'Pools the two samples only when it is testing that the proportions are equal.' },
  { key: 'stats-3/errors-power', name: 'Missedbat', blurb: 'Fails to reject a false H₀ now and then. Bigger samples raise power and make it miss less.' },

  // ---------- STATS 4: Inference for Quantitative Data: Means ----------
  { key: 'stats-4/t-distribution', name: 'Fattailyak', blurb: 'Has heavier tails than the normal curve, and they slim down as df rises.' },
  { key: 'stats-4/one-sample-t-interval', name: 'Estimoose', blurb: 'Estimates μ with x̄ ± t* · s/√n and says what the interval means in context.' },
  { key: 'stats-4/one-sample-t-test', name: 'Standardhen', blurb: 'Measures how many standard errors x̄ sits from μ₀.' },
  { key: 'stats-4/paired-t', name: 'Duetparrot', blurb: 'Measures the same subjects twice and analyzes the differences, never two columns.' },
  { key: 'stats-4/two-sample-t', name: 'Parallelram', blurb: 'Compares two independent groups and keeps both SDs in the standard error.' },
  { key: 'stats-4/means-conditions', name: 'Steadytoise', blurb: 'Slow and careful: checks for strong skew before trusting a small sample.' },

  // ---------- STATS 5: Regression Analysis ----------
  { key: 'stats-5/scatterplots-correlation', name: 'Plotgrub', blurb: 'Reads direction, form, strength and unusual points before it says a word about r.' },
  { key: 'stats-5/lsrl-summary', name: 'Fitsquid', blurb: 'Draws the line that makes the sum of squared vertical misses as small as possible.' },
  { key: 'stats-5/prediction-residuals', name: 'Guessopus', blurb: 'Residual = actual minus predicted. Positive means the line guessed low.' },
  { key: 'stats-5/r-squared', name: 'Sharemink', blurb: 'Tells you the share of variation in y the line accounts for. Nothing more.' },
  { key: 'stats-5/slope-intercept-meaning', name: 'Stepmole', blurb: 'For each one-unit step in x, its predicted y changes by the slope.' },
  { key: 'stats-5/regression-cautions', name: 'Wanderbear', blurb: 'Wanders past the data and predicts nonsense. Association is not causation, either.' },
]

export const WILDCARD_BY_KEY = Object.fromEntries(WILDCARDS.map((w) => [w.key, w]))
