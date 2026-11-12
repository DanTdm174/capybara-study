// RED ZONE RUSH: AP Biology free-response templates. Same contract as stats.js.
// All data are illustrative and generated.
import { fmt, round } from '../core.js'
import { CODON_TABLE, SENSE_CODONS, STOP_CODONS } from '../units/bio-6.js'

// ---------------------------------------------------------------------------
// 1. Enzyme activity vs temperature (data table + structure explanation)
// ---------------------------------------------------------------------------
const ENZ = [
  { source: 'potato extract', name: 'catalase', sub: 'hydrogen peroxide (H₂O₂)', prod: 'oxygen gas (O₂)', unit: 'mL of O₂' },
  { source: 'yeast suspension', name: 'catalase', sub: 'hydrogen peroxide (H₂O₂)', prod: 'oxygen gas (O₂)', unit: 'mL of O₂' },
  { source: 'germinating barley seeds', name: 'amylase', sub: 'starch', prod: 'maltose', unit: 'mg of maltose' },
]
const enzyme = {
  id: 'frq-bio-enzyme',
  subject: 'bio',
  unitId: 'bio-3',
  concept: 'enzyme-environment',
  title: 'Enzyme activity and temperature',
  minutes: 14,
  make(rng) {
    const c = rng.pick(ENZ)
    const temps = [10, 37, 60]
    const r37 = rng.real(1.6, 2.8, 1)
    const r10 = round(r37 * rng.real(0.3, 0.45, 2), 2)
    const r60 = round(r37 * rng.real(0.6, 0.8, 2), 2)
    const dep = r37 * 0.03 // substrate slowly runs down
    const at = (t, temp) => {
      if (temp === 10) return round(r10 * t, 1)
      if (temp === 37) return round(r37 * t - dep * t * t, 1)
      return round(r60 * Math.min(t, 1.5), 1) // activity collapses after ~1.5 min: no more product after that
    }
    const times = [0, 1, 2, 3, 4, 5]
    const rows = temps.map((T) => [`${T}°C`, ...times.map((t) => fmt(at(t, T), 1))])
    const a = rng.pick([1, 2])
    const b = a + 3
    const rate = (at(b, 37) - at(a, 37)) / (b - a)
    return {
      stem: `A student measured the activity of ${c.name} from a ${c.source}. The enzyme catalyzes the breakdown of ${c.sub}, releasing ${c.prod}. Equal volumes of enzyme and substrate were mixed at three temperatures, and the total product (${c.unit}) was recorded each minute. (Illustrative data.)`,
      table: { head: ['Temperature', ...times.map((t) => `${t} min`)], rows },
      parts: [
        {
          prompt: 'Identify the independent variable and the dependent variable in this investigation.',
          rubric: ['Independent variable: temperature.', `Dependent variable: the amount of ${c.prod} produced (or the rate of the reaction).`],
          model: `Independent variable: temperature (10°C, 37°C, 60°C). Dependent variable: the amount of ${c.prod} produced over time, which measures the rate of the enzyme-catalyzed reaction.`,
        },
        {
          prompt: 'Identify one variable the student should hold constant, and explain why.',
          rubric: [
            'Names a valid controlled variable: enzyme concentration or volume, substrate concentration, pH, or reaction time.',
            'Explains that this variable also affects reaction rate, so it must be the same at every temperature for the comparison to show the effect of temperature alone.',
          ],
          model: 'Substrate concentration should be held constant. More substrate means more enzyme–substrate collisions per second, which would change the rate on its own; keeping it the same means differences in rate are caused by temperature.',
        },
        {
          prompt: `Calculate the average rate of product formation at 37°C between minute ${a} and minute ${b}. Include units.`,
          checks: [{ label: `Rate (${c.unit.split(' of ')[0]}/min)`, value: rate, tol: 0.03, dp: 2 }],
          rubric: [`Shows (${fmt(at(b, 37), 1)} − ${fmt(at(a, 37), 1)}) / (${b} − ${a}) with units of ${c.unit.split(' of ')[0]} per minute.`],
          model: `Rate = (${fmt(at(b, 37), 1)} − ${fmt(at(a, 37), 1)}) ${c.unit.split(' of ')[0]} / (${b} − ${a}) min ≈ ${fmt(rate, 2)} ${c.unit.split(' of ')[0]}/min.`,
        },
        {
          prompt: 'At 60°C, product formation stops by minute 2: the total no longer rises. Explain this result in terms of enzyme structure.',
          rubric: [
            'High temperature disrupts the weak interactions (hydrogen bonds, ionic bonds, hydrophobic interactions) that hold the enzyme’s tertiary structure: the enzyme denatures.',
            'The active site changes shape, so the substrate can no longer bind and the reaction is no longer catalyzed.',
          ],
          model: 'At 60°C the extra thermal energy breaks the hydrogen bonds and other weak interactions that maintain the enzyme’s folded (tertiary) structure, so the enzyme denatures. The shape of the active site changes and the substrate no longer fits, so catalysis stops even though substrate remains. The short burst at the start is activity before denaturation was complete.',
        },
      ],
    }
  },
}

