// THEME BIBLE. Plain data and tiny lookups, no imports.
// The design is written down in STYLE_GUIDE (bottom of this file) and everything
// above it is that design as data. Read the guide before writing any content.

// The one place the product name lives in the web app. (The desktop wrapper reads
// `productName` from package.json; index.html and the manifest repeat it.)
export const APP_NAME = "Capybara Study"

export const PALETTE = {
  ink: "#0e1a18", // night sky over the valley: page background
  pine: "#17302c", // panels
  steam: "#254640", // quiet buttons
  cream: "#f3ead7", // text and frames
  stone: "#b9b2a3", // muted labels
  yuzu: "#f6c945", // rewards, headings
  moss: "#8fd45a", // correct, go
  spring: "#4cc9c0", // water, links, progress
  rust: "#e8604c", // wrong, warnings (never used for scolding copy)
  wisteria: "#b79cf2", // friends, special moments
  fur: "#b07a4a", // capybara brown
}

// ---------------------------------------------------------------------------
// MODES. `id` is the internal screen id (also used by links and the desktop menu);
// `tab` is the short label on the tab bar; `name` is the full in-world name.
// This table is the source for the tab bar. See the names table in STYLE_GUIDE.
// ---------------------------------------------------------------------------
export const MODES = [
  { id: "lobby", icon: "🏡", tab: "PORCH", name: "The Porch" },
  { id: "camp", icon: "♨️", tab: "STUDY", name: "The Study Springs" },
  { id: "write", icon: "✍️", tab: "WRITE", name: "The Long Soak" },
  { id: "arena", icon: "💬", tab: "RIVALS", name: "The Debate Deck" },
  { id: "guide", icon: "📖", tab: "GUIDE", name: "The Field Guide" },
  { id: "binder", icon: "🐾", tab: "FRIENDS", name: "The Guest Book" },
  { id: "journal", icon: "📓", tab: "JOURNAL", name: "The Journal" },
  { id: "machine", icon: "🧺", tab: "POND", name: "The Gift Pond" },
  { id: "lodge", icon: "🛖", tab: "LODGE", name: "The Lodge" },
  { id: "workshop", icon: "🧰", tab: "WORKSHOP", name: "The Course Workshop" },
]
// Reachable by button or link, not on the tab bar.
export const HIDDEN_MODES = [
  { id: "challenge", icon: "💌", tab: "POSTCARDS", name: "Postcards" },
  { id: "legal", icon: "📜", tab: "LEGAL", name: "About & Legal" },
]
export const MODE_BY_ID = Object.fromEntries([...MODES, ...HIDDEN_MODES].map((m) => [m.id, m]))

export const WORLD = {
  title: APP_NAME.toUpperCase(),
  tagline: "A calm place to study anything. Short reps, spaced review, friendly rivals.",
  valley: "Yuzu Hollow",
  hubName: MODE_BY_ID.lobby.name,
  currency: { name: "Yuzu", icon: "🍋" },
  pullName: MODE_BY_ID.machine.name,
  trainingName: MODE_BY_ID.camp.name,
  fightName: MODE_BY_ID.arena.name,
  // Written-answer results, by share of rubric points earned (engine: driveResult).
  results: {
    full: { label: "FULL BASKET", icon: "🧺" }, // 80% or more
    half: { label: "HALF BASKET", icon: "🍵" }, // 50% or more
    steep: { label: "STILL STEEPING", icon: "🌱" }, // below 50%: not a failure, just not ready yet
  },
  // Multiple-choice feedback.
  answer: { right: "✓ THAT’S IT", wrong: "✗ NOT QUITE" },
  // What a streak of correct answers is called (3 in a row doubles the yuzu).
  streak: { name: "WARMED UP", bonus: "WARMED UP ×2" },
  // Display names for the four gift tiers (ids stay common/rare/epic/mythic in saves).
  rarity: { common: "SIMPLE", rare: "FINE", epic: "SPLENDID", mythic: "MARVELOUS" },
  // The Gift Pond's guarantee (the engine calls the counters "pity").
  promise: "the pond’s promise",
}

// ---------------------------------------------------------------------------
// THE MEMORY PALACE: one walk up the valley, the same order every time.
// A course lays its units onto the route in order: unit 1 at stop 1, unit 2 at
// stop 2, and so on (40 stops: as many as a course is allowed to have units).
// `side` is which half of the valley the stop belongs to; companions are at home
// on one side (a small bonus against rivals there).
// The scene a unit plays at its stop lives in UNIT_THEME[unitId].scene.
// ---------------------------------------------------------------------------
export const ELEMENTS = ["warm", "cool"]

export const PALACE = {
  venue: "Yuzu Hollow",
  intro:
    "Walk the valley in the same order every time: in through the gate curtain, past the sandal shelf, and on up the path from pool to pool until you reach the summit spring. At each stop, pause and replay its odd little scene with all five senses before you move on. When a question names a unit, walk straight to its stop and read the answer off the scene.",
  // Two courses can share a stop, so each course walks in its own weather to keep the scenes apart.
  weathers: ["at first light", "in the lantern-lit evening", "in soft rain", "under falling snow", "in thick morning fog", "at golden hour", "under a full moon", "on a windy afternoon"],
  route: [
    { locus: "The Gate Curtain", side: "warm", walk: "Start on the road outside and duck under the cloth curtain at the valley gate." },
    { locus: "The Sandal Shelf", side: "cool", walk: "Just inside the gate, stop at the long wooden shelf where everyone leaves their sandals." },
    { locus: "The Footbath", side: "warm", walk: "Follow the trickle of warm water along the wall to the shallow footbath." },
    { locus: "The Yuzu Grove", side: "cool", walk: "Dry your feet and climb the three stone steps into the yuzu trees." },
    { locus: "The Stepping Stones", side: "cool", walk: "Come out of the grove where flat stones cross the stream." },
    { locus: "The Reed Pool", side: "warm", walk: "On the far bank, push through the reeds to the hidden pool." },
    { locus: "The Cedar Tub", side: "warm", walk: "Follow the smell of cedar up the bank to the big round tub." },
    { locus: "The Tea Porch", side: "cool", walk: "Wrap up in a towel and step onto the porch where the tea is poured." },
    { locus: "The Clacking Bamboo", side: "cool", walk: "Behind the porch, find the bamboo spout that fills, tips and clacks." },
    { locus: "The Lantern Path", side: "warm", walk: "Take the path where a paper lantern hangs on every post." },
    { locus: "The Moss Garden", side: "cool", walk: "Where the lanterns end, step softly into the moss garden." },
    { locus: "The Koi Bridge", side: "cool", walk: "Cross the arched bridge with the koi circling underneath." },
    { locus: "The Waterfall Seat", side: "warm", walk: "Follow the roar to the stone seat under the warm waterfall." },
    { locus: "The Steam Cave", side: "warm", walk: "Behind the waterfall, feel your way into the steam cave." },
    { locus: "The Towel Line", side: "cool", walk: "Come out blinking beside the long line of drying towels." },
    { locus: "The Snack Stall", side: "warm", walk: "Follow your nose to the stall with the steaming buns." },
    { locus: "The Pebble Beach", side: "cool", walk: "Carry your snack down to the little beach of smooth pebbles." },
    { locus: "The Lotus Pond", side: "cool", walk: "Walk the shore until the water fills with lotus leaves." },
    { locus: "The Mill Wheel", side: "warm", walk: "Listen for the creak of the wheel turning in the warm stream." },
    { locus: "The Fern Stair", side: "cool", walk: "Start up the long stair with ferns leaning in from both sides." },
    { locus: "The Wishing Stone", side: "cool", walk: "On the first landing, touch the round stone worn smooth by paws." },
    { locus: "The Mud Bath", side: "warm", walk: "Squelch off the stair into the warm grey mud bath." },
    { locus: "The Plum Orchard", side: "cool", walk: "Rinse off and wander into the rows of plum trees." },
    { locus: "The Rope Bridge", side: "cool", walk: "At the orchard’s edge, step onto the swaying rope bridge." },
    { locus: "The Echo Rock", side: "cool", walk: "On the other side, call hello to the great echo rock." },
    { locus: "The Firefly Meadow", side: "warm", walk: "Go down into the meadow where the fireflies gather." },
    { locus: "The Rain Shelter", side: "cool", walk: "Duck under the little thatched roof beside the path." },
    { locus: "The Bell Tree", side: "cool", walk: "Follow the chiming to the tree hung with small bells." },
    { locus: "The Cold Plunge", side: "cool", walk: "Take a breath and look down into the clear cold plunge pool." },
    { locus: "The Kettle House", side: "warm", walk: "Hurry into the hut where a dozen kettles are always on." },
    { locus: "The Herb Terrace", side: "cool", walk: "Carry a cup out to the terrace of mint and ginger." },
    { locus: "The Stone Stacks", side: "cool", walk: "Pick your way between the little towers of balanced stones." },
    { locus: "The Hollow Log", side: "warm", walk: "Crawl through the hollow log, warm from the spring beneath it." },
    { locus: "The Cloud Bench", side: "cool", walk: "Sit down on the bench where the mist drifts past at eye level." },
    { locus: "The Pine Lookout", side: "cool", walk: "Climb to the lookout under the old pine." },
    { locus: "The Snow Pool", side: "warm", walk: "Higher up, find the steaming pool ringed with snow." },
    { locus: "The Star Deck", side: "cool", walk: "Lie back on the wooden deck built for watching the sky." },
    { locus: "The Owl Loft", side: "cool", walk: "Climb the ladder into the loft where the owls keep the books." },
    { locus: "The Sunrise Ledge", side: "warm", walk: "Inch out onto the ledge that catches the first sun." },
    { locus: "The Summit Spring", side: "warm", walk: "Take the last few steps to the spring where the whole valley’s water begins." },
  ],
}

