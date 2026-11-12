// THEME BIBLE for the 8-bit upgrade. Plain data, no imports.
// One unit = one place in Lumen Field = one boss. PALACE.route[i].locus and
// UNIT_THEME[unitId].arena are the same place on purpose: keep it that way.
// Extra keys beyond the agreed shape: UNIT_THEME[*].hawkBreaks / casinoBreaks
// (the mandatory "where the analogy fails" line for each lens).

// The one place the product name lives in the web app. (The Mac wrapper reads
// `productName` from package.json; index.html and the manifest repeat it.)
export const APP_NAME = "Capybara Study"

export const PALETTE = {
  navy: "#002244",
  action: "#8fd45a",
  wolf: "#b9b2a3",
  ink: "#0B0F1A",
  chalk: "#F8F8F8",
  jackpot: "#FCC000",
  flag: "#E4003A",
  rain: "#3CBCFC",
  neon: "#9878F8",
  ember: "#F87858",
}

export const WORLD = {
  title: "DOPAMINE CASINO: LEGEND OF THE 12s",
  tagline: "A calm place to study anything. Short reps, spaced review, friendly rivals.",
  hubName: "The Lumen Lobby",
  currency: { name: "Hawk Chips", icon: "🪙" },
  pullName: "The Blue Friday Reel",
  trainingName: "Training Camp",
  fightName: "Boss Kickoff",
}

export const PALACE = {
  venue: "Lumen Field",
  intro:
    "Walk the stadium in the same order every time: in through the gate, around the concourse, down to the field, back through the tunnel, then up and up until you are standing in the roof arches. At each stop, pause and replay the ridiculous scene with all five senses before you move on. On exam day, when a question names a unit, walk straight to its stop and read the answer off the scene.",
  route: [
    {
      unitId: "stats-1",
      locus: "The North Gate Turnstiles",
      walk: "Start outside in the drizzle and push through the turnstiles at the north gate.",
      image:
        "A dragon in a ticket-taker vest pulls seat numbers out of a helmet and only lets those fans in (a random sample), while a scalper who reeks of burnt garlic fries screams that only volunteers should count (bias). Inside, fans stack themselves into a human histogram, and one giant foam finger yanks the MEAN banner sideways while the MEDIAN mascot stays planted in the middle, yawning.",
    },
    {
      unitId: "stats-2",
      locus: "The Main Concourse",
      walk: "Follow the smell of chowder from the turnstiles onto the main concourse.",
      image:
        "A hydra runs the whole row of food carts, and every head flips a chowder bowl that lands either SPLAT or SAVE: a fixed number of heads, the same chance each flip, no head watching any other. A cash register spits out one endless receipt, the long-run average, which flaps against your face and smells like clam.",
    },
    {
      unitId: "stats-3",
      locus: "The Hawks Nest",
      walk: "Leave the concourse and climb the metal bleachers into the Hawks Nest behind the end zone.",
      image:
        "A ghost wearing a tall hat stamped with a P floats over one section, counting what fraction of fans are waving flags and shrieking the number through a megaphone. It throws a fishing net (the interval) over the crowd trying to snag the true stadium-wide proportion, while the bleachers boom under your feet and a referee keeps asking how surprising that count would be if nothing had changed.",
    },
    {
      unitId: "stats-4",
      locus: "The 12 Flag Deck",
      walk: "Shuffle along the top row of the Hawks Nest and step out onto the deck where the 12 flag is raised.",
      image:
        "A stone titan hauls the 12 flag up the pole, and the flag has a giant x with a bar over it stitched on. With only a few fans on the rope the pole whips around with fat, floppy tails; every extra pair of hands (another degree of freedom) stiffens it until it stands nearly as steady as the normal curve painted on the wall. The rope is wet, cold, and burns your palms.",
    },
    {
      unitId: "stats-5",
      locus: "The Home Sideline",
      walk: "Ride the flag rope down from the deck and land in the grass on the home sideline.",
      image:
        "A wailing wraith drags a glowing chalk line through a mess of scattered cleat prints, tilting it until the squared gaps above and below are as small as they can get, while the chain gang measures each gap straight up and down. The line keeps running past the last cleat print and vanishes into the tunnel fog, where nobody has any data and the wraith's voice suddenly cracks.",
    },
    {
      unitId: "bio-1",
      locus: "The Players' Tunnel",
      walk: "Follow the chalk line off the end of the sideline and into the misty players' tunnel.",
      image:
        "The tunnel fog is made of tiny water droplets holding hands, sticking to each other and climbing the concrete walls, and they refuse to warm up no matter how hot the pyro gets. Blocking the way is a golem built of four snack-bar bricks: a pretzel (carbohydrate), a slab of butter (lipid), a strip of jerky (protein), and a twist of licorice (nucleic acid), and it snaps a link and spits water every time you pull a brick apart.",
    },
    {
      unitId: "bio-2",
      locus: "The Locker Room",
      walk: "At the end of the tunnel, shoulder through the double doors into the locker room.",
      image:
        "The door is two layers of shoulder pads facing back to back, with a bouncer who only waves certain visitors through his personal gate. Inside: the head coach's office guards the master playbook (nucleus), battery chargers hum and glow hot (mitochondria), the equipment manager tags and ships jerseys (Golgi), and a laundry shredder eats anything worn out (lysosome). One locker has teeth, because it is the mimic.",
    },
    {
      unitId: "bio-3",
      locus: "The Generator Room",
      walk: "Take the service corridor behind the locker room down to the humming generator room.",
      image:
        "A robot has dammed a screaming crowd of fans (protons) behind a wall, and the only way out is a single turnstile that spins a rotor and stamps out ATP coins with every click. Popcorn kernels (glucose) burn in the furnace, oxygen stands at the end of the line catching spent electrons and dripping water, and cables from the solar roof keep delivering fresh sugar.",
    },
    {
      unitId: "bio-4",
      locus: "The Coaches' Booth",
      walk: "From the generator room, ride the freight elevator all the way up to the coaches' booth.",
      image:
        "A coach whispers one play into a headset, the receiver on the sideline never sees the coach, and each assistant who hears it shouts to three more until the whole field is moving (one signal, huge response). Around the play clock stand striped officials at checkpoints, and a green slime keeps oozing past them without stopping, splitting into two, then four, then a booth full of slime.",
    },
    {
      unitId: "bio-5",
      locus: "The Draft Room",
      walk: "Slide down the hall from the coaches' booth into the windowless draft room.",
      image:
        "A kraken shuffles two decks of draft cards, one from each parent, and its arms tear matching cards in half and tape the pieces together the other way round (crossing over). It deals twice and ends with four small stacks, each holding only half a deck and no two alike, while ink drips on a whiteboard covered in a grid of two-letter combos.",
    },
    {
      unitId: "bio-6",
      locus: "The Video Board Control Room",
      walk: "Walk out of the draft room and through the next door, into the glow of the video board control room.",
      image:
        "A serpent coils around the master playbook, which never leaves its vault; a runner copies ONE play onto a wristband, sprints it to the board, and a machine reads it three letters at a time, snapping together a chain of colored pixels that folds into a picture. On the wall is a huge light switch with a grumpy repressor sitting on it, and he only gets off when someone hands him the right snack.",
    },
    {
      unitId: "bio-7",
      locus: "The Spiral Ramps",
      walk: "Leave the control room and start climbing the long spiral ramps toward the upper deck.",
      image:
        "Sideways rain floods the ramp and the fans climbing it were already different before the storm: the ones born with ponchos reach the next level, and the kids on the next level are mostly poncho kids. Nobody grew a poncho by wanting one. At the landing a basilisk has frozen one crowd solid, and five statues hold signs for the only way nothing ever changes: no mutation, random mating, no selection, huge crowd, nobody in or out.",
    },
    {
      unitId: "bio-8",
      locus: "The Roof Arches",
      walk: "Step off the top of the ramps and climb a ladder out onto the white roof arches, with the Sound spread out below.",
      image:
        "A leviathan surfaces in the Sound and on its back stands a pyramid of sea life: a wide floor of plankton, fewer herring, fewer salmon, one orca on top, each layer shrinking because most of the energy leaks away as heat you can feel on your face. One arch shoots up like a rocket and then bends flat at the top where the stadium is full, while carbon and nitrogen ride a Ferris wheel around and around and never leave.",
    },
  ],
}

