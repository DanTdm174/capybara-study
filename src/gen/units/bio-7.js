// bio-7: Natural Selection. Boss: The Hardy-Weinberg Basilisk. Locus: The Spiral Ramps.
import { factPool, scenario, round, fmt } from '../core.js'

// factPool / scenario keys are id|prompt|correct, so distractor sets do not make distinct
// questions. Count space honestly as the number of distinct keys.
const pool = (cfg) => ({ ...factPool(cfg), space: cfg.truths.length + cfg.falses.length })
const scen = (cfg) => ({ ...scenario(cfg), space: cfg.answers.reduce((s, a) => s + a.contexts.length, 0) })

const f = (x, dp = 4) => String(round(x, dp))
const comma = (n) => n.toLocaleString('en-US')

const TRAITS = [
  'Puget Sound sculpins, where a recessive allele causes pale fins',
  'banana slugs, where a recessive allele causes an unspotted body',
  'Pacific tree frogs, where a recessive allele causes a blue skin color',
  'Douglas squirrels, where a recessive allele causes a white tail tip',
  'a garden pea field, where a recessive allele causes wrinkled seeds',
  'deer mice on an island, where a recessive allele causes light fur',
  'a fruit fly lab stock, where a recessive allele causes ebony bodies',
  'a herd of goats, where a recessive allele causes short ears',
  'a population of sweet peas, where a recessive allele causes white flowers',
  'a human population, where a recessive allele causes a metabolic disorder',
]