/** The stop for a unit: its position in its course picks the place. Works for any course. */
export const routeStop = (unit) => (unit ? PALACE.route[(unit.index || 0) % PALACE.route.length] : null)
/** Which side of the valley a unit sits on ('warm' | 'cool'). */
export const unitElement = (unit) => routeStop(unit)?.side || ELEMENTS[0]
/** The weather a course walks in, by its position in the course list. */
export const courseWeather = (courseIndex = 0) => PALACE.weathers[Math.max(0, courseIndex) % PALACE.weathers.length]

// ---------------------------------------------------------------------------
// UNIT THEMES for the built-in courses. One unit = one stop = one rival.
// A course with no entries here gets procedural rivals (src/lib/rivals.js).
//   boss / bossTitle  the rival: friendly, confident, and wrong
//   sprite            key into BOSS_SPRITES (src/lib/sprites.js)
//   arena             must equal the unit's route stop
//   taunt             [{ wrong, right }]: a misconception, then its correction. Never one without the other.
//   telegraphs        the rival's three tells. `kind` drives the fight math: do not change kinds or their order.
//   scene             the memory-palace scene at this unit's stop
//   valleyLens / everydayLens (+ ...Breaks)   the unit's two analogy lenses and where each one fails
// ---------------------------------------------------------------------------
export const UNIT_THEME = {
  "stats-1": {
    boss: "Honk Loudwater the Goose",
    bossTitle: "Asked the Three Nearest Geese",
    sprite: "goose",
    bossColor: "#22d3ee",
    arena: "The Gate Curtain",
    taunt: [
      { wrong: "A giant volunteer poll beats a small random sample. Bigger is always better!", right: "A big biased sample is still biased. Random selection is what makes a sample trustworthy; size only reduces variability." },
      { wrong: "Random sampling, random assignment... same thing, different name!", right: "Random sampling lets you generalize to the population. Random assignment lets you conclude cause and effect." },
      { wrong: "One wild outlier? The mean never even flinches!", right: "The mean is pulled toward outliers. The median is the resistant one." },
    ],
    telegraphs: [
      { name: "Voluntary Response Honk", tell: "Honk gathers up the loudest opinions at the gate...", kind: "heavy" },
      { name: "Outlier Flap", tell: "One enormous wing rises far out to the side.", kind: "debuff" },
      { name: "Convenience Huddle", tell: "Honk tucks in behind the three guests standing closest.", kind: "shield" },
    ],
    scene:
      "A goose in a paper hat stands at the gate curtain with a bowl of numbered bath tokens. She draws tokens without looking, and only those guests are asked the question (a random sample), while three loud geese beside her insist on answering although nobody drew their number (voluntary response bias). Inside, damp towels are stacked into a histogram along the bench: one enormous towel at the far end drags the pole marked MEAN toward it, while the capybara asleep on the MEDIAN cushion in the middle does not move at all.",
    analogyFamily: "Who gets asked at the gate, and how you describe the guests you counted.",
    valleyLens:
      "The attendant cannot ask every guest how the water is, so she draws bath tokens at random and asks only those guests. Because chance did the choosing, the few she asked can speak for everyone.",
    valleyBreaks:
      "A real attendant would ask whoever looks friendly. Statistics insists that chance picks the sample, and that is exactly what makes it trustworthy.",
    everydayLens:
      "Tasting a pot of soup: stir it well and one spoonful tells you about the whole pot. Skip the stirring and your spoonful only describes the top.",
    everydayBreaks:
      "Soup is nearly the same everywhere once stirred; people are not. A sample of people still varies from sample to sample, so you report that variability too.",
  },
  "stats-2": {
    boss: "Dabble the Duck",
    bossTitle: "Says It’s Due",
    sprite: "duck",
    bossColor: "#a78bfa",
    arena: "The Sandal Shelf",
    taunt: [
      { wrong: "Five misses in a row? The next one is DUE!", right: "Independent trials have no memory. The chance on the next try is exactly what it always was." },
      { wrong: "Mutually exclusive, independent... same thing!", right: "Mutually exclusive events cannot happen together, so knowing one happened tells you the other did not. That makes them dependent." },
      { wrong: "Expected value is exactly what you will get next time!", right: "Expected value is the long-run average over many repetitions. A single outcome may never equal it." },
    ],
    telegraphs: [
      { name: "Ten-Sandal Toss", tell: "Dabble scoops up a whole row of sandals at once.", kind: "multi" },
      { name: "It’s-Due Fog", tell: "Dabble quacks that your luck is about to turn...", kind: "debuff" },
      { name: "Long-Run Siphon", tell: "A very long paper tally starts winding around your ankles.", kind: "drain" },
    ],
    scene:
      "A duck is flipping sandals off the shelf: exactly ten of them, each landing strap-up or strap-down with the same chance, and no sandal caring how the last one landed (a fixed number of independent trials with the same probability: a binomial setting). After five strap-downs in a row the duck swears a strap-up is due; the next sandal lands however it likes. Under the shelf a long paper tally unrolls across the floor, the running average of every flip so far, wobbling at first and settling down the longer it gets (expected value is a long-run average).",
    analogyFamily: "Repeated tries with a known chance: sandal flips, skipped stones, the long-run tally.",
    valleyLens:
      "Skipping a stone across the pool works some fixed share of the time. Weigh each outcome by its chance and add them up, and you get the average number of skips per throw over a whole afternoon.",
    valleyBreaks:
      "A real thrower tires and learns, so the chance drifts. The models in this unit assume the chance stays the same and the tries do not affect each other.",
    everydayLens:
      "A weather forecast of 30% rain is a long-run statement: on many days like this one, it rains on about 3 in 10. It promises nothing about this particular afternoon.",
    everydayBreaks:
      "Tomorrow’s weather depends on today’s, so days are not independent. The probability rules here need you to check independence instead of assuming it.",
  },
  "stats-3": {
    boss: "Old Hoot the Owl",
    bossTitle: "Certain Beyond All Evidence",
    sprite: "owl",
    bossColor: "#f472b6",
    arena: "The Footbath",
    taunt: [
      { wrong: "A p-value is the chance the null hypothesis is true. Write that down!", right: "A p-value is the probability of results at least as extreme as yours, calculated assuming the null hypothesis is true." },
      { wrong: "Failed to reject? Congratulations, you PROVED the null!", right: "Failing to reject only means the evidence was not strong enough. It never shows that the null is true." },
      { wrong: "Ninety-five percent confident means ninety-five percent of guests sit inside the interval!", right: "The interval estimates a population proportion, not individuals. The 95% describes the method: about 95% of intervals built this way capture the true value." },
    ],
    telegraphs: [
      { name: "Null Cloak", tell: "Old Hoot wraps himself in a towel embroidered with a tiny zero.", kind: "shield" },
      { name: "False-Alarm Screech", tell: "Old Hoot points at nothing and announces he has found something.", kind: "heavy" },
      { name: "Margin Nibble", tell: "The wooden ladle in your paws starts to shrink...", kind: "drain" },
    ],
    scene:
      "An owl counts how many feet in the footbath have their toes spread and announces the fraction from one bench of soakers (the sample proportion, p-hat). He lowers a wide wooden ladle (the confidence interval) to scoop up the true fraction for the whole valley; a wider ladle catches it more often. A small sign floats past reading NOTHING HAS CHANGED (the null hypothesis), and the owl has to ask how surprising his count would be if the sign were true (the p-value).",
    analogyFamily: "A claim stands unless the evidence against it is strong: the floating sign and the ladle.",
    valleyLens:
      "The sign at the footbath says half of all guests like the water hot. You ask a random bench of soakers and check how unusual their answer would be if the sign were right.",
    valleyBreaks:
      "A small p-value is not the chance that the sign is wrong. It is the chance of an answer this far from the sign, assuming the sign is right.",
    everydayLens:
      "A smoke alarm: its default assumption is no fire, and it only sounds when the evidence is strong. It can still cry wolf over toast (a Type I error) or sleep through a slow smolder (a Type II error).",
    everydayBreaks:
      "An alarm reacts to one reading. A significance test weighs a probability, and staying silent never proves there was no fire.",
  },
  "stats-4": {
    boss: "Truffle the Boar",
    bossTitle: "One Acorn Tells All",
    sprite: "boar",
    bossColor: "#fb923c",
    arena: "The Yuzu Grove",
    taunt: [
      { wrong: "Take a big sample and the whole population turns normal!", right: "The population keeps its shape. It is the sampling distribution of the sample mean that becomes approximately normal as n grows." },
      { wrong: "Before and after on the same guests? Just call it two separate samples!", right: "Two measurements on the same subjects are paired data: analyze the differences with a one-sample t procedure." },
      { wrong: "You do not know sigma? Use z anyway. Who is going to check?", right: "When σ is unknown you estimate it with s, and that extra uncertainty calls for a t distribution with n − 1 degrees of freedom." },
    ],
    telegraphs: [
      { name: "Heavy-Tail Charge", tell: "The rope swing sways far, far out to one side.", kind: "heavy" },
      { name: "Degrees of Freeze", tell: "Truffle counts the fruit in the basket and frowns.", kind: "debuff" },
      { name: "Standard Error Wall", tell: "Crates stack up between you, thinner with every yuzu added.", kind: "shield" },
    ],
    scene:
      "A boar weighs the yuzu from a single branch, writes x-bar on the trunk, and hangs his basket from a rope swing. With only a few fruit in it the swing sways wide, with heavy tails (a t distribution with few degrees of freedom); each extra yuzu steadies it until it hangs almost like the bell-shaped lantern beside it (the normal curve). The spread he used came from his own basket (s), not from the whole grove (σ), which is exactly why the swing wobbles.",
    analogyFamily: "Averages you can trust: how much one basket tells you about the whole grove.",
    valleyLens:
      "Judging the grove’s average yuzu weight from one small basket: the fewer fruit you weighed, the wider your honest range for the true average has to be.",
    valleyBreaks:
      "Fruit picked from the nearest branch is not a random sample of the grove. Without random selection, the conditions for inference do not hold.",
    everydayLens:
      "Timing your walk to school on five mornings gives an average, and a rough one. Fifty mornings gives nearly the same average with a much smaller margin of error.",
    everydayBreaks:
      "More mornings shrink the uncertainty about your average walk. They do nothing to make any single morning more predictable.",
  },
  "stats-5": {
    boss: "Stilts the Heron",
    bossTitle: "Follows the Line Off the Map",
    sprite: "heron",
    bossColor: "#4ade80",
    arena: "The Stepping Stones",
    taunt: [
      { wrong: "Strong correlation? Then x CAUSES y. Case closed!", right: "Correlation alone does not establish causation: something unmeasured may drive both. A randomized experiment is what supports a causal claim." },
      { wrong: "Swap x and y and you get the very same line!", right: "The correlation r stays the same, but the least-squares line changes, because it minimizes vertical distances in y." },
      { wrong: "My line is good forever. Follow it right off the edge of the data!", right: "Predicting far outside the range of the x-values you observed is extrapolation, and it cannot be trusted." },
    ],
    telegraphs: [
      { name: "Extrapolation Lunge", tell: "The bamboo pole stretches past the last stone, out over open water.", kind: "heavy" },
      { name: "Lurking Variable", tell: "Something unseen ripples behind Stilts.", kind: "debuff" },
      { name: "Correlation Chain", tell: "A string of wet pawprints loops toward you.", kind: "multi" },
    ],
    scene:
      "Wet pawprints are scattered around the stepping stones, and a heron lays one straight bamboo pole through them, tilting it until the squared up-and-down gaps to every print are as small as they can be (the least-squares line). She measures each gap straight up and down, print minus pole (a residual: actual minus predicted). The pole pokes out past the last stone over open water where there are no prints at all, and the heron walks out along it anyway (extrapolation) and gets wet.",
    analogyFamily: "Trend lines: one straight pole through scattered pawprints, and where it stops being trustworthy.",
    valleyLens:
      "Plot each guest’s minutes in the hot pool against cups of tea afterward, and lay down the one straight line that keeps your prediction errors as small as possible overall.",
    valleyBreaks:
      "A line that fits the group does not promise any one guest’s result, and longer soaks going with more tea does not show that soaking causes thirst.",
    everydayLens:
      "Hours of practice against songs learned: the slope of the fitted line is the predicted change in songs for each extra hour, for people like the ones in your data.",
    everydayBreaks:
      "The line describes the range you observed. It says nothing reliable about a hundred hours if nobody in your data practiced more than ten.",
  },
  "bio-1": {
    boss: "Plop the Frog",
    bossTitle: "Thinks Water Is Simple",
    sprite: "frog",
    bossColor: "#38bdf8",
    arena: "The Gate Curtain",
    taunt: [
      { wrong: "Hydrogen bonds are what hold the H to the O inside one water molecule!", right: "Inside a water molecule the bonds are polar covalent. Hydrogen bonds are the weaker attractions between neighboring molecules." },
      { wrong: "Hydrolysis BUILDS polymers. It says so in the name!", right: "Hydrolysis breaks polymers by adding water. Dehydration synthesis builds them and releases water." },
      { wrong: "Heat a protein and its amino acid order scrambles!", right: "Denaturation unfolds the protein’s shape. The amino acid sequence, held by peptide bonds, stays intact." },
    ],
    telegraphs: [
      { name: "Cohesion Squeeze", tell: "The mist droplets link paws and pull tight.", kind: "heavy" },
      { name: "Dehydration Synthesis", tell: "Plop wrings a drop of water out of two loose crackers...", kind: "shield" },
      { name: "Denature Splash", tell: "The water at the gate starts to steam alarmingly.", kind: "debuff" },
    ],
    scene:
      "The evening mist at the gate is made of tiny water droplets holding paws, each clinging to the next (cohesion) and climbing the threads of the curtain (adhesion), and the steam takes a long time to warm up or cool down (high specific heat). A frog guards four trays of gate snacks: rice crackers (carbohydrates), a pat of butter (lipids), a boiled egg (proteins) and a twisted rope of licorice (nucleic acids). Each time he snaps two crackers together a drop of water falls out (dehydration synthesis); each time he dunks a pair in water it splits (hydrolysis).",
    analogyFamily: "Small pieces joined into big ones, and weak bonds that add up.",
    valleyLens:
      "Capybaras floating in a row: each one’s lean on the next is gentle, but a whole row leaning together is hard to push apart, the way many weak hydrogen bonds give water its strength.",
    valleyBreaks:
      "Capybaras choose to lean. Hydrogen bonds form and break constantly on their own because of partial charges, with no intent involved.",
    everydayLens:
      "Monomers are beads and polymers are necklaces: add a bead and a water molecule is released, cut the string by adding water back.",
    everydayBreaks:
      "Beads on a necklace are interchangeable. In a protein or nucleic acid the order of the monomers is the whole point and changes what the molecule does.",
  },
  "bio-2": {
    boss: "Latch the Turtle",
    bossTitle: "Lets Anything In",
    sprite: "turtle",
    bossColor: "#34d399",
    arena: "The Sandal Shelf",
    taunt: [
      { wrong: "Bigger cells trade with the outside faster. More room, more speed!", right: "As a cell grows, volume rises faster than surface area, so its surface-area-to-volume ratio falls and exchange gets less efficient." },
      { wrong: "Water always rushes toward the side with LESS solute!", right: "Water moves by osmosis toward the side with more solute, which has the lower water potential." },
      { wrong: "Facilitated diffusion burns ATP. Nothing rides free!", right: "Facilitated diffusion is passive: molecules move down their gradient through a protein, with no ATP. Active transport is what costs energy." },
    ],
    telegraphs: [
      { name: "Hypertonic Squeeze", tell: "The air turns salty and your water flask starts to shrivel.", kind: "drain" },
      { name: "Selective Shell", tell: "Latch pulls in everything but his favorite visitors.", kind: "shield" },
      { name: "Endocytosis Gulp", tell: "The sliding door folds inward around you...", kind: "heavy" },
    ],
    scene:
      "The sandal shelf is a cell. Its sliding door is two layers of slippers set heel to heel (the phospholipid bilayer), with a turtle doorkeeper who opens small gates only for certain guests (transport proteins). Inside, the head attendant’s ledger room holds the master list (nucleus), a row of hot kettles hums and supplies the energy (mitochondria), a wrapping counter labels and ships parcels (Golgi), and a bin eats worn-out sandals (lysosome). The tiniest sandals dry fastest, because they have the most surface for their size (surface-area-to-volume ratio).",
    analogyFamily: "A bathhouse where every room has a job and the door decides who gets in.",
    valleyLens:
      "A bathhouse is a cell: the ledger room holds the instructions, the wrapping counter packages and ships, and the door staff decide exactly what crosses the threshold.",
    valleyBreaks:
      "Staff make decisions. Membrane transport is driven by concentration gradients, molecule size and charge, and protein shape, not by judgment.",
    everydayLens:
      "A screen door: air drifts straight through, a cat needs the flap, and carrying a sofa in against a crowd coming out takes real effort.",
    everydayBreaks:
      "A door does not recognize who you are, and neither does a membrane. All that matters is whether a molecule’s size, polarity and charge fit the path available.",
  },
  "bio-3": {
    boss: "Flicker the Firefly",
    bossTitle: "Runs on Confidence",
    sprite: "firefly",
    bossColor: "#facc15",
    arena: "The Footbath",
    taunt: [
      { wrong: "Plants photosynthesize, so they never need cellular respiration!", right: "Plants do both. Photosynthesis makes sugar, and their mitochondria respire it to make ATP, day and night." },
      { wrong: "Enzymes get used up. One reaction and they are done!", right: "Enzymes are not consumed. Once the products leave, the same enzyme catalyzes the reaction again." },
      { wrong: "The oxygen you breathe in leaves as carbon dioxide!", right: "Inhaled oxygen is the final electron acceptor and ends up in water. The carbon in the CO₂ you exhale comes from glucose." },
    ],
    telegraphs: [
      { name: "Proton Gradient Surge", tell: "The ducklings behind the wall press harder and harder.", kind: "heavy" },
      { name: "Competitive Inhibitor", tell: "A decoy wedges itself into your active site.", kind: "debuff" },
      { name: "ATP Drain", tell: "The little water wheel spins backward and your charge flickers.", kind: "drain" },
    ],
    scene:
      "A crowd of ducklings (protons) is penned behind a low wall on one side of the footbath, and the only way back is through a little water wheel that spins and stamps out a warm coin of ATP with every turn (ATP synthase). A firefly feeds rice balls (glucose) to a brazier; oxygen waits at the end of the line to collect the tired electrons and drips away as water. Overhead, leaves catch the light, split water, and send down fresh sugar (photosynthesis).",
    analogyFamily: "Energy as something earned, stored and spent, with a little lost as warmth each time.",
    valleyLens:
      "Water held back behind the mill dam is stored pressure. Let it through the one wheel and that pressure does real work, the way protons flowing through ATP synthase make ATP.",
    valleyBreaks:
      "A dam holds back water by height. A proton gradient is a difference in concentration and charge across a membrane, and only ATP synthase lets the protons through to make ATP.",
    everydayLens:
      "Glucose is a large bill and ATP is small change: respiration breaks the bill into coins the cell can actually spend, and some value is lost as heat at every exchange.",
    everydayBreaks:
      "Money only changes hands and can circulate forever. Cells really do lose usable energy as heat at each step, so they need a constant outside supply.",
  },
  "bio-4": {
    boss: "Chatter the Squirrel",
    bossTitle: "Never Waits for the Signal",
    sprite: "squirrel",
    bossColor: "#f87171",
    arena: "The Yuzu Grove",
    taunt: [
      { wrong: "Every signal has to cross the membrane to be heard!", right: "Many ligands bind a receptor on the cell surface and never enter. The message is relayed inside by signal transduction." },
      { wrong: "One signal in, one molecule out. Amplification is a myth!", right: "Each step of a cascade can activate many molecules of the next, so a single ligand can trigger a very large response." },
      { wrong: "Checkpoints are optional. Divide, divide, DIVIDE!", right: "Checkpoints hold the cycle until conditions are met. Cells that slip past them can divide without control, which is how cancer begins." },
    ],
    telegraphs: [
      { name: "Cascade Scatter", tell: "Chatter taps one leaf, and it taps two more.", kind: "multi" },
      { name: "Checkpoint Skip", tell: "Chatter darts past a gatekeeper holding up a paddle.", kind: "heavy" },
      { name: "Signal Jam", tell: "The grove fills with rustling and you lose the thread.", kind: "debuff" },
    ],
    scene:
      "A squirrel at the top of a yuzu tree whispers one word to a leaf. The leaf never moves from its twig, but it taps two leaves below, and each of those taps two more, until the whole tree is shaking (one signal, amplified through a cascade). Around the trunk stand three gatekeepers with stop paddles marked G1, G2 and M (the cell-cycle checkpoints). One fruit ignores every paddle and keeps splitting into two, then four, then a heap (uncontrolled division).",
    analogyFamily: "A message passed along and multiplied, and gatekeepers who decide when to go on.",
    valleyLens:
      "The attendant rings one bell at the gate, and every pool keeper who hears it rings their own: one small signal, never leaving the gate, ends as the whole valley changing shifts.",
    valleyBreaks:
      "A bell means the same thing to everyone. In cells the same signal can trigger different responses depending on which receptors and relay proteins each cell has.",
    everydayLens:
      "A group chat: one message is forwarded by everyone who reads it, and soon hundreds have seen it. The cell cycle adds moderators who must approve before the thread continues.",
    everydayBreaks:
      "A moderator is one person making a call. A checkpoint is many proteins whose levels rise and fall, and cancer comes from mutations in those genes.",
  },
  "bio-5": {
    boss: "Speckle the Ladybug",
    bossTitle: "Counts Spots, Blames Luck",
    sprite: "ladybug",
    bossColor: "#c084fc",
    arena: "The Stepping Stones",
    taunt: [
      { wrong: "Meiosis makes identical cells, exactly like mitosis!", right: "Meiosis makes four haploid cells that differ genetically. Mitosis makes two identical diploid cells." },
      { wrong: "Dominant means most common in the population!", right: "Dominant only describes which allele shows in a heterozygote. A dominant allele can be rare." },
      { wrong: "Genes sitting close together on one chromosome still sort independently!", right: "Linked genes tend to be inherited together. Independent assortment applies to genes on different chromosomes, or far apart on the same one." },
    ],
    telegraphs: [
      { name: "Crossover Swap", tell: "Two leaf tips are torn and traded.", kind: "debuff" },
      { name: "Independent Assortment", tell: "Leaves fan out across every stone at once.", kind: "multi" },
      { name: "Nondisjunction Tug", tell: "One pair of leaves refuses to come apart...", kind: "heavy" },
    ],
    scene:
      "A ladybug deals two decks of pressed leaves onto the stepping stones, one deck from each parent. Matching leaves lie side by side, and where they overlap she tears and swaps their tips (crossing over). She deals twice and ends with four small piles, each holding half a deck and no two alike (meiosis); which leaf of each pair lands on which stone is settled by chance (independent assortment). A square grid scratched in the mud tallies the combinations (a Punnett square).",
    analogyFamily: "Two decks, one from each parent: the shuffle is where variety comes from.",
    valleyLens:
      "Every kit gets one sandal from each parent’s pair for every gene, and which of the two sandals is handed down is left to chance.",
    valleyBreaks:
      "Parents would hand over a sandal on purpose. Alleles are passed on at random, with no choosing and no plan.",
    everydayLens:
      "Meiosis is a shuffle and a deal: cards are swapped between matching decks, then dealt so every hand holds half a deck and almost no two hands match.",
    everydayBreaks:
      "A card deck holds unrelated cards. Chromosomes come in matched pairs, and genes close together on the same chromosome tend to travel together instead of shuffling freely.",
  },
  "bio-6": {
    boss: "Inkwell the Snail",
    bossTitle: "Copied It Down Wrong",
    sprite: "snail",
    bossColor: "#2dd4bf",
    arena: "The Reed Pool",
    taunt: [
      { wrong: "Your cells differ because each one carries different DNA!", right: "Nearly all of your cells carry the same genome. They differ because they express different genes." },
      { wrong: "Every single mutation changes the protein!", right: "A silent mutation changes a codon without changing the amino acid, and many mutations fall outside coding sequence altogether." },
      { wrong: "Switch a gene off and it is deleted for good!", right: "A gene that is not being expressed is still in the DNA and can be switched on again." },
    ],
    telegraphs: [
      { name: "Repressor Sit", tell: "Inkwell settles firmly onto the lid of the cedar box.", kind: "shield" },
      { name: "Frameshift Smudge", tell: "One mark on the ribbon slides a single space over...", kind: "heavy" },
      { name: "Silencing Hush", tell: "The reeds go quiet, one clump at a time.", kind: "debuff" },
    ],
    scene:
      "The master scroll never leaves its cedar box among the reeds (DNA in the nucleus). A snail copies one line of it onto a ribbon (mRNA) and carries the ribbon out, where a reed-cutter reads it three marks at a time and ties on one bead for every three marks, until the string of beads folds into a shape (translation into a protein). On the lid of the box sits a grumpy toad (a repressor); he hops off only when handed the right snack, and then the copying begins (an operon switching on).",
    analogyFamily: "A stored master copy, a working copy, and the thing that gets built from it.",
    valleyLens:
      "The master recipe scroll stays in its box (DNA), one recipe is copied onto a slip (mRNA), and the kitchen cooks from the slip (protein). Every kitchen in the valley has the full scroll, but each cooks only its own pages.",
    valleyBreaks:
      "A cook reads the slip and can improvise. A ribosome reads three letters at a time with no understanding, so one shifted letter garbles everything after it.",
    everydayLens:
      "Every phone of one model ships with the same software, but each owner switches on different apps: same code, different settings.",
    everydayBreaks:
      "An owner sets a phone up from the outside. Cells switch their own genes on and off continuously in response to signals and conditions.",
  },
  "bio-7": {
    boss: "Bolt the Hare",
    bossTitle: "Evolved by Trying Harder",
    sprite: "hare",
    bossColor: "#a3e635",
    arena: "The Cedar Tub",
    taunt: [
      { wrong: "Individuals evolve if they just try hard enough!", right: "Individuals do not evolve. Populations do, as heritable variants become more or less common over generations." },
      { wrong: "Fittest means strongest. Lift more, survive more!", right: "Fitness means reproductive success in a particular environment, not strength." },
      { wrong: "Mutations show up because the organism NEEDS them!", right: "Mutations arise at random with respect to need. Selection then acts on whatever variation already exists." },
    ],
    telegraphs: [
      { name: "Equilibrium Stare", tell: "Bolt goes perfectly still, and so does everyone around the tub.", kind: "shield" },
      { name: "Bottleneck Dash", tell: "The path narrows to the width of a single hare.", kind: "heavy" },
      { name: "Genetic Drift", tell: "A chance gust scatters the smallest group.", kind: "drain" },
    ],
    scene:
      "Hares with slightly different fur crowd around the cedar tub as the first snow falls; they were already different before the cold arrived (variation comes first). The thick-furred ones last the winter and raise more young, so next year’s crowd is mostly thick-furred (selection changes the population, not the individual). No hare grew thicker fur by wanting it. Carved around the rim of the tub are five rules for a crowd that never changes: no mutation, random mating, no selection, a huge population, nobody in or out (Hardy–Weinberg equilibrium).",
    analogyFamily: "The surroundings decide which existing differences get passed on.",
    valleyLens:
      "When the valley turns cold, the hares that were already thick-furred raise more young. Over many winters the mix of fur in the valley shifts, though no single hare changed.",
    valleyBreaks:
      "It is tempting to say the hares adapted to the cold. Natural selection has no goal, and traits earned in a lifetime are not passed on; only heritable variation counts.",
    everydayLens:
      "A bakery tries many slightly different cookies and keeps baking the ones that sell. After a year the shelf looks different, though no single cookie ever changed.",
    everydayBreaks:
      "A baker chooses on purpose and can invent a cookie to order. Organisms cannot change their genes in response to need; the population changes only through who reproduces.",
  },
  "bio-8": {
    boss: "Brook the Otter",
    bossTitle: "There Are Always More Fish",
    sprite: "otter",
    bossColor: "#60a5fa",
    arena: "The Tea Porch",
    taunt: [
      { wrong: "Energy cycles through an ecosystem, just like matter!", right: "Matter cycles. Energy flows one way through an ecosystem and leaves as heat." },
      { wrong: "Every bit of energy passes up to the next trophic level!", right: "Only about 10% of the energy at one level is available to the next. Most is used in metabolism or lost as heat." },
      { wrong: "Populations grow exponentially forever. Limits are for worriers!", right: "Limited resources slow growth as a population nears its carrying capacity. That is logistic growth." },
    ],
    telegraphs: [
      { name: "Trophic Cascade", tell: "The top tray of the snack stand wobbles and everything below it shudders.", kind: "multi" },
      { name: "Carrying Capacity Crush", tell: "Every cushion on the porch is suddenly taken.", kind: "heavy" },
      { name: "Energy Leak", tell: "Warmth shimmers away from your teacup...", kind: "drain" },
    ],
    scene:
      "On the tea porch a tiered snack stand shows the valley’s food chain: a wide bottom tray of pond weed, a smaller tray of minnows, a few trout, and one otter on top. Each tray holds about a tenth of the one below, because most of the energy leaves as warmth you can feel rising from the cups (the 10% rule). The porch’s guest tally climbs quickly and then bends flat once every cushion is taken (carrying capacity). Meanwhile the same tea leaves go from pot to compost to bush and back to the pot (matter cycles; energy does not).",
    analogyFamily: "A valley with limited room: energy passing through once, matter going round and round.",
    valleyLens:
      "The porch has a carrying capacity: the guest count can shoot up at first, but it has to level off as the cushions, the tea and the towels run short.",
    valleyBreaks:
      "The porch has a fixed number of cushions. A real carrying capacity moves with resources, predators, disease and the seasons.",
    everydayLens:
      "A phone battery passed down a line of friends, each using it before handing it on: by the fourth friend there is very little left, which is why food chains are short.",
    everydayBreaks:
      "A battery can be recharged from the wall. Energy lost from an ecosystem as heat is gone for good, while matter such as carbon and nitrogen truly does recycle.",
  },
}