// ---------------------------------------------------------------------------
// 2. Hardy–Weinberg
// ---------------------------------------------------------------------------
const HW = [
  { org: 'deer mice', place: 'a large island population', rec: 'light coat color', dom: 'dark coat color' },
  { org: 'snapdragon-like wildflowers', place: 'a large meadow population', rec: 'white flowers', dom: 'purple flowers' },
  { org: 'grove snails', place: 'a large coastal population', rec: 'unbanded shells', dom: 'banded shells' },
  { org: 'ladybird beetles', place: 'a large orchard population', rec: 'black wing covers', dom: 'red wing covers' },
]
const hardyWeinberg = {
  id: 'frq-bio-hardy-weinberg',
  subject: 'bio',
  unitId: 'bio-7',
  concept: 'hardy-weinberg',
  title: 'Allele frequencies (Hardy–Weinberg)',
  minutes: 13,
  make(rng) {
    const c = rng.pick(HW)
    const N = rng.pick([400, 500, 800, 1000, 1200, 1600])
    const qTarget = rng.pick([0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6])
    const R = Math.round(qTarget * qTarget * N)
    const q = Math.sqrt(R / N)
    const p = 1 - q
    const het = 2 * p * q
    const hetN = het * N
    const rise = rng.chance(0.5)
    const N2 = N
    const R2 = Math.round(R * (rise ? rng.real(1.5, 1.9, 2) : rng.real(0.3, 0.55, 2)))
    return {
      stem: `In ${c.org}, the allele for ${c.dom} is dominant to the recessive allele for ${c.rec}. In ${c.place} of ${N} ${c.org}, ${R} have ${c.rec}. Assume the population is in Hardy–Weinberg equilibrium unless told otherwise. (Illustrative data.)`,
      parts: [
        {
          prompt: 'Calculate the frequency of the recessive allele (q) and the dominant allele (p).',
          checks: [
            { label: 'q', value: q, tol: 0.006, dp: 3 },
            { label: 'p', value: p, tol: 0.006, dp: 3 },
          ],
          rubric: [`Starts from q² = ${R}/${N} (the recessive PHENOTYPE frequency), not from counting alleles directly.`],
          model: `Only homozygous recessive individuals show ${c.rec}, so q² = ${R}/${N} = ${fmt(R / N, 4)}. q = √${fmt(R / N, 4)} ≈ ${fmt(q, 3)} and p = 1 − q ≈ ${fmt(p, 3)}.`,
        },
        {
          prompt: `Calculate the expected number of heterozygous ${c.org} in the population.`,
          checks: [{ label: 'Heterozygotes', value: hetN, tol: Math.max(2, hetN * 0.015), dp: 0 }],
          rubric: ['Uses 2pq for the heterozygote frequency and multiplies by the population size.'],
          model: `2pq = 2(${fmt(p, 3)})(${fmt(q, 3)}) ≈ ${fmt(het, 3)}. Expected heterozygotes ≈ ${fmt(het, 3)} × ${N} ≈ ${Math.round(hetN)} ${c.org}.`,
        },
        {
          prompt: 'State two conditions that must be met for a population to remain in Hardy–Weinberg equilibrium.',
          rubric: ['Any one valid condition: no mutation; random mating; no natural selection; very large population (no genetic drift); no gene flow (migration).', 'A second, different valid condition.'],
          model: 'Any two of: no new mutations; random mating; no natural selection; a very large population so genetic drift is negligible; no migration (gene flow) into or out of the population.',
        },
        {
          prompt: `Several generations later, ${R2} of ${N2} ${c.org} have ${c.rec}. Is the population evolving? Explain, and propose one mechanism consistent with this change.`,
          rubric: [
            `Yes: the frequency of the recessive phenotype (and so of the recessive allele) changed from ${fmt(R / N, 3)} to ${fmt(R2 / N2, 3)}. A change in allele frequencies over generations is evolution.`,
            `Proposes a plausible mechanism, for example natural selection ${rise ? 'favoring' : 'against'} ${c.rec}, gene flow from another population, or genetic drift (less likely in a large population).`,
          ],
          model: `Yes. The recessive phenotype frequency went from ${fmt(R / N, 3)} to ${fmt(R2 / N2, 3)}, so q changed from about ${fmt(q, 3)} to about ${fmt(Math.sqrt(R2 / N2), 3)}. Allele frequencies changing across generations means the population is evolving. One mechanism: natural selection ${rise ? 'favoring' : 'against'} ${c.rec} (for example, if ${c.rec} ${rise ? 'became better camouflage or otherwise improved survival' : 'became easier for predators to spot'}), so individuals carrying the recessive allele ${rise ? 'left more' : 'left fewer'} offspring.`,
        },
      ],
    }
  },
}