/** The memory-palace stop for a unit ({ locus, walk, image }), or null if its course has none written. */
export const routeStop = (unit) => PALACE.route.find((r) => r.unitId === unit?.id) || null

// Each unit sits in one half of the valley, by its position in its course. Heroes
// are at home in one half (or both): the engine gives them a small bonus there.
export const ELEMENTS = ["warm", "cool"]
export const unitElement = (unit) => ELEMENTS[(unit?.index || 0) % ELEMENTS.length]

export const UNIT_THEME = {
  "stats-1": {
    boss: "Biasmaw the Sample Dragon",
    bossTitle: "Hoarder of Convenient Data",
    sprite: "dragon",
    bossColor: "#22d3ee",
    arena: "The North Gate Turnstiles",
    taunt: [
      "A giant volunteer poll beats a small random sample. Bigger is always better!",
      "Random sampling, random assignment... same spell, different name!",
      "One wild outlier? The mean never even flinches!",
    ],
    telegraphs: [
      { name: "Voluntary Response Roar", tell: "Biasmaw inhales the loudest opinions in the crowd...", kind: "heavy" },
      { name: "Outlier Tail Whip", tell: "A foam finger the size of a bus rises behind the dragon.", kind: "debuff" },
      { name: "Convenience Hoard", tell: "Biasmaw curls around the fans standing closest to the gate.", kind: "shield" },
    ],
    analogyFamily: "Scouting and the gate: who gets counted, and how you describe a roster. Casino side: auditing a machine before you trust it.",
    hawkLens:
      "Scouting a draft class: you cannot watch every player, so how you pick who to watch decides whether your report describes the whole class or just the loud ones.",
    hawkBreaks:
      "Real scouts deliberately pick who to watch; statistics demands that chance does the picking, and that is exactly what makes the sample trustworthy.",
    casinoLens:
      "Auditing a slot machine: you log a random set of spins and summarize the payouts with shape, center, and spread before believing anything on the sign.",
    casinoBreaks:
      "A machine's true odds are fixed by its programming and could be read off a spec sheet; a real population has no spec sheet, so sampling is the only way in.",
  },
  "stats-2": {
    boss: "Binomialisk the Coin-Flip Hydra",
    bossTitle: "Every Head a Trial",
    sprite: "hydra",
    bossColor: "#a78bfa",
    arena: "The Main Concourse",
    taunt: [
      "Five losses in a row? The next one is DUE. Bet it all!",
      "Mutually exclusive, independent... same thing, kid!",
      "Expected value is exactly what you will win on the next spin!",
    ],
    telegraphs: [
      { name: "N-Headed Flip", tell: "Every head lifts a chowder bowl at once.", kind: "multi" },
      { name: "Gambler's Fallacy Fog", tell: "The hydra hisses that your luck is about to turn...", kind: "debuff" },
      { name: "House Edge Siphon", tell: "A tiny coin slot opens in the hydra's belly.", kind: "drain" },
    ],
    analogyFamily: "The paytable: RTP, house edge, and expected value over the long run. Football side: fourth-down decisions and field-goal attempts as repeated trials.",
    hawkLens:
      "Going for it on fourth down is a probability call: you weigh each outcome by its chance and play the option with the best long-run average, knowing any single try can still fail.",
    hawkBreaks:
      "Football plays are not independent, identical trials: the defense adjusts, players tire, and the chance of success shifts from snap to snap.",
    casinoLens:
      "A paytable is a probability distribution: multiply every payout by its chance, add them up, and you get the expected value, which is what RTP reports.",
    casinoBreaks:
      "RTP describes the average over a huge number of spins, never the next spin; the machine has no memory, so a cold streak makes nothing due.",
  },
  "stats-3": {
    boss: "The P-Hat Phantom",
    bossTitle: "Haunter of the Null",
    sprite: "ghost",
    bossColor: "#f472b6",
    arena: "The Hawks Nest",
    taunt: [
      "A p-value is the chance the null hypothesis is true. Write that down!",
      "Failed to reject? Congratulations, you PROVED the null!",
      "Ninety-five percent confident means ninety-five percent of fans sit inside the interval!",
    ],
    telegraphs: [
      { name: "Null Shroud", tell: "The Phantom wraps itself in a cloak marked with a tiny zero.", kind: "shield" },
      { name: "Type I Shriek", tell: "The Phantom points at nothing and screams that it found something.", kind: "heavy" },
      { name: "Margin Leech", tell: "The fishing net around you starts shrinking...", kind: "drain" },
    ],
    analogyFamily: "The replay booth: a call on the field stands unless the evidence is strong. Casino side: testing whether a machine really pays what the sign claims.",
    hawkLens:
      "A replay review: the call on the field is the null hypothesis, and you only overturn it when the footage would be very surprising if that call were right.",
    hawkBreaks:
      "A replay official judges one play with their eyes; a significance test uses a calculated probability, and letting the call stand never means the call was proven correct.",
    casinoLens:
      "The sign says the machine hits a fixed share of the time; you record a sample of spins and ask how unusual your hit rate would be if the sign were honest.",
    casinoBreaks:
      "A small p-value is not the probability that the casino is lying; it is the probability of data this extreme assuming the sign is true.",
  },
  "stats-4": {
    boss: "Tailgate the t-Titan",
    bossTitle: "Lord of Heavy Tails",
    sprite: "titan",
    bossColor: "#fb923c",
    arena: "The 12 Flag Deck",
    taunt: [
      "Take a big sample and the whole population turns normal!",
      "Before and after on the same players? Just call it two separate samples!",
      "You do not know sigma? Use z anyway. Who is going to check?",
    ],
    telegraphs: [
      { name: "Heavy Tail Slam", tell: "The flagpole bends far, far out to one side.", kind: "heavy" },
      { name: "Degrees of Freeze", tell: "The Titan counts the hands on the rope and frowns.", kind: "debuff" },
      { name: "Standard Error Wall", tell: "Stone slabs stack up, thinner with every fan who joins.", kind: "shield" },
    ],
    analogyFamily: "Averages you can trust: a drive's average gain, a session's average win. Variance and bankroll on the casino side.",
    hawkLens:
      "Judging an offense by average yards per play from a handful of snaps: the fewer snaps you have, the wider your honest range for the true average has to be.",
    hawkBreaks:
      "Snaps in a real game are not a random sample; down, distance, and opponent change each one, so the conditions for inference would not actually hold.",
    casinoLens:
      "Estimating a machine's average payout from one short session: high variance and few spins mean a wide interval, and more spins shrink the standard error.",
    casinoBreaks:
      "A longer session narrows your estimate of the average; it does not pull your results back toward even or make a win more likely on the next spin.",
  },
  "stats-5": {
    boss: "The Least-Squares Wraith",
    bossTitle: "It Draws the Line",
    sprite: "wraith",
    bossColor: "#4ade80",
    arena: "The Home Sideline",
    taunt: [
      "Strong correlation? Then x CAUSES y. Case closed!",
      "Swap x and y and you get the very same line!",
      "My line is good forever. Follow it right off the edge of the data!",
    ],
    telegraphs: [
      { name: "Extrapolation Lunge", tell: "The chalk line stretches past the last cleat print, into the fog.", kind: "heavy" },
      { name: "Lurking Variable", tell: "Something unseen moves behind the Wraith.", kind: "debuff" },
      { name: "Correlation Chain", tell: "Glowing links snake toward your whole party.", kind: "multi" },
    ],
    analogyFamily: "Trend lines: the chain gang measuring gaps to a chalk line. Casino side: bet size versus session swings.",
    hawkLens:
      "Plot practice reps against game-day yards for many players and draw the one line that keeps your prediction errors as small as possible overall.",
    hawkBreaks:
      "A line that fits the group does not promise any one player's result, and more reps going with more yards does not show that reps cause the yards.",
    casinoLens:
      "Plot bet size against the size of the session swing: the fitted line's slope is the predicted change in swing for each extra chip bet.",
    casinoBreaks:
      "The line predicts only inside the range of bets you observed, and it describes a pattern in past sessions, not a lever that controls the next one.",
  },
  "bio-1": {
    boss: "The Hydrogen-Bond Golem",
    bossTitle: "Four Bricks, One Grudge",
    sprite: "golem",
    bossColor: "#38bdf8",
    arena: "The Players' Tunnel",
    taunt: [
      "Hydrogen bonds are what hold the H to the O inside one water molecule!",
      "Hydrolysis BUILDS polymers. It says so in the name!",
      "Heat a protein and its amino acid order scrambles!",
    ],
    telegraphs: [
      { name: "Cohesion Crush", tell: "The fog droplets link arms and pull tight.", kind: "heavy" },
      { name: "Dehydration Synthesis", tell: "The Golem wrings water out of two loose bricks...", kind: "shield" },
      { name: "Denature Blast", tell: "The tunnel pyro glows white-hot.", kind: "debuff" },
    ],
    analogyFamily: "Building blocks: position groups and linemen locking arms. Casino side: chips and how stacks are built and broken.",
    hawkLens:
      "An offensive line: each lineman's grip on the next is weak alone, but lock the whole line together and it holds, the way many weak hydrogen bonds give water its strength.",
    hawkBreaks:
      "Linemen choose to hold on; hydrogen bonds form and break constantly on their own because of partial charges, with no intent involved.",
    casinoLens:
      "Monomers are single chips and polymers are stacks: build a stack by snapping chips together (releasing a water each time) and cash it down by splitting them (spending a water).",
    casinoBreaks:
      "Chips in a stack are interchangeable; in a protein or nucleic acid the order of the monomers is the whole point and changes what the molecule does.",
  },
  "bio-2": {
    boss: "The Membrane Mimic",
    bossTitle: "It Looks Like a Locker",
    sprite: "mimic",
    bossColor: "#34d399",
    arena: "The Locker Room",
    taunt: [
      "Bigger cells trade with the outside faster. More room, more speed!",
      "Water always rushes toward the side with LESS solute!",
      "Facilitated diffusion burns ATP. Nothing rides free!",
    ],
    telegraphs: [
      { name: "Hypertonic Squeeze", tell: "The air turns salty and your water bottle starts to shrivel.", kind: "drain" },
      { name: "Selective Lid", tell: "The Mimic's lid slams shut to everything but its favorites.", kind: "shield" },
      { name: "Endocytosis Gulp", tell: "The locker door folds inward around you...", kind: "heavy" },
    ],
    analogyFamily: "The facility: every room has a job and the door decides who gets in. Casino side: the casino floor, the cage, and security.",
    hawkLens:
      "A team facility is a cell: the coach's office holds the playbook, the equipment staff package and ship, and the door staff decide exactly what crosses the threshold.",
    hawkBreaks:
      "Facility staff make decisions; membrane transport is driven by concentration gradients, molecule size and charge, and protein shape, not by judgment.",
    casinoLens:
      "The casino floor has a velvet rope: some guests drift in freely, some need a host to open a door, and getting anyone in against the flow of the crowd costs the house energy.",
    casinoBreaks:
      "A bouncer checks identity; a membrane does not recognize who a molecule is, only whether its size, polarity, and charge fit the path available.",
  },
  "bio-3": {
    boss: "Synthase-9000",
    bossTitle: "The ATP Turnstile",
    sprite: "robot",
    bossColor: "#facc15",
    arena: "The Generator Room",
    taunt: [
      "Plants photosynthesize, so they never need cellular respiration!",
      "Enzymes get used up. One reaction and they are scrap!",
      "The oxygen you breathe in leaves as carbon dioxide!",
    ],
    telegraphs: [
      { name: "Proton Gradient Surge", tell: "The crowd behind the wall presses harder and harder.", kind: "heavy" },
      { name: "Competitive Inhibitor", tell: "A decoy jams itself into your active site.", kind: "debuff" },
      { name: "ATP Drain", tell: "The rotor spins backward and your charge meter flickers.", kind: "drain" },
    ],
    analogyFamily: "Energy as bankroll: earn it, bank it, spend it. Football side: crowd noise as stored pressure that does work.",
    hawkLens:
      "Lumen Field noise is a gradient: the 12s pack in and build pressure, and that stored pressure does real work the moment it has one place to go.",
    hawkBreaks:
      "Crowd noise is sound, not a concentration difference; a proton gradient is literal particles piled up on one side of a membrane, and only ATP synthase lets them through to make ATP.",
    casinoLens:
      "Glucose is a big bill and ATP is spendable chips: respiration is the cage that breaks the bill into small chips the cell can actually use, losing some as heat on every exchange.",
    casinoBreaks:
      "A cashier's cage only moves value around and money can circulate forever; cells really lose usable energy as heat at each step and need a constant outside source.",
  },
  "bio-4": {
    boss: "The Rogue Kinase Slime",
    bossTitle: "It Skipped the Checkpoint",
    sprite: "slime",
    bossColor: "#f87171",
    arena: "The Coaches' Booth",
    taunt: [
      "Every signal has to cross the membrane to be heard!",
      "One signal in, one molecule out. Amplification is a myth!",
      "Checkpoints are optional. Divide, divide, DIVIDE!",
    ],
    telegraphs: [
      { name: "Cascade Split", tell: "The Slime wobbles, then pinches in the middle.", kind: "multi" },
      { name: "Checkpoint Skip", tell: "The Slime oozes past an official waving a flag.", kind: "heavy" },
      { name: "Signal Jam", tell: "Your headset fills with static.", kind: "debuff" },
    ],
    analogyFamily: "Play-calling: booth to headset to huddle to the field. Casino side: the pit boss relay and comps that trigger more comps.",
    hawkLens:
      "A play call is signal transduction: the coach never touches the ball, the call hits a headset, gets relayed and amplified through the huddle, and ends as eleven players moving.",
    hawkBreaks:
      "A play call carries the same message to everyone; in cells the same signal can trigger different responses depending on which receptors and relay proteins that cell has.",
    casinoLens:
      "The cell cycle is a table with pit bosses at fixed checkpoints: play only continues when each one confirms the chips are counted and the deck is whole.",
    casinoBreaks:
      "A pit boss is one person making a call; a checkpoint is many proteins whose levels rise and fall, and cancer comes from mutations in those genes, not from someone bribing a guard.",
  },
  "bio-5": {
    boss: "The Crossing-Over Kraken",
    bossTitle: "Shuffler of Decks",
    sprite: "kraken",
    bossColor: "#c084fc",
    arena: "The Draft Room",
    taunt: [
      "Meiosis makes identical cells, exactly like mitosis!",
      "Dominant means most common in the population!",
      "Genes sitting close together on one chromosome still sort independently!",
    ],
    telegraphs: [
      { name: "Crossover Grab", tell: "Two tentacles reach for matching cards.", kind: "debuff" },
      { name: "Independent Assortment", tell: "Eight arms fan out eight different hands.", kind: "multi" },
      { name: "Nondisjunction Yank", tell: "One tentacle refuses to let go of a pair...", kind: "heavy" },
    ],
    analogyFamily: "The draft and the deck: each parent contributes half, and the shuffle is where variety comes from.",
    hawkLens:
      "Every offspring is a two-team draft: each parent sends exactly one pick for every gene, and which of their two versions gets sent is up to chance.",
    hawkBreaks:
      "A front office picks on purpose and trades for need; alleles are passed on at random, with no scouting and no strategy.",
    casinoLens:
      "Meiosis is a shuffle and a deal: cards get swapped between matching decks, then dealt out so every hand holds half a deck and almost no two hands match.",
    casinoBreaks:
      "A dealer shuffles one deck of unrelated cards; chromosomes come in matched pairs, and genes close together on the same chromosome tend to travel together instead of shuffling freely.",
  },
  "bio-6": {
    boss: "The Operon Serpent",
    bossTitle: "Coiled Around the Switch",
    sprite: "serpent",
    bossColor: "#2dd4bf",
    arena: "The Video Board Control Room",
    taunt: [
      "Your cells differ because each one carries different DNA!",
      "Every single mutation changes the protein!",
      "Switch a gene off and it is deleted for good!",
    ],
    telegraphs: [
      { name: "Repressor Coil", tell: "The Serpent wraps itself around the big wall switch.", kind: "shield" },
      { name: "Frameshift Fang", tell: "One fang slides a single letter out of place...", kind: "heavy" },
      { name: "Silencing Hiss", tell: "The board dims, one panel at a time.", kind: "debuff" },
    ],
    analogyFamily: "Playbook to wristband to the play on the field: stored information, a working copy, a result. Casino side: the machine's program versus what shows on the reels.",
    hawkLens:
      "The master playbook stays locked up (DNA), one play gets copied to a wristband (mRNA), and the offense runs it on the field (protein); every player has the full playbook but each position only runs its own pages.",
    hawkBreaks:
      "A quarterback reads the wristband and can improvise; a ribosome reads three letters at a time with no understanding, so one shifted letter garbles everything after it.",
    casinoLens:
      "Every machine on the floor carries the same full program, but each cabinet is set to run only some games: same code, different switches flipped.",
    casinoBreaks:
      "A technician sets a cabinet once from the outside; cells flip their own genes on and off continuously in response to signals and conditions.",
  },
  "bio-7": {
    boss: "The Hardy-Weinberg Basilisk",
    bossTitle: "Its Gaze Stops Evolution",
    sprite: "basilisk",
    bossColor: "#a3e635",
    arena: "The Spiral Ramps",
    taunt: [
      "Individuals evolve if they just try hard enough!",
      "Fittest means strongest. Lift more, survive more!",
      "Mutations show up because the organism NEEDS them!",
    ],
    telegraphs: [
      { name: "Equilibrium Gaze", tell: "The Basilisk's eyes glow and the crowd stops moving.", kind: "shield" },
      { name: "Bottleneck Bite", tell: "The ramp narrows to the width of a single fan.", kind: "heavy" },
      { name: "Genetic Drift", tell: "A random gust scatters the flags of the smallest group.", kind: "drain" },
    ],
    analogyFamily: "Roster cuts and scheme fit: the environment decides which existing traits stay. Casino side: which strategies survive a long night.",
    hawkLens:
      "Roster cuts are selection: players arrive already different, the scheme and the season decide which traits stick, and over many seasons the roster's makeup shifts.",
    hawkBreaks:
      "Coaches cut with a goal in mind and players improve by training; natural selection has no goal, and traits earned in a lifetime are not passed on, only heritable variation counts.",
    casinoLens:
      "Fill a room with players using different fixed strategies: over a long night the ones whose strategy suits the house rules still have chips, and the mix of strategies in the room has changed.",
    casinoBreaks:
      "Gamblers can watch and switch strategy mid-game; organisms cannot change their genes in response to need, the population changes only because of who reproduces.",
  },
  "bio-8": {
    boss: "The Biogeochemical Leviathan",
    bossTitle: "Tide of the Sound",
    sprite: "leviathan",
    bossColor: "#60a5fa",
    arena: "The Roof Arches",
    taunt: [
      "Energy cycles through an ecosystem, just like matter!",
      "Every bit of energy passes up to the next trophic level!",
      "Populations grow exponentially forever. Limits are for losers!",
    ],
    telegraphs: [
      { name: "Trophic Cascade", tell: "The top of the food pyramid wobbles and everything below shudders.", kind: "multi" },
      { name: "Carrying Capacity Crush", tell: "The arch bends flat and the air gets crowded.", kind: "heavy" },
      { name: "Energy Leak", tell: "Heat shimmers off your party's health bars...", kind: "drain" },
    ],
    analogyFamily: "The whole stadium as an ecosystem: seats as carrying capacity, energy as a one-way trip. Casino side: the rake and bankroll flow.",
    hawkLens:
      "Lumen Field has a carrying capacity: ticket sales can take off fast at first, but growth has to level out as the seats, the concourses, and the parking fill up.",
    hawkBreaks:
      "A stadium's capacity is a fixed number set by the building; a real carrying capacity moves with resources, predators, disease, and the seasons.",
    casinoLens:
      "Energy flow is the rake: at every table the pot passes through, the house takes most of it as heat, so only a small slice ever reaches the next level up.",
    casinoBreaks:
      "The house keeps its rake and can spend it again; energy lost as heat is gone from the ecosystem for good, while matter such as carbon and nitrogen truly does recycle.",
  },
}

