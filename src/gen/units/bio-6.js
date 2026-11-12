// bio-6: Gene Expression and Regulation. Boss: The Operon Serpent. Locus: The Video Board Control Room.
import { factPool, scenario, fmt } from '../core.js'

// factPool / scenario keys are id|prompt|correct, so distractor sets do not make distinct
// questions. Count space honestly as the number of distinct keys.
const pool = (cfg) => ({ ...factPool(cfg), space: cfg.truths.length + cfg.falses.length })
const scen = (cfg) => ({ ...scenario(cfg), space: cfg.answers.reduce((s, a) => s + a.contexts.length, 0) })

// ---------------------------------------------------------------------------
// Standard genetic code (NCBI table 1), base order U C A G for positions 1, 2, 3.
// ---------------------------------------------------------------------------
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'
const BASES = 'UCAG'
const AA3 = {
  F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', '*': 'Stop', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln',
  R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly',
}
const TABLE = {}
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
  TABLE[BASES[i] + BASES[j] + BASES[k]] = AA3[CODE[i * 16 + j * 4 + k]]
}
const CODONS = Object.keys(TABLE)
const STOPS = CODONS.filter((c) => TABLE[c] === 'Stop')
const SENSE = CODONS.filter((c) => TABLE[c] !== 'Stop')
const LEADERS = SENSE.filter((c) => c !== 'AUG')
// Load-time sanity checks on the embedded code.
{
  const count = (aa) => CODONS.filter((c) => TABLE[c] === aa).length
  const ok = STOPS.length === 3 && STOPS.join() === 'UAA,UAG,UGA' && SENSE.length === 61 &&
    TABLE.AUG === 'Met' && TABLE.UGG === 'Trp' && count('Met') === 1 && count('Trp') === 1 &&
    count('Leu') === 6 && count('Ser') === 6 && count('Arg') === 6 && TABLE.GAA === 'Glu' && TABLE.GAG === 'Glu' &&
    TABLE.UUU === 'Phe' && TABLE.AGA === 'Arg' && TABLE.CAU === 'His' && TABLE.GGG === 'Gly'
  if (!ok) throw new Error('bio-6 codon table failed its self-check')
}
const aa = (c) => TABLE[c]
const rnaComp = { A: 'U', U: 'A', G: 'C', C: 'G' }
const dnaToRna = { A: 'U', T: 'A', G: 'C', C: 'G' } // template DNA base -> mRNA base
const mapStr = (s, m) => s.split('').map((b) => m[b]).join('')
const rev = (s) => s.split('').reverse().join('')
const p53 = (s) => `5′-${s}-3′`
const p35 = (s) => `3′-${s}-5′`
const codonsOf = (s, from = 0) => {
  const out = []
  for (let i = from; i + 3 <= s.length && out.length < 10; i += 3) out.push(s.slice(i, i + 3))
  return out
}
const keyLine = (codons) => 'Codon key: ' + [...new Set(codons)].sort().map((c) => `${c} = ${aa(c)}`).join(', ') + '.'
const comma = (n) => n.toLocaleString('en-US')

const GENES = [
  'a gene for a salmon growth hormone',
  'the insulin gene in a lab culture',
  'a bacterial antibiotic-resistance gene',
  'a gene for a kelp pigment protein',
  'a gene expressed in Douglas-fir needles',
  'a gene for an orca hemoglobin chain',
  'a reporter gene used by a South Lake Union biotech lab',
  'a gene for a sea star digestive enzyme',
]