// ---------------------------------------------------------------------------
// 3. Chi-square goodness of fit on a genetic cross
// ---------------------------------------------------------------------------
const CRIT = { 1: 3.84, 2: 5.99, 3: 7.81 } // α = 0.05
const CROSSES = [
  { id: 'mono', desc: 'Two corn plants heterozygous for kernel color (Pp × Pp) were crossed. Purple (P) is dominant to yellow (p).', classes: ['Purple', 'Yellow'], ratio: [3, 1], ratioText: '3:1', model: 'simple dominance in a monohybrid cross', reject: 'the trait may not follow simple dominance (for example, a lethal genotype or a second gene could be involved)', parental: null },
  { id: 'di', desc: 'Two pea plants heterozygous for seed shape and seed color (RrYy × RrYy) were crossed. Round (R) and yellow (Y) are dominant.', classes: ['Round yellow', 'Round green', 'Wrinkled yellow', 'Wrinkled green'], ratio: [9, 3, 3, 1], ratioText: '9:3:3:1', model: 'independent assortment of two unlinked genes', reject: 'the two genes may be linked (close together on the same chromosome), so they do not assort independently', parental: [0, 3] },
  { id: 'test', desc: 'A fruit fly heterozygous for body color and wing shape (GgVv; gray body and normal wings are dominant) was crossed with a black-bodied, vestigial-winged fly (ggvv). The heterozygous parent received G and V from one of its parents and g and v from the other.', classes: ['Gray, normal wings', 'Black, vestigial wings', 'Gray, vestigial wings', 'Black, normal wings'], ratio: [1, 1, 1, 1], ratioText: '1:1:1:1', model: 'independent assortment of two unlinked genes', reject: 'the genes are likely linked: the parental combinations (gray-normal, black-vestigial) appear far more often than the recombinant ones', parental: [0, 1] },
]
const chiSquare = {
  id: 'frq-bio-chi-square',
  subject: 'bio',
  unitId: 'bio-5',
  concept: 'chi-square',
  title: 'Test a genetic cross (chi-square)',
  minutes: 14,
  make(rng) {
    const c = rng.pick(CROSSES)
    const df = c.classes.length - 1
    const crit = CRIT[df]
    const wantReject = rng.chance(0.45)
    let obs, exp, chi, N
    for (let tries = 0; tries < 60; tries++) {
      N = rng.int(16, 40) * 10
      const tot = c.ratio.reduce((s, x) => s + x, 0)
      const base = c.ratio.map((r) => (N * r) / tot)
      obs = base.map((e, i) => {
        let o = e + (rng.next() - 0.5) * 1.6 * Math.sqrt(e)
        if (wantReject) o = c.parental ? (c.parental.includes(i) ? e * 1.45 : e * 0.55) : i === 0 ? e * 0.9 : e * 1.3
        return Math.max(1, Math.round(o))
      })
      N = obs.reduce((s, x) => s + x, 0)
      exp = c.ratio.map((r) => (N * r) / tot)
      chi = obs.reduce((s, o, i) => s + (o - exp[i]) ** 2 / exp[i], 0)
      if ((chi > crit) === wantReject && Math.abs(chi - crit) > 0.6) break
    }
    const reject = chi > crit
    return {
      stem: `${c.desc} The offspring were counted. (Illustrative data.)`,
      table: { head: ['Phenotype', 'Observed'], rows: c.classes.map((k, i) => [k, String(obs[i])]).concat([['Total', String(N)]]) },
      parts: [
        {
          prompt: `State the null hypothesis for a chi-square goodness-of-fit test of the expected ${c.ratioText} ratio.`,
          rubric: [`H₀: there is no significant difference between the observed and expected (${c.ratioText}) counts; any differences are due to chance. The data fit ${c.model}.`],
          model: `H₀: The offspring fit the ${c.ratioText} ratio predicted by ${c.model}; differences between observed and expected counts are due to random chance.`,
        },
        {
          prompt: 'Calculate the chi-square value. Show the expected counts.',
          checks: [{ label: 'Chi-square (χ²)', value: chi, tol: Math.max(0.05, chi * 0.02), dp: 2 }],
          rubric: [`Expected counts from the ${c.ratioText} ratio and N = ${N}: ${exp.map((e) => fmt(e, 2)).join(', ')}.`],
          model: `Expected = N × fraction: ${c.classes.map((k, i) => `${k} ${fmt(exp[i], 2)}`).join('; ')}. χ² = Σ (o − e)²/e = ${obs.map((o, i) => `(${o} − ${fmt(exp[i], 2)})²/${fmt(exp[i], 2)}`).join(' + ')} ≈ ${fmt(chi, 2)}.`,
        },
        {
          prompt: 'Using α = 0.05, determine whether to reject the null hypothesis. Give the degrees of freedom and critical value.',
          rubric: [
            `df = ${c.classes.length} − 1 = ${df}; critical value = ${crit}.`,
            `${fmt(chi, 2)} ${reject ? '>' : '<'} ${crit}, so ${reject ? 'REJECT' : 'FAIL TO REJECT'} H₀.`,
          ],
          model: `df = number of phenotype classes − 1 = ${df}. At α = 0.05 the critical value is ${crit}. Since χ² = ${fmt(chi, 2)} is ${reject ? 'greater' : 'less'} than ${crit}, we ${reject ? 'reject' : 'fail to reject'} the null hypothesis.`,
        },
        {
          prompt: 'Interpret the result biologically.',
          rubric: [reject ? `The observed counts differ from the ${c.ratioText} ratio by more than chance would explain: ${c.reject}.` : `The data are consistent with ${c.model}; the differences from ${c.ratioText} can be explained by chance (this supports, but does not prove, the model).`],
          model: reject
            ? `The deviation from ${c.ratioText} is too large to be due to chance alone, so the offspring do not fit ${c.model}. A likely explanation: ${c.reject}.`
            : `The differences from the expected ${c.ratioText} ratio are small enough to be due to chance, so the data are consistent with ${c.model}. Failing to reject does not prove the model; it means the data give no reason to doubt it.`,
        },
      ],
    }
  },
}