export const HEROES = [
  {
    id: "kip-the-kicker",
    name: "Kip Uprights",
    position: "K",
    role: "support",
    rarity: "common",
    element: "any",
    palette: ["#002244", "#8fd45a", "#F2C9A0"],
    bio: "Nobody notices the kicker until the clock hits zero. Kip has made peace with that and with the Seattle wind.",
    moves: [
      { id: "chip-shot", name: "Chip Shot", cost: 0, kind: "attack", desc: "A small, reliable basic hit." },
      { id: "ice-water", name: "Ice in the Veins", cost: 1, kind: "buff", desc: "A light hit, then your attack is boosted for 2 turns." },
      { id: "walk-off", name: "Walk-Off Winner", cost: 3, kind: "heavy", desc: "A huge hit that shatters any boss shield." },
    ],
  },
  {
    id: "big-timber",
    name: "Big Timber",
    position: "OL",
    role: "tank",
    rarity: "common",
    element: "cool",
    palette: ["#b9b2a3", "#002244", "#8D5524"],
    bio: "A left tackle built like an old-growth cedar. He has never touched the ball and has never once complained.",
    moves: [
      { id: "pancake", name: "Pancake Block", cost: 0, kind: "attack", desc: "A sturdy basic hit." },
      { id: "pocket", name: "Clean Pocket", cost: 1, kind: "guard", desc: "A light hit. You brace: the boss's next attack is cut by 60%, and you gain a bonus charge." },
      { id: "timber-fall", name: "TIMBER!", cost: 3, kind: "heavy", desc: "A huge hit that flattens any boss shield." },
    ],
  },
  {
    id: "slot-sal",
    name: "Slot Sal",
    position: "WR",
    role: "trickster",
    rarity: "common",
    element: "warm",
    palette: ["#8fd45a", "#002244", "#C68642"],
    bio: "Lines up in the slot, plays the slots, and can recite a paytable faster than a route tree.",
    moves: [
      { id: "quick-slant", name: "Quick Slant", cost: 0, kind: "attack", desc: "A fast basic hit." },
      { id: "double-move", name: "Double Move", cost: 2, kind: "debuff", desc: "A light hit that shatters shields and weakens the boss's attack for 2 turns." },
      { id: "house-call", name: "House Call", cost: 3, kind: "heavy", desc: "A huge hit that shatters any boss shield." },
    ],
  },
  {
    id: "boom-warden",
    name: "The Boom Warden",
    position: "S",
    role: "tank",
    rarity: "rare",
    element: "warm",
    palette: ["#002244", "#b9b2a3", "#3B2F2F"],
    bio: "Last line of a secondary that plays like a Legion. Reads the whole field, then arrives all at once.",
    moves: [
      { id: "thump", name: "Enforcer Thump", cost: 0, kind: "attack", desc: "A solid basic hit." },
      { id: "no-fly-zone", name: "No-Fly Zone", cost: 2, kind: "guard", desc: "A light hit. You brace: the boss's next attack is cut by 60%, and you gain a bonus charge." },
      { id: "boom", name: "BOOM", cost: 3, kind: "heavy", desc: "A massive hit that shatters any boss shield." },
    ],
  },
  {
    id: "rainshadow",
    name: "Rainshadow",
    position: "CB",
    role: "trickster",
    rarity: "rare",
    element: "cool",
    palette: ["#3CBCFC", "#002244", "#F8F8F8"],
    bio: "A corner who lives on an island and talks the entire time. Knows your route before you do.",
    moves: [
      { id: "press", name: "Press Coverage", cost: 0, kind: "attack", desc: "A quick basic hit." },
      { id: "trash-talk", name: "Film-Room Trash Talk", cost: 1, kind: "debuff", desc: "A light hit that shatters shields and weakens the boss's attack for 2 turns." },
      { id: "tip-drill", name: "The Tip", cost: 3, kind: "heavy", desc: "A huge hit that shatters any boss shield." },
    ],
  },
  {
    id: "quake",
    name: "Quake",
    position: "RB",
    role: "striker",
    rarity: "epic",
    element: "cool",
    palette: ["#002244", "#8fd45a", "#6B4423"],
    bio: "A power back who runs in full Beast Mode style: through you, not around you. The stands shake when he gets loose.",
    moves: [
      { id: "stiff-arm", name: "Stiff Arm", cost: 0, kind: "attack", desc: "A hard basic hit." },
      { id: "fuel-up", name: "Fuel Up", cost: 1, kind: "buff", desc: "A light hit, then your attack is boosted for 2 turns." },
      { id: "beast-quake", name: "Seismic Run", cost: 3, kind: "heavy", desc: "A massive hit that runs straight through any boss shield." },
    ],
  },
  {
    id: "field-general",
    name: "Vee the Field General",
    position: "QB",
    role: "support",
    rarity: "epic",
    element: "warm",
    palette: ["#F8F8F8", "#8fd45a", "#E0AC69"],
    bio: "Reads a defense like a probability table and never panics with the clock running.",
    moves: [
      { id: "check-down", name: "Check-Down", cost: 0, kind: "attack", desc: "A safe basic hit." },
      { id: "audible", name: "Audible", cost: 2, kind: "buff", desc: "A light hit, then your attack is boosted for 2 turns." },
      { id: "two-minute-drill", name: "Two-Minute Drill", cost: 3, kind: "heal", desc: "No damage. Restores a big chunk of your HP." },
    ],
  },
  {
    id: "twelfth-bard",
    name: "The Twelfth Bard",
    position: "12th",
    role: "support",
    rarity: "mythic",
    element: "any",
    palette: ["#8fd45a", "#FCC000", "#002244"],
    bio: "Not on the roster, never off the field. Carries a drum, a flag, and the voice of everyone in the building.",
    moves: [
      { id: "sea-hawks", name: "Call and Response", cost: 0, kind: "attack", desc: "A basic hit, as loud as the building." },
      { id: "raise-the-flag", name: "Raise the Flag", cost: 2, kind: "buff", desc: "A light hit, then your attack is boosted for 2 turns." },
      { id: "false-start", name: "Deafening Roar", cost: 3, kind: "debuff", desc: "A light hit that shatters shields and weakens the boss's attack for 2 turns." },
    ],
  },
]