// ---------------------------------------------------------------------------
// THE LODGE: companions (the engine calls them heroes). Roles, rarities, move
// kinds and costs drive the math; names and text are flavor.
//   element: 'warm' | 'cool' | 'any': which side of the valley they are at home on
//   palette: [fur, accessory, muzzle]
// ---------------------------------------------------------------------------
export const HEROES = [
  {
    id: "mochi",
    name: "Mochi",
    position: "Bath attendant",
    role: "support",
    rarity: "common",
    element: "any",
    palette: ["#b07a4a", "#4cc9c0", "#d9ab78"],
    bio: "Keeps the towels folded and the water just right. Nobody notices until the day Mochi is away.",
    moves: [
      { id: "gentle-nudge", name: "Gentle Nudge", cost: 0, kind: "attack", desc: "A small, reliable point." },
      { id: "deep-breath", name: "Deep Breath", cost: 1, kind: "buff", desc: "A light point, then your attack is boosted for 2 turns." },
      { id: "cannonball", name: "Cannonball", cost: 3, kind: "heavy", desc: "A huge point that washes away any shield." },
    ],
  },
  {
    id: "boulder",
    name: "Boulder",
    position: "Professional sitter",
    role: "tank",
    rarity: "common",
    element: "cool",
    palette: ["#8f8474", "#8fd45a", "#c9bfae"],
    bio: "Very large, very calm. Birds land on Boulder to think. Has not been in a hurry since last spring.",
    moves: [
      { id: "lean", name: "Slow Lean", cost: 0, kind: "attack", desc: "A sturdy basic point." },
      { id: "towel-wall", name: "Towel Wall", cost: 1, kind: "guard", desc: "A light point. You brace: the rival’s next move is cut by 75%, and you gain a bonus charge." },
      { id: "big-sit", name: "The Big Sit", cost: 3, kind: "heavy", desc: "A huge point that flattens any shield." },
    ],
  },
  {
    id: "pip",
    name: "Pip",
    position: "Asks why",
    role: "trickster",
    rarity: "common",
    element: "warm",
    palette: ["#c98f55", "#f6c945", "#e6c08f"],
    bio: "The youngest in the valley and the first into every pool. Asks why until somebody has to look it up.",
    moves: [
      { id: "quick-splash", name: "Quick Splash", cost: 0, kind: "attack", desc: "A fast basic point." },
      { id: "good-question", name: "Good Question", cost: 2, kind: "debuff", desc: "A light point that breaks shields and weakens the rival’s moves for 2 turns." },
      { id: "tidal-wave", name: "Tidal Wave", cost: 3, kind: "heavy", desc: "A huge point that washes away any shield." },
    ],
  },
  {
    id: "kettle",
    name: "Kettle",
    position: "Tea keeper",
    role: "tank",
    rarity: "rare",
    element: "warm",
    palette: ["#9c6b3f", "#e8604c", "#d2a06a"],
    bio: "Runs the Kettle House and has never once let a pot boil dry. Listens to the whole argument, then pours.",
    moves: [
      { id: "tap-the-kettle", name: "Tap the Kettle", cost: 0, kind: "attack", desc: "A solid basic point." },
      { id: "steam-screen", name: "Steam Screen", cost: 2, kind: "guard", desc: "A light point. You brace: the rival’s next move is cut by 75%, and you gain a bonus charge." },
      { id: "full-boil", name: "Full Boil", cost: 3, kind: "heavy", desc: "A massive point that clears any shield." },
    ],
  },
  {
    id: "drizzle",
    name: "Drizzle",
    position: "Carries a leaf umbrella",
    role: "trickster",
    rarity: "rare",
    element: "cool",
    palette: ["#a98d6c", "#4cc9c0", "#e0cdb0"],
    bio: "Never without the leaf, even indoors. Knows where your argument is going before you get there.",
    moves: [
      { id: "drip", name: "Drip", cost: 0, kind: "attack", desc: "A quick basic point." },
      { id: "rain-check", name: "Rain Check", cost: 1, kind: "debuff", desc: "A light point that breaks shields and weakens the rival’s moves for 2 turns." },
      { id: "downpour", name: "Downpour", cost: 3, kind: "heavy", desc: "A huge point that washes away any shield." },
    ],
  },
  {
    id: "tumble",
    name: "Tumble",
    position: "Rolls down hills",
    role: "striker",
    rarity: "epic",
    element: "cool",
    palette: ["#7a5230", "#8fd45a", "#c59a68"],
    bio: "Takes the direct route, which is usually downhill. The moss garden still has a Tumble-shaped path through it.",
    moves: [
      { id: "shoulder-bump", name: "Shoulder Bump", cost: 0, kind: "attack", desc: "A firm basic point." },
      { id: "snack-break", name: "Snack Break", cost: 1, kind: "buff", desc: "A light point, then your attack is boosted for 2 turns." },
      { id: "hillside-roll", name: "Hillside Roll", cost: 3, kind: "heavy", desc: "A massive point that rolls straight through any shield." },
    ],
  },
  {
    id: "sage",
    name: "Sage",
    position: "Reads the footnotes",
    role: "support",
    rarity: "epic",
    element: "warm",
    palette: ["#a1876b", "#f3ead7", "#dcc7a6"],
    bio: "The oldest capybara in the Hollow, with tiny reading glasses. Reads a hard question twice and never panics.",
    moves: [
      { id: "margin-note", name: "Margin Note", cost: 0, kind: "attack", desc: "A safe basic point." },
      { id: "study-plan", name: "Study Plan", cost: 2, kind: "buff", desc: "A light point, then your attack is boosted for 2 turns." },
      { id: "tea-time", name: "Tea Time", cost: 3, kind: "heal", desc: "A point, and a good share of your calm comes back." },
    ],
  },
  {
    id: "ember",
    name: "Ember the Lantern Keeper",
    position: "Lights the path",
    role: "support",
    rarity: "mythic",
    element: "any",
    palette: ["#d9a441", "#f6c945", "#f3deb0"],
    bio: "Walks the valley at dusk with a long pole, and every lantern lit is someone finding their way. Rarely seen, always nearby.",
    moves: [
      { id: "soft-glow", name: "Soft Glow", cost: 0, kind: "attack", desc: "A basic point, warm as lamplight." },
      { id: "light-the-lanterns", name: "Light the Lanterns", cost: 2, kind: "buff", desc: "A light point, then your attack is boosted for 2 turns." },
      { id: "quiet-hush", name: "A Quiet Hush", cost: 3, kind: "debuff", desc: "A light point that breaks shields and weakens the rival’s moves for 2 turns." },
    ],
  },
]

