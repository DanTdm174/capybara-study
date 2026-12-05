// bio-4 · Cell Communication and Cell Cycle — concept chapter.
// Locus: The Yuzu Grove. Rival: Chatter the Squirrel.
export default {
  unitId: 'bio-4',
  hook: 'The Yuzu Grove, in the lantern-lit evening. One whisper to one leaf ends with the whole tree shaking, and Chatter the Squirrel keeps darting past the gatekeepers before they can raise a paddle. Learn the relay, learn the checkpoints, and talk Chatter into waiting for the signal.',
  bigIdea: 'Cells receive signals through specific receptors, relay and amplify them through transduction pathways to produce responses (including feedback that keeps or pushes conditions), and use those same signaling systems to control when they copy their DNA and divide.',
  concepts: [
    {
      id: 'cell-signaling',
      title: 'Signal Reception: Who Talks to Whom',
      core:
        'Cells communicate by direct contact or by releasing chemical signals (ligands). Direct contact happens through cell junctions that link cytoplasm (gap junctions in animals, plasmodesmata in plants) or through surface molecules on touching cells, as when immune cells recognize each other. Local regulators (paracrine signals) diffuse a short distance to nearby cells; neurotransmitters cross a synapse; hormones (endocrine signals) travel in the blood to distant targets. Bacteria use quorum sensing: they release signal molecules and respond only when the concentration shows the population is dense. Signal transduction always starts with reception: a ligand binds a specific receptor and changes its shape. Polar ligands such as peptide hormones bind receptors on the plasma membrane (G protein-coupled receptors, receptor tyrosine kinases, ligand-gated ion channels). Small nonpolar ligands such as steroid hormones cross the membrane and bind receptors inside the cell. A cell responds only if it has the matching receptor, and the same ligand can trigger different responses in different cells.',
      keyTerms: [
        ['ligand', 'a signaling molecule that binds a specific receptor'],
        ['receptor', 'a protein that binds a ligand and changes shape, starting the response'],
        ['paracrine (local) signaling', 'secreted signals that act on nearby cells'],
        ['endocrine signaling', 'hormones carried in the blood to distant target cells'],
        ['quorum sensing', 'bacteria sensing population density through signal-molecule concentration'],
        ['intracellular receptor', 'a receptor in the cytoplasm or nucleus that binds nonpolar ligands such as steroids'],
      ],
      valley: {
        analogy:
          'A capybara nudging the one soaking against her is direct contact, a murmur that reaches only the same pool is paracrine signaling, and the gate bell heard across the whole valley stands in for an endocrine hormone. Only a listener who knows that call (has the receptor) does anything about it, and different listeners may do different things.',
        breaks:
          'A capybara can choose to ignore a bell, but a cell makes no choice: if it has the receptor, the ligand binds by shape and chemistry, and if it lacks the receptor, the signal does nothing to it. Hormones also travel in blood, not as sound.',
      },
      everyday: {
        analogy:
          'Tapping the person beside you on the bus is direct contact, speaking to the few seats nearby is paracrine signaling, and a text sent to everyone on a school list is like an endocrine hormone. Only phones signed up for that list (cells with the receptor) get it.',
        breaks:
          'A text means the same words on every phone. In cells the same ligand can trigger completely different responses in different cell types, depending on their receptors and relay proteins.',
      },
      table: {
        caption: 'Signal channels at a glance',
        cols: ['Channel', 'How far', 'Example'],
        rows: [
          ['Gap junction / plasmodesma', 'Neighbor, cytoplasm to cytoplasm', 'Ions passing between heart muscle cells'],
          ['Surface-molecule contact', 'Touching cells', 'Helper T cell recognizing an antigen-presenting cell'],
          ['Paracrine (local)', 'Nearby cells', 'Growth factor at a wound'],
          ['Synaptic', 'Across a synapse', 'Acetylcholine onto a muscle fiber'],
          ['Endocrine (hormone)', 'Whole body, through the blood', 'Insulin, epinephrine'],
          ['Quorum sensing', 'Bacterial population', 'Biofilm formation at high density'],
        ],
      },
      mnemonic:
        '"CLHQ: Contact, Local, Hormone, Quorum." Contact = junctions and surface molecules; Local = paracrine and synaptic; Hormone = endocrine through the blood; Quorum = bacteria counting heads.',
      palace:
        'In the Yuzu Grove in the lantern-lit evening, a vine runs straight from one fruit into its touching neighbor (direct contact). Chatter squeaks to the leaves on the next twig (local), a gust carries minty-smelling blossom dust down the sap stream to the far side of the grove (endocrine), and a jar of glowing bacteria on a branch only lights up once it gets crowded enough (quorum sensing).',
      apply: [
        'Ask how far the signal travels and by what route: touching, diffusing nearby, across a synapse, or through the blood.',
        'Decide where the receptor is: polar or large ligand means a membrane receptor; small nonpolar (steroid) means an intracellular receptor.',
        'If a cell does not respond, check first whether it has the receptor.',
        'For bacteria that respond only at high density, name quorum sensing and tie it to signal concentration.',
      ],
      traps: [
        'Thinking every signal enters the cell. Most bind surface receptors and never cross the membrane.',
        'Putting steroid hormone receptors on the cell surface.',
        'Mixing up gap junctions (animals) with plasmodesmata (plants).',
        'Assuming one hormone does the same thing in every cell.',
      ],
    },
    {
      id: 'signal-transduction',
      title: 'Transduction: Relay and Amplify',
      core:
        'Transduction converts receptor activation into a response through a chain of relay molecules. In a G protein-coupled receptor (GPCR) pathway, the ligand-bound receptor activates a G protein (GTP-bound = on), which activates an enzyme such as adenylyl cyclase. Adenylyl cyclase makes the second messenger cAMP from ATP, and cAMP activates protein kinase A. Protein kinases phosphorylate (add phosphate from ATP to) target proteins, usually switching them on or off, so a phosphorylation cascade passes the message down the line. Because each activated enzyme acts on many molecules, the signal is amplified: a few ligand molecules can change millions of product molecules. Receptor tyrosine kinases pair up and phosphorylate each other, then trigger cascades such as Ras → MAP kinases that often activate transcription factors. Ligand-gated ion channels open when the ligand binds, letting ions such as Na⁺ or Ca²⁺ act as signals. Pathways are switched off by phosphatases (remove phosphates), GTP hydrolysis in G proteins, and enzymes like phosphodiesterase that break down cAMP.',
      keyTerms: [
        ['second messenger', 'a small, fast-diffusing internal signal such as cAMP or Ca²⁺'],
        ['protein kinase', 'an enzyme that transfers phosphate from ATP to a protein'],
        ['phosphatase', 'an enzyme that removes phosphate groups, helping switch a pathway off'],
        ['G protein', 'a relay protein that is on when bound to GTP and off when bound to GDP'],
        ['amplification', 'each activated relay molecule activates many of the next, multiplying the signal'],
      ],
      valley: {
        analogy:
          'Say Chatter taps 1 leaf, that leaf activates 10, each of those activates 10 more, and each of those releases 10 grains of pollen: 1 × 10 × 10 × 10 = 1,000 grains from one tap. The first tap is the ligand at the receptor, and multiplying at every step is signal amplification.',
        breaks:
          'Real cascades do not use tidy tens, and nothing in this picture ever calms the leaves down. In a cell, phosphatases and other shut-off enzymes actively reset each step.',
      },
      everyday: {
        analogy:
          'In a phone tree, say one call reaches a first helper (the G protein), who gets an announcer going (adenylyl cyclase) that sends 10 notes (cAMP), each prompting a captain (protein kinase A) to message 10 people (targets): one call, 100 people reached. That multiplication is amplification.',
        breaks:
          'In a phone tree the words get copied person to person, but the ligand is never copied or passed inward. Each step changes the activity of the next molecule, and one activated enzyme keeps working until it is switched off.',
      },
      table: {
        caption: 'The GPCR relay, step by step',
        cols: ['Step', 'Who', 'What it does'],
        rows: [
          ['Reception', 'Ligand + GPCR', 'Receptor changes shape'],
          ['Relay', 'G protein (GTP-bound)', 'Activates adenylyl cyclase'],
          ['Second messenger', 'cAMP (made from ATP)', 'Activates protein kinase A'],
          ['Cascade', 'Protein kinases', 'Phosphorylate targets; amplification'],
          ['Response', 'Enzymes or transcription factors', 'Metabolism changes or genes switch on'],
          ['Shut-off', 'Phosphatases, GTP hydrolysis, phosphodiesterase', 'Reset the pathway'],
        ],
      },
      mnemonic:
        '"Robins Tell Robins": Reception, Transduction, Response; and for the GPCR chain, "Gentle Animals Carry Plum Pastries" = G protein, Adenylyl cyclase, cAMP, Protein kinase A, Phosphorylated targets.',
      palace:
        'At the top of a tree in the Yuzu Grove, Chatter (the ligand) whispers to a leaf shaped like a receptor that twists on its stem. A green-glowing G protein carries a GTP acorn down to an adenylyl-cyclase gourd that puffs out a blizzard of cAMP pollen. Each grain lands on a kinase beetle who slaps phosphate stickers on ten more leaves, and the rustle grows from a whisper to a roar.',
      apply: [
        'Label the three stages: reception, transduction, response.',
        'For amplification math, multiply the number activated at each step (and by the number of ligand molecules).',
        'Track ON and OFF switches: GTP vs. GDP, phosphorylated vs. dephosphorylated, cAMP made vs. broken down.',
        'For an FRQ, state the specific molecule at each step and connect it to the observed response.',
      ],
      traps: [
        'Adding the per-step numbers instead of multiplying them.',
        'Saying a G protein is active when bound to GDP.',
        'Calling cAMP the first messenger. The ligand is the first messenger.',
        'Thinking amplification means the ligand gets copied.',
      ],
    },
    {
      id: 'pathway-changes',
      title: 'Broken Relays: Mutations and Drugs',
      core:
        'Because the response depends on every link in the chain, changing any component changes the outcome in predictable ways. A loss-of-function change (a receptor that cannot bind the ligand, a dead kinase, a transcription factor that cannot bind DNA) blocks the message, so there is no response even when the signal is present. A change that locks a component in its active form (a receptor active without ligand, a G protein or Ras that cannot hydrolyze GTP, a permanently active kinase) sends the message downstream with no signal at all, which in growth-factor pathways can drive uncontrolled division and cancer. Blocking the shut-off machinery (phosphatases, phosphodiesterase, acetylcholinesterase) does not start the pathway, but once it starts the response lasts longer than normal. Drugs and toxins act the same way, for example by blocking receptors or blocking the enzymes that end a signal. To predict an effect, find where in the chain the change is and whether it turns that step permanently off or permanently on.',
      keyTerms: [
        ['loss-of-function mutation', 'a change that removes a protein\'s activity'],
        ['constitutively active', 'always on, even without the normal signal'],
        ['Ras', 'a G protein in growth-factor pathways; stuck-on Ras mutations are common in cancers'],
        ['antagonist (blocker)', 'a molecule that binds a receptor without activating it, blocking the real ligand'],
      ],
      valley: {
        analogy:
          'Picture a bamboo water channel: gate, then spout, then pool. A blocked section is loss of function (no water however long you wait), a gate wedged open is a constitutively active part (flow with no signal), and a plugged drain is a blocked shut-off (a normal start that lingers far too long).',
        breaks:
          'An attendant would soon spot a wedged gate and fix it. In a cell nothing notices a stuck-on protein unless another regulatory system acts, which is why such mutations can lead to cancer.',
      },
      everyday: {
        analogy:
          'With a doorbell, a cut wire means pressing does nothing (loss of function), a button jammed down rings with no visitor (constitutively active), and a chime that cannot switch itself off keeps ringing long after one press (shut-off blocked).',
        breaks:
          'You can replace a broken doorbell. A mutated protein is built from a changed gene, so the fault stays in that cell and is passed to its daughter cells.',
      },
      table: {
        caption: 'Predicting a broken pathway',
        cols: ['Change', 'Signal present?', 'Outcome'],
        rows: [
          ['Loss of function anywhere in the chain', 'Yes or no', 'No response'],
          ['Component locked active', 'No', 'Response anyway (constitutive)'],
          ['Shut-off enzyme blocked', 'Yes', 'Normal start, prolonged response'],
          ['Shut-off enzyme blocked', 'No', 'No response (nothing to prolong)'],
        ],
      },
      mnemonic:
        '"Dead, Stuck, Sticky": Dead link = no response; Stuck-on link = response without signal; Sticky (no off switch) = response lasts too long.',
      palace:
        'In the Yuzu Grove hang three bell-leaves: one cracked and silent (dead), one rattling the same message on a loop while sparks fly (stuck on), and one so gummed with sap that once it starts ringing nobody can still it (sticky, no shut-off). Chatter is happily swinging from the stuck-on one.',
      apply: [
        'Locate the change: upstream receptor, middle relay, downstream effector, or the shut-off enzyme.',
        'Decide: permanently off, permanently on, or unable to reset.',
        'Predict the response both with and without the signal.',
        'For cancer questions, link stuck-on growth-factor pathways (oncogenes) and loss of brakes (tumor suppressors) to uncontrolled division.',
      ],
      traps: [
        'Assuming other components "compensate" for a broken relay protein.',
        'Saying a blocked phosphatase or phosphodiesterase turns the pathway on without any signal.',
        'Forgetting that a stuck-on downstream protein bypasses everything upstream of it.',
      ],
    },
    {
      id: 'feedback',
      title: 'Feedback: Settle It or Stoke It',
      core:
        'Feedback means the output of a process affects the process itself. In negative feedback the response counteracts the stimulus, returning a variable toward a set point; this is how organisms maintain homeostasis. Examples: rising blood glucose triggers insulin release, which lowers glucose; falling glucose triggers glucagon, which raises it; sweating cools an overheated body; an end product inhibits the first enzyme of its own pathway. In positive feedback the response amplifies the stimulus, pushing the system further from its starting point until an outside event ends it. Examples: oxytocin and labor contractions, platelets activating more platelets during clotting, ethylene speeding fruit ripening, and Na⁺ channels opening during an action potential. Disrupting feedback causes disease: in type 1 diabetes the immune system destroys insulin-making beta cells, and in type 2 diabetes cells respond poorly to insulin. "Negative" and "positive" describe direction, not whether the loop is good or bad.',
      keyTerms: [
        ['negative feedback', 'response opposes the change, restoring the set point'],
        ['positive feedback', 'response reinforces the change, amplifying it'],
        ['set point', 'the target value a homeostatic system maintains'],
        ['homeostasis', 'maintaining a stable internal environment'],
        ['antagonistic hormones', 'hormones with opposite effects, such as insulin and glucagon'],
      ],
      valley: {
        analogy:
          'A bath keeper who adds cool water when the pool runs hot and warm water when it runs cool is negative feedback, holding the set point. A frog chorus where each croak sets off more croaks until the rain bell scatters them is positive feedback: the output pushes itself further until an outside event ends it.',
        breaks:
          'The keeper and the frogs decide what to do, but hormones and enzymes respond automatically to molecule levels. Neither direction is a judgment that the loop is good or bad.',
      },
      everyday: {
        analogy:
          'An oven thermostat switches the heat off when it gets too hot and on when it cools: negative feedback around a set point. A microphone squealing into its own speaker, louder and louder until someone unplugs it, is positive feedback.',
        breaks:
          'An oven has one sensor and one heater, while the body often uses antagonistic hormones such as insulin and glucagon to push in opposite directions. A squeal is just a nuisance, but positive feedback such as clotting is useful.',
      },
      table: {
        caption: 'Feedback at a glance',
        cols: ['Type', 'Effect on stimulus', 'Example', 'Ends when'],
        rows: [
          ['Negative', 'Reduces it', 'Insulin lowers blood glucose', 'Never; it keeps running to hold the set point'],
          ['Negative', 'Reduces it', 'End-product inhibition of an enzyme', 'Product falls, enzyme resumes'],
          ['Positive', 'Amplifies it', 'Oxytocin and labor contractions', 'Birth'],
          ['Positive', 'Amplifies it', 'Platelet activation during clotting', 'The wound is sealed'],
          ['Positive', 'Amplifies it', 'Ethylene and fruit ripening', 'Fruit is ripe'],
        ],
      },
      mnemonic:
        '"Negative Neutralizes, Positive Pushes." Insulin = "IN goes the glucose" (into cells, so blood glucose drops); Glucagon = "glucose is GONE, release more."',
      palace:
        'Under the yuzu trees a tortoise with a thermometer on a string pours cool water whenever the little pool runs hot, bringing the temperature back down (negative). Beside him a nest of chicks gets louder each time a neighbor chirps, shrieking until the supper bell ends it (positive). A sugar cube bounces between an insulin plunger pushing it down and a glucagon pump lifting it up.',
      apply: [
        'Identify the stimulus (the change) and the response.',
        'Ask: does the response make the stimulus smaller (negative) or bigger (positive)?',
        'For positive feedback, name the outside event that ends the loop.',
        'For disease questions, find which part of the loop fails (hormone missing or receptors not responding) and predict the variable drifting from its set point.',
      ],
      traps: [
        'Reading "negative" as harmful and "positive" as helpful.',
        'Calling shivering positive feedback because it increases heat. It counteracts a temperature drop, so it is negative feedback.',
        'Mixing up insulin (lowers glucose) and glucagon (raises glucose).',
      ],
    },
    {
      id: 'cell-cycle-mitosis',
      title: 'The Cell Cycle and Mitosis',
      core:
        'The eukaryotic cell cycle is interphase (G1, S, G2) followed by the mitotic phase (mitosis plus cytokinesis). In G1 the cell grows; in S it replicates its DNA, so each chromosome becomes two sister chromatids joined at a centromere and the DNA content doubles; in G2 it prepares for division. Cells that stop dividing, such as most mature neurons, exit into G0 but remain metabolically active. In mitosis: prophase (chromosomes condense, spindle forms), metaphase (chromosomes align at the plate, attached at kinetochores to both poles), anaphase (sister chromatids separate, so the chromosome count briefly doubles), telophase (nuclei re-form). Cytokinesis then divides the cytoplasm by a cleavage furrow in animals or a cell plate in plants. Counting by centromeres, a 2n cell keeps 2n chromosomes from G1 through metaphase while its DNA doubles at S; each daughter ends with 2n chromosomes and the original DNA amount. Mitosis makes genetically identical cells for growth, repair, and asexual reproduction. The mitotic index (cells in mitosis ÷ total cells) estimates how fast a tissue is dividing, and the fraction of cells in a phase estimates the share of time spent in it.',
      keyTerms: [
        ['sister chromatids', 'the two identical copies of a replicated chromosome, joined at the centromere'],
        ['kinetochore', 'protein structure at the centromere where spindle microtubules attach'],
        ['G0', 'a nondividing state outside the cycle'],
        ['cytokinesis', 'division of the cytoplasm (cleavage furrow or cell plate)'],
        ['mitotic index', 'cells in mitosis ÷ total cells counted'],
      ],
      valley: {
        analogy:
          'Say you glance across the Yuzu Grove and 10% of the fruit are in the middle of splitting (mitosis) while the rest are growing and copying (interphase). Then roughly 10% of the cycle is spent in mitosis, and that snapshot fraction is the mitotic index.',
        breaks:
          'Fruit on a branch do not divide like cells, and a snapshot only estimates time in each phase if cells are dividing steadily and independently of when you look. Cells also cannot go on until checkpoints allow it.',
      },
      everyday: {
        analogy:
          'Making two identical lunch boxes: gathering food and copying the recipe card is interphase (the copying is S phase), lining the items up down the middle is metaphase, sliding the halves to opposite sides is anaphase, and closing two boxes is telophase and cytokinesis.',
        breaks:
          'A cook can pause or skip a step at will. Cells move through the cycle at different rates, some exit into G0 for years, and the DNA copy made in S phase is checked before division.',
      },
      table: {
        caption: 'Chromosome count (by centromeres) and DNA in a 2n cell',
        cols: ['Phase', 'Chromosomes', 'DNA (G1 = 1×)', 'Chromatids per chromosome'],
        rows: [
          ['G1', '2n', '1×', '1'],
          ['S', '2n', '1× → 2×', '1 → 2'],
          ['G2 / prophase / metaphase', '2n', '2×', '2'],
          ['Anaphase (one cell)', '4n', '2×', '1'],
          ['Each daughter after cytokinesis', '2n', '1×', '1'],
        ],
      },
      mnemonic:
        '"Go Sign Go, PMAT-C": G1, S, G2, then Prophase (prepare), Metaphase (middle), Anaphase (apart), Telophase (two nuclei), Cytokinesis (cut).',
      palace:
        'On one round yuzu in the grove, each phase happens in turn: it fattens (G1), photocopies its seeds with a loud whirring (S), stretches (G2), clumps its threads into tight balls (prophase), lines them up around its middle (metaphase), rips them apart with a wet tearing sound (anaphase), and splits into two fruits with a snap (telophase and cytokinesis).',
      apply: [
        'For counting problems, count chromosomes by centromeres and DNA separately; DNA doubles in S, chromosome number doubles only in anaphase.',
        'Mitotic index = (prophase + metaphase + anaphase + telophase) ÷ total cells counted.',
        'Time in a phase ≈ (fraction of cells in that phase) × (total cycle length).',
        'Identify phases from images by landmarks: condensed chromosomes, alignment, separation, two nuclei.',
      ],
      traps: [
        'Doubling the chromosome number in G2. DNA doubles, but chromosome count does not.',
        'Dividing by interphase cells instead of total cells for the mitotic index.',
        'Saying DNA replicates during prophase.',
        'Calling interphase a "resting" phase.',
      ],
    },
    {
      id: 'cell-cycle-regulation',
      title: 'Checkpoints, Cancer, and Apoptosis',
      core:
        'The cell cycle is controlled by internal and external signals. Cyclin-dependent kinases (CDKs) are present at fairly constant levels but are active only when bound to cyclins, whose levels rise and fall each cycle. Cyclin–CDK complexes such as MPF phosphorylate target proteins that push the cell past checkpoints. At the G1 checkpoint the cell checks size, nutrients, growth factors, and DNA damage before committing to S; at the G2 checkpoint it checks that DNA replication is complete and undamaged; at the M (spindle) checkpoint it delays anaphase until every chromosome is attached to the spindle. Proteins such as p53 halt the cycle or trigger apoptosis when DNA is damaged. Cancer results from accumulated mutations: gain-of-function mutations turn proto-oncogenes (which promote division, such as Ras) into oncogenes, and loss-of-function mutations disable tumor suppressors (such as p53). Cancer cells ignore density-dependent inhibition and growth-factor requirements. Apoptosis is orderly, signal-driven programmed cell death that removes damaged or unneeded cells, as in shaping fingers during development.',
      keyTerms: [
        ['cyclin', 'a regulatory protein whose levels rise and fall through the cycle'],
        ['CDK', 'a kinase that is active only when bound to a cyclin'],
        ['checkpoint', 'a control point where signals decide whether the cycle continues'],
        ['proto-oncogene / oncogene', 'a normal division-promoting gene / its overactive mutant form'],
        ['tumor suppressor', 'a gene whose product brakes division or triggers apoptosis, such as p53'],
        ['apoptosis', 'programmed, controlled cell death'],
      ],
      valley: {
        analogy:
          'Three gatekeepers stand along the grove path: one before DNA copying begins (G1), one before mitosis begins (G2), and one before the sister chromatids are pulled apart (M). Cancer is like a "go" lantern stuck lit (oncogene) while the gatekeeper who could halt things is gone (tumor suppressor).',
        breaks:
          'A gatekeeper is one animal making a call. A checkpoint is many proteins whose activity changes with signals, and cancer comes from mutations in the genes for such proteins.',
      },
      everyday: {
        analogy:
          'A bus driver checks fuel and route before committing to the trip (G1), checks that boarding is complete and nothing is damaged before closing up (G2), and will not pull away until everyone is secured (M). A stuck accelerator is an oncogene; failed brakes are a lost tumor suppressor.',
        breaks:
          'A bus trip can be stopped and redone. A cell that slips past a checkpoint with damaged DNA passes that damage to its daughter cells.',
      },
      table: {
        caption: 'Checkpoints at a glance',
        cols: ['Checkpoint', 'Checks', 'If it fails'],
        rows: [
          ['G1', 'Size, nutrients, growth factors, DNA damage', 'Cell enters G0 or repairs; may undergo apoptosis'],
          ['G2', 'DNA fully and correctly replicated', 'Mitosis delayed for repair'],
          ['M (spindle)', 'All chromosomes attached to the spindle', 'Anaphase delayed'],
        ],
      },
      mnemonic:
        '"Gas and Brakes": proto-oncogenes are the gas pedal (stuck gas = oncogene), tumor suppressors are the brakes (cut brakes = lost p53). Cancer usually needs both a stuck pedal and failed brakes.',
      palace:
        'Around the trunk in the Yuzu Grove stand three gatekeepers holding stop paddles marked G1, G2, and M. A cyclin balloon inflates and pops each cycle, briefly lifting a CDK kinase off the ground. One fruit slips right past a gatekeeper whose paddle has snapped (lost p53), while a tidy basket labeled APOPTOSIS neatly gathers up damaged fruit.',
      apply: [
        'Tie each checkpoint to what it checks; questions often describe the problem and ask which checkpoint stops it.',
        'Remember: cyclin levels oscillate, CDK levels stay constant, activity requires both.',
        'Classify a cancer mutation: overactive division promoter (oncogene, gain of function) or lost brake (tumor suppressor, loss of function).',
        'Link apoptosis to development and to removing cells with irreparable DNA damage.',
      ],
      traps: [
        'Saying CDK levels rise and fall. It is cyclin levels that oscillate.',
        'Saying tumor suppressors speed up division.',
        'Confusing apoptosis (programmed) with necrosis (injury death).',
        'Believing one mutation is always enough to cause cancer.',
      ],
    },
  ],
  strategy: {
    memorize: [
      'Walk the Yuzu Grove in order: whispered leaf (reception), pollen relay (transduction), three bell-leaves (pathway changes), tortoise and chicks (feedback), the splitting yuzu (cycle), gatekeepers with stop paddles (checkpoints).',
      'Day 1 / 3 / 7 / 14 spaced reviews: redraw the GPCR chain from ligand to response from memory, then check it.',
      'Chunk the cell cycle into two cards: "what doubles when" (DNA at S, chromosome count at anaphase) and "what each checkpoint checks".',
      'Run a quick flash drill pairing each feedback example to its type: labor, clotting, ripening, and action potential are positive; glucose, temperature, ADH, and end-product inhibition are negative.',
      'Say "Dead, Stuck, Sticky" aloud whenever you see a mutation question until the three outcomes are automatic.',
    ],
    apply: [
      'For amplification, mitotic index, and chromosome-count problems, write the formula before plugging numbers in; most errors come from the wrong denominator or counting chromatids.',
      'In FRQs, name the specific molecule at every pathway step (ligand, receptor, relay, second messenger, kinase, response).',
      'For "predict the effect" questions, state the result both with and without the signal.',
      'In feedback FRQs, explicitly state the stimulus, the response, and whether the response opposes or amplifies the stimulus.',
      'For cancer prompts, use the words gain of function / proto-oncogene and loss of function / tumor suppressor.',
    ],
  },
}