// --------------------------------------------------------------------------
// CALC 1: Hardy-Weinberg from the recessive phenotype frequency (q²)
// --------------------------------------------------------------------------
const hwQ2 = {
  id: 'bio7-hw-q2',
  concept: 'hardy-weinberg',
  kind: 'calc',
  // 81 values of q × 2 display forms × traits × (4 frequency asks + 49 carrier-count populations)
  space: 81 * 2 * TRAITS.length * (4 + 49),
  make(rng) {
    const k = rng.int(10, 90)
    const q = k / 100
    const p = 1 - q
    const q2 = q * q
    const trait = rng.pick(TRAITS)
    const given = rng.chance(0.5)
      ? `${f(q2 * 100, 2)}% of individuals show the recessive phenotype`
      : `${comma(Math.round(q2 * 10000))} out of 10,000 individuals show the recessive phenotype`
    const base = `In ${trait}, ${given}. Assume Hardy-Weinberg equilibrium.`
    const ask = rng.pick(['q', 'p', '2pq', 'p2', 'carriers'])
    const steps = `q² = ${f(q2)}, so q = √${f(q2)} = ${f(q)} and p = 1 − q = ${f(p)}.`
    if (ask === 'q') {
      return {
        prompt: `${base} What is q, the frequency of the recessive allele?`,
        correct: f(q),
        wrongs: [f(q2), f(p), f(1 - q2)], // forgot the square root; gave p; used the dominant-phenotype frequency
        explanation: `${steps} The recessive phenotype frequency is q², not q, so you must take the square root.`,
      }
    }
    if (ask === 'p') {
      return {
        prompt: `${base} What is p, the frequency of the dominant allele?`,
        correct: f(p),
        wrongs: [f(1 - q2), f(q), f(Math.sqrt(1 - q2))], // subtracted q² not q; swapped p and q; rooted the dominant phenotype
        explanation: `${steps} 1 − q² is the dominant PHENOTYPE frequency (p² + 2pq), not p.`,
      }
    }
    if (ask === '2pq') {
      return {
        prompt: `${base} What fraction of the population is heterozygous?`,
        correct: f(2 * p * q),
        wrongs: [f(p * q), f(1 - q2), f(2 * (1 - q2) * q2)], // forgot the 2; counted all dominant phenotypes; used q² as q
        explanation: `${steps} Heterozygotes = 2pq = 2(${f(p)})(${f(q)}) = ${f(2 * p * q)}. Forgetting the 2 or plugging in q² instead of q are the usual slips.`,
      }
    }
    if (ask === 'p2') {
      return {
        prompt: `${base} What fraction of the population is homozygous dominant?`,
        correct: f(p * p),
        wrongs: [f(1 - q2), f(p), f(1 - 2 * p * q)], // lumped heterozygotes in; forgot to square; subtracted only the heterozygotes
        explanation: `${steps} Homozygous dominant = p² = ${f(p * p)}. 1 − q² also includes the heterozygotes.`,
      }
    }
    const M = 100 * rng.int(2, 50)
    const exp = Math.round(2 * p * q * M)
    return {
      prompt: `${base} In a group of ${comma(M)} individuals, about how many are expected to be heterozygous carriers?`,
      correct: `About ${comma(exp)}`,
      wrongs: [
        `About ${comma(Math.round(q2 * M))}`, // counted affected (recessive) individuals
        `About ${comma(Math.round(p * q * M))}`, // forgot the 2 in 2pq
        `About ${comma(Math.round((1 - q2) * M))}`, // counted everyone with the dominant phenotype
      ],
      explanation: `${steps} Carriers = 2pq × N = ${f(2 * p * q)} × ${comma(M)} ≈ ${comma(exp)}. Carriers are heterozygotes, not affected individuals and not everyone with the dominant phenotype.`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 2: allele frequencies from genotype counts (no equilibrium assumed)
// --------------------------------------------------------------------------
const COUNT_CTX = [
  'a sample of salmon from the Ballard Locks',
  'field crickets caught in Discovery Park',
  'a lab population of fruit flies',
  'snapdragons in a community garden',
  'island lizards sampled after a storm',
  'a herd of mountain goats on the Olympic Peninsula',
  'deer mice trapped in two habitats',
  'a sample of sea stars from a tide pool',
]
const hwCounts = {
  id: 'bio7-hw-counts',
  concept: 'population-genetics',
  kind: 'calc',
  space: 241 ** 3 * 3 * COUNT_CTX.length,
  make(rng) {
    const AA = rng.int(10, 250)
    const Aa = rng.int(10, 250)
    const aa = rng.int(10, 250)
    const N = AA + Aa + aa
    const p = (2 * AA + Aa) / (2 * N)
    const q = 1 - p
    const ctx = rng.pick(COUNT_CTX)
    const base = `Genotype counts in ${ctx}: ${AA} AA, ${Aa} Aa, ${aa} aa (${N} individuals, ${2 * N} alleles).`
    const ask = rng.pick(['p', 'q', 'het'])
    if (ask === 'p') {
      return {
        prompt: `${base} What is the frequency of allele A (p)?`,
        correct: f(p, 3),
        wrongs: [f(AA / N, 3), f((AA + Aa) / N, 3), f(Math.sqrt(AA / N), 3)], // ignored hets' A alleles; counted dominant-phenotype individuals; assumed HWE and rooted AA frequency
        explanation: `Count alleles: p = (2·${AA} + ${Aa}) / (2·${N}) = ${f(p, 3)}. Each AA individual carries two A alleles and each Aa carries one; square-rooting the AA frequency only works if the population is known to be in equilibrium.`,
      }
    }
    if (ask === 'q') {
      return {
        prompt: `${base} What is the frequency of allele a (q)?`,
        correct: f(q, 3),
        wrongs: [f(aa / N, 3), f((aa + Aa) / N, 3), f(Math.sqrt(aa / N), 3)], // ignored hets' a alleles; counted aa + Aa individuals; assumed HWE and rooted aa frequency
        explanation: `Count alleles: q = (2·${aa} + ${Aa}) / (2·${N}) = ${f(q, 3)}. Taking √(aa/N) assumes Hardy-Weinberg equilibrium, which the data have not shown.`,
      }
    }
    const exp = Math.round(2 * p * q * N)
    return {
      prompt: `${base} If this population were in Hardy-Weinberg equilibrium with these allele frequencies, about how many heterozygotes would be expected?`,
      correct: `About ${exp}`,
      wrongs: [
        `About ${Aa}`, // reported the observed count, not the expected count
        `About ${Math.round(p * q * N)}`, // forgot the 2 in 2pq
        `About ${Math.round(2 * (AA / N) * (aa / N) * N)}`, // used genotype frequencies instead of allele frequencies
      ],
      explanation: `p = (2·${AA} + ${Aa}) / ${2 * N} = ${f(p, 3)}, q = ${f(q, 3)}. Expected Aa = 2pqN = ${exp}. The observed ${Aa} is data, not the expectation; comparing the two is how you test for equilibrium.`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 3: Hardy-Weinberg from the DOMINANT phenotype frequency
// --------------------------------------------------------------------------
const hwDom = {
  id: 'bio7-hw-dominant',
  concept: 'hardy-weinberg',
  kind: 'calc',
  space: 81 * 2 * TRAITS.length,
  make(rng) {
    const k = rng.int(10, 90)
    const q = k / 100
    const p = 1 - q
    const D = 1 - q * q
    const trait = rng.pick(TRAITS)
    const base = `In ${trait}, ${f(D * 100, 2)}% of individuals show the DOMINANT phenotype. Assume Hardy-Weinberg equilibrium.`
    const steps = `Recessive phenotype = 1 − ${f(D)} = ${f(q * q)} = q², so q = ${f(q)} and p = ${f(p)}.`
    if (rng.chance(0.5)) {
      return {
        prompt: `${base} What is q, the frequency of the recessive allele?`,
        correct: fmt(q, 2), // every choice at 2 dp: the key is k/100, so mixed precision would give it away
        wrongs: [fmt(q * q, 2), fmt(1 - Math.sqrt(D), 2), fmt(Math.sqrt(D), 2)], // forgot the square root; treated dominant phenotype as p²; rooted the wrong group
        explanation: `${steps} The dominant phenotype includes heterozygotes (p² + 2pq), so you cannot square-root it; start from the recessive class.`,
      }
    }
    return {
      prompt: `${base} What is p, the frequency of the dominant allele?`,
      correct: fmt(p, 2),
      wrongs: [fmt(Math.sqrt(D), 2), fmt(D, 2), fmt(q, 2)], // treated dominant phenotype as p²; took the phenotype frequency as p; gave q
      explanation: `${steps} √(dominant phenotype) is a trap: that group is p² + 2pq, not p².`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 4: phylogenetic relatedness from molecular differences
// --------------------------------------------------------------------------
const PHYLO_CTX = [
  'amino acid differences in cytochrome c',
  'nucleotide differences in a 600-base stretch of a mitochondrial gene',
  'amino acid differences in a hemoglobin chain',
]
const NAMES = ['W', 'X', 'Y', 'Z']
const phylo = {
  id: 'bio7-phylo-rank',
  concept: 'phylogeny',
  kind: 'calc',
  space: 44 * 43 * 42 * 41 * PHYLO_CTX.length,
  make(rng) {
    const d = rng.sample(Array.from({ length: 44 }, (_, i) => i + 2), 4)
    const ctx = rng.pick(PHYLO_CTX)
    const rows = NAMES.map((n, i) => `${n}: ${d[i]}`).join(', ')
    const asc = NAMES.map((n, i) => [n, d[i]]).sort((a, b) => a[1] - b[1]).map((x) => x[0])
    const show = (arr) => arr.join(', ')
    const swapped = [asc[1], asc[0], asc[2], asc[3]]
    return {
      prompt: `Illustrative data: the number of ${ctx} between species R and four other species is ${rows}. Rank the species from MOST to LEAST closely related to R.`,
      correct: show(asc),
      wrongs: [
        show([...asc].reverse()), // treated more differences as closer kinship
        show(NAMES), // read the table order instead of the numbers
        show(swapped), // misranked the two closest species
      ],
      explanation: `Fewer molecular differences mean a more recent common ancestor, so rank from fewest to most: ${show(asc)}. More differences mean the lineages have been separate longer, not that they are closer.`,
    }
  },
}

// --------------------------------------------------------------------------
// FACT POOLS
// --------------------------------------------------------------------------
const poolSelection = pool({
  id: 'bio7-pool-selection',
  concept: 'natural-selection',
  stem: 'natural selection',
  truths: [
    'Natural selection acts on phenotypes, but only heritable variation leads to evolution.',
    'Individuals do not evolve; populations evolve over generations.',
    'Evolutionary fitness is measured by reproductive success, not by strength or size.',
    'Variation must already exist in a population before selection can act on it.',
    'The environment determines which phenotypes are favored, so the favored traits can change when the environment changes.',
    'In artificial selection, humans choose which individuals breed, as in dog breeding and crop domestication.',
    'Populations tend to produce more offspring than the environment can support, which leads to competition.',
    'Convergent evolution occurs when similar selective pressures produce similar traits in distantly related groups.',
    'Natural selection cannot plan for future needs; it works only with variation that is already present.',
  ],
  falses: [
    'Organisms develop new traits during their lifetime because they need them.',
    'The fittest individual is always the largest or strongest one.',
    'Traits acquired during an organism\'s life, like bigger muscles, are passed to its offspring.',
    'Natural selection produces perfectly adapted organisms.',
    'An individual organism evolves when its environment changes.',
    'Natural selection causes the specific mutations a population needs.',
    'A trait that helps survival is always favored, even if it lowers reproduction.',
    'Evolution by natural selection always moves toward greater complexity.',
    'A trait favored in one environment will be favored in every environment.',
    'Artificial selection and natural selection rely on different mechanisms of inheritance.',
  ],
  why: {
    'Traits acquired during an organism\'s life, like bigger muscles, are passed to its offspring.': 'That is Lamarck\'s idea. Only heritable (genetic) variation is passed on; acquired traits are not.',
    'The fittest individual is always the largest or strongest one.': 'Fitness means reproductive success in a given environment. A small, fast-breeding individual can be the fittest.',
  },
})

const poolPopGen = pool({
  id: 'bio7-pool-popgen',
  concept: 'population-genetics',
  stem: 'population genetics',
  truths: [
    'In Hardy-Weinberg equilibrium, p + q = 1 and p² + 2pq + q² = 1.',
    'Genetic drift has the strongest effect on allele frequencies in small populations.',
    'Gene flow tends to make the allele frequencies of two populations more similar.',
    'A population in Hardy-Weinberg equilibrium is not evolving at the gene being studied.',
    'Genetic drift can cause an allele to be lost from a population purely by chance.',
    'The founder effect occurs when a few individuals start a new population with allele frequencies that differ from the source population.',
    'Non-random mating violates a Hardy-Weinberg condition.',
    'Mutation introduces new alleles into a population.',
    'Small populations with low genetic diversity can be more vulnerable to disease and environmental change.',
  ],
  falses: [
    'Genetic drift is a form of natural selection that favors the best-adapted alleles.',
    'In Hardy-Weinberg equilibrium, dominant alleles always increase in frequency.',
    'p + q = 1 holds only when a population is evolving.',
    'Gene flow makes neighboring populations more genetically different from each other.',
    'Large populations are affected by genetic drift more than small populations.',
    'Hardy-Weinberg equilibrium requires strong natural selection.',
    'Recessive alleles disappear from a population over time because dominant alleles mask them.',
    '2pq gives the frequency of the recessive phenotype.',
    'A population bottleneck increases genetic diversity.',
    'The frequency of the recessive allele (q) equals the frequency of the recessive phenotype.',
  ],
  why: {
    'In Hardy-Weinberg equilibrium, dominant alleles always increase in frequency.': 'Dominance affects phenotype, not allele frequency. Without evolutionary forces, allele frequencies stay constant.',
    'The frequency of the recessive allele (q) equals the frequency of the recessive phenotype.': 'The recessive phenotype frequency is q². Take the square root to get q.',
    'Genetic drift is a form of natural selection that favors the best-adapted alleles.': 'Drift is random change in allele frequencies; it is not tied to fitness at all.',
  },
})

const poolEvidence = pool({
  id: 'bio7-pool-evidence',
  concept: 'evidence-ancestry',
  stem: 'evidence for evolution and common ancestry',
  truths: [
    'Homologous structures share an underlying structure inherited from a common ancestor, even when their functions differ.',
    'Analogous structures have similar functions but evolved independently.',
    'The nearly universal genetic code is evidence that all living organisms share a common ancestor.',
    'Fossils can be dated by the age of the rock layers they are found in and by radiometric dating.',
    'Eukaryotes share membrane-bound organelles, linear chromosomes, and genes that contain introns.',
    'Core processes such as DNA replication and many metabolic pathways are shared across all domains of life.',
    'Vestigial structures are reduced remnants of structures that had functions in ancestors.',
    'Populations continue to evolve today, as seen when pathogens evolve resistance to drugs.',
    'More similar DNA sequences generally indicate a more recent common ancestor.',
  ],
  falses: [
    'Analogous structures show that two species share a recent common ancestor.',
    'Homologous structures must have the same function in every species that has them.',
    'Vestigial structures are new organs that are still developing toward a future use.',
    'The fossil record is complete for most lineages.',
    'Molecular data cannot be used to infer evolutionary relationships.',
    'Each domain of life uses a completely different genetic code.',
    'Evolution has stopped in modern species, including humans.',
    'Similar body shapes always mean two species are closely related.',
    'Older rock layers usually lie above younger rock layers.',
    'Prokaryotes have membrane-bound nuclei, like eukaryotes.',
  ],
  why: {
    'Analogous structures show that two species share a recent common ancestor.': 'Analogous structures come from convergent evolution under similar pressures, not from shared ancestry.',
    'Similar body shapes always mean two species are closely related.': 'Sharks and dolphins look alike from convergent evolution but are only distantly related.',
  },
})

const poolPhylo = pool({
  id: 'bio7-pool-phylo',
  concept: 'phylogeny',
  stem: 'phylogenetic trees and cladograms',
  truths: [
    'A branch point (node) on a phylogenetic tree represents a divergence from a common ancestor.',
    'Phylogenetic trees are hypotheses that can be revised as new data become available.',
    'An out-group is a lineage that diverged before the group being studied and helps identify ancestral traits.',
    'Shared derived characters are used to group organisms into clades.',
    'A clade includes an ancestor and all of its descendants.',
    'Rotating branches around a node does not change the relationships a tree shows.',
    'Two species with a more recent common ancestor are more closely related than species whose common ancestor is older.',
    'Molecular data such as DNA and amino acid sequences typically give more reliable evidence of relatedness than morphology alone.',
  ],
  falses: [
    'Species drawn next to each other at the tips of a tree are always the most closely related.',
    'The species at the top or right end of a tree is the most evolved.',
    'Shared ancestral characters are the best evidence for grouping species into a clade.',
    'Phylogenetic trees show that humans evolved from modern chimpanzees.',
    'Rotating branches around a node changes which species are most closely related.',
    'The out-group is the most recently evolved lineage on the tree.',
    'Phylogenetic trees are proven facts that cannot be revised.',
    'A clade can leave out some of the descendants of its common ancestor.',
    'Morphological similarity always outweighs DNA evidence when building trees.',
    'Living species at the tips of a tree are ancestors of one another.',
  ],
  why: {
    'Phylogenetic trees show that humans evolved from modern chimpanzees.': 'Humans and chimpanzees share a common ancestor; neither living species is the ancestor of the other.',
    'Species drawn next to each other at the tips of a tree are always the most closely related.': 'Relatedness is read from the nodes (most recent common ancestor), not from how close the tips are drawn.',
  },
})

const poolSpeciation = pool({
  id: 'bio7-pool-speciation',
  concept: 'speciation-extinction',
  stem: 'speciation and extinction',
  truths: [
    'Under the biological species concept, a species is a group whose members can interbreed in nature and produce viable, fertile offspring.',
    'Prezygotic barriers prevent mating or fertilization; postzygotic barriers act after a hybrid zygote forms.',
    'Allopatric speciation begins when a geographic barrier blocks gene flow between populations.',
    'Polyploidy can produce a new plant species in a single generation without geographic isolation.',
    'Extinction rates have been especially high during mass extinction events.',
    'Adaptive radiation often follows a mass extinction as surviving lineages fill vacated niches.',
    'Human activities such as habitat destruction can raise extinction rates.',
    'Speciation can happen in rapid bursts (punctuated equilibrium) or slowly and steadily (gradualism).',
    'Populations with more genetic diversity are generally more able to persist when the environment changes.',
  ],
  falses: [
    'A mule shows that horses and donkeys are the same species because they can produce offspring.',
    'Sympatric speciation requires a physical barrier such as a mountain range.',
    'Postzygotic barriers prevent mating from taking place.',
    'Temporal isolation is a postzygotic barrier.',
    'Speciation always happens at a slow, constant rate.',
    'Mass extinctions make later diversification of the surviving groups impossible.',
    'Gametic isolation means hybrid offspring are sterile.',
    'Two populations that look different are always different species.',
    'Polyploidy is the most common way new mammal species form.',
    'Hybrid breakdown means first-generation hybrids die as embryos.',
  ],
  why: {
    'A mule shows that horses and donkeys are the same species because they can produce offspring.': 'Mules are sterile, so horses and donkeys fail the "fertile offspring" test; that is reduced hybrid fertility.',
    'Hybrid breakdown means first-generation hybrids die as embryos.': 'Hybrid breakdown is when the first-generation hybrids are fine but their offspring are weak or sterile.',
  },
})

const poolOrigin = pool({
  id: 'bio7-pool-origin',
  concept: 'origin-of-life',
  stem: 'the origin of life on Earth',
  truths: [
    'Earth formed about 4.6 billion years ago.',
    'The earliest fossil evidence of life dates to about 3.5 billion years ago.',
    'Experiments such as Miller and Urey\'s showed that organic molecules like amino acids can form from inorganic molecules under simulated early-Earth conditions.',
    'The RNA world hypothesis proposes that RNA was an early genetic material because it can both store information and catalyze reactions.',
    'One hypothesis is that some organic molecules reached early Earth on meteorites.',
    'Early Earth\'s atmosphere had little or no free oxygen.',
    'Ribozymes, RNA molecules that act as catalysts, support the RNA world hypothesis.',
    'Joining simple monomers into polymers that could replicate and store information was a key step toward life.',
  ],
  falses: [
    'The Miller-Urey experiment produced living cells from inorganic chemicals.',
    'The RNA world hypothesis says proteins were the first genetic material.',
    'Life appeared at the same moment Earth formed, about 4.6 billion years ago.',
    'Early Earth\'s atmosphere was rich in free oxygen, like today\'s.',
    'Organic molecules can be made only by living organisms.',
    'RNA cannot act as a catalyst.',
    'Earth formed about 460 million years ago.',
    'The first cells were eukaryotes with nuclei and mitochondria.',
    'DNA must have come before RNA because DNA catalyzes most cellular reactions.',
    'The earliest fossil evidence of life is only about 500 million years old.',
  ],
  why: {
    'The Miller-Urey experiment produced living cells from inorganic chemicals.': 'It produced organic molecules such as amino acids, not cells; it showed life\'s building blocks can form without life.',
  },
})

// --------------------------------------------------------------------------
// SCENARIOS
// --------------------------------------------------------------------------
const scenMechanism = scen({
  id: 'bio7-scen-mechanism',
  concept: 'population-genetics',
  prompt: (ctx) => `Which evolutionary mechanism BEST explains this? ${ctx}`,
  answers: [
    { label: 'Directional selection', why: 'One extreme phenotype has higher fitness, so the population mean shifts toward it over generations.', contexts: [
      'During a long drought only large, tough seeds remain, and over several generations the average beak depth of a finch population increases.',
      'After years of spraying the same insecticide, resistance alleles that were once rare become common in a mosquito population.',
      'As soot darkened tree bark near factories, dark moths went from rare to common because birds spotted pale moths more easily.',
      'Commercial nets remove the largest fish each year, and over decades the average size at maturity in the population shrinks.',
    ] },
    { label: 'Stabilizing selection', why: 'Intermediate phenotypes have the highest fitness, so variation shrinks around an unchanged mean.', contexts: [
      'Human babies of intermediate birth weight historically survived better than very small or very large babies.',
      'Very small galls are attacked by parasitic wasps and very large galls are eaten by birds, so medium-sized galls become most common.',
      'Birds that lay an intermediate number of eggs fledge the most young; very small and very large clutches fledge fewer.',
      'In a stable environment, the spread of fin lengths in a fish population narrows over generations while the average stays the same.',
    ] },
    { label: 'Disruptive selection', why: 'Both extremes have higher fitness than intermediates, so the population can split into two phenotype groups.', contexts: [
      'Finches with small beaks eat soft seeds and finches with large beaks crack hard seeds, but medium beaks handle neither well, so both extremes increase.',
      'On a coast of pale sand and dark rocks, light mice and dark mice both survive well, but mice of intermediate color are eaten.',
      'Large fighting males and small sneaker males both mate successfully, while medium-sized males rarely do.',
      'In a lake with only shallow-water insects and deep-water snails, fish with very thin or very thick jaws feed best and intermediates starve.',
    ] },
    { label: 'Bottleneck effect (genetic drift)', why: 'A random event sharply shrinks the population, and the survivors\' allele frequencies differ from the original by chance.', contexts: [
      'A severe storm kills most of an island deer herd at random, and the survivors carry only a fraction of the original alleles.',
      'Hunting reduced a seal species to a few dozen animals; its population has since grown large but has very low genetic diversity.',
      'A wildfire sweeps a meadow and, by chance, kills nearly all of a plant population regardless of their traits.',
      'A landslide randomly buries most of a snail population, leaving a small group whose allele frequencies differ from the original.',
    ] },
    { label: 'Founder effect (genetic drift)', why: 'A few individuals start a new population, and by chance its allele frequencies differ from the source population.', contexts: [
      'A few birds blown off course start a new population on a remote island, with allele frequencies unlike the mainland population.',
      'A small group of settlers founds an isolated community, and a rare recessive condition becomes unusually common there.',
      'Five seeds carried by a storm start a new plant population on a lava field, and it lacks several alleles common on the mainland.',
      'A single pregnant lizard rafts on floating debris to an empty island and starts a new population.',
    ] },
    { label: 'Gene flow', why: 'Movement of alleles between populations through migration or pollen transfer makes the populations more similar.', contexts: [
      'Wind carries pollen from a field of herbicide-resistant canola into a nearby wild population, introducing the resistance allele.',
      'Wolves that move between packs breed in their new pack, making the packs\' allele frequencies more similar.',
      'Salmon that stray to a different river and spawn there bring new alleles into that river\'s population.',
      'A new wildlife crossing over a highway lets two separated cougar populations interbreed again.',
    ] },
  ],
})

const scenBarrier = scen({
  id: 'bio7-scen-barrier',
  concept: 'speciation-extinction',
  prompt: (ctx) => `Which reproductive barrier is this? ${ctx}`,
  answers: [
    { label: 'Habitat isolation (prezygotic)', why: 'The species live in different habitats in the same area, so they rarely meet.', contexts: [
      'Two garter snake species live in the same area, but one lives mainly in water and the other on land, so they rarely meet.',
      'Two lizard species share an island, but one lives in the treetops and the other on the forest floor.',
      'Two mosquito species share a city, but one breeds only in tree holes and the other only in ground puddles.',
      'Two related fly species share an orchard region, but one breeds only on apples and the other only on hawthorn fruit.',
    ] },
    { label: 'Temporal isolation (prezygotic)', why: 'The species breed at different times of day or year, so mating never overlaps.', contexts: [
      'Two skunk species overlap in range, but one breeds in late winter and the other in late summer.',
      'Two frog species share a pond, but one breeds in early spring and the other in early summer.',
      'Two pine species shed pollen in different months, so their pollen is never available when the other\'s cones are receptive.',
      'Two coral species spawn on different nights, so their gametes are never in the water at the same time.',
    ] },
    { label: 'Behavioral isolation (prezygotic)', why: 'Courtship signals or behaviors are species-specific, so individuals do not recognize the other species as mates.', contexts: [
      'Two firefly species share a meadow, but females respond only to their own species\' flash pattern.',
      'Two meadowlark species look nearly identical, but each responds only to its own species\' song.',
      'Female blue-footed boobies respond only to the high-stepping courtship display of their own species\' males.',
      'Female crickets of two species respond only to the chirp rhythm of their own species\' males.',
    ] },
    { label: 'Mechanical isolation (prezygotic)', why: 'Mating is attempted but body or reproductive structures do not fit together.', contexts: [
      'Two snail species have shells that coil in opposite directions, so their genital openings cannot line up during mating.',
      'In two damselfly species, the male\'s clasping structures fit only females of his own species.',
      'The reproductive organs of two related beetle species are shaped so they cannot physically fit together.',
      'Two millipede species try to mate, but differently shaped reproductive structures keep sperm from being transferred.',
    ] },
    { label: 'Gametic isolation (prezygotic)', why: 'Sperm and egg meet but cannot fuse, usually because of molecular incompatibility.', contexts: [
      'Two sea urchin species release eggs and sperm into the same water, but sperm proteins bind only to eggs of their own species.',
      'Two abalone species spawn at the same time and place, but sperm cannot penetrate the egg coating of the other species.',
      'Sperm of one fruit fly species do not survive in the reproductive tract of a female of another species.',
      'Pollen from one plant species lands on a related species\' stigma but cannot fertilize the egg because of molecular incompatibility.',
    ] },
    { label: 'Reduced hybrid viability (postzygotic)', why: 'Hybrid zygotes form but fail to develop or survive to reproductive age.', contexts: [
      'Two salamander species sometimes mate, but the hybrid embryos rarely finish development.',
      'Hybrid zygotes from two frog species form, but most die before hatching.',
      'Hybrid chicks of two bird species hatch but are frail and die before they can breed.',
      'Seeds from a cross between two plant species form, but the seedlings die soon after germinating.',
    ] },
    { label: 'Reduced hybrid fertility (postzygotic)', why: 'Hybrids survive but are sterile, often because their chromosomes cannot pair in meiosis.', contexts: [
      'A horse and a donkey produce a mule, which is healthy but sterile.',
      'Hybrid offspring are vigorous adults but cannot make functional gametes because their chromosomes cannot pair in meiosis.',
      'A lion and a tiger produce healthy hybrid offspring, but the males are sterile.',
      'Hybrids between two grass species grow well but produce no viable pollen or eggs.',
    ] },
    { label: 'Hybrid breakdown (postzygotic)', why: 'First-generation hybrids are viable and fertile, but their offspring are weak or sterile.', contexts: [
      'First-generation hybrids of two rice strains are vigorous and fertile, but their offspring are feeble and sterile.',
      'Hybrids between two copepod populations are healthy, but the second hybrid generation has sharply reduced survival.',
      'First-generation hybrids between two sunflower lines are fertile, but when they interbreed, the next generation is weak and sterile.',
      'Hybrid plants of two cotton species are fertile, but most of their offspring die as seeds or grow into weak plants.',
    ] },
  ],
})

const scenEvidence = scen({
  id: 'bio7-scen-evidence',
  concept: 'evidence-ancestry',
  prompt: (ctx) => `Which type of evidence for evolution is this? ${ctx}`,
  answers: [
    { label: 'Homologous structures', why: 'The same underlying structure, inherited from a common ancestor, is modified for different functions.', contexts: [
      'A cat\'s front leg, a bat\'s wing, and a whale\'s flipper are built from the same arrangement of bones but are used for different jobs.',
      'Cactus spines, pea tendrils, and oak leaves are all modified versions of the same plant organ inherited from a common ancestor.',
      'Giraffes and mice both have seven neck vertebrae even though their necks differ greatly in length.',
      'A penguin\'s flipper and a sparrow\'s wing have the same internal bone layout despite very different uses.',
    ] },
    { label: 'Analogous structures (convergent evolution)', why: 'Similar functions evolved independently in distantly related lineages facing similar pressures.', contexts: [
      'Sharks and dolphins both have streamlined bodies and fins, though their most recent common ancestor lacked these features.',
      'Bird wings and insect wings both allow flight but are built from completely different structures.',
      'Cacti in the Americas and euphorbias in Africa both have thick, spiny, water-storing stems but belong to distantly related families.',
      'The camera-type eyes of octopuses and vertebrates evolved independently.',
    ] },
    { label: 'Vestigial structures', why: 'Reduced structures with little or no function are remnants of structures that were functional in ancestors.', contexts: [
      'Whales have small pelvic bones that are not attached to the rest of the skeleton.',
      'Pythons have tiny remnants of hind-limb bones.',
      'Blind cave fish have eye remnants that do not form images.',
      'Humans have a tailbone formed from a few small fused vertebrae.',
    ] },
    { label: 'Fossil record', why: 'Dated fossils in rock layers show how lineages changed over time, including transitional forms.', contexts: [
      'A series of dated rock layers shows whale ancestors with progressively smaller hind limbs.',
      'Tiktaalik fossils show a mix of fish and four-limbed-animal features in rocks of intermediate age.',
      'Radiometric dating of rocks containing horse ancestors shows changes in tooth and leg structure over millions of years.',
      'Deeper, older rock layers hold simpler organisms, and transitional forms appear in layers of intermediate age.',
    ] },
    { label: 'Molecular evidence (DNA and protein sequences)', why: 'Comparing DNA or amino acid sequences measures relatedness: fewer differences mean a more recent common ancestor.', contexts: [
      'Humans and chimpanzees share a higher percentage of identical DNA sequence than humans and mice.',
      'Cytochrome c amino acid sequences differ less between closely related species than between distant ones.',
      'Comparing ribosomal RNA sequences shows that archaea are more closely related to eukaryotes than to bacteria.',
      'A gene\'s nucleotide sequence is compared across ten bird species to decide which two shared the most recent common ancestor.',
    ] },
    { label: 'Embryological similarities', why: 'Shared developmental stages, such as pharyngeal pouches and a tail, reflect common ancestry.', contexts: [
      'Early embryos of fish, chickens, and humans all have pharyngeal pouches and a tail.',
      'Embryos of many vertebrates look very similar at early stages before their differences appear.',
      'Human embryos briefly develop a tail that is later reabsorbed.',
      'Turtle and human embryos pass through similar early stages with a notochord and pharyngeal arches.',
    ] },
    { label: 'Biogeography', why: 'The geographic distribution of species reflects where their ancestors lived and how they dispersed.', contexts: [
      'Island species more closely resemble species on the nearest mainland than species on distant islands with similar climates.',
      'Marsupials are diverse in Australia but nearly absent from other continents with similar habitats.',
      'Galápagos finch species resemble a finch species from mainland South America.',
      'Ostriches, emus, and rheas are related flightless birds found on southern continents that were once joined.',
    ] },
  ],
})

const scenSpeciation = scen({
  id: 'bio7-scen-speciation',
  concept: 'speciation-extinction',
  prompt: (ctx) => `Which term BEST describes this? ${ctx}`,
  answers: [
    { label: 'Allopatric speciation', why: 'A geographic barrier splits a population, blocking gene flow until the groups become separate species.', contexts: [
      'A river changes course and splits a beetle population; after many generations the two groups can no longer interbreed.',
      'Rising sea level isolates a peninsula\'s frogs on a new island, and the island frogs become a separate species.',
      'Snapping shrimp separated when the Isthmus of Panama formed no longer mate when brought back together.',
      'A mountain range rises across a forest, and the squirrel populations on each side diverge into two species.',
    ] },
    { label: 'Sympatric speciation', why: 'A new species forms in the same geographic area, for example through polyploidy or a shift in habitat or mate preference.', contexts: [
      'A plant produces tetraploid offspring that cannot make fertile offspring with its diploid parents but can self-fertilize.',
      'Within one lake, cichlid fish that prefer different male colors stop interbreeding and become separate species.',
      'In one orchard region, part of a fly population shifts from hawthorn to apple trees, and the two groups begin to diverge with no geographic barrier.',
      'An error in meiosis produces a polyploid wheat plant that cannot interbreed with its parent species growing in the same field.',
    ] },
    { label: 'Adaptive radiation', why: 'One ancestral lineage rapidly diversifies into many species that fill different ecological niches.', contexts: [
      'After the non-avian dinosaurs went extinct, mammals rapidly diversified into many new species filling empty niches.',
      'One ancestral finch species colonized the Galápagos and gave rise to many species with beaks suited to different foods.',
      'Hawaiian silverswords descend from a single ancestor yet include shrubs, trees, and vines adapted to very different habitats.',
      'Hawaiian honeycreepers descend from one ancestral bird and now have beaks specialized for nectar, seeds, or insects.',
    ] },
    { label: 'Punctuated equilibrium', why: 'Long periods of little change (stasis) are interrupted by short bursts of rapid change around speciation.', contexts: [
      'The fossil record of a snail lineage shows long periods with little change interrupted by brief bursts of rapid change.',
      'A species appears suddenly in the fossil record, stays nearly unchanged for millions of years, then is quickly replaced by a new form.',
      'Fossil bryozoans show long stasis, with new species appearing abruptly in geologically short intervals.',
      'Most of a lineage\'s change happens near speciation events, with little change in between.',
    ] },
    { label: 'Gradualism', why: 'Change accumulates slowly and steadily through many small steps over long periods.', contexts: [
      'Fossils show a trilobite lineage changing slowly and steadily in small increments over millions of years.',
      'Tooth size in a mammal lineage increases a little in each successive rock layer, with no sudden jumps.',
      'Shell shape shifts by tiny, steady steps through a thick sequence of rock layers.',
      'Evolutionary change in a lineage builds up at a roughly constant rate through many small changes.',
    ] },
  ],
})

export default {
  unitId: 'bio-7',
  generators: [
    hwQ2, hwCounts, hwDom, phylo,
    poolSelection, poolPopGen, poolEvidence, poolPhylo, poolSpeciation, poolOrigin,
    scenMechanism, scenBarrier, scenEvidence, scenSpeciation,
  ],
}