// Slots: hat, scarf, clogs, charm.
export const GEAR_SLOTS = ["hat", "scarf", "clogs", "charm"]
export const GEAR = [
  { id: "folded-towel", name: "Folded Towel", slot: "hat", rarity: "common", stat: "def", value: 3, flavor: "Worn on the head, as is proper." },
  { id: "reading-glasses", name: "Reading Glasses", slot: "hat", rarity: "rare", stat: "crit", value: 6, flavor: "You have seen this question before." },
  { id: "kettle-lid", name: "Kettle Lid", slot: "hat", rarity: "epic", stat: "def", value: 10, flavor: "Standard issue at the Kettle House." },
  { id: "yuzu-crown", name: "Yuzu Crown", slot: "hat", rarity: "mythic", stat: "hp", value: 16, flavor: "One perfect fruit, balanced. Do not nod." },

  { id: "cotton-scarf", name: "Cotton Scarf", slot: "scarf", rarity: "common", stat: "atk", value: 3, flavor: "Soft, slightly damp." },
  { id: "margin-scarf", name: "Margin-Note Scarf", slot: "scarf", rarity: "common", stat: "crit", value: 3, flavor: "Your best notes, knitted in." },
  { id: "woolly-wrap", name: "Woolly Wrap", slot: "scarf", rarity: "rare", stat: "atk", value: 6, flavor: "For making a point in cold weather." },
  { id: "silk-sash", name: "Silk Sash", slot: "scarf", rarity: "epic", stat: "crit", value: 10, flavor: "Tied the careful way. One good read changes everything." },

  { id: "bath-clogs", name: "Bath Clogs", slot: "clogs", rarity: "common", stat: "hp", value: 3, flavor: "Broken in, never broken." },
  { id: "mud-clogs", name: "Mud Clogs", slot: "clogs", rarity: "common", stat: "def", value: 3, flavor: "Good footing in bad weather." },
  { id: "stone-sandals", name: "Stepping-Stone Sandals", slot: "clogs", rarity: "rare", stat: "def", value: 6, flavor: "Nobody slips over here." },
  { id: "hill-rollers", name: "Hill Rollers", slot: "clogs", rarity: "epic", stat: "atk", value: 10, flavor: "The moss remembers one famous descent." },

  { id: "smooth-pebble", name: "Smooth Pebble", slot: "charm", rarity: "common", stat: "hp", value: 3, flavor: "Fits the paw exactly." },
  { id: "plain-clover", name: "Not-Actually-Lucky Clover", slot: "charm", rarity: "rare", stat: "crit", value: 6, flavor: "Luck has no memory. The bonus is just good preparation." },
  { id: "earmuffs", name: "Quiet Earmuffs", slot: "charm", rarity: "rare", stat: "hp", value: 6, flavor: "For when the geese get going." },
  { id: "paper-lantern", name: "The Paper Lantern", slot: "charm", rarity: "mythic", stat: "atk", value: 16, flavor: "Light it. Someone will find their way." },
]

