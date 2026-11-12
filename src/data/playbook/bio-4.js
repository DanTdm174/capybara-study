// bio-4 · Cell Communication and Cell Cycle — concept chapter.
// Locus: The Coaches' Booth. Boss: The Rogue Kinase Slime.
export default {
  unitId: 'bio-4',
  hook: 'HEADSET ON IN THE COACHES\' BOOTH. One whisper into a headset moves a whole stadium, and a green slime is oozing past every checkpoint official on the field. Learn the relay, learn the checkpoints, and drain the Rogue Kinase Slime before it divides again.',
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
      casino: {
        analogy:
          'Think of the casino floor\'s comms rules as a paytable of channels. A dealer tapping the next dealer\'s shoulder is direct contact; a pit boss calling the nearby tables is paracrine; a PA announcement to the whole building is endocrine. Only tables with the right earpiece (the receptor) act on the call, so the same announcement pays out differently on the craps floor and in the poker room.',
        breaks:
          'Breaks: casino staff decide whether to listen, but a cell has no choice. If it has the receptor, the ligand binds by shape and chemistry; if it lacks the receptor, the signal does nothing to it at all.',
      },
      hawks: {
        analogy:
          'In the Coaches\' Booth the coordinator never touches the ball. The play call goes out over radio (endocrine, long range), a position coach shouts to the players near him (paracrine), and a lineman taps the guy next to him (direct contact). Only players wearing the helmet speaker (the receptor) hear the radio call.',
        breaks:
          'Breaks: a play call is one message meant for everyone. In cells the same ligand can trigger completely different responses in different cell types, depending on their receptors and relay proteins.',
      },
      table: {
        caption: 'Signal channel paytable',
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
        'In the Coaches\' Booth, a headset cord snakes out the window and plugs straight into a player\'s helmet (direct contact). Next to it a coach yells through a paper cone at the next row (local), a blimp drops a glowing hormone pill into the bloodstream of the crowd (endocrine), and a tank of glowing bacteria only lights up once it gets crowded enough (quorum sensing). Hear the static, smell the pill\'s minty coating.',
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
      casino: {
        analogy:
          'Read a cascade like a progressive payout table: say one player\'s bet triggers a bonus round that lights 10 machines, each of which lights 10 more, and each of those pays 10 chips. The multipliers stack: 1 × 10 × 10 × 10 = 1,000 chips from one trigger. That stacking of multipliers is signal amplification, and you compute it by multiplying the fan-out at each step.',
        breaks:
          'Breaks: a bonus round is random and pays out by chance, but each step of a cascade is a deterministic enzyme reaction, and phosphatases actively shut it off. Also, real casino payouts are built so the house keeps the edge; a cell is not "betting" anything.',
      },
      hawks: {
        analogy:
          'The coordinator whispers one play into the headset (the ligand at the receptor). The quarterback relays it in the huddle (G protein), the huddle sends it to all eleven players (second messenger), and every player executes an assignment (phosphorylated targets). One whisper becomes eleven moving bodies, which is amplification.',
        breaks:
          'Breaks: eleven players is a small fixed number, but a cascade multiplies at every step and can reach millions of molecules. And players can freelance; a kinase only does what its shape and its substrate allow.',
      },
      table: {
        caption: 'The GPCR relay, step by step',
        cols: ['Step', 'Player', 'What it does'],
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
        '"Real Teams Run Plays": Reception, Transduction, Response; and for the GPCR chain, "Good Athletes Can Pass Perfectly" = G protein, Adenylyl cyclase, cAMP, Protein kinase A, Phosphorylated targets.',
      palace:
        'In the booth, a coach (the ligand) whispers into a headset shaped like a receptor that twists in his hand. A green-glowing G protein runs a GTP coin down to an adenylyl-cyclase vending machine that spits out a blizzard of cAMP confetti. Each confetti flake lands on a kinase who slaps phosphate stickers on ten players, and the sound grows from a whisper to a roar.',
      apply: [
        'Label the three stages: reception, transduction, response.',
        'For amplification math, multiply the fan-out at every step (and by the number of ligand molecules).',
        'Track ON and OFF switches: GTP vs. GDP, phosphorylated vs. dephosphorylated, cAMP made vs. broken down.',
        'For an FRQ, state the specific molecule at each step and connect it to the observed response.',
      ],
      traps: [
        'Adding the fan-out numbers instead of multiplying them.',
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
      casino: {
        analogy:
          'Picture a payout chain that needs every approval: trigger → floor approval → cage → payout. If the cage is closed (loss of function), no payout happens no matter how many triggers. If the cage is jammed open (constitutive), chips flow with no trigger. If nobody ever closes the payout after it starts (no shut-off), a normal win keeps paying long after it should stop.',
        breaks:
          'Breaks: in a casino a manager could spot the jam and step in. In a cell nothing "notices" a stuck-on protein unless another regulatory system acts, which is why such mutations can lead to cancer.',
      },
      hawks: {
        analogy:
          'If the headset is dead, the play never reaches the field (no response). If the speaker is stuck on replaying the last call, the team keeps running that play with no new call (constitutive). If the ref never whistles the play dead, the play keeps going (shut-off blocked).',
        breaks:
          'Breaks: a team can call a timeout and fix the radio. A mutated protein stays broken in that cell and in every daughter cell it produces.',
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
        'On the booth wall hang three headsets: one cracked and silent (dead), one blaring the same play on a loop while sparks fly (stuck on), and one smeared with glue so the coach cannot take it off (sticky, no shut-off). The Rogue Kinase Slime is drooling on the stuck-on one.',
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
      title: 'Feedback: Hold the Line or Floor It',
      core:
        'Feedback means the output of a process affects the process itself. In negative feedback the response counteracts the stimulus, returning a variable toward a set point; this is how organisms maintain homeostasis. Examples: rising blood glucose triggers insulin release, which lowers glucose; falling glucose triggers glucagon, which raises it; sweating cools an overheated body; an end product inhibits the first enzyme of its own pathway. In positive feedback the response amplifies the stimulus, pushing the system further from its starting point until an outside event ends it. Examples: oxytocin and labor contractions, platelets activating more platelets during clotting, ethylene speeding fruit ripening, and Na⁺ channels opening during an action potential. Disrupting feedback causes disease: in type 1 diabetes the immune system destroys insulin-making beta cells, and in type 2 diabetes cells respond poorly to insulin. "Negative" and "positive" describe direction, not whether the loop is good or bad.',
      keyTerms: [
        ['negative feedback', 'response opposes the change, restoring the set point'],
        ['positive feedback', 'response reinforces the change, amplifying it'],
        ['set point', 'the target value a homeostatic system maintains'],
        ['homeostasis', 'maintaining a stable internal environment'],
        ['antagonistic hormones', 'hormones with opposite effects, such as insulin and glucagon'],
      ],
      casino: {
        analogy:
          'Negative feedback is a bankroll stop rule: say you play with a fixed limit and walk away from the table when you drift too far either way, pulling you back to your planned budget. Positive feedback is a progressive jackpot meter: every bet feeds the meter, the bigger meter attracts more bets, and the loop runs until someone hits it and resets it.',
        breaks:
          'Breaks: a player chooses a stop rule, but hormones and enzymes respond automatically. A jackpot meter also does not make anyone more likely to win; the meter grows, but each spin\'s odds stay the same.',
      },
      hawks: {
        analogy:
          'Negative feedback is the defense adjusting: the offense gains yards, so the defense shifts to cut gains back toward zero. Positive feedback is the crowd at Lumen Field: a big play makes the 12s louder, the noise fires up the defense, which makes another stop, which makes the crowd louder still, until the whistle ends the drive.',
        breaks:
          'Breaks: crowd noise and defensive choices involve people deciding things. In cells the loops run on concentrations of molecules, with no decision maker.',
      },
      table: {
        caption: 'Feedback paytable',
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
        'Behind the booth glass sits a thermostat dressed as a referee, blowing the whistle to bring the temperature back down (negative). Beside him a speaker stack keeps feeding its own microphone, howling louder and louder until a coach yanks the plug (positive). A sugar cube bounces between an insulin plunger pushing it down and a glucagon pump lifting it up.',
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
      casino: {
        analogy:
          'Read the cell cycle as a shift schedule on the floor: say most of a dealer\'s shift is setup, counting, and restocking (interphase), and only a short burst is the actual payout (mitosis). If you walk the floor and 10% of tables are mid-payout, then roughly 10% of each shift is payout time. That snapshot fraction is the mitotic index.',
        breaks:
          'Breaks: dealers can start payouts whenever they like, but cells cannot divide until checkpoints approve. And a snapshot only estimates time in each phase if cells are dividing at a steady rate.',
      },
      hawks: {
        analogy:
          'Interphase is the whole practice week: film, lifting, walk-throughs, and copying the playbook (S phase). Game day is mitosis: line up (metaphase), snap and split to opposite sides (anaphase), and two identical squads leave the field (telophase and cytokinesis).',
        breaks:
          'Breaks: practice and games alternate on a fixed calendar. Cells move through the cycle at different rates, some exit into G0 for years, and the "copy" in S phase must be checked for errors before division.',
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
        'On the booth\'s play clock, green slime shows each phase: it fattens (G1), photocopies itself with a loud whirring copier (S), stretches (G2), clumps into tight balls (prophase), lines up on the 50-yard line (metaphase), rips apart with a wet tearing sound (anaphase), and splits into two blobs with a snap (telophase and cytokinesis).',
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
      casino: {
        analogy:
          'Picture pit bosses at fixed checkpoints on a high-stakes table: before the deal (G1), before the payout is prepared (G2), and before the chips move (M). Play continues only when each one confirms the deck is whole and the chips are counted. Cancer is like a table where the "go" light is jammed on (oncogene) and the pit boss who can close the table is gone (tumor suppressor).',
        breaks:
          'Breaks: a pit boss is one person making a call. A checkpoint is many proteins whose levels rise and fall, and cancer comes from mutations in those genes, not from anyone bribing a guard.',
      },
      hawks: {
        analogy:
          'Officials at checkpoints: the line judge checks alignment before the snap (G1), the replay booth reviews before the score counts (G2), and the referee will not let the play go until everyone is set (M checkpoint). The Rogue Kinase Slime is a team that never waits for the whistle.',
        breaks:
          'Breaks: officials can be argued with and plays can be redone. A cell that slips past a checkpoint with damaged DNA passes that damage to every daughter cell.',
      },
      table: {
        caption: 'Checkpoint paytable',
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
        'Around the booth\'s play clock stand three striped officials holding stop signs at G1, G2, and M. A cyclin balloon inflates and pops each cycle, briefly lifting a CDK kinase off the floor. The green slime oozes right past an official whose whistle has been cut (lost p53), while a confetti cannon labeled APOPTOSIS neatly vacuums up broken cells.',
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
      'Walk the Coaches\' Booth in order: headset (reception), confetti relay (transduction), three broken headsets (pathway changes), thermostat ref and howling speaker (feedback), slime on the play clock (cycle), officials with stop signs (checkpoints).',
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