export const GEAR = [
  { id: "practice-helmet", name: "Practice Helmet", slot: "helmet", rarity: "common", stat: "def", value: 3, flavor: "Scuffed, sweaty, dependable." },
  { id: "film-room-visor", name: "Film-Room Visor", slot: "helmet", rarity: "rare", stat: "crit", value: 6, flavor: "You have seen this play before." },
  { id: "boom-bucket", name: "Boom Bucket", slot: "helmet", rarity: "epic", stat: "def", value: 10, flavor: "Standard issue for a legendary secondary." },
  { id: "champions-crown", name: "XLVIII Champion's Crown", slot: "helmet", rarity: "mythic", stat: "hp", value: 16, flavor: "Heavy with confetti that never quite came out." },

  { id: "rain-grips", name: "Rain Grips", slot: "gloves", rarity: "common", stat: "atk", value: 3, flavor: "Sticky even in a November drizzle." },
  { id: "receipt-tape-wraps", name: "Paytable Wraps", slot: "gloves", rarity: "common", stat: "crit", value: 3, flavor: "The odds are printed right on your knuckles." },
  { id: "stiff-arm-mitts", name: "Stiff-Arm Mitts", slot: "gloves", rarity: "rare", stat: "atk", value: 6, flavor: "Get off me." },
  { id: "goal-line-gloves", name: "Goal-Line Gloves", slot: "gloves", rarity: "epic", stat: "crit", value: 10, flavor: "A reminder from XLIX: one read at the goal line changes everything." },

  { id: "turf-cleats", name: "Turf Cleats", slot: "cleats", rarity: "common", stat: "hp", value: 3, flavor: "Broken in, never broken." },
  { id: "mud-studs", name: "Mud Studs", slot: "cleats", rarity: "common", stat: "def", value: 3, flavor: "Good footing in bad weather." },
  { id: "island-cleats", name: "Island Cleats", slot: "cleats", rarity: "rare", stat: "def", value: 6, flavor: "Nobody completes anything over here." },
  { id: "quake-cleats", name: "Seismic Spikes", slot: "cleats", rarity: "epic", stat: "atk", value: 10, flavor: "The ground remembers one famous run." },

  { id: "blue-friday-pin", name: "Blue Friday Pin", slot: "charm", rarity: "common", stat: "hp", value: 3, flavor: "Wear it to school. Every Friday." },
  { id: "lucky-chip", name: "Not-Actually-Lucky Chip", slot: "charm", rarity: "rare", stat: "crit", value: 6, flavor: "Luck has no memory. The crit bonus is just good engineering." },
  { id: "loudhouse-earplugs", name: "Loudhouse Earplugs", slot: "charm", rarity: "rare", stat: "hp", value: 6, flavor: "For when the 12s get going." },
  { id: "twelve-flag", name: "The 12 Flag", slot: "charm", rarity: "mythic", stat: "atk", value: 16, flavor: "Raise it. Go Hawks." },
]