// A different companion visits the Gift Pond each day (the engine calls these banners).
export const BANNERS = [
  { id: "kettle-visit", name: "Kettle House Open Day", featuredHero: "kettle", blurb: "Every pot is on. Visiting today: Kettle." },
  { id: "tumble-visit", name: "Downhill Day", featuredHero: "tumble", blurb: "Mind the moss. Visiting today: Tumble." },
  { id: "sage-visit", name: "Reading Hour", featuredHero: "sage", blurb: "Bring a hard question. Visiting today: Sage." },
  { id: "ember-visit", name: "Lantern Evening", featuredHero: "ember", blurb: "The path is lit. Visiting today: Ember the Lantern Keeper." },
]

export const VOICE = {
  win: [
    "Your rival nods slowly. “Huh. I had that backwards.”",
    "Point made, kindly. That unit is yours now.",
    "Your rival is already asking you to explain it again, slower.",
    "Convinced! You both get tea.",
    "That settles it. Your rival goes off to tell everyone the correct version.",
    "Well argued. The whole deck heard it.",
  ],
  lose: [
    "Not this time. Every miss just showed you exactly what to review next.",
    "Open the Field Guide, have a look, and come back. Your rival is not going anywhere.",
    "You are not bad at this. You are not done yet.",
    "Even Sage gets one wrong. What matters is the second look.",
  ],
  pondWait: [
    "A basket is drifting back...",
    "Something is coming across the water...",
    "Ripples. Then a basket.",
    "The pond is taking its time...",
    "Here it comes...",
    "A lid, bobbing closer...",
  ],
  streak: [
    "Three in a row. You are warmed up.",
    "That is skill, not luck.",
    "Nicely done. Keep that pace.",
    "Warm water, clear head.",
  ],
  // A rival's claim before you answer, and what they say once you have. {a} is the choice they are backing.
  // Rivals "claim" and are always kind about it: confident, never cruel. They never claim the right answer.
  rivalClaims: [
    "I am quite sure it is “{a}”.",
    "Everyone at the springs says “{a}”.",
    "I read it once, years ago: “{a}”.",
    "It is “{a}”. I have always said so.",
    "Gentle reminder: it is “{a}”.",
    "Trust me, I have thought about this. “{a}”.",
  ],
  rivalConcedes: [
    "Hm. I had that backwards.",
    "I was nearly sure. Well done.",
    "Fair. I will go and read it again.",
    "You are right. I was only very confident.",
  ],
  studyTips: [
    "Spaced repetition: three short sessions across a week beat one long cram.",
    "Retrieval practice: close the notes and answer from memory before you peek.",
    "Interleaving: mix units in one session, because a test will not sort questions for you.",
    "Explain it out loud as if to a friend; where you stumble is where to study.",
    "Review wrong answers first: a miss you understand is worth more than a lucky hit.",
    "Walk the valley memory palace in order, every time, so the route becomes automatic.",
    "Write out long answers in full sentences with context; that is where the points are.",
    "Sleep is when memory gets saved. Stop the session before you are worn out.",
  ],
}