// ---------------------------------------------------------------------------
// 4. Transcription, translation, and a point mutation
// ---------------------------------------------------------------------------
const DNA_OF = { A: 'T', U: 'A', G: 'C', C: 'G' } // mRNA base -> template DNA base
const BASES = ['A', 'U', 'G', 'C']
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th', '13th', '14th', '15th']
const mutation = {
  id: 'frq-bio-mutation',
  subject: 'bio',
  unitId: 'bio-6',
  concept: 'mutations',
  title: 'Gene to protein, and a mutation',
  minutes: 14,
  make(rng) {
    const want = rng.pick(['silent', 'missense', 'nonsense'])
    let codons, idx, pos, newBase, newCodon, kind
    for (let tries = 0; tries < 80; tries++) {
      codons = ['AUG', rng.pick(SENSE_CODONS), rng.pick(SENSE_CODONS), rng.pick(SENSE_CODONS), rng.pick(STOP_CODONS)]
      idx = rng.int(1, 3)
      const opts = []
      for (let p = 0; p < 3; p++) for (const b of BASES) {
        if (b === codons[idx][p]) continue
        const nc = codons[idx].slice(0, p) + b + codons[idx].slice(p + 1)
        const k = CODON_TABLE[nc] === 'Stop' ? 'nonsense' : CODON_TABLE[nc] === CODON_TABLE[codons[idx]] ? 'silent' : 'missense'
        if (k === want) opts.push([p, b, nc])
      }
      if (opts.length) { [pos, newBase, newCodon] = rng.pick(opts); kind = want; break }
    }
    const mrna = codons.join('')
    const template = mrna.split('').map((b) => DNA_OF[b]).join('') // written 3'->5', aligned with the mRNA
    const n = idx * 3 + pos // 0-based nucleotide position
    const oldT = template[n]
    const newT = DNA_OF[newBase]
    const peptide = codons.slice(0, 4).map((c) => CODON_TABLE[c])
    const mutPeptide = kind === 'nonsense' ? peptide.slice(0, idx) : peptide.map((a, i) => (i === idx ? CODON_TABLE[newCodon] : a))
    // codon chart excerpt: every codon needed, plus decoys, sorted
    const decoys = rng.sample(SENSE_CODONS.filter((x) => !codons.includes(x) && x !== newCodon), 4)
    const chart = [...new Set([...codons, newCodon, ...decoys])].sort().map((cd) => `${cd} = ${CODON_TABLE[cd]}`)
    return {
      stem: `The template (noncoding) strand of a short stretch of DNA reads\n\n3′-${template}-5′\n\nCodon chart excerpt (mRNA codons): ${chart.join(' · ')}`,
      parts: [
        {
          prompt: 'Write the mRNA transcribed from this template strand, 5′ to 3′.',
          checks: [{ label: 'mRNA (5′→3′)', text: mrna, mode: 'rna' }],
          rubric: ['Pairs each template base with its RNA complement (A→U, T→A, C→G, G→C) and writes the mRNA antiparallel to the template, 5′ to 3′.'],
          model: `mRNA: 5′-${mrna}-3′. RNA polymerase reads the template 3′→5′ and builds the mRNA 5′→3′, using U in place of T.`,
        },
        {
          prompt: 'Using the codon chart, write the amino acid sequence of the polypeptide.',
          checks: [{ label: 'Amino acids (e.g. Met-Ala-…)', text: peptide.join('-'), mode: 'aa' }],
          rubric: [`Starts at AUG (Met) and stops at the stop codon ${codons[4]} without adding an amino acid for it.`],
          model: `Codons: ${codons.join(' ')}. Polypeptide: ${peptide.join('-')}. ${codons[4]} is a stop codon, so translation ends there.`,
        },
        {
          prompt: `A substitution changes the ${ORD[n]} nucleotide of the template strand (counting from its 3′ end) from ${oldT} to ${newT}. Identify the type of mutation and predict its effect on the polypeptide.`,
          rubric: [
            `Identifies a ${kind.toUpperCase()} mutation: codon ${codons[idx]} becomes ${newCodon} (${CODON_TABLE[codons[idx]]} → ${CODON_TABLE[newCodon]}).`,
            kind === 'silent'
              ? 'Effect: the amino acid sequence is unchanged (the code is redundant), so the protein is very likely unaffected.'
              : kind === 'missense'
                ? 'Effect: one amino acid changes, which may alter the protein’s folding and function if the new R group has different properties (it could also have little effect).'
                : 'Effect: translation stops early, producing a shortened polypeptide that is likely nonfunctional.',
          ],
          model: `The mRNA base changes from ${codons[idx][pos]} to ${newBase}, so codon ${codons[idx]} (${CODON_TABLE[codons[idx]]}) becomes ${newCodon} (${CODON_TABLE[newCodon]}). This is a ${kind} mutation. New polypeptide: ${mutPeptide.join('-') || '(none)'}${kind === 'nonsense' ? ' — shortened, likely nonfunctional' : kind === 'silent' ? ' — unchanged' : ' — one amino acid different, which may change folding and function'}.`,
        },
        {
          prompt: 'A different mutation occurs in the promoter of this gene, not in the coding sequence. Explain how it could still change the phenotype.',
          rubric: [
            'The promoter is where RNA polymerase (with transcription factors) binds to start transcription.',
            'A promoter mutation can change how much the gene is transcribed (more, less, or none), changing the amount of protein even though its sequence is normal.',
          ],
          model: 'The promoter is the DNA sequence where RNA polymerase and transcription factors bind. A mutation there can weaken or strengthen that binding, changing how often the gene is transcribed. Less (or more) mRNA means less (or more) protein, which can change the phenotype even though the protein’s amino acid sequence is unchanged.',
        },
      ],
    }
  },
}