export const BANNERS = [
  { id: "legion-night", name: "Legion Night", featuredHero: "boom-warden", blurb: "The secondary takes the field. Featured: The Boom Warden." },
  { id: "beast-quake-banner", name: "Seismic Saturday", featuredHero: "quake", blurb: "The stands are shaking. Featured: Quake." },
  { id: "two-minute-banner", name: "Two-Minute Drill", featuredHero: "field-general", blurb: "Clock running, no panic. Featured: Vee the Field General." },
  { id: "raise-the-12", name: "Raise the 12", featuredHero: "twelfth-bard", blurb: "The whole building is on its feet. Featured: The Twelfth Bard." },
]

export const VOICE = {
  win: [
    "BOSS SACKED! GO HAWKS!",
    "TOUCHDOWN! The 12s are deafening!",
    "VICTORY! That unit is in your playbook now.",
    "BOOM! Another one for the Legion.",
    "FINAL WHISTLE: you earned every chip.",
    "LEVEL CLEARED! Raise the flag!",
  ],
  lose: [
    "Tough loss. Every miss just showed you exactly what to study next.",
    "Champions watch the film. Open the Playbook, then run it back.",
    "You are not bad at this, you are not done yet. Next snap.",
    "Even a title team drops games. What matters is the adjustment.",
  ],
  pullHype: [
    "REELS SPINNING...",
    "HERE COMES THE SNAP!",
    "WHO IS IN THE TUNNEL?",
    "EVERY PULL IS A FRESH PULL!",
    "SAME ODDS, NEW THRILL!",
    "LIGHTS UP AT LUMEN!",
  ],
  streak: [
    "COMBO! The crowd is getting LOUD!",
    "ON A ROLL! That is skill, not luck!",
    "BEAST MODE!",
    "UNSTOPPABLE! The 12s cannot hear themselves!",
  ],
  studyTips: [
    "Spaced repetition: three short sessions across a week beat one long cram.",
    "Retrieval practice: close the notes and answer from memory before you peek.",
    "Interleaving: mix units in one session, because the exam will not sort questions for you.",
    "Explain it out loud as if to a teammate; where you stumble is where to study.",
    "Review wrong answers first: a miss you understand is worth more than a lucky hit.",
    "Walk the Lumen Field memory palace in order, every time, so the route becomes automatic.",
    "Write out free-response answers in full sentences with context; that is where the points are.",
    "Sleep is when memory gets saved. Stop the session before you are fried.",
  ],
}

