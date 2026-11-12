// bio-8: Ecology. Boss: The Biogeochemical Leviathan. Locus: The Roof Arches.
import { factPool, scenario, round, fmt } from '../core.js'

// factPool / scenario keys are id|prompt|correct, so distractor sets do not make distinct
// questions. Count space honestly as the number of distinct keys.
const pool = (cfg) => ({ ...factPool(cfg), space: cfg.truths.length + cfg.falses.length })
const scen = (cfg) => ({ ...scenario(cfg), space: cfg.answers.reduce((s, a) => s + a.contexts.length, 0) })

// number with commas and up to dp decimals (trailing zeros dropped)
const nf = (x, dp = 2) => {
  const r = round(x, dp)
  return (Object.is(r, -0) ? 0 : r).toLocaleString('en-US', { maximumFractionDigits: dp })
}

const POPS = [
  'a population of harbor seals in Puget Sound',
  'a colony of banana slugs in a Seattle park',
  'a herd of Roosevelt elk on the Olympic Peninsula',
  'a population of Pacific tree frogs in a wetland',
  'a duckweed population on a pond',
  'a yeast culture in a lab flask',
  'a population of crows roosting near the stadium',
  'a sea urchin population in a kelp bed',
  'a population of salmon in a restored creek',
  'a bacterial culture in a petri dish',
  'a population of Douglas squirrels in a city forest',
  'a colony of barnacles on a pier piling',
]