// --------------------------------------------------------------------------
// CALC 1: transcription with 5′/3′ orientation
// --------------------------------------------------------------------------
const transcribe = {
  id: 'bio6-transcribe',
  concept: 'transcription',
  kind: 'calc',
  space: 3 * 4 ** 12 * GENES.length,
  make(rng) {
    let dna = ''
    for (let i = 0; i < 12; i++) dna += rng.pick(['A', 'T', 'G', 'C'])
    const gene = rng.pick(GENES)
    const mode = rng.pick(['t35', 't53', 'coding'])
    const comp = mapStr(dna, dnaToRna) // complement, same left-to-right order, with U
    const asU = dna.replace(/T/g, 'U')
    if (mode === 't35') {
      const m = comp
      return {
        prompt: `The TEMPLATE strand of ${gene} reads ${p35(dna)}. Which mRNA is transcribed from it (written 5′ → 3′)?`,
        correct: p53(m),
        wrongs: [
          p53(asU), // copied the template and swapped T for U
          p53(m.replace(/U/g, 'T')), // forgot RNA uses U instead of T
          p53(rev(m)), // wrote the right bases backward (ignored orientation)
        ],
        explanation: `RNA polymerase reads the template 3′ → 5′ and builds mRNA 5′ → 3′, pairing A→U, T→A, G→C, C→G, so the mRNA is ${p53(m)}. Copying the template itself, or keeping T, are the classic traps.`,
      }
    }
    if (mode === 't53') {
      const m = rev(comp)
      return {
        prompt: `The TEMPLATE strand of ${gene} reads ${p53(dna)}. Which mRNA is transcribed from it (written 5′ → 3′)?`,
        correct: p53(m),
        wrongs: [
          p53(comp), // paired the bases but ignored antiparallel orientation
          p53(asU), // copied the template and swapped T for U
          p53(m.replace(/U/g, 'T')), // forgot RNA uses U
        ],
        explanation: `The mRNA is antiparallel to the template. Pair each base (A→U, T→A, G→C, C→G), then reverse the string so it reads 5′ → 3′: ${p53(m)}. Writing the complement without reversing it labels the 3′ end as 5′.`,
      }
    }
    const m = asU
    return {
      prompt: `The CODING (non-template) strand of ${gene} reads ${p53(dna)}. Which mRNA is transcribed (written 5′ → 3′)?`,
      correct: p53(m),
      wrongs: [
        p53(comp), // treated the coding strand as the template (and ignored orientation)
        p53(rev(comp)), // treated the coding strand as the template
        p53(dna), // forgot to swap T for U
      ],
      explanation: `The mRNA has the same sequence as the coding strand, with U in place of T: ${p53(m)}. Taking the complement is the trap; that would be correct only for the template strand.`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 2: translation (find AUG, read triplets, stop at stop codon)
// --------------------------------------------------------------------------
const translate = {
  id: 'bio6-translate',
  concept: 'translation',
  kind: 'calc',
  space: LEADERS.length * SENSE.length ** 3 * STOPS.length * SENSE.length,
  make(rng) {
    const leader = rng.pick(LEADERS)
    const mids = [rng.pick(SENSE), rng.pick(SENSE), rng.pick(SENSE)]
    const stop = rng.pick(STOPS)
    const trailer = rng.pick(SENSE)
    const seq = leader + 'AUG' + mids.join('') + stop + trailer
    const chain = ['Met', ...mids.map(aa)]
    const correct = chain.join('–')
    const from5 = [aa(leader), ...chain].join('–') // started at the 5′ end instead of at AUG
    const through = [...chain, aa(trailer)].join('–') // read through the stop codon
    const anti = ['AUG', ...mids].map((c) => aa(mapStr(c, rnaComp))).join('–') // read anticodons as codons
    const key = keyLine([leader, 'AUG', ...mids, stop, trailer])
    return {
      prompt: `An mRNA reads ${p53(seq)}. ${key} Which polypeptide does the ribosome make?`,
      correct,
      wrongs: rng.sample([from5, through, anti, ...(chain.length > 2 ? [chain.slice(0, -1).join('–')] : [])], 3), // last: stopped one codon early (keeps the key from always being the shortest chain)
      explanation: `Translation starts at the first AUG (Met), not at the 5′ end, and ends at the stop codon ${stop}, which codes for no amino acid: ${correct}. Starting at the first base, reading past ${stop}, and translating anticodons are the three traps.`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 3: mutation type from a sequence change
// --------------------------------------------------------------------------
const SUBS = { silent: [], missense: [], nonsense: [] }
for (const c of SENSE) {
  if (c === 'AUG') continue // never mutate a Met codon here (keeps the start codon untouched)
  for (let p = 0; p < 3; p++) for (const b of BASES) {
    if (b === c[p]) continue
    const m = c.slice(0, p) + b + c.slice(p + 1)
    const cat = aa(m) === 'Stop' ? 'nonsense' : aa(m) === aa(c) ? 'silent' : 'missense'
    SUBS[cat].push([c, m])
  }
}
const NSUB = SUBS.silent.length + SUBS.missense.length + SUBS.nonsense.length
const MUT_LABEL = {
  silent: 'Silent: the amino acid sequence does not change',
  missense: 'Missense: one amino acid is replaced by a different one',
  nonsense: 'Nonsense: a codon becomes a premature stop codon',
  frameshift: 'Frameshift: every codon after the change is read in a new frame',
}
const mutation = {
  id: 'bio6-mutation',
  concept: 'mutations',
  kind: 'calc',
  // substitutions: 4 positions × 61^3 other codons × NSUB × 3 stops;
  // frameshifts: 4 codons × 3 sites × (4 insertions + 1 deletion) × 61^4 codons × 3 stops
  space: 4 * 61 ** 3 * NSUB * 3 + 4 * 3 * 5 * 61 ** 4 * 3,
  make(rng) {
    const cat = rng.pick(['silent', 'missense', 'nonsense', 'frameshift'])
    const stop = rng.pick(STOPS)
    const idx = rng.int(0, 3) // which of the 4 internal codons is hit
    const codons = [rng.pick(SENSE), rng.pick(SENSE), rng.pick(SENSE), rng.pick(SENSE)]
    let mutSeq
    let detail
    if (cat === 'frameshift') {
      const site = rng.int(0, 2)
      const c = codons[idx]
      const before = 'AUG' + codons.slice(0, idx).join('') + c.slice(0, site)
      const after = c.slice(site) + codons.slice(idx + 1).join('') + stop
      if (rng.chance(0.5)) {
        const b = rng.pick(BASES.split(''))
        mutSeq = before + b + after
        detail = `one ${b} was inserted in codon ${idx + 2}`
      } else {
        mutSeq = before + after.slice(1)
        detail = `one base (${after[0]}) was deleted from codon ${idx + 2}`
      }
    } else {
      const [o, m] = rng.pick(SUBS[cat])
      codons[idx] = o
      mutSeq = 'AUG' + codons.map((c, i) => (i === idx ? m : c)).join('') + stop
      detail = `codon ${idx + 2} changed ${o} → ${m} (${aa(o)} → ${aa(m)})`
    }
    const orig = 'AUG' + codons.join('') + stop
    const key = keyLine([...codonsOf(orig), ...codonsOf(mutSeq)])
    const others = Object.keys(MUT_LABEL).filter((k) => k !== cat)
    return {
      prompt: `The coding region of an mRNA starts at its first base: original ${p53(orig)}, mutant ${p53(mutSeq)}. ${key} What type of mutation is this?`,
      correct: MUT_LABEL[cat],
      wrongs: others.map((k) => MUT_LABEL[k]),
      explanation: `Here ${detail}. ${cat === 'frameshift' ? 'Adding or removing a number of bases that is not a multiple of 3 shifts the reading frame for every codon downstream.' : cat === 'silent' ? 'The genetic code is redundant, so the new codon still codes for the same amino acid.' : cat === 'nonsense' ? 'The new codon is a stop codon, so translation ends early and the protein is shortened.' : 'One codon now codes for a different amino acid, and the frame is unchanged.'} ${cat === 'frameshift' ? 'A substitution would keep the length the same; this mutant changed length.' : 'The length is unchanged, so this is not a frameshift.'}`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 4: gel electrophoresis band sizes
// --------------------------------------------------------------------------
const SAMPLES = [
  'a PCR product from a crime-scene swab',
  'a cloned salmon gene',
  'DNA from a suspected invasive crab',
  'a viral DNA sample from a clinic',
  'a gene from a fern collected in the Hoh rainforest',
  'DNA from a fan\'s cheek-swab ancestry kit',
  'a plasmid prep from a UW teaching lab',
  'a fragment from a transgenic corn line',
]
let GEL_PAIRS = 0
for (let n = 10; n <= 99; n++) GEL_PAIRS += ((n - 1) * (n - 2)) / 2 // choose 2 cut sites from n-1 interior positions
const art = (L) => (String(L)[0] === '8' ? 'An' : 'A')
const bands = (arr) => [...arr].sort((x, y) => y - x).map((x) => `${comma(x)} bp`).join(' + ')
const gel = {
  id: 'bio6-gel',
  concept: 'biotechnology',
  kind: 'calc',
  space: 3 * GEL_PAIRS * SAMPLES.length,
  make(rng) {
    const n = rng.int(10, 99)
    const L = n * 100
    const a = 100 * rng.int(1, n - 2)
    const b = 100 * rng.int(a / 100 + 1, n - 1)
    const s = rng.pick(SAMPLES)
    const mode = rng.pick(['linear', 'circular', 'run'])
    const lin = [a, b - a, L - b]
    if (mode === 'linear') {
      if (new Set(lin).size < 3) return null
      return {
        prompt: `${art(L)} ${comma(L)}-bp LINEAR DNA molecule (${s}) is cut by a restriction enzyme at positions ${comma(a)} and ${comma(b)} (measured in bp from the left end). Which bands appear on the gel?`,
        correct: bands(lin),
        wrongs: [
          bands([a, b]), // used the cut positions as fragment sizes
          bands([b - a, L - (b - a)]), // treated linear DNA as a circular plasmid
          bands([a, b - a]), // forgot the fragment past the last cut
        ],
        explanation: `Two cuts in a linear molecule make three pieces: ${comma(a)}, ${comma(b)} − ${comma(a)} = ${comma(b - a)}, and ${comma(L)} − ${comma(b)} = ${comma(L - b)} bp. Fragment sizes are the distances between cuts and ends, not the cut positions.`,
      }
    }
    if (mode === 'circular') {
      const circ = [b - a, L - (b - a)]
      if (circ[0] === circ[1]) return null
      return {
        prompt: `${art(L)} ${comma(L)}-bp CIRCULAR plasmid (${s}) is cut by a restriction enzyme at positions ${comma(a)} and ${comma(b)} on its map. Which bands appear on the gel?`,
        correct: bands(circ),
        wrongs: [
          bands(lin), // treated the circular plasmid as a linear molecule
          bands([a, b]), // used the cut positions as fragment sizes
          bands([L]), // thought cutting only opens the circle into one piece
        ],
        explanation: `A circle has no ends, so two cuts make only two pieces: ${comma(b - a)} bp and ${comma(L)} − ${comma(b - a)} = ${comma(L - (b - a))} bp. Treating the plasmid as linear adds a third band that does not exist.`,
      }
    }
    if (new Set(lin).size < 3) return null
    const small = Math.min(...lin)
    const big = Math.max(...lin)
    return {
      prompt: `${art(L)} ${comma(L)}-bp linear DNA molecule (${s}) is cut at positions ${comma(a)} and ${comma(b)} and run on an agarose gel. Which fragment ends up farthest from the wells, and toward which electrode does DNA move?`,
      correct: `The ${comma(small)}-bp fragment, toward the positive (+) electrode`,
      wrongs: [
        `The ${comma(small)}-bp fragment, toward the negative (−) electrode`, // forgot DNA is negatively charged
        `The ${comma(big)}-bp fragment, toward the positive (+) electrode`, // thought bigger fragments run faster
        `The ${comma(big)}-bp fragment, toward the negative (−) electrode`, // both mistakes
      ],
      explanation: `The fragments are ${bands(lin)}. DNA's phosphate groups are negative, so it moves toward the + electrode, and the smallest piece slips through the gel fastest. Bigger is slower, not faster.`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC 5: base-pairing percentages (Chargaff)
// --------------------------------------------------------------------------
const ORGS = ['a sockeye salmon', 'a Douglas-fir', 'a banana slug', 'an E. coli strain', 'a gray whale', 'a bull kelp', 'a bald eagle', 'a Pacific tree frog', 'a newly sequenced soil bacterium', 'a sea otter']
const PARTNER = { A: 'T', T: 'A', G: 'C', C: 'G' }
const chargaff = {
  id: 'bio6-chargaff',
  concept: 'dna-replication',
  kind: 'calc',
  space: 26 * 4 * 3 * ORGS.length,
  make(rng) {
    let x = rng.int(12, 37)
    if (x >= 25) x += 1 // skip 25%, where every base is equal
    const given = rng.pick(['A', 'T', 'G', 'C'])
    const asked = rng.pick(['A', 'T', 'G', 'C'].filter((b) => b !== given))
    const org = rng.pick(ORGS)
    const isPartner = PARTNER[given] === asked
    const ans = isPartner ? x : 50 - x
    const opts = [x, 50 - x, 100 - x, (100 - x) / 3].filter((v) => v !== ans)
    // named mistakes: gave the given base's own value / used the other pair's value,
    // forgot the partner base also takes x% (100 − x), split the remainder evenly over three bases
    const show = (v) => `${fmt(v, 1).replace(/\.0$/, '')}%`
    return {
      prompt: `Double-stranded DNA from ${org} is ${x}% ${given}. What percent of its bases are ${asked}?`,
      correct: show(ans),
      wrongs: opts.slice(0, 3).map(show),
      explanation: `In double-stranded DNA, A = T and G = C. ${given} = ${x}% so ${PARTNER[given]} = ${x}%, which leaves ${100 - 2 * x}% split equally between the other pair (${50 - x}% each). ${asked} = ${ans}%. The trap is forgetting that ${given}'s partner also takes ${x}%.`,
    }
  },
}

// --------------------------------------------------------------------------
// CALC/SCENARIO 6: operon state (lac and trp), computed from the conditions
// --------------------------------------------------------------------------
const OP_CTX = [
  'E. coli cells growing in a flask in a UW microbiology lab',
  'E. coli in a South Lake Union bioreactor',
  'an E. coli culture on a teaching-lab bench',
  'E. coli cells in a chemostat',
  'a test-tube culture of E. coli',
  'E. coli growing in a lab\'s overnight culture',
]
const LAC_MUT = {
  none: 'no mutations',
  lacI: 'a lacI mutation that makes the repressor nonfunctional (it cannot bind the operator)',
  lacOc: 'an operator mutation that the repressor cannot bind',
  lacIs: 'a repressor mutation that blocks allolactose binding (the repressor still binds the operator)',
  cap: 'a mutation that leaves CAP unable to bind cAMP',
}
const LAC_STATE = {
  'on-cap': 'Repressor on the operator, CAP–cAMP bound: operon OFF',
  'on-nocap': 'Repressor on the operator, CAP not bound: operon OFF',
  'off-cap': 'Repressor off the operator, CAP–cAMP bound: HIGH transcription',
  'off-nocap': 'Repressor off the operator, CAP not bound: LOW transcription',
}
const TRP_MUT = {
  none: 'no mutations',
  trpR: 'a repressor mutation that prevents tryptophan from binding the repressor',
  trpO: 'an operator mutation that the repressor cannot bind',
}
const TRP_STATE = {
  T1: 'Tryptophan bound to the repressor, repressor on the operator: trp genes OFF',
  T2: 'Repressor inactive (no tryptophan bound), operator free: trp genes ON',
  T3: 'Tryptophan bound to the repressor, but the operator is free: trp genes ON',
  T4: 'Repressor on the operator with no tryptophan bound: trp genes OFF', // never correct: treats the trp repressor as active on its own
}
const operon = {
  id: 'bio6-operon',
  concept: 'operons',
  kind: 'scenario',
  space: (2 * 2 * 5 + 2 * 3) * OP_CTX.length,
  make(rng) {
    const ctx = rng.pick(OP_CTX)
    if (rng.chance(0.7)) {
      const lactose = rng.chance(0.5)
      const glucose = rng.chance(0.5)
      const mut = rng.pick(Object.keys(LAC_MUT))
      const repOn = mut === 'lacI' || mut === 'lacOc' ? false : mut === 'lacIs' ? true : !lactose
      const capOn = !glucose && mut !== 'cap'
      const k = `${repOn ? 'on' : 'off'}-${capOn ? 'cap' : 'nocap'}`
      const why = [
        repOn
          ? (mut === 'lacIs' ? 'The mutant repressor cannot bind allolactose, so it stays on the operator even with lactose.' : 'With no lactose there is no allolactose, so the active repressor sits on the operator.')
          : (mut === 'lacI' || mut === 'lacOc' ? 'The repressor cannot occupy the operator, so the operon is not repressed even without lactose.' : 'Allolactose (from lactose) binds the repressor and pulls it off the operator.'),
        capOn
          ? 'Low glucose means high cAMP, so CAP–cAMP binds near the promoter and boosts RNA polymerase binding.'
          : (mut === 'cap' ? 'CAP cannot bind cAMP, so it never helps RNA polymerase.' : 'Glucose keeps cAMP low, so CAP does not bind.'),
      ].join(' ')
      return {
        prompt: `Lac operon: ${ctx}, with ${lactose ? 'lactose' : 'no lactose'} and ${glucose ? 'glucose' : 'no glucose'} in the medium, and ${LAC_MUT[mut]}. What is the state of the lac operon?`,
        correct: LAC_STATE[k],
        wrongs: Object.keys(LAC_STATE).filter((s) => s !== k).map((s) => LAC_STATE[s]),
        explanation: `${why} Transcription is high only when the repressor is off AND CAP–cAMP is bound; a repressor on the operator blocks transcription even if CAP is bound.`,
      }
    }
    const high = rng.chance(0.5)
    const mut = rng.pick(Object.keys(TRP_MUT))
    const k = mut === 'none' ? (high ? 'T1' : 'T2') : mut === 'trpR' ? 'T2' : high ? 'T3' : 'T2'
    const why = k === 'T1'
      ? 'Tryptophan is the corepressor: it binds and activates the repressor, which then binds the operator.'
      : k === 'T3'
        ? 'Tryptophan activates the repressor, but the mutant operator cannot be bound, so transcription continues.'
        : 'Without tryptophan bound, the trp repressor is inactive and cannot bind the operator, so the genes are transcribed.'
    return {
      prompt: `Trp operon: ${ctx}, with ${high ? 'plenty of tryptophan' : 'very little tryptophan'} available, and ${TRP_MUT[mut]}. What is the state of the trp operon?`,
      correct: TRP_STATE[k],
      wrongs: Object.keys(TRP_STATE).filter((s) => s !== k).map((s) => TRP_STATE[s]),
      explanation: `${why} The trp operon is repressible: the repressor is made inactive and needs tryptophan to switch the genes off, the reverse of the lac repressor.`,
    }
  },
}

// --------------------------------------------------------------------------
// FACT POOLS
// --------------------------------------------------------------------------
const poolReplication = pool({
  id: 'bio6-pool-replication',
  concept: 'dna-replication',
  stem: 'DNA structure and replication',
  truths: [
    'DNA polymerase adds nucleotides only to the 3′ end of a growing strand.',
    'The two strands of a DNA double helix are antiparallel.',
    'Helicase unwinds the double helix by breaking the hydrogen bonds between base pairs.',
    'Primase lays down a short RNA primer that DNA polymerase then extends.',
    'The lagging strand is made discontinuously as Okazaki fragments.',
    'Topoisomerase relieves the strain from overwinding ahead of the replication fork.',
    'A purine always pairs with a pyrimidine, which keeps the double helix a uniform width.',
    'Bacterial chromosomes are usually circular, while eukaryotic chromosomes are linear.',
    'Plasmids are small, circular DNA molecules found in many bacteria, separate from the main chromosome.',
    'Some viruses use RNA rather than DNA as their genetic material.',
  ],
  falses: [
    'DNA polymerase can start a brand-new strand without a primer.',
    'The leading strand is built as a series of Okazaki fragments.',
    'DNA ligase unwinds the double helix at the replication fork.',
    'Both new strands are synthesized continuously in the 3′ → 5′ direction.',
    'Adenine pairs with uracil inside a DNA double helix.',
    'The two strands of DNA run parallel, both 5′ → 3′ in the same direction.',
    'After replication, one daughter helix keeps both original strands and the other has two new strands.',
    'Complementary bases are held together by covalent phosphodiester bonds.',
    'The sugar in the DNA backbone is ribose.',
    'Helicase seals the gaps between Okazaki fragments.',
    'Primase makes a DNA primer that stays in the finished strand.',
  ],
  why: {
    'After replication, one daughter helix keeps both original strands and the other has two new strands.': 'That is the conservative model, which Meselson and Stahl ruled out. Replication is semiconservative: each daughter helix has one old and one new strand.',
    'Complementary bases are held together by covalent phosphodiester bonds.': 'Base pairs are held by hydrogen bonds. Phosphodiester bonds link nucleotides along each strand\'s backbone.',
    'DNA polymerase can start a brand-new strand without a primer.': 'DNA polymerase can only extend an existing 3′ end, which is why primase lays down an RNA primer first.',
  },
})

const poolTranscription = pool({
  id: 'bio6-pool-transcription',
  concept: 'transcription',
  stem: 'transcription and RNA processing',
  truths: [
    'RNA polymerase reads the template strand 3′ → 5′ and builds mRNA 5′ → 3′.',
    'RNA polymerase does not need a primer to begin transcription.',
    'The mRNA sequence matches the coding strand of DNA, with U in place of T.',
    'In eukaryotes, a modified guanine cap is added to the 5′ end of pre-mRNA and a poly-A tail to the 3′ end.',
    'Splicing removes introns and joins exons together.',
    'Alternative splicing lets one gene code for more than one polypeptide.',
    'In eukaryotes, transcription happens in the nucleus and translation happens in the cytoplasm.',
    'In prokaryotes, ribosomes can begin translating an mRNA while it is still being transcribed.',
    'tRNA and rRNA are transcribed from DNA but are not translated into protein.',
    'Transcription starts when RNA polymerase binds at a promoter region of DNA.',
  ],
  falses: [
    'RNA polymerase needs an RNA primer to start transcription.',
    'mRNA is built 3′ → 5′.',
    'The mRNA sequence is identical to the template strand, with U in place of T.',
    'During splicing, exons are cut out and introns are joined together.',
    'The poly-A tail is added to the 5′ end of the mRNA.',
    'Prokaryotic mRNAs are usually spliced to remove many introns before translation.',
    'In eukaryotes, mRNA is translated inside the nucleus before export.',
    'Each gene can make only one protein, because splicing always joins the same exons.',
    'Transcription copies an entire chromosome into one long mRNA.',
    'RNA contains thymine instead of uracil.',
    'RNA polymerase builds the transcript from DNA nucleotides.',
  ],
  why: {
    'The mRNA sequence is identical to the template strand, with U in place of T.': 'The mRNA is complementary to the template strand. It matches the CODING strand (with U for T).',
    'During splicing, exons are cut out and introns are joined together.': 'Reversed: introns are the INtervening sequences that are removed, and exons are EXpressed and stay in.',
  },
})

const poolTranslation = pool({
  id: 'bio6-pool-translation',
  concept: 'translation',
  stem: 'translation and the genetic code',
  truths: [
    'Ribosomes read mRNA codons in the 5′ → 3′ direction, three nucleotides at a time.',
    'AUG codes for methionine and also serves as the start codon.',
    'UAA, UAG, and UGA are stop codons and do not code for an amino acid.',
    'A tRNA anticodon base-pairs with a complementary mRNA codon.',
    'The genetic code is redundant: most amino acids are specified by more than one codon.',
    'The genetic code is nearly universal across living things, which is evidence of common ancestry.',
    'Ribosomal RNA in the ribosome catalyzes the formation of peptide bonds.',
    'When the ribosome reaches a stop codon, a release factor frees the finished polypeptide.',
    'Each tRNA carries a specific amino acid that matches its anticodon.',
  ],
  falses: [
    'Each codon can specify several different amino acids.',
    'Stop codons are read by tRNAs that add one final amino acid.',
    'Ribosomes read mRNA two nucleotides at a time.',
    'A tRNA anticodon has the same sequence as the mRNA codon it reads.',
    'Translation always starts at the very first nucleotide of the mRNA.',
    'Amino acids pair directly with mRNA codons without any tRNA.',
    'Only ribosomes on the rough ER make proteins; free ribosomes are inactive.',
    'Prokaryotes and eukaryotes use completely different genetic codes.',
    'Ribosomes move along the mRNA in the 3′ → 5′ direction.',
    'Every amino acid is coded for by exactly one codon.',
    'Ribosomes are made only of protein and contain no RNA.',
  ],
  why: {
    'Each codon can specify several different amino acids.': 'Mixes up redundancy with ambiguity. Several codons can code for one amino acid, but each codon codes for only one amino acid.',
    'Stop codons are read by tRNAs that add one final amino acid.': 'No tRNA matches a stop codon; a release factor binds there instead.',
  },
})

const poolRegulation = pool({
  id: 'bio6-pool-regulation',
  concept: 'eukaryotic-regulation',
  stem: 'regulation of gene expression',
  truths: [
    'The lac operon is inducible: it is usually off and is switched on when lactose is present.',
    'The trp operon is repressible: tryptophan acts as a corepressor that activates the repressor.',
    'A repressor protein blocks transcription by binding to the operator.',
    'Genes in an operon share one promoter and are transcribed together as one mRNA.',
    'Histone acetylation generally loosens chromatin and makes genes easier to transcribe.',
    'DNA methylation generally reduces transcription of the affected gene.',
    'Transcription factors bind regulatory sequences such as enhancers and promoters to control transcription.',
    'Different cell types in one organism mainly differ because they express different genes, not because they carry different genomes.',
    'Small regulatory RNAs such as miRNAs can block translation of target mRNAs or cause them to be broken down.',
    'Epigenetic changes alter gene expression without changing the DNA sequence and can be passed to daughter cells.',
  ],
  falses: [
    'Lactose itself binds the lac operator to turn the operon on.',
    'Tryptophan inactivates the trp repressor, turning the trp operon on.',
    'Operons are the main way genes are grouped and regulated in human cells.',
    'Histone acetylation packs chromatin more tightly and silences genes.',
    'DNA methylation changes the base sequence of a gene.',
    'Muscle cells and nerve cells from the same person carry different sets of genes.',
    'Repressors increase transcription by recruiting RNA polymerase.',
    'Epigenetic changes are mutations in the DNA base sequence.',
    'A gene that is switched off is permanently deleted from the cell.',
    'miRNAs are translated into small repressor proteins.',
    'Every gene in a cell is transcribed at the same rate all the time.',
    'The lac operon is most active when both glucose and lactose are plentiful.',
  ],
  why: {
    'Muscle cells and nerve cells from the same person carry different sets of genes.': 'They carry the same genome. They differ because different transcription factors switch on different genes (differential gene expression).',
    'The lac operon is most active when both glucose and lactose are plentiful.': 'With glucose present, cAMP is low and CAP does not bind, so expression stays low. It is highest with lactose present and glucose absent.',
    'Tryptophan inactivates the trp repressor, turning the trp operon on.': 'Backwards: tryptophan ACTIVATES the trp repressor, which turns the operon OFF.',
  },
})

const poolMutation = pool({
  id: 'bio6-pool-mutation',
  concept: 'mutations',
  stem: 'mutations and genetic variation',
  truths: [
    'A silent mutation changes a codon but not the amino acid it codes for.',
    'A nonsense mutation turns a codon into a stop codon, usually producing a shortened protein.',
    'Inserting or deleting one or two nucleotides in a coding sequence shifts the reading frame.',
    'Mutations occur randomly; they are not produced because an organism needs them.',
    'Mutations are the original source of new alleles.',
    'A mutation in a cell that makes gametes can be passed to offspring.',
    'Whether a mutation is harmful, neutral, or beneficial can depend on the environment.',
    'Replication errors and mutagens such as UV radiation can cause mutations.',
    'Bacteria can gain genes from other bacteria by transformation, transduction, and conjugation.',
    'Nondisjunction in meiosis can produce gametes with an abnormal number of chromosomes.',
  ],
  falses: [
    'Every mutation changes the structure of the protein.',
    'Mutations appear because an organism needs a new trait.',
    'A frameshift mutation changes only the single amino acid at the mutation site.',
    'Deleting three nucleotides from a coding sequence always causes a frameshift.',
    'A silent mutation changes the amino acid but not the protein\'s function.',
    'A mutation in a skin cell is passed to a person\'s children.',
    'A missense mutation always destroys the protein\'s function.',
    'All mutations are harmful.',
    'A nonsense mutation swaps one amino acid for a different amino acid.',
    'Mutations outside coding regions can never affect gene expression.',
    'Bacteria can gain new genes only through mutation.',
  ],
  why: {
    'Deleting three nucleotides from a coding sequence always causes a frameshift.': 'Three bases is one whole codon, so the reading frame after the deletion is restored; at most one amino acid is lost.',
    'A mutation in a skin cell is passed to a person\'s children.': 'Only germ-line mutations (in cells that make eggs or sperm) can be inherited. Somatic mutations stay in the body.',
    'A nonsense mutation swaps one amino acid for a different amino acid.': 'That describes missense. Nonsense means the codon became a stop codon.',
  },
})

const poolBiotech = pool({
  id: 'bio6-pool-biotech',
  concept: 'biotechnology',
  stem: 'biotechnology',
  truths: [
    'PCR amplifies a target DNA sequence using primers, a heat-stable DNA polymerase, and repeated temperature cycles.',
    'In gel electrophoresis, DNA moves toward the positive electrode because its phosphate groups are negatively charged.',
    'In gel electrophoresis, smaller DNA fragments travel farther than larger ones.',
    'Restriction enzymes cut DNA at specific recognition sequences.',
    'Bacterial transformation is the uptake of foreign DNA, such as a plasmid, by a bacterial cell.',
    'An antibiotic-resistance gene on a plasmid lets researchers select bacteria that took up the plasmid.',
    'DNA sequencing determines the order of nucleotides in a DNA molecule.',
    'Each PCR cycle can roughly double the number of copies of the target sequence.',
    'Two people\'s DNA usually gives different restriction fragment patterns because their sequences differ.',
  ],
  falses: [
    'DNA moves toward the negative electrode in gel electrophoresis.',
    'Larger DNA fragments travel farther through a gel because they carry more charge.',
    'PCR copies an entire genome in a single cycle.',
    'PCR uses RNA polymerase to copy DNA.',
    'Restriction enzymes cut DNA at random locations.',
    'Bacterial transformation means a bacterium mutates into a different species.',
    'Plasmids are linear DNA molecules found only in eukaryotic nuclei.',
    'Gel electrophoresis separates DNA fragments mainly by their base sequence.',
    'PCR needs no primers because the polymerase finds the target sequence by itself.',
    'Fresh DNA polymerase must be added every PCR cycle because heat destroys it.',
    'Each PCR cycle triples the amount of target DNA.',
  ],
  why: {
    'Larger DNA fragments travel farther through a gel because they carry more charge.': 'Charge per length is about the same for all DNA, so size decides speed: small pieces slip through the gel matrix faster.',
    'Fresh DNA polymerase must be added every PCR cycle because heat destroys it.': 'PCR uses a heat-stable polymerase (from a hot-spring microbe) that survives the denaturing step.',
  },
})

// --------------------------------------------------------------------------
// SCENARIOS
// --------------------------------------------------------------------------
const scenEnzyme = scen({
  id: 'bio6-scen-enzyme',
  concept: 'dna-replication',
  prompt: (ctx) => `Which molecule is responsible? ${ctx}`,
  answers: [
    { label: 'Helicase', why: 'Helicase unwinds the double helix by breaking hydrogen bonds between base pairs, opening the replication fork.', contexts: [
      'It separates the two parental strands at the replication fork.',
      'It breaks the hydrogen bonds between base pairs so each strand can serve as a template.',
      'A mutant cell lacking it cannot open its DNA to start replication.',
      'It moves ahead of DNA polymerase, unzipping the helix.',
    ] },
    { label: 'DNA polymerase', why: 'DNA polymerase extends a primer by adding DNA nucleotides to the 3′ end, matching each to the template.', contexts: [
      'It adds DNA nucleotides to the 3′ end of a primer, matching the template strand.',
      'It builds the leading strand continuously toward the replication fork.',
      'It proofreads newly added DNA nucleotides and fixes most mismatches.',
      'In PCR, a heat-stable version of it extends the primers each cycle.',
    ] },
    { label: 'Primase', why: 'Primase makes the short RNA primer that gives DNA polymerase a 3′ end to extend.', contexts: [
      'It lays down a short RNA primer so DNA synthesis can begin.',
      'It must act again at the start of every Okazaki fragment.',
      'A mutant cell without it has DNA polymerase present but cannot start any new DNA strand.',
      'It makes a short stretch of RNA at the replication fork, not a full transcript.',
    ] },
    { label: 'DNA ligase', why: 'Ligase forms the phosphodiester bond that seals nicks in the sugar-phosphate backbone, such as between Okazaki fragments.', contexts: [
      'It seals the nicks between Okazaki fragments on the lagging strand.',
      'It forms the final phosphodiester bond that joins two DNA fragments into one strand.',
      'In cloning, it joins a gene into a cut plasmid.',
      'Without it, the lagging strand stays as many short, separate pieces.',
    ] },
    { label: 'Topoisomerase', why: 'Topoisomerase cuts and rejoins DNA to relieve the supercoiling that builds up ahead of the fork.', contexts: [
      'It relieves the twisting strain that builds up ahead of the replication fork.',
      'It breaks and rejoins DNA strands to prevent overwinding as the helix is unzipped.',
      'A drug that blocks it causes DNA ahead of the fork to become tightly supercoiled.',
      'It works ahead of helicase to keep the DNA from tangling.',
    ] },
    { label: 'RNA polymerase', why: 'RNA polymerase binds a promoter and transcribes a gene into RNA, building it 5′ → 3′ without a primer.', contexts: [
      'It binds a promoter and builds an mRNA copy of a gene.',
      'It transcribes a gene 5′ → 3′ without needing a primer.',
      'In the lac operon, the repressor blocks it from moving through the genes.',
      'Transcription factors help it bind the promoter of a eukaryotic gene.',
    ] },
    { label: 'Spliceosome', why: 'The spliceosome (snRNPs plus proteins) cuts introns out of pre-mRNA and joins exons together.', contexts: [
      'It removes introns from pre-mRNA in the nucleus.',
      'It joins exons together; using different exons gives alternative splicing.',
      'It is built from small nuclear RNAs and proteins and edits pre-mRNA before export.',
      'A mutation in one of its RNAs leaves introns stuck in mature mRNA.',
    ] },
    { label: 'Ribosome', why: 'The ribosome reads mRNA codons and uses rRNA to catalyze peptide bonds between amino acids brought by tRNAs.', contexts: [
      'It reads mRNA codons and links amino acids into a polypeptide.',
      'Its rRNA catalyzes peptide bond formation.',
      'It has sites where tRNAs bind as the polypeptide grows.',
      'An antibiotic that binds it in bacteria stops protein synthesis.',
    ] },
  ],
})

const scenTech = scen({
  id: 'bio6-scen-tech',
  concept: 'biotechnology',
  prompt: (ctx) => `Which technique fits best? ${ctx}`,
  answers: [
    { label: 'PCR (polymerase chain reaction)', why: 'PCR makes millions of copies of a specific DNA sequence from a tiny starting sample.', contexts: [
      'Investigators have a few cells from a crime scene and need millions of copies of one DNA region to analyze.',
      'A clinic wants to amplify a short viral sequence from a swab so it can be detected.',
      'Researchers copy one gene again and again by cycling between hot and cooler temperatures with primers.',
      'A conservation team amplifies a mitochondrial DNA segment from a single salmon scale.',
    ] },
    { label: 'Gel electrophoresis', why: 'Electrophoresis separates DNA fragments by size in an electric field, producing bands that can be compared.', contexts: [
      'A lab separates DNA fragments by size to compare band patterns from two suspects.',
      'A student checks whether a restriction digest gave pieces of the expected sizes.',
      'DNA samples are loaded into wells and pulled through agarose toward the positive electrode.',
      'Researchers compare a sample\'s fragments to a DNA ladder of known sizes.',
    ] },
    { label: 'Bacterial transformation', why: 'Transformation is bacteria taking up foreign DNA such as a plasmid, which can then be expressed.', contexts: [
      'E. coli takes up a plasmid carrying the human insulin gene and begins making insulin.',
      'Bacteria exposed to a plasmid with an ampicillin-resistance gene are grown on ampicillin plates to find the ones that took it up.',
      'Heat shock helps bacterial cells absorb a plasmid carrying a glowing protein gene.',
      'Harmless bacteria pick up DNA released from dead disease-causing bacteria and gain a new trait.',
    ] },
    { label: 'DNA sequencing', why: 'Sequencing reads the exact order of nucleotides, so it can locate a single changed base.', contexts: [
      'A genetic counselor needs the exact order of bases in a gene to find a single-base change.',
      'Researchers read the nucleotide order of a new virus\'s genome to compare it with known strains.',
      'Biologists determine the base-by-base sequence of a gene to build a phylogenetic tree.',
      'A lab confirms that a cloned gene contains no errors by reading every base.',
    ] },
    { label: 'Restriction enzyme digestion', why: 'Restriction enzymes cut DNA at specific recognition sequences, the first step in cloning or fragment analysis.', contexts: [
      'A plasmid is opened at one specific recognition site so a gene can be inserted.',
      'Enzymes from bacteria cut a DNA sample wherever the sequence GAATTC appears.',
      'A researcher cuts both a gene and a plasmid with the same enzyme so their ends match.',
      'DNA is chopped at specific sequences before fragment sizes are compared.',
    ] },
  ],
})

const scenLevel = scen({
  id: 'bio6-scen-level',
  concept: 'eukaryotic-regulation',
  prompt: (ctx) => `Which level of gene regulation is at work? ${ctx}`,
  answers: [
    { label: 'Chromatin modification (histone acetylation or DNA methylation)', why: 'Changing how tightly DNA is packed around histones, or methylating DNA, controls whether RNA polymerase can reach a gene at all.', contexts: [
      'Acetyl groups added to histones loosen the chromatin, and nearby genes become more active.',
      'Methyl groups added to a gene\'s promoter DNA keep that gene silent in liver cells.',
      'Tightly packed heterochromatin keeps a region of a chromosome from being transcribed.',
      'Identical twins develop different patterns of DNA methylation as they age, and some of their genes are expressed differently.',
    ] },
    { label: 'Transcription factors at enhancers and promoters', why: 'Specific transcription factors bind enhancers or promoters and recruit or block RNA polymerase, deciding which genes each cell type transcribes.', contexts: [
      'A protein made only in muscle precursor cells binds an enhancer and switches on muscle genes.',
      'A steroid hormone enters the cell, binds a receptor, and the complex binds DNA to start transcription of target genes.',
      'Activator proteins bound to a distant enhancer loop the DNA to help RNA polymerase bind the promoter.',
      'Different combinations of regulatory proteins turn on different genes in skin cells and nerve cells.',
    ] },
    { label: 'Alternative RNA splicing', why: 'Alternative splicing joins different combinations of exons from the same pre-mRNA, giving different proteins from one gene.', contexts: [
      'The same pre-mRNA keeps exon 4 in thyroid cells but skips it in nerve cells, giving two different proteins.',
      'One gene produces several related proteins depending on which exons are kept.',
      'A cell decides which exons to join after transcription but before the mRNA leaves the nucleus.',
      'Two tissues make different versions of a protein even though they transcribe the same gene.',
    ] },
    { label: 'Small regulatory RNA (miRNA / RNA interference)', why: 'miRNAs and siRNAs base-pair with target mRNAs and block translation or trigger their breakdown, after transcription is done.', contexts: [
      'A short RNA base-pairs with a target mRNA, and the mRNA is broken down before it can be translated.',
      'A microRNA binds the 3′ end region of an mRNA and blocks its translation.',
      'Researchers add a short double-stranded RNA matching a gene, and that gene\'s protein disappears even though transcription continues.',
      'Noncoding RNAs lower the amount of a protein without changing the DNA or the rate of transcription.',
    ] },
    { label: 'Operon repressor at the operator', why: 'In bacteria, a repressor binding the operator blocks RNA polymerase from transcribing a cluster of genes under one promoter.', contexts: [
      'In E. coli, a protein binds a DNA sequence between the promoter and three linked genes, blocking all three.',
      'Bacteria stop making the enzymes for a nutrient they do not need when a regulatory protein binds next to the promoter.',
      'When tryptophan is plentiful, a bacterial repressor binds DNA and shuts down the tryptophan genes.',
      'A bacterial inducer binds a repressor and releases it from the DNA, turning on a cluster of genes.',
    ] },
  ],
})

export default {
  unitId: 'bio-6',
  generators: [
    transcribe, translate, mutation, gel, chargaff, operon,
    poolReplication, poolTranscription, poolTranslation, poolRegulation, poolMutation, poolBiotech,
    scenEnzyme, scenTech, scenLevel,
  ],
}

// Shared with the Red Zone free-response templates (src/gen/frq/bio.js).
export { TABLE as CODON_TABLE, SENSE as SENSE_CODONS, STOPS as STOP_CODONS }