export const STYLE_GUIDE = `# Theme: a hot-spring valley where capybaras study

## The world
- Setting: Yuzu Hollow, a quiet valley of hot springs. Capybaras soak, drink tea and study there; other animals drop by. Everything happens outdoors, at walking pace.
- Look: pixel art in night-garden colors. Deep pine and ink backgrounds, cream text, yuzu yellow for rewards, moss green for correct, spring teal for water and progress, soft rust for wrong. See PALETTE.
- The game holds any course. Nothing in the world, the names or the shared copy may assume a subject, an exam, a country, a grade or a year. Course-specific facts come only from the course registry (src/data/courses.js).
- Nothing borrowed: no real places, teams, brands, songs, games or characters. No sports framing. If a name sounds like something that already exists, pick another.

## Voice
- Cozy, dry, kind. Short sentences. Humor is understatement ("Has not been in a hurry since last spring"), never sarcasm at the player.
- Never cruel, never urgent. No shouting for hype, no pressure in copy, no "you failed". A wrong answer is "not quite"; a low score is "still steeping".
- Praise effort and understanding ("that is skill, not luck"), never luck or speed for its own sake.
- Labels on buttons and headings may be capitals (the pixel font needs them); sentences are not.
- Say what a thing does in plain words first; flavor second. A player should never need the lore to find a button.

## Rivals (the engine calls them bosses)
- A rival is a friendly animal who is confidently wrong about the unit. They are never villains and are never defeated: they are convinced.
- Every rival line is a real misconception about the unit, written as { wrong, right }. The correction is ALWAYS shown with the line. Never show a wrong statement alone, anywhere.
- Corrections must be exact and complete enough to study from. If the precise wording is less cute, keep the precise wording.
- A rival's three tells keep their kind and order (they drive the fight math). Rename and re-describe them freely; never change { kind }.
- Words: rivals make "claims", you make "points". Calm instead of health. A missed answer makes your point "fizzle". A stubborn rival is "digging in", not enraged. You are "flustered", not flagged.

## No gambling, and say the odds out loud
- Nothing is borrowed from money games: no wagering mechanics, art, wording, analogies or example questions. The machine-checked words are listed in scripts/trademark-denylist.txt.
- The Gift Pond: the player leaves yuzu at the pond and a gift basket floats back with a companion or an item inside. Yuzu is earned only by studying. Nothing in the game can be bought with real money, and there are no ads.
- The odds of each gift tier are shown in plain numbers on the Pond screen, next to the button, together with the pond's promise (a guaranteed better gift after a fixed number of baskets) and the exact long-run rates with the promise included.
- Never suggest a gift is "due", "hot" or "close". Outside the written promise, every basket is independent.
- A streak is called "warmed up". It comes from correct answers, which is skill. No "fever", "frenzy", "rush" or "lucky".
- Probability examples in course content use neutral repeated-chance settings: sandal flips, skipped stones, weather, seeds sprouting, a spinner in a board game. Never wagers.

## Friends (the engine calls them wildcards)
- Every concept has a small critter who comes to hang out with the capybara. You do not catch, own, sign or collect them: you notice them, and they decide to stay.
- Spot: a correct answer on a concept may bring its critter by. Befriend: answer two of that concept's questions in a row. Knowing the concept befriends it; luck does not.
- They grow more at home as the concept climbs the review boxes: SHY, then REGULAR (box 3), then BEST FRIEND (box 5). They never grow less fond of you.
- When a concept is due for review its critter "misses you". One good rep and it is content again.
- One friend can sit beside you on the Debate Deck (your "soak buddy") and adds a little to each point you land.
- Names are original, one or two words, built from the concept. Blurbs are one line and must be accurate for the course.

## The names table (id -> name). Use these everywhere.
| id | Full name | Tab label |
| lobby | The Porch | PORCH |
| machine | The Gift Pond | POND |
| camp | The Study Springs | STUDY |
| write | The Long Soak (written answers) | WRITE |
| arena | The Debate Deck (rivals) | RIVALS |
| guide | The Field Guide | GUIDE |
| binder | Friends / The Guest Book | FRIENDS |
| journal | The Journal | JOURNAL |
| lodge | The Lodge (companions) | LODGE |
| challenge | Postcards / postcard codes | (button) |
| workshop | The Course Workshop | WORKSHOP |
| legal | About & Legal | (button) |

## Words for things (engine id -> what the player reads)
- music player: Music. chips: Yuzu. heroes: Companions. boss: Rival.
- taunt: Rival's claim, shown with "Not so:" and the correction.
- pull: Float a basket. banner / featured hero: Today's visitor. pity: The pond's promise. odds screen: The odds, in plain numbers.
- common / rare / epic / mythic: SIMPLE / FINE / SPLENDID / MARVELOUS.
- fever: Warmed up. golden question: Golden yuzu question.
- wildcards: Friends. scout / sign / evolve: Spot / Befriend / Grow closer. stages 1-3: SHY / REGULAR / BEST FRIEND. restless: Misses you. buddy: Soak buddy / home spring.
- mistakes: The second-look pile / try it again. drill: Practice this / Read about this. apply and traps: How to use it / Watch out for. strategy: Study plan.
- gear slots: Hat / scarf / clogs / charm. element bonus (course-specific): Home turf, warm side or cool side of the valley.
- answer feedback: THAT'S IT / NOT QUITE. written-answer results: FULL BASKET (80% or more) / HALF BASKET (50% or more) / STILL STEEPING (below).
- written-answer progress: Stepping stones across the pond. drive and its clock: Soak / soak timer.
- fight end: RIVAL CONVINCED / NOT YET. a missed move, a flustered player, a stubborn rival: Fizzled / flustered / digging in.
- analogy lenses: Valley lens / everyday lens.

## Writing an analogy
- Every concept gets two: a valley picture (something that could happen in Yuzu Hollow) and an everyday picture (ordinary life anywhere: a kitchen, a bus, a phone, a group chat).
- Three beats: (1) the concept in plain words, (2) the picture, (3) the breaks field.
- Map parts one-to-one and say the mapping out loud: "the sign on the footbath is the null hypothesis".
- The real vocabulary must appear next to the picture. The analogy is a hook for the term, never a replacement for it.
- Two or three sentences. If it needs a paragraph, it is the wrong analogy.
- Numbers in analogies are invented and labeled ("say", "suppose").
- Accuracy beats tone. If the cozy version blurs the science or the statistics, keep the precise sentence and put the cozy part around it.

## The "breaks" line (mandatory, no exceptions)
- Every analogy has a separate breaks field (the UI adds the "Where it breaks:" label, so do not type a "Breaks:" prefix) naming a specific way the picture differs from the real concept.
- Aim it at the misconception the analogy is most likely to create, not at a trivial difference.
- Common breaks to reach for: animals and people choose but molecules and genes do not; real-life tries are rarely independent and identical; a fixed number of cushions is not a living system.

## Memory palace and mnemonics
- One route up the valley, forty stops, always walked in the same order (PALACE.route). A course lays its units along it in order, so unit 3 of any course is at the Footbath.
- Two courses can share a stop, so each course walks in its own weather (PALACE.weathers). Mention the weather when writing a scene for a second course at the same stop.
- A scene is absurd, physical and multi-sensory (sound, smell, touch), and every object in it stands for a real term, named in parentheses.
- A unit's scene (UNIT_THEME[unitId].scene) and each concept's palace line happen at that unit's stop. Never move a unit to a different stop.

## Courses made by players
- The Workshop holds whatever the player types, shown as plain text. Their courses get procedural rivals and friends, the same route, and no trademark notices of ours.
- Shared copy says "your course" and "your exam". Only a course entry may name an exam, and only that course's screens show its notice.`