// --------------------------------------------------------------------------
// CALC 1: exponential growth and per capita rates
// --------------------------------------------------------------------------
const expGrowth = {
  id: 'bio8-exp-growth',
  concept: 'population-growth',
  kind: 'calc',
  space: (60 * 99 + 181 * (291 * 296 - 291) + 76 * 60 * 99) * POPS.length,
  make(rng) {
    const pop = rng.pick(POPS)
    const mode = rng.pick(['A', 'B', 'C'])
    if (mode === 'A') {
      const r = rng.int(1, 60) / 100
      const N = 50 * rng.int(2, 100)
      const g = r * N
      return {
        prompt: `${pop[0].toUpperCase() + pop.slice(1)} is growing exponentially with r = ${r} per year and N = ${nf(N)}. What is dN/dt?`,
        correct: `${nf(g, 1)} individuals per year`,
        wrongs: [
          `${nf(N + g, 1)} individuals per year`, // reported next year's population size instead of the rate
          `${nf(g / 100, 1)} individuals per year`, // treated r as a percent and divided by 100
          `${nf(N / r, 1)} individuals per year`, // divided N by r instead of multiplying
        ],
        explanation: `Exponential growth: dN/dt = rN = ${r} × ${nf(N)} = ${nf(g, 1)} individuals per year. That is the rate of increase, not the new population size (${nf(N + g, 1)}).`,
      }
    }
    if (mode === 'B') {
      const N = 10 * rng.int(20, 200)
      const B = rng.int(10, 300)
      const D = rng.int(5, 300)
      if (B === D) return null
      const r = (B - D) / N
      return {
        prompt: `In one year, ${pop} of ${nf(N)} individuals had ${B} births and ${D} deaths (no migration). What is the per capita growth rate r?`,
        correct: nf(r, 3),
        wrongs: [
          nf((B + D) / N, 3), // added deaths instead of subtracting
          nf(B / N, 3), // ignored deaths
          nf(B - D, 3), // forgot to divide by N (that is dN/dt, not r)
        ],
        explanation: `r = (births − deaths) / N = (${B} − ${D}) / ${nf(N)} = ${nf(r, 3)} per individual per year. ${B} − ${D} = ${B - D} is the change in N (dN/dt), not the per capita rate.`,
      }
    }
    const b = rng.int(5, 80) / 100
    const d = rng.int(1, 60) / 100
    if (b === d) return null
    const N = 50 * rng.int(2, 100)
    const g = (b - d) * N
    return {
      prompt: `For ${pop}, the per capita birth rate is ${b} and the per capita death rate is ${d} per year, and N = ${nf(N)}. What is dN/dt?`,
      correct: `${nf(g, 1)} individuals per year`,
      wrongs: [
        `${nf((b + d) * N, 1)} individuals per year`, // added the death rate
        `${nf(b * N, 1)} individuals per year`, // ignored deaths
        `${nf(b - d, 2)} individuals per year`, // forgot to multiply by N
      ],
      explanation: `r = b − d = ${nf(b - d, 2)}, so dN/dt = rN = ${nf(b - d, 2)} × ${nf(N)} = ${nf(g, 1)} individuals per year.${g < 0 ? ' A negative value means the population is shrinking.' : ''}`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 2: logistic growth dN/dt = rN(K − N)/K
// --------------------------------------------------------------------------
const FRACS = [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2]
const logistic = {
  id: 'bio8-logistic',
  concept: 'population-growth',
  kind: 'calc',
  space: 16 * 49 * FRACS.length * POPS.length,
  make(rng) {
    const r = round(0.05 * rng.int(1, 16), 2)
    const K = 100 * rng.int(2, 50)
    const N = Math.round(rng.pick(FRACS) * K)
    const pop = rng.pick(POPS)
    const g = (r * N * (K - N)) / K
    return {
      prompt: `${pop[0].toUpperCase() + pop.slice(1)} follows logistic growth with r = ${r} per year, carrying capacity K = ${nf(K)}, and current size N = ${nf(N)}. What is dN/dt?`,
      correct: `${nf(g, 1)} individuals per year`,
      wrongs: [
        `${nf(r * N, 1)} individuals per year`, // ignored K (used the exponential model)
        `${nf(r * N * (K - N), 1)} individuals per year`, // forgot to divide by K
        `${nf((r * N * N) / K, 1)} individuals per year`, // used N/K instead of (K − N)/K
      ],
      explanation: `dN/dt = rN(K − N)/K = ${r} × ${nf(N)} × (${nf(K)} − ${nf(N)}) / ${nf(K)} = ${nf(g, 1)}. ${N > K ? 'N is above K, so the model predicts a decline.' : 'The (K − N)/K term slows growth as N approaches K; rN alone is exponential growth.'}`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 3: energy transfer between trophic levels
// --------------------------------------------------------------------------
const CHAINS = [
  ['phytoplankton', 'zooplankton', 'herring', 'Chinook salmon', 'orcas'],
  ['grasses', 'grasshoppers', 'garter snakes', 'red-tailed hawks', 'none'],
  ['kelp', 'sea urchins', 'sea otters', 'orcas', 'none'],
  ['alder leaves', 'caterpillars', 'warblers', 'Cooper\'s hawks', 'none'],
  ['diatoms', 'krill', 'juvenile salmon', 'harbor seals', 'orcas'],
  ['meadow plants', 'voles', 'weasels', 'great horned owls', 'none'],
]
const LEVEL = ['producers', 'primary consumers', 'secondary consumers', 'tertiary consumers']
const EFFS = [5, 10, 15, 20]
const energy = {
  id: 'bio8-energy',
  concept: 'energy-flow',
  kind: 'calc',
  space: (90 + 499) * EFFS.length * 3 * CHAINS.length,
  make(rng) {
    const chain = rng.pick(CHAINS)
    const effPct = rng.pick(EFFS)
    const e = effPct / 100
    const k = rng.int(1, 3)
    const who = `the ${chain[k]} (${LEVEL[k]})`
    const chainText = chain.slice(0, 4).join(' → ')
    const effText = effPct === 10 ? 'the 10% rule' : `a ${effPct}% transfer efficiency between levels`
    if (rng.chance(0.5)) {
      const E = 1000 * rng.int(1, 90)
      const ans = E * e ** k
      return {
        prompt: `Food chain: ${chainText}. The ${chain[0]} (producers) capture ${nf(E)} kcal/m²/yr. Using ${effText}, how much energy reaches ${who}?`,
        correct: `${nf(ans, 3)} kcal/m²/yr`,
        wrongs: [
          `${nf(E * e ** (k + 1), 3)} kcal/m²/yr`, // counted one transfer too many (treated producers as a transfer)
          `${nf(E * e ** (k - 1), 3)} kcal/m²/yr`, // applied one transfer too few
          `${nf(E * (1 - e) ** k, 3)} kcal/m²/yr`, // used the share lost instead of the share passed on
        ],
        explanation: `${LEVEL[k][0].toUpperCase() + LEVEL[k].slice(1)} are ${k} transfer${k > 1 ? 's' : ''} above producers: ${nf(E)} × ${e}${k > 1 ? `^${k}` : ''} = ${nf(ans, 3)} kcal/m²/yr. Most energy at each level is used in metabolism and lost as heat, so only about ${effPct}% passes up.`,
      }
    }
    const T = rng.int(2, 500)
    const ans = T / e ** k
    return {
      prompt: `Food chain: ${chainText}. ${who[0].toUpperCase() + who.slice(1)} receive ${nf(T)} kcal/m²/yr. Using ${effText}, how much energy must the ${chain[0]} (producers) capture?`,
      correct: `${nf(ans, 3)} kcal/m²/yr`,
      wrongs: [
        `${nf(T / e ** (k + 1), 3)} kcal/m²/yr`, // counted one transfer too many
        `${nf(T / e ** (k - 1), 3)} kcal/m²/yr`, // counted one transfer too few
        `${nf(T * e ** k, 3)} kcal/m²/yr`, // multiplied by the efficiency instead of dividing
      ],
      explanation: `Work down the chain by dividing by ${e} for ${k > 1 ? `each of the ${k} transfers` : 'the one transfer'}: ${nf(T)} ÷ ${e}${k > 1 ? `^${k}` : ''} = ${nf(ans, 3)} kcal/m²/yr. Producers must hold far MORE energy than the consumers above them.`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 4: Simpson's diversity index 1 − Σ(n/N)²
// --------------------------------------------------------------------------
const COMMUNITIES = [
  ['a Puget Sound tide pool', ['ochre sea stars', 'green anemones', 'hermit crabs', 'purple urchins', 'gooseneck barnacles']],
  ['a bird count at Discovery Park', ['crows', 'robins', 'chickadees', 'Steller\'s jays', 'juncos']],
  ['a Hoh rainforest plot', ['western hemlocks', 'Sitka spruces', 'bigleaf maples', 'sword ferns', 'vine maples']],
  ['a meadow on Mount Rainier', ['lupines', 'paintbrushes', 'asters', 'heathers', 'bistorts']],
  ['a stream survey', ['mayfly larvae', 'caddisfly larvae', 'stonefly larvae', 'snails', 'midge larvae']],
  ['a stadium-roof insect trap', ['flies', 'beetles', 'moths', 'aphids', 'spiders']],
]
const simpson = {
  id: 'bio8-simpson',
  concept: 'biodiversity-disruptions',
  kind: 'calc',
  space: (29 ** 3 + 29 ** 4 + 29 ** 5) * COMMUNITIES.length,
  make(rng) {
    const [place, names] = rng.pick(COMMUNITIES)
    const S = rng.int(3, 5)
    const n = []
    for (let i = 0; i < S; i++) n.push(rng.int(2, 30))
    const N = n.reduce((a, b) => a + b, 0)
    const sumSq = n.reduce((a, b) => a + (b / N) ** 2, 0)
    const D = 1 - sumSq
    const pmax = Math.max(...n) / N
    // a distractor within 0.005 of the key is a rounding twin, not a distinct choice
    if ([sumSq, 1 - pmax * pmax, 1 - 1 / S].some((w) => Math.abs(w - D) < 0.005)) return null
    return {
      prompt: `In ${place} you count ${n.map((c, i) => `${c} ${names[i]}`).join(', ')} (N = ${N}). What is Simpson's diversity index, 1 − Σ(n/N)²?`,
      correct: nf(D, 3),
      wrongs: [
        nf(sumSq, 3), // forgot to subtract from 1
        nf(1 - pmax * pmax, 3), // only squared the most abundant species
        nf(1 - 1 / S, 3), // assumed all species are equally abundant
      ],
      explanation: `Σ(n/N)² = ${n.map((c) => `(${c}/${N})²`).join(' + ')} = ${nf(sumSq, 3)}, so the index = 1 − ${nf(sumSq, 3)} = ${nf(D, 3)}. Higher values mean more diversity; Σ(n/N)² alone is the chance two random individuals are the same species.`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 5: Q10 temperature coefficient
// --------------------------------------------------------------------------
const ECTOS = [
  'a Dungeness crab', 'a Pacific tree frog', 'a banana slug', 'a tidepool sculpin', 'a garter snake',
  'an earthworm', 'a blue mussel', 'a rough-skinned newt',
]
const QS = [1.5, 2, 2.5, 3]
const q10 = {
  id: 'bio8-q10',
  concept: 'energy-flow',
  kind: 'calc',
  space: 97 * QS.length * 5 * (1 + 2 + 2) * ECTOS.length,
  make(rng) {
    const org = rng.pick(ECTOS)
    const R1 = rng.int(4, 100) / 2
    const Q = rng.pick(QS)
    const T1 = 5 * rng.int(1, 5)
    const unit = 'µL O₂/g/hr'
    const mode = rng.pick(['A', 'B', 'C'])
    if (mode === 'A') {
      const R2 = R1 * Q
      return {
        prompt: `The oxygen consumption of ${org} is ${nf(R1)} ${unit} at ${T1}°C and ${nf(R2)} ${unit} at ${T1 + 10}°C. What is Q10?`,
        correct: nf(R2 / R1, 2),
        wrongs: [
          nf(R1 / R2, 2), // inverted the ratio
          nf(R2 - R1, 2), // subtracted the rates instead of dividing
          nf(R2 / R1 / 10, 2), // divided by the 10° interval
        ],
        explanation: `Q10 = (R2/R1)^(10/(T2 − T1)). With a 10°C difference the exponent is 1, so Q10 = ${nf(R2)} / ${nf(R1)} = ${nf(R2 / R1, 2)}: the rate multiplies by that factor for every 10°C rise.`,
      }
    }
    if (mode === 'B') {
      const dT = rng.pick([20, 30])
      const m = dT / 10
      const R2 = R1 * Q ** m
      return {
        prompt: `${org[0].toUpperCase() + org.slice(1)} consumes ${nf(R1)} ${unit} at ${T1}°C, and its Q10 is ${Q}. Predict its rate at ${T1 + dT}°C.`,
        correct: `${nf(R2, 2)} ${unit}`,
        wrongs: [
          `${nf(R1 * Q, 2)} ${unit}`, // applied Q10 only once
          `${nf(R1 * Q * m, 2)} ${unit}`, // multiplied by Q10 × (number of intervals) instead of raising to a power
          `${nf(R1 + Q * m, 2)} ${unit}`, // added instead of multiplying
        ],
        explanation: `${dT}°C is ${m} ten-degree steps, so the rate is multiplied by Q10 ${m} times: ${nf(R1)} × ${Q}^${m} = ${nf(R2, 2)} ${unit}.`,
      }
    }
    const dT = rng.pick([5, 20])
    const R2 = round(R1 * Q ** (dT / 10), 2)
    const ratio = R2 / R1
    return {
      prompt: `The oxygen consumption of ${org} is ${nf(R1)} ${unit} at ${T1}°C and ${nf(R2)} ${unit} at ${T1 + dT}°C. Using Q10 = (R2/R1)^(10/(T2 − T1)), what is Q10?`,
      correct: fmt(ratio ** (10 / dT), 2), // fixed 2 dp everywhere: Q is a round number, so trimmed zeros would give the key away
      wrongs: [
        fmt(ratio, 2), // ignored the temperature interval
        fmt(ratio ** (dT / 10), 2), // flipped the exponent
        fmt(ratio * (10 / dT), 2), // multiplied by 10/ΔT instead of using it as an exponent
      ],
      explanation: `R2/R1 = ${nf(ratio, 3)}, and the exponent is 10/${dT} = ${nf(10 / dT, 2)}, so Q10 = ${nf(ratio, 3)}^${nf(10 / dT, 2)} ≈ ${nf(ratio ** (10 / dT), 2)}. The ratio alone is Q10 only when the interval is exactly 10°C.`,
    }
  },
}

// --------------------------------------------------------------------------
// FACT POOLS
// --------------------------------------------------------------------------
const poolBehavior = pool({
  id: 'bio8-pool-behavior',
  concept: 'responses-behavior',
  stem: 'organisms\' responses to the environment',
  truths: [
    'Innate behaviors are inherited and can be performed without being learned.',
    'Phototropism is a plant growth response to the direction of light.',
    'Photoperiodism lets plants time flowering using the length of the night.',
    'Behaviors that increase reproductive success can be favored by natural selection.',
    'Cooperative behavior, such as group hunting or group defense, can increase the survival of individuals in a population.',
    'Taxis is movement directed toward or away from a stimulus.',
    'Kinesis is a change in the speed or turning rate of movement in response to a stimulus, with no specific direction.',
    'Migration and hibernation can be triggered by environmental cues such as day length and temperature.',
    'Animals exchange information with visual, auditory, chemical, tactile, and electrical signals.',
    'Learned behaviors are shaped by experience, such as a bird avoiding a prey species that once made it sick.',
  ],
  falses: [
    'Innate behaviors must be taught by parents.',
    'Kinesis is movement straight toward a stimulus.',
    'Plants cannot respond to environmental stimuli because they lack nervous systems.',
    'Genes never influence behavior.',
    'Pheromones are visual signals.',
    'Natural selection cannot act on behavior.',
    'Photoperiodism is a response to temperature, not to light.',
    'Taxis is a random change in speed with no direction.',
    'Animals communicate only with sound.',
    'Cooperative behavior always lowers the fitness of every individual involved.',
  ],
  why: {
    'Photoperiodism is a response to temperature, not to light.': 'Photoperiodism responds to the relative lengths of day and night; plants actually measure the length of the dark period.',
  },
})

const poolEnergy = pool({
  id: 'bio8-pool-energy',
  concept: 'energy-flow',
  stem: 'energy flow and metabolism',
  truths: [
    'Endotherms use heat from their own metabolism to keep a relatively constant body temperature.',
    'Ectotherms rely mainly on external heat sources to regulate body temperature.',
    'Smaller endotherms generally have a higher metabolic rate per unit of body mass than larger endotherms.',
    'Energy flows one way through an ecosystem and is ultimately lost as heat.',
    'At each trophic level, most energy is used for metabolism or lost as heat rather than passed up.',
    'Chemosynthetic producers capture energy from inorganic chemicals rather than from sunlight.',
    'An organism with a net loss of energy over time loses mass and can eventually die.',
    'Decomposers break down dead organic matter and return nutrients to the ecosystem.',
    'Food chains rarely have more than four or five trophic levels because so little energy reaches the top.',
  ],
  falses: [
    'Energy cycles through an ecosystem the same way matter does.',
    'About 90% of the energy at one trophic level passes to the next level.',
    'Ectotherms generate most of their body heat through metabolism.',
    'Larger animals have higher metabolic rates per gram of body mass than smaller animals.',
    'Decomposers are producers because they release nutrients.',
    'All producers depend on sunlight.',
    'A pyramid of energy can be inverted, with more energy at the top than at the bottom.',
    'Endotherms need less food per gram of body mass than ectotherms of similar size.',
    'Energy lost as heat at each trophic level is recycled by decomposers.',
    'Top predators receive most of the energy captured by producers.',
  ],
  why: {
    'A pyramid of energy can be inverted, with more energy at the top than at the bottom.': 'Biomass or number pyramids can sometimes be inverted, but energy pyramids cannot, because energy is lost at every transfer.',
    'Energy cycles through an ecosystem the same way matter does.': 'Matter cycles; energy enters as light (or chemical energy), flows one way, and leaves as heat.',
  },
})

const poolPop = pool({
  id: 'bio8-pool-population',
  concept: 'population-growth',
  stem: 'population ecology',
  truths: [
    'In exponential growth (dN/dt = rN), more individuals are added per unit time as the population gets larger.',
    'Logistic growth slows as the population approaches the carrying capacity, K.',
    'Logistic growth is fastest when the population is at half the carrying capacity (K/2).',
    'Density-dependent factors, such as competition and disease, have stronger effects in crowded populations.',
    'Density-independent factors, such as floods and freezing weather, affect a population regardless of its density.',
    'Exponential growth can occur when resources are not limiting.',
    'When N is greater than K, the logistic model predicts that the population will decline.',
    'With no migration, the per capita growth rate r equals the per capita birth rate minus the per capita death rate.',
    'Carrying capacity can change when the availability of resources changes.',
  ],
  falses: [
    'In logistic growth, a population grows fastest when it is at carrying capacity.',
    'A population with a positive r can grow exponentially forever.',
    'A flood that kills the same fraction of a population regardless of its density is density dependent.',
    'Disease is a density-independent factor because it is caused by pathogens.',
    'Carrying capacity is a fixed number that never changes for a species.',
    'In exponential growth, the number of individuals added each year stays the same.',
    'When N equals K, dN/dt is at its maximum.',
    'r is the total number of births in a population per year.',
    'A negative r means the population is growing slowly.',
    'Competition for food is a density-independent factor.',
  ],
  why: {
    'When N equals K, dN/dt is at its maximum.': 'At N = K the (K − N)/K term is 0, so growth stops. Growth is fastest at K/2.',
    'Disease is a density-independent factor because it is caused by pathogens.': 'Disease spreads faster when hosts are crowded, so its effect grows with density: density dependent.',
  },
})

const poolCommunity = pool({
  id: 'bio8-pool-community',
  concept: 'community-interactions',
  stem: 'community ecology',
  truths: [
    'In mutualism, both species benefit.',
    'In commensalism, one species benefits and the other is neither helped nor harmed.',
    'In parasitism, one species benefits at the expense of its host.',
    'The competitive exclusion principle says two species cannot share exactly the same niche indefinitely.',
    'Resource partitioning reduces competition by letting species use different parts of a resource.',
    'A keystone species has a much larger effect on its community than its abundance would suggest.',
    'Predator and prey populations can rise and fall in linked cycles.',
    'A trophic cascade occurs when a change at one trophic level ripples through other levels.',
    'Species richness is the number of species, while species diversity also accounts for how evenly individuals are spread among species.',
  ],
  falses: [
    'In commensalism, both species benefit.',
    'Parasitism benefits both the parasite and the host.',
    'Two species can share an identical niche indefinitely without either being excluded.',
    'A keystone species is always the most abundant species in its community.',
    'Interspecific competition benefits both species involved.',
    'Predators always drive their prey to extinction.',
    'Removing a top predator can never affect producers.',
    'Species richness measures how evenly individuals are spread among species.',
    'Mutualism means one species benefits and the other is harmed.',
    'Resource partitioning increases competition between species.',
  ],
  why: {
    'A keystone species is always the most abundant species in its community.': 'Keystone species are defined by their outsized effect, often while being relatively rare (for example, a predatory sea star).',
  },
})

const poolBiodiv = pool({
  id: 'bio8-pool-biodiversity',
  concept: 'biodiversity-disruptions',
  stem: 'biodiversity and disruptions to ecosystems',
  truths: [
    'Ecosystems with higher biodiversity are generally more resilient to disturbances.',
    'Invasive species often spread rapidly because they lack natural predators or competitors in their new habitat.',
    'Nutrient runoff can cause algal blooms that lead to low dissolved oxygen when the algae decompose.',
    'Biomagnification causes some toxins to reach their highest concentrations in top predators.',
    'Habitat destruction is a major cause of species extinction.',
    'Primary succession begins on bare rock with no soil, while secondary succession begins where soil remains.',
    'Simpson\'s diversity index rises with both more species and more even abundances.',
    'Burning fossil fuels increases the concentration of CO₂ in the atmosphere.',
    'Pioneer species such as lichens help build soil during primary succession.',
    'Disturbances such as volcanic eruptions and wildfires can reset an ecosystem to an earlier stage of succession.',
  ],
  falses: [
    'Low-diversity ecosystems usually recover from disturbance faster than high-diversity ones.',
    'Invasive species always fail because they are poorly adapted to new habitats.',
    'Eutrophication raises dissolved oxygen in the long run because algae photosynthesize.',
    'Toxins become less concentrated at higher trophic levels.',
    'Secondary succession starts on bare rock with no soil.',
    'A Simpson\'s diversity index of 0 means a community is extremely diverse.',
    'Adding many individuals of an already dominant species increases a community\'s diversity.',
    'Climate change is caused mainly by the hole in the ozone layer.',
    'Removing a keystone species has little effect on its community.',
    'Genetically uniform crops are more resistant to disease than genetically diverse crops.',
  ],
  why: {
    'A Simpson\'s diversity index of 0 means a community is extremely diverse.': 'An index of 0 means only one species is present. Values closer to 1 mean higher diversity.',
    'Eutrophication raises dissolved oxygen in the long run because algae photosynthesize.': 'When the bloom dies, decomposers use up oxygen, creating low-oxygen dead zones.',
  },
})

const poolCycles = pool({
  id: 'bio8-pool-cycles',
  concept: 'matter-cycles',
  stem: 'biogeochemical cycles',
  truths: [
    'Matter cycles within ecosystems, while energy flows through them.',
    'Plants cannot use N₂ gas directly; they absorb nitrogen mainly as ammonium or nitrate.',
    'Denitrifying bacteria return nitrogen to the atmosphere as N₂ gas.',
    'Photosynthesis removes CO₂ from the atmosphere, and cellular respiration returns it.',
    'Phosphorus enters ecosystems mainly through the weathering of rock.',
    'Fossil fuels are carbon reservoirs formed from the remains of ancient organisms.',
    'Nitrogen is needed to build proteins and nucleic acids.',
    'Phosphorus is needed to build nucleic acids, ATP, and phospholipids.',
    'The oceans are a major carbon reservoir that absorbs CO₂ from the atmosphere.',
  ],
  falses: [
    'Plants absorb nitrogen gas (N₂) directly from the air through their leaves.',
    'The phosphorus cycle has a large atmospheric reservoir.',
    'Cellular respiration removes CO₂ from the atmosphere.',
    'Denitrification converts N₂ gas into nitrate in the soil.',
    'Decomposers destroy matter so that it leaves the ecosystem.',
    'Nitrification converts nitrate back into nitrogen gas.',
    'Carbon is found only in living organisms, not in rocks or oceans.',
    'Phosphorus is a key element in carbohydrates but is absent from DNA.',
    'Burning fossil fuels removes carbon from the atmosphere.',
    'Proteins contain phosphorus but no nitrogen.',
  ],
  why: {
    'Nitrification converts nitrate back into nitrogen gas.': 'That describes denitrification. Nitrification converts ammonium into nitrite and then nitrate.',
  },
})

// --------------------------------------------------------------------------
// SCENARIOS
// --------------------------------------------------------------------------
const scenRelation = scen({
  id: 'bio8-scen-relationship',
  concept: 'community-interactions',
  prompt: (ctx) => `Which ecological relationship is this? ${ctx}`,
  answers: [
    { label: 'Mutualism (+/+)', why: 'Both species benefit from the interaction.', contexts: [
      'Mycorrhizal fungi help Douglas-fir roots absorb water and minerals, and the tree supplies the fungi with sugars.',
      'Bees collect nectar from flowers and carry pollen between them, helping the plants reproduce.',
      'Nitrogen-fixing bacteria in clover root nodules supply usable nitrogen, and the plant supplies the bacteria with sugars.',
      'Cleaner wrasse eat parasites off larger fish, which get cleaned while the wrasse get a meal.',
      'Coral polyps house photosynthetic algae that provide sugars, and the algae get shelter and nutrients.',
      'Microbes in a cow\'s gut digest cellulose for the cow and get a steady food supply and habitat.',
    ] },
    { label: 'Commensalism (+/0)', why: 'One species benefits and the other is neither helped nor harmed.', contexts: [
      'Cattle egrets eat insects stirred up by grazing cattle, and the cattle are neither helped nor harmed.',
      'Mosses grow on the branches of bigleaf maples, gaining a perch near light without harming the trees.',
      'Remoras ride on sharks and eat scraps from their meals without affecting the sharks.',
      'Birds build nests in the branches of a tree without affecting the tree.',
    ] },
    { label: 'Parasitism (+/−)', why: 'The parasite benefits by feeding on a living host, which is harmed but usually not killed quickly.', contexts: [
      'Tapeworms live in a host\'s intestine and absorb its nutrients, weakening the host.',
      'Ticks attach to deer and feed on their blood.',
      'Sea lice attach to young salmon and feed on their skin and mucus.',
      'Mistletoe draws water and nutrients from the branches of a living host tree.',
      'Fleas live on a dog and feed on its blood.',
    ] },
    { label: 'Predation (+/−)', why: 'The predator kills and eats its prey.', contexts: [
      'Orcas hunt and kill harbor seals in Puget Sound.',
      'A bald eagle catches and eats a salmon.',
      'Sea stars pry open and eat mussels in the intertidal zone.',
      'Owls capture and eat mice at night.',
      'A lynx population rises and falls with the population of snowshoe hares it hunts and kills.',
    ] },
    { label: 'Interspecific competition (−/−)', why: 'Two species use the same limited resource, so each lowers the other\'s success.', contexts: [
      'Two barnacle species compete for space on the same intertidal rocks, and one crowds out the other where both could live.',
      'Invasive English ivy and native ferns both need light and space on the forest floor, and the ivy reduces fern growth.',
      'Coyotes and red foxes hunt the same rodents, and each has fewer prey available when the other is present.',
      'Two Paramecium species each thrive alone, but when grown together in one flask one species declines to zero.',
    ] },
  ],
})

const scenCycle = scen({
  id: 'bio8-scen-cycle',
  concept: 'matter-cycles',
  prompt: (ctx) => `Which process is described? ${ctx}`,
  answers: [
    { label: 'Nitrogen fixation', why: 'Nitrogen fixation converts atmospheric N₂ into ammonia (or other usable forms).', contexts: [
      'Bacteria in alder root nodules convert N₂ gas from the air into ammonia.',
      'Cyanobacteria in a lake convert atmospheric N₂ into NH₃.',
      'Rhizobium bacteria in clover root nodules turn atmospheric nitrogen into ammonia.',
      'Lightning supplies the energy to convert atmospheric N₂ into nitrogen compounds that reach the soil in rain.',
    ] },
    { label: 'Nitrification', why: 'Nitrifying bacteria oxidize ammonium to nitrite and then to nitrate.', contexts: [
      'Soil bacteria convert ammonium (NH₄⁺) into nitrite and then nitrate (NO₃⁻).',
      'In well-aerated soil, bacteria convert ammonia into nitrate that plant roots take up.',
      'Bacteria in an aquarium filter turn the ammonia in fish waste into nitrate.',
      'Two groups of bacteria work in sequence to turn NH₄⁺ into NO₃⁻.',
    ] },
    { label: 'Denitrification', why: 'Denitrifying bacteria in low-oxygen conditions convert nitrate to N₂ gas, returning it to the atmosphere.', contexts: [
      'Bacteria in waterlogged, oxygen-poor soil convert nitrate into N₂ gas.',
      'In anaerobic wetland mud, microbes turn NO₃⁻ into nitrogen gas that escapes to the air.',
      'Microbes in an oxygen-free wastewater tank release the nitrogen in nitrate as N₂.',
      'Bacteria in low-oxygen seafloor sediments convert nitrate into N₂.',
    ] },
    { label: 'Ammonification', why: 'Decomposers convert organic nitrogen in dead matter and wastes into ammonium.', contexts: [
      'Decomposers break down the proteins in dead salmon along a stream and release ammonium (NH₄⁺) into the soil.',
      'Fungi and bacteria convert the nitrogen in fallen leaves\' proteins and nucleic acids into ammonium.',
      'Bacteria convert the urea in animal waste into ammonia.',
      'Decomposers release NH₄⁺ from the nitrogen compounds in dead organisms.',
    ] },
    { label: 'Photosynthesis', why: 'Producers use light energy to fix CO₂ into sugars, removing carbon from the air or water.', contexts: [
      'Phytoplankton in Puget Sound take up CO₂ and build sugars using light energy.',
      'Douglas-fir needles fix atmospheric carbon into glucose.',
      'Kelp absorbs dissolved CO₂ and turns it into organic carbon in sunlight.',
      'Moss converts CO₂ and water into carbohydrates using sunlight.',
    ] },
    { label: 'Cellular respiration', why: 'Organisms break down sugars to make ATP and release CO₂.', contexts: [
      'A salmon breaks down glucose to make ATP, releasing CO₂ into the water.',
      'Root cells use oxygen to break down sugars and give off CO₂.',
      'A running fan\'s muscle cells use oxygen to break down glucose and release CO₂.',
      'Plant cells break down stored sugars at night, releasing CO₂.',
    ] },
    { label: 'Combustion', why: 'Burning organic material or fossil fuels rapidly releases stored carbon as CO₂.', contexts: [
      'A wildfire burns a forest, releasing stored carbon as CO₂.',
      'Cars burning gasoline release carbon that was stored underground for millions of years.',
      'A power plant burns coal and releases CO₂.',
      'A campfire burns firewood, releasing CO₂ into the air.',
    ] },
    { label: 'Transpiration', why: 'Water evaporates from leaves through stomata, moving water from plants to the atmosphere.', contexts: [
      'Water evaporates from the stomata of maple leaves on a warm afternoon.',
      'Water pulled up through xylem exits the leaves as vapor.',
      'A forest returns large amounts of water vapor to the air through its leaves.',
      'Water leaves a corn plant through its open stomata.',
    ] },
    { label: 'Weathering of rock', why: 'Phosphorus has no major atmospheric reservoir; it enters soil and water when rock is weathered.', contexts: [
      'Rain slowly breaks down rock and releases phosphate into the soil.',
      'Uplifted sedimentary rock erodes, freeing phosphate that plants can absorb.',
      'Over thousands of years, minerals in rock break down and release phosphate ions into streams.',
      'Freeze-thaw cycles crack rock and gradually release phosphate into the soil.',
    ] },
  ],
})

const scenDisrupt = scen({
  id: 'bio8-scen-disruption',
  concept: 'biodiversity-disruptions',
  prompt: (ctx) => `Which term BEST describes this? ${ctx}`,
  answers: [
    { label: 'Keystone species', why: 'A keystone species has an effect on community structure far larger than its abundance.', contexts: [
      'When ochre sea stars are removed from a rocky shore, mussels take over and the number of species there drops sharply.',
      'Beavers build dams that create wetlands used by many species; where beavers disappear, those wetlands and species disappear too.',
      'A predator that is not very abundant is removed, and the structure of the whole community changes dramatically.',
      'Fig trees fruit when little else does, and many animal species in the forest depend on them through the lean season.',
    ] },
    { label: 'Invasive species', why: 'A non-native species spreads rapidly and harms native species, often because it lacks predators or competitors.', contexts: [
      'European green crabs spread along the Washington coast and outcompete native crabs.',
      'Kudzu, brought to the southeastern United States, grows over native plants and shades them out.',
      'Zebra mussels from Europe spread through North American lakes, crowding out native mussels.',
      'Cane toads introduced to Australia spread rapidly with few natural predators.',
    ] },
    { label: 'Primary succession', why: 'Communities develop on newly exposed surfaces with no soil, starting with pioneer species.', contexts: [
      'Lichens and mosses colonize bare lava rock where no soil exists.',
      'A retreating glacier on Mount Rainier exposes bare rock that is slowly colonized.',
      'A new volcanic island forms and is gradually colonized, starting with pioneer species.',
      'A landslide scrapes away all soil, and lichens begin to colonize the bare rock.',
    ] },
    { label: 'Secondary succession', why: 'A community regrows after a disturbance that left the soil in place.', contexts: [
      'After a wildfire, the soil remains and grasses quickly sprout.',
      'An abandoned farm field slowly turns back into forest.',
      'After logging, fireweed and shrubs grow in the remaining soil, followed by young trees.',
      'A hurricane flattens a forest, and new plants grow from the surviving soil and seed bank.',
    ] },
    { label: 'Eutrophication', why: 'Excess nutrients cause algal blooms; decomposition of the algae then depletes oxygen.', contexts: [
      'Phosphate-rich sewage entered Lake Washington, algae bloomed, and decomposition drained oxygen from deep water.',
      'Nitrogen runoff from farms fuels algal blooms that create a low-oxygen dead zone in coastal waters.',
      'Lawn fertilizer washes into a pond, causing an algal bloom followed by fish deaths when the algae decompose.',
      'Nutrient-rich wastewater makes a bay turn green with algae, and oxygen levels later crash.',
    ] },
    { label: 'Biomagnification', why: 'Persistent toxins become more concentrated at each higher trophic level.', contexts: [
      'PCB levels are much higher in orcas than in the salmon and herring they eat.',
      'DDT concentrations were far higher in fish-eating eagles than in the fish, thinning the eagles\' eggshells.',
      'Mercury levels rise at each step up a lake food chain, from plankton to small fish to large predatory fish.',
      'A pesticide found at trace levels in water is found at high levels in fish-eating birds.',
    ] },
  ],
})

const scenSignal = scen({
  id: 'bio8-scen-signal',
  concept: 'responses-behavior',
  prompt: (ctx) => `Which type of communication signal is this? ${ctx}`,
  answers: [
    { label: 'Visual signal', why: 'Information is carried by light, color, or display that the receiver sees.', contexts: [
      'Male fireflies flash light in a species-specific pattern to attract females.',
      'A peacock spreads and shakes its colorful tail feathers during courtship.',
      'A male stickleback\'s red belly triggers attacks from rival males.',
      'Blue-footed boobies show off their bright feet in a courtship display.',
    ] },
    { label: 'Auditory signal', why: 'Information is carried by sound.', contexts: [
      'Humpback whales sing long, complex songs.',
      'Male frogs call at night to attract females to a pond.',
      'Vervet monkeys give different alarm calls for eagles and for leopards.',
      'Wolves howl to locate and coordinate with pack members.',
    ] },
    { label: 'Chemical signal', why: 'Information is carried by molecules such as pheromones that the receiver smells or tastes.', contexts: [
      'Ants lay pheromone trails that lead nestmates to food.',
      'Female moths release pheromones that males detect from far away.',
      'Dogs mark their territory with urine.',
      'A honeybee queen releases a pheromone that suppresses reproduction in workers.',
    ] },
    { label: 'Tactile signal', why: 'Information is carried by touch.', contexts: [
      'Primates groom one another, strengthening social bonds.',
      'A wolf pup licks and nuzzles an adult\'s muzzle to beg for food.',
      'A young chimpanzee calms down when its mother hugs it.',
      'Elephants greet each other by touching trunks.',
    ] },
    { label: 'Electrical signal', why: 'Information is carried by electric fields produced by specialized organs.', contexts: [
      'Weakly electric fish in murky rivers produce electric pulses that others of their species detect.',
      'Knifefish shift the frequency of their electric discharges to avoid jamming each other.',
      'Elephantnose fish use electric pulses that differ between males and females.',
      'A fish with an electric organ signals its presence to rivals in water too dark to see.',
    ] },
  ],
})

export default {
  unitId: 'bio-8',
  generators: [
    expGrowth, logistic, energy, simpson, q10,
    poolBehavior, poolEnergy, poolPop, poolCommunity, poolBiodiv, poolCycles,
    scenRelation, scenCycle, scenDisrupt, scenSignal,
  ],
}