export const STYLE_GUIDE = `# Theme: 8-bit Seattle casino RPG
- Voice: an NES cartridge with a Seattle accent. Short lines, ALL CAPS for hype, dry humor, zero cruelty. The student is the hero; bosses are loud and wrong.
- Setting: everything happens inside Lumen Field. Each unit has ONE place (see PALACE.route and UNIT_THEME.arena). Never move a unit to a different spot.
- Seattle texture: rain, the 12s, crowd noise, Blue Friday, Go Hawks. Culture and famous moments are fine as flavor; no logos, no real player names or likenesses.
- Numbers: never quote real football stats from memory. If an example needs a number, invent one and label it "illustrative" or "say".
- Boss taunts are misconceptions spoken by a liar. Whenever a taunt is shown in a lesson, follow it with the correction.

## Writing an analogy
- Structure every analogy in three beats: (1) the concept in plain words, (2) the casino or Seahawks picture, (3) the breaks field.
- Map parts one-to-one and say the mapping out loud: "the call on the field is the null hypothesis".
- Use the unit's own lens from UNIT_THEME (analogyFamily, hawkLens, casinoLens) before inventing a new one.
- The real vocabulary must appear next to the picture. The analogy is a hook for the term, never a replacement for it.
- Keep each analogy to two or three sentences. If it needs a paragraph, it is the wrong analogy.

## The "breaks" line (mandatory, no exceptions)
- Every analogy has a separate breaks field (the UI adds the "Where it breaks:" label, so do not type a "Breaks:" prefix) that names a specific way the picture differs from the real concept.
- Aim the breaks line at the misconception the analogy is most likely to create, not at a trivial difference.
- Common breaks to reach for: people choose but molecules and genes do not; football plays are not independent identical trials; a fixed stadium number is not a living system.
- Casino analogies must never suggest that past results change future odds. No "due", no "hot", no "streaky machine". Each spin is independent; RTP and expected value describe the long run only.
- Casino content teaches reading the math (RTP, house edge, variance, bankroll). It never suggests that real gambling is a good bet: the house edge means the long-run expectation is a loss.
- Hype lines celebrate the reveal and the student's effort, not changing odds. Streaks in this game come from correct answers, which is skill.

## Memory palace and mnemonics
- Images should be absurd, physical, and multi-sensory (sound, smell, touch), and every object in the scene must stand for a real term.
- Always walk the route in the fixed order: gate, concourse, Hawks Nest, flag deck, sideline, tunnel, locker room, generator room, coaches' booth, draft room, control room, ramps, roof.`