// ---------------------------------------------------------------------------
// 5. Logistic population growth
// ---------------------------------------------------------------------------
const POP = [
  { org: 'harbor seals', place: 'a protected Puget Sound inlet' },
  { org: 'mountain goats', place: 'an isolated Cascade ridge' },
  { org: 'river otters', place: 'a restored wetland' },
  { org: 'pikas', place: 'an alpine talus slope' },
]
const logistic = {
  id: 'frq-bio-logistic',
  subject: 'bio',
  unitId: 'bio-8',
  concept: 'population-growth',
  title: 'Population growth near carrying capacity',
  minutes: 12,
  make(rng) {
    const c = rng.pick(POP)
    const K = rng.pick([200, 250, 300, 400, 500, 600, 800])
    const N = Math.round(K * rng.pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8]))
    const r = rng.pick([0.1, 0.12, 0.15, 0.2, 0.25, 0.3])
    const dn = (r * N * (K - N)) / K
    const K2 = Math.round(N * rng.pick([0.7, 0.75, 0.8]))
    const dn2 = (r * N * (K2 - N)) / K2
    const Nn = K - Math.round(K * 0.05) // "nearly full"
    const gNear = (r * Nn * (K - Nn)) / K
    return {
      stem: `A population of ${c.org} in ${c.place} has a maximum per capita growth rate of r_max = ${r} per year and a carrying capacity of K = ${K}. The population currently has N = ${N} individuals. Use the logistic model dN/dt = r_max·N·(K − N)/K. (Illustrative data.)`,
      parts: [
        {
          prompt: 'Calculate the population growth rate, dN/dt.',
          checks: [{ label: 'dN/dt (individuals/year)', value: dn, tol: Math.max(0.06, Math.abs(dn) * 0.015), dp: 1 }],
          rubric: [`Substitutes correctly: ${r} × ${N} × (${K} − ${N})/${K}.`],
          model: `dN/dt = ${r} × ${N} × (${K} − ${N})/${K} = ${r} × ${N} × ${fmt((K - N) / K, 3)} ≈ ${fmt(dn, 1)} individuals per year.`,
        },
        {
          prompt: `Compare how fast the population grows when N = ${K / 2} and when N = ${Nn}. Explain the difference biologically.`,
          rubric: [
            `Growth is fastest at N = K/2 = ${K / 2} and close to zero as N approaches K.`,
            'Explains that near K, resources (food, space, mates) are limited per individual, so birth rates fall and/or death rates rise (density-dependent limits).',
          ],
          model: `At N = ${K / 2}, dN/dt = ${r}·${K / 2}·(1/2) = ${fmt((r * K) / 4, 1)}, the maximum. At N = ${Nn}, (K − N)/K is only ${fmt((K - Nn) / K, 3)}, so growth is about ${fmt(gNear, 1)} per year. Near carrying capacity each individual has fewer resources, so birth rates drop and death rates rise until they balance.`,
        },
        {
          prompt: 'Identify two density-dependent factors that could limit this population.',
          rubric: ['One valid density-dependent factor (competition for food or space, predation, disease or parasites spreading faster at high density, accumulation of waste).', 'A second, different density-dependent factor.'],
          model: 'Competition for food, competition for space such as haul-out or nesting sites, disease or parasites (spread faster when crowded), predation that increases when prey are dense.',
        },
        {
          prompt: `Habitat loss suddenly lowers the carrying capacity to K = ${K2} while N is still ${N}. Calculate dN/dt and describe what happens to the population.`,
          checks: [{ label: 'New dN/dt', value: dn2, tol: Math.max(0.06, Math.abs(dn2) * 0.015), dp: 1 }],
          rubric: [`dN/dt is negative because N > K: the population declines toward the new carrying capacity of ${K2}.`],
          model: `dN/dt = ${r} × ${N} × (${K2} − ${N})/${K2} ≈ ${fmt(dn2, 1)} individuals per year. It is negative because N is above the new K, so the population shrinks toward ${K2}.`,
        },
      ],
    }
  },
}

export default [enzyme, hardyWeinberg, chiSquare, mutation, logistic]
