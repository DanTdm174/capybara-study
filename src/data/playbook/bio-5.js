// bio-5 · Heredity — concept chapter.
// Locus: The Draft Room. Boss: The Crossing-Over Kraken.
export default {
  unitId: 'bio-5',
  hook: 'THE DRAFT ROOM HAS NO WINDOWS. The Crossing-Over Kraken is shuffling two decks of draft cards and dealing four half-decks that never match. READ THE PAYTABLE: every child is a fresh deal, the odds never remember the last hand, and you are about to out-count a kraken.',
  bigIdea: 'Meiosis and fertilization pass one set of chromosomes from each parent while shuffling alleles through crossing over, independent assortment, and random fertilization; the resulting patterns of inheritance (Mendelian, linked, sex-linked, extranuclear, environmentally shaped, or chromosomally abnormal) can be predicted with probability and tested with chi-square.',
  concepts: [
    {
      id: 'meiosis',
      title: 'Meiosis: Two Deals, Half a Deck',
      core:
        'Meiosis makes haploid gametes from a diploid cell through one round of DNA replication followed by two divisions. In meiosis I, homologous chromosomes (one from each parent, same genes, possibly different alleles) pair up in prophase I (synapsis) and cross over, line up as pairs in metaphase I, and separate in anaphase I. Each daughter cell is now haploid (n), but each chromosome still has two sister chromatids. Meiosis II works like mitosis in a haploid cell: sister chromatids line up singly and separate in anaphase II, giving four haploid cells that are usually all genetically different. There is no DNA replication between meiosis I and II. Fertilization of two n gametes restores 2n. Counting by centromeres with G1 DNA = 1×: metaphase I = 2n and 2×, after meiosis I = n and 1×, each gamete = n and ½×. Mitosis, by contrast, keeps the chromosome number and makes identical cells.',
      keyTerms: [
        ['homologous chromosomes', 'a maternal and paternal chromosome carrying the same genes in the same order'],
        ['synapsis', 'the pairing of homologs in prophase I'],
        ['tetrad (bivalent)', 'a pair of replicated homologs, four chromatids in all'],
        ['haploid (n) / diploid (2n)', 'one set of chromosomes / two sets'],
        ['reduction division', 'meiosis I, where homolog separation halves the chromosome number'],
      ],
      casino: {
        analogy:
          'Treat meiosis as a two-round deal. Round one (meiosis I) splits each matched pair of decks so every table gets one deck of each type, which is where the count is halved. Round two (meiosis II) splits each double-printed card into two single cards. Four hands result, each half the size of the starting stack, and the RTP sheet for this game says the hands are almost never identical.',
        breaks:
          'Breaks: a dealer shuffles one deck of unrelated cards, but chromosomes come in matched pairs and the split is pair by pair. Genes close together on one chromosome also tend to travel together instead of shuffling freely.',
      },
      hawks: {
        analogy:
          'Every offspring is a two-team draft: each parent sends exactly one pick for every chromosome slot. In meiosis I the front office splits each matched pair of prospects (homologs) between two war rooms; in meiosis II each war room splits its duplicated cards, giving four draft boards with half the roster each.',
        breaks:
          'Breaks: a front office picks on purpose. Which homolog goes to which pole is pure chance, with no scouting or strategy.',
      },
      table: {
        caption: 'Mitosis vs. meiosis payout sheet',
        cols: ['Feature', 'Mitosis', 'Meiosis'],
        rows: [
          ['Divisions', '1', '2'],
          ['Synapsis and crossing over', 'No', 'Yes (prophase I)'],
          ['What lines up at metaphase', 'Single chromosomes', 'Pairs (MI), then single chromosomes (MII)'],
          ['Daughter cells', '2, diploid, identical', '4, haploid, genetically different'],
          ['Role', 'Growth, repair, asexual reproduction', 'Gametes for sexual reproduction'],
        ],
      },
      mnemonic:
        '"Homologs Halve, Sisters Split": meiosis I separates Homologs and Halves the number; meiosis II Splits Sisters. Also "PMAT twice, but only one S."',
      palace:
        'In the Draft Room, the Kraken slaps two matching card decks (homologs) face to face, zips them together with a loud ZZZIP (synapsis), then rips the pairs apart onto two tables (meiosis I). It then tears each double-printed card down the middle (meiosis II) and leaves four small, ink-smelling stacks on the whiteboard ledge.',
      apply: [
        'Ask what separates: homologs (meiosis I) or sister chromatids (meiosis II, and mitosis).',
        'Count chromosomes by centromeres and DNA separately at each stage.',
        'Identify stages from images: pairs at the plate = metaphase I; single chromosomes in a cell with no homologs = metaphase II.',
        'Contrast with mitosis whenever a question asks about identical vs. different cells.',
      ],
      traps: [
        'Thinking meiosis II is the reduction division. The halving happens in meiosis I.',
        'Confusing homologs (from different parents) with sister chromatids (identical copies).',
        'Adding a second S phase between meiosis I and II.',
      ],
    },
    {
      id: 'genetic-variation',
      title: 'The Shuffle: Sources of Variation',
      core:
        'Sexual reproduction produces genetically varied offspring in three ways. Crossing over in prophase I swaps segments between nonsister chromatids of homologs, creating recombinant chromosomes with new allele combinations. Independent assortment in metaphase I lets each homologous pair orient randomly, so ignoring crossing over a cell can make 2ⁿ chromosome combinations, where n is the haploid number (2²³, about 8.4 million, in humans). Random fertilization means any of those sperm can fuse with any egg, giving 2ⁿ × 2ⁿ zygote combinations before crossing over is even counted. These processes reshuffle existing alleles; mutation is the original source of new alleles. The variation produced is the raw material for natural selection, which is why sexual reproduction matters for evolution.',
      keyTerms: [
        ['crossing over', 'exchange of segments between nonsister chromatids of homologs'],
        ['chiasma', 'the visible crossover point between homologs'],
        ['independent assortment', 'random orientation of each homologous pair at metaphase I'],
        ['random fertilization', 'any sperm can fuse with any egg'],
        ['recombinant chromosome', 'a chromosome carrying a new combination of alleles after crossing over'],
      ],
      casino: {
        analogy:
          'Read it like a combination table: say a card game has n slots, and each slot can show one of 2 cards. The number of possible hands is 2 × 2 × … = 2ⁿ, not 2 + 2 + … . Two players each drawing such a hand gives 2ⁿ × 2ⁿ possible matchups, and crossing over is like cutting cards and taping halves together, which adds still more hands.',
        breaks:
          'Breaks: dealt cards are random symbols, but independent assortment only applies to genes on different chromosomes (or far apart). Genes close together on one chromosome are dealt as a block.',
      },
      hawks: {
        analogy:
          'Picture each of the 23 chromosome pairs as a coin-flip at the draft: which parent\'s copy goes into the gamete. 23 independent flips give 2²³ possible draft classes, and two parents drafting independently multiply those possibilities again.',
        breaks:
          'Breaks: a draft runs once a year with a known board. Meiosis runs constantly, and crossing over splices pieces of two prospects into one new player, which no draft can do.',
      },
      table: {
        caption: 'Variation multiplier sheet',
        cols: ['Source', 'When', 'Multiplier'],
        rows: [
          ['Independent assortment', 'Metaphase I', '2ⁿ gamete combinations (n = haploid number)'],
          ['Random fertilization', 'Fertilization', '2ⁿ × 2ⁿ zygote combinations'],
          ['Crossing over', 'Prophase I', 'Even more, via new recombinant chromosomes'],
          ['Mutation', 'Any time DNA is copied or damaged', 'Brand-new alleles'],
        ],
      },
      mnemonic:
        '"CIR: Cross, Independent, Random": Crossing over (prophase I), Independent assortment (metaphase I), Random fertilization. "Two to the n, not two times n."',
      palace:
        'The Kraken\'s arms tear matching cards in half and tape the halves together the wrong way round (crossing over), with the sticky smell of tape. Eight more arms flip coins at the same time over a pile of 2ⁿ glowing hands (independent assortment), and a slot machine in the corner randomly pairs one sperm card with one egg card (random fertilization).',
      apply: [
        'For combination counts, use 2ⁿ with the haploid number, ignoring crossing over unless told otherwise.',
        'For zygotes from two parents, multiply: 2ⁿ × 2ⁿ.',
        'Name the meiotic stage tied to each source: crossing over in prophase I, independent assortment in metaphase I.',
        'In evolution-linked FRQs, connect variation from meiosis to natural selection.',
      ],
      traps: [
        'Using 2n (multiplication) instead of 2ⁿ (exponent).',
        'Using the diploid number as the exponent.',
        'Saying crossing over happens between sister chromatids.',
        'Claiming meiosis creates new alleles; it reshuffles existing ones.',
      ],
    },
    {
      id: 'mendelian-probability',
      title: 'Mendel and the Odds',
      core:
        'The law of segregation says the two alleles of a gene separate into different gametes, so each gamete carries one; physically, this reflects homologous chromosomes separating during meiosis. The law of independent assortment says genes on different chromosomes sort into gametes independently. With complete dominance, Aa × Aa gives 1 AA : 2 Aa : 1 aa genotypes and a 3 : 1 phenotype ratio; a test cross (unknown × aa) reveals the genotype of a dominant-phenotype individual; AaBb × AaBb with unlinked genes gives 9 : 3 : 3 : 1. For multi-gene problems, solve each gene separately and multiply (product rule for independent events that must all happen). Use the sum rule to add probabilities of mutually exclusive outcomes, such as the two orders in which exactly one of two children is affected. For "at least one," use 1 − P(none). Conditional information changes the sample space: among unaffected children of two carriers, 2/3 are carriers. Each child is an independent event, so earlier children never change the odds for the next.',
      keyTerms: [
        ['law of segregation', 'the two alleles of a gene separate into different gametes'],
        ['law of independent assortment', 'genes on different chromosomes sort into gametes independently'],
        ['test cross', 'crossing a dominant-phenotype individual with a homozygous recessive'],
        ['product rule', 'P(A and B) = P(A) × P(B) for independent events'],
        ['sum rule', 'P(A or B) = P(A) + P(B) for mutually exclusive events'],
        ['genotype / phenotype', 'allele combination / observable trait'],
      ],
      casino: {
        analogy:
          'This is an RTP table you can actually compute. Aa × Aa is like a slot with four equally likely stops: 1 AA, 2 Aa, 1 aa, so P(aa) = 1/4 on every pull. Two independent pulls both landing aa is 1/4 × 1/4 = 1/16 (product rule), and landing aa on either of two exclusive outcomes is a sum. Three aa children in a row does not make the fourth "due" for AA: the next pull is still exactly 1/4.',
        breaks:
          'Breaks: a slot\'s RTP is set by the house to keep an edge. Mendelian ratios come from meiosis and random fertilization, with no house edge and nothing paid out. The odds are just the biology.',
      },
      hawks: {
        analogy:
          'Each parent sends one pick per gene to the two-team draft. For each gene it is like a coin-toss call with known odds; when a question asks about several genes at once, you multiply the odds for each call, just as you would multiply independent coin tosses at kickoff.',
        breaks:
          'Breaks: real coin tosses are 50/50, but gene odds depend on the parents\' genotypes (Aa × aa gives 1/2, Aa × Aa gives 1/4 for aa). Also, unlike a draft, nothing about the next child is affected by the last one.',
      },
      table: {
        caption: 'Single-gene paytable (complete dominance)',
        cols: ['Cross', 'P(AA)', 'P(Aa)', 'P(aa)', 'P(dominant phenotype)'],
        rows: [
          ['AA × AA', '1', '0', '0', '1'],
          ['AA × Aa', '1/2', '1/2', '0', '1'],
          ['AA × aa', '0', '1', '0', '1'],
          ['Aa × Aa', '1/4', '1/2', '1/4', '3/4'],
          ['Aa × aa', '0', '1/2', '1/2', '1/2'],
          ['aa × aa', '0', '0', '1', '0'],
        ],
      },
      mnemonic:
        '"AND = times, OR = plus, AT LEAST = one minus NONE." For Aa × Aa remember "1-2-1 / 3-1": genotypes 1:2:1, phenotypes 3:1.',
      palace:
        'On the Draft Room whiteboard, a 4-box Punnett grid of two-letter combos drips with Kraken ink. One tentacle holds a giant × sign stamped "AND", another a + sign stamped "OR". A pair of fuzzy dice reading 1/4 keep rolling and landing on the same odds every throw, no matter what the last roll was.',
      apply: [
        'Write each parent\'s genotype and split the problem gene by gene.',
        'Find each gene\'s probability from a 2×2 Punnett square or the paytable.',
        'Multiply across genes (AND), add mutually exclusive outcomes (OR), and use 1 − P(none) for "at least one."',
        'Check for given information that shrinks the sample space (for example, "the child is unaffected").',
        'Reduce fractions and sanity-check: probabilities must stay between 0 and 1.',
      ],
      traps: [
        'Thinking earlier children change the odds for the next child (gambler\'s fallacy).',
        'Forgetting Aa can form two ways (1/2, not 1/4) in Aa × Aa.',
        'Adding probabilities when both events must happen.',
        'Answering 1/2 instead of 2/3 for "an unaffected child of two carriers is a carrier."',
      ],
    },
    {
      id: 'non-mendelian',
      title: 'Off-Script Inheritance',
      core:
        'Many traits do not follow simple dominant/recessive ratios. In incomplete dominance the heterozygote is intermediate (red × white snapdragons give pink, and F2 is 1 : 2 : 1). In codominance both alleles show fully (roan cattle; Iᴬ and Iᴮ in ABO blood type, which also has multiple alleles). Polygenic traits such as height and skin color vary continuously because many genes add small effects. Epistasis is one gene masking or modifying another (ee Labradors are yellow regardless of the B gene, giving 9 : 3 : 4). Pleiotropy is one gene affecting many traits (cystic fibrosis, sickle cell). Sex-linked genes on the X chromosome show different patterns in males and females: a son gets his X from his mother, so X-linked recessive traits are more common in males. Genes close together on the same chromosome are linked and do not assort independently. Mitochondrial and chloroplast genes are inherited through the egg cytoplasm, so they follow the mother and not Mendelian ratios.',
      keyTerms: [
        ['incomplete dominance', 'heterozygote has an intermediate phenotype'],
        ['codominance', 'both alleles fully expressed in the heterozygote'],
        ['epistasis', 'one gene masks or modifies another gene\'s effect'],
        ['pleiotropy', 'one gene affects multiple traits'],
        ['polygenic trait', 'a trait controlled by many genes, showing continuous variation'],
        ['X-linked', 'a gene on the X chromosome; males are hemizygous'],
      ],
      casino: {
        analogy:
          'Mendel\'s 3 : 1 is the standard paytable; non-Mendelian patterns are alternate paytables for the same reels. In an X-linked game, the son\'s single X comes only from the mother\'s reel, so "given a son, P(affected)" reads straight off her reel, while "the next child is an affected son" also multiplies by the 1/2 chance of a son. Read which question is being asked before you pay out.',
        breaks:
          'Breaks: a casino can swap paytables whenever it wants, but these patterns are fixed by where the genes are and how their products interact. And the sex of each child is another independent 1/2 event, never "balanced out" by earlier children.',
      },
      hawks: {
        analogy:
          'Incomplete dominance is a hybrid uniform blending home and away colors; codominance is a jersey with both colors in separate stripes. Pleiotropy is one injured star affecting the passing game, the run game, and special teams. Epistasis is a coach\'s decision to bench a player, which makes that player\'s talent irrelevant.',
        breaks:
          'Breaks: uniforms are designed on purpose. Incomplete dominance is not true blending of alleles, because the original alleles come back out unchanged in the next generation.',
      },
      table: {
        caption: 'Off-script paytable',
        cols: ['Pattern', 'Signature', 'Example'],
        rows: [
          ['Incomplete dominance', 'Intermediate heterozygote; F2 1:2:1', 'Pink snapdragons'],
          ['Codominance', 'Both phenotypes visible', 'Roan cattle, AB blood'],
          ['Polygenic', 'Continuous bell-shaped variation', 'Height, skin color'],
          ['Epistasis', 'Modified ratios such as 9:3:4', 'Labrador coat color'],
          ['Pleiotropy', 'One gene, many effects', 'Cystic fibrosis'],
          ['X-linked recessive', 'Mostly males; passed through carrier mothers', 'Hemophilia, color blindness'],
          ['Extranuclear', 'Follows the mother to all offspring', 'Mitochondrial disorders, leaf variegation'],
        ],
      },
      mnemonic:
        '"Pink Is Incomplete, Spots are Co": blending look = incomplete, both visible = codominant. "Epi sits ON TOP": epistasis is one gene over another; "Pleio = PLENTY of effects."',
      palace:
        'In the Draft Room, a pink snapdragon and a red-and-white roan calf sit at the table (incomplete vs. codominance). The Kraken holds an X card in one tentacle and hands it only to a son from the mother\'s deck, while a glowing mitochondrion rides on the mother\'s shoulder into every child\'s stack. Over everything, a giant "ee" card lies on top of the B deck, hiding it (epistasis).',
      apply: [
        'Classify the pattern from the ratio or description first.',
        'For X-linked crosses, write X and Y alleles explicitly (XᴴXʰ × XᴴY) and split sons and daughters.',
        'Separate "given a son, P(affected)" from "P(affected son)"; the second multiplies by 1/2.',
        'For extranuclear traits, follow the mother; for linkage, expect too few recombinants.',
      ],
      traps: [
        'Calling codominance intermediate.',
        'Swapping epistasis (gene masks gene) and pleiotropy (gene affects many traits).',
        'Letting a father pass an X-linked allele to his son.',
        'Treating incomplete dominance as permanent blending.',
      ],
    },
    {
      id: 'linkage-mapping',
      title: 'Linkage and Gene Maps',
      core:
        'Genes on the same chromosome are linked: they tend to be inherited together unless crossing over separates them. In a dihybrid test cross with linked genes, most offspring show the parental combinations, and the few recombinants come from crossing over. Recombination frequency = (recombinant offspring ÷ total offspring) × 100, and 1% recombination is defined as 1 map unit (centimorgan). The farther apart two genes are, the more likely a crossover falls between them, so frequency tracks distance; unlinked genes give about 50% recombinants, so frequencies cannot exceed about 50%. To order three genes, the pair with the largest frequency is farthest apart and the remaining gene lies between them; the outer distance is about the sum of the two inner distances (slightly less when double crossovers go undetected). Which classes count as recombinant depends on how the alleles were arranged in the dihybrid parent (AB/ab vs. Ab/aB).',
      keyTerms: [
        ['linked genes', 'genes close together on the same chromosome'],
        ['parental type', 'offspring with the same allele combination as a parent chromosome'],
        ['recombinant', 'offspring with a new allele combination produced by crossing over'],
        ['recombination frequency', 'recombinants ÷ total offspring × 100'],
        ['map unit (centimorgan)', '1% recombination frequency'],
      ],
      casino: {
        analogy:
          'Treat a crossover like an independent random event along a chromosome: say each stretch of track has a small chance of a "cut." Two genes far apart have more track between them, so a cut between them is more likely. Recombination frequency is the observed hit rate, and over many offspring it estimates the distance, the same way a long-run hit rate estimates a game\'s true odds.',
        breaks:
          'Breaks: the estimate tops out near 50%, because when genes are far apart, multiple crossovers make them look unlinked. Crossover rates also vary along real chromosomes, so map units are not exact physical distances.',
      },
      hawks: {
        analogy:
          'Linked genes are two teammates who always ride the same bus to the stadium. They arrive together unless the roster gets split at a stop (crossover), and teammates sitting at opposite ends of a long bus are the most likely to end up separated.',
        breaks:
          'Breaks: a bus split is someone\'s decision. Crossing over is a random molecular event during prophase I, and there is no "seat chart" that fixes who gets split.',
      },
      table: {
        caption: 'Map distance worksheet',
        cols: ['Step', 'Rule'],
        rows: [
          ['Find recombinants', 'The two classes that differ from the dihybrid parent\'s arrangement (usually the two smallest)'],
          ['Compute frequency', '(recombinants ÷ total) × 100'],
          ['Convert', '1% = 1 map unit'],
          ['Check linkage', 'Well under 50% = linked; about 50% = assorting independently'],
          ['Order three genes', 'Largest distance = outer pair; the third gene is in the middle'],
        ],
      },
      mnemonic:
        '"Few are new": the few (small) classes are the new combinations, the recombinants. "Biggest gap = the ends."',
      palace:
        'In the Draft Room, the Kraken stretches a measuring tape across the whiteboard. Every time two cards it taped together the "wrong way round" fall out of the deck (recombinants), it stamps one inch per 1%. The two cards farthest apart on the tape are pinned at the ends with a loud thunk, and the third gene card hangs in the middle.',
      apply: [
        'Identify parental classes from the dihybrid\'s arrangement; recombinants are the other two.',
        'Divide recombinants by the TOTAL, multiply by 100, and call it map units.',
        'For three genes, find the largest frequency; those two genes are the ends.',
        'If the frequency is about 50%, say the genes assort independently (unlinked or very far apart).',
      ],
      traps: [
        'Dividing by the parental count instead of the total.',
        'Counting parental classes as recombinants.',
        'Assuming a frequency above 50% is possible.',
        'Putting a gene from the largest-distance pair in the middle.',
      ],
    },
    {
      id: 'chi-square',
      title: 'Chi-Square: Is the Deviation Just Chance?',
      core:
        'Chi-square (χ²) goodness-of-fit tests whether observed offspring counts fit an expected ratio. The null hypothesis is that the data fit the predicted ratio and any deviation is due to chance. Compute expected counts by multiplying the total by each class\'s fraction of the ratio, then χ² = Σ (O − E)² / E over all classes. Degrees of freedom = number of classes − 1. Compare χ² to the critical value at p = 0.05: df 1 = 3.84, df 2 = 5.99, df 3 = 7.81, df 4 = 9.49. If χ² is greater than the critical value, reject the null: the deviation is too large to explain by chance, so another factor (such as linkage, lethality, or epistasis) may be acting. If χ² is smaller, fail to reject the null; this does not prove the hypothesis, it only means chance can explain the deviation.',
      keyTerms: [
        ['null hypothesis', 'the data fit the expected ratio; deviations are due to chance'],
        ['expected count (E)', 'total × predicted fraction for that class'],
        ['degrees of freedom', 'number of classes − 1'],
        ['critical value', 'the χ² cutoff at p = 0.05 for the given df'],
        ['fail to reject', 'chance can explain the deviation; not proof the hypothesis is true'],
      ],
      casino: {
        analogy:
          'Chi-square is the audit a regulator runs on a game\'s RTP sheet. Say a machine claims 3 : 1 outcomes; over many pulls you count what really happened, compute χ², and compare to the critical value. A small χ² means the counts are consistent with the posted odds; a big χ² means the machine probably does not run the paytable it claims.',
        breaks:
          'Breaks: a regulator suspects tampering, but in genetics a big χ² points to biology (linked genes, lethal alleles, epistasis), not cheating. And passing the audit never proves the posted odds are exactly right.',
      },
      hawks: {
        analogy:
          'Say a scouting report predicts a team calls 3 runs for every 1 pass. You chart a game and get 70 runs and 30 passes. Chi-square asks whether that gap from the predicted 75 : 25 is ordinary game-to-game noise or a sign the report is wrong.',
        breaks:
          'Breaks: football plays are called on purpose and are not independent identical trials. Offspring are independent outcomes of meiosis and fertilization, which is what makes the test valid in genetics.',
      },
      table: {
        caption: 'Critical values (p = 0.05)',
        cols: ['df', 'Classes', 'Critical χ²'],
        rows: [
          ['1', '2 (e.g., 3:1, 1:1)', '3.84'],
          ['2', '3 (e.g., 1:2:1, 9:3:4)', '5.99'],
          ['3', '4 (e.g., 9:3:3:1, 1:1:1:1)', '7.81'],
          ['4', '5 (e.g., 1:4:6:4:1)', '9.49'],
        ],
      },
      mnemonic:
        '"O minus E, squared, over E; classes minus one for df." "Big chi, say bye (reject); small chi, stay (fail to reject)."',
      palace:
        'On the Draft Room wall hangs a giant lit-up critical-value scoreboard reading 3.84, 5.99, 7.81, 9.49. The Kraken subtracts expected cards from observed cards, squares each pile into a cube with a crunch, divides by the expected pile, and slams the total against the scoreboard: if it is bigger, a buzzer screams REJECT.',
      apply: [
        'State the null hypothesis: the offspring fit the expected ratio.',
        'Compute expected counts from the total and the ratio.',
        'Compute Σ (O − E)² / E, showing each class.',
        'df = classes − 1; compare with the critical value at p = 0.05.',
        'Conclude with "reject" or "fail to reject" and interpret in biological terms.',
      ],
      traps: [
        'Dividing by observed instead of expected.',
        'Using the number of classes as df.',
        'Saying "accept" or "prove" the null hypothesis.',
        'Forgetting to square deviations, which makes them cancel.',
      ],
    },
    {
      id: 'pedigrees-chromosomes',
      title: 'Pedigrees and Chromosome Errors',
      core:
        'Pedigrees trace a trait through a family. Two unaffected parents with an affected child means the trait is recessive (both are carriers); two affected parents with an unaffected child means it is dominant. If an unaffected father has an affected daughter, the trait cannot be X-linked recessive. X-linked recessive traits appear mostly in males and pass from affected men through carrier daughters to grandsons; X-linked dominant traits pass from an affected father to all daughters and no sons; mitochondrial traits pass from a mother to all her children. Chromosome-level errors come from nondisjunction, the failure of homologs (meiosis I) or sister chromatids (meiosis II) to separate. Nondisjunction in meiosis I makes all four gametes abnormal (two n + 1, two n − 1); in one cell in meiosis II it makes two abnormal (one n + 1, one n − 1) and two normal. Fertilization by a normal gamete then gives trisomy (2n + 1) or monosomy (2n − 1): for example, trisomy 21 (Down syndrome), XXY (Klinefelter), and XO (Turner). Karyotypes reveal these aneuploidies.',
      keyTerms: [
        ['pedigree', 'a family chart showing who has a trait'],
        ['carrier', 'a heterozygote for a recessive allele who does not show the trait'],
        ['nondisjunction', 'chromosomes or chromatids failing to separate'],
        ['aneuploidy', 'an abnormal number of one or a few chromosomes (e.g., 2n + 1)'],
        ['trisomy / monosomy', 'three copies / one copy of a chromosome'],
        ['karyotype', 'an ordered picture of an individual\'s chromosomes'],
      ],
      casino: {
        analogy:
          'A pedigree is a hand history: you read past deals to infer the rules of the game (dominant or recessive, autosomal or X-linked), not to predict the next card from the last. Nondisjunction is a misdeal where both cards of a pair land in one hand: that hand plays with an extra card, the other is short one, and a meiosis I misdeal fouls all four hands.',
        breaks:
          'Breaks: reading a hand history to find the rules is fine, but the family\'s past children never change the odds for the next child. A misdeal can be redealt; an aneuploid zygote cannot be fixed.',
      },
      hawks: {
        analogy:
          'Reading a pedigree is like watching film to figure out a team\'s scheme: "every time the father has it, all his daughters do" is a tell, the same way a formation tips a play. Nondisjunction is a roster error where one squad takes the field with 12 and another with 10.',
        breaks:
          'Breaks: a coach chooses a scheme. Inheritance patterns follow from where the gene sits (autosome, X, Y, mitochondria) and how alleles interact, with no strategy.',
      },
      table: {
        caption: 'Pedigree tells',
        cols: ['Pattern', 'Tell'],
        rows: [
          ['Autosomal recessive', 'Unaffected parents with an affected child; skips generations; both sexes'],
          ['Autosomal dominant', 'Affected parents with an unaffected child; every affected person has an affected parent'],
          ['X-linked recessive', 'Mostly males; affected man → carrier daughters → affected grandsons'],
          ['X-linked dominant', 'Affected father → all daughters, no sons'],
          ['Mitochondrial', 'Affected mother → all children; affected father → none'],
          ['Y-linked', 'Father → every son; no females'],
        ],
      },
      mnemonic:
        '"Two healthy make a sick kid? Recessive hid. Two sick make a healthy kid? Dominant did." For nondisjunction: "Error in ONE, ALL are done; error in TWO, HALF are through."',
      palace:
        'On the Draft Room table, a family tree of draft cards is laid out with shaded and open squares and circles. The Kraken\'s tentacle refuses to let go of one pair of cards, so one hand gets 3 chromosome-21 cards (trisomy) with a sour smell of spilled ink, and another hand gets none.',
      apply: [
        'Look first for unaffected parents with an affected child (recessive) or affected parents with an unaffected child (dominant).',
        'Test X-linkage: check fathers and daughters, and mothers and sons.',
        'Check for strict maternal transmission (mitochondrial).',
        'For nondisjunction, ask which division failed, then count gametes and the zygote (n ± 1 plus n).',
      ],
      traps: [
        'Thinking a skipped generation means dominant.',
        'Mixing up meiosis I (all four abnormal) and meiosis II (two abnormal) nondisjunction outcomes.',
        'Calling Down syndrome a missing chromosome, or Turner syndrome an extra X.',
        'Confusing aneuploidy with polyploidy.',
      ],
    },
    {
      id: 'environment-phenotype',
      title: 'Same Genes, Different Look',
      core:
        'Phenotype results from both genotype and environment. Phenotypic plasticity is the ability of one genotype to produce different phenotypes under different conditions. Hydrangeas with the same genotype bloom blue in acidic soil and pink in basic soil. Himalayan rabbits and Siamese cats make dark fur only on cool extremities because their pigment enzyme works only at lower temperatures. In many turtles, nest temperature determines sex. Snowshoe hares and some other mammals change coat color with day length. In people with PKU, a low-phenylalanine diet prevents severe symptoms. Identical twins share a genotype but can differ in traits shaped by diet and other environmental factors. These environmentally caused changes do not change the DNA sequence that is passed on.',
      keyTerms: [
        ['phenotypic plasticity', 'one genotype producing different phenotypes in different environments'],
        ['temperature-dependent sex determination', 'incubation temperature sets the offspring\'s sex'],
        ['norm of reaction', 'the range of phenotypes one genotype can produce across environments'],
        ['PKU', 'a genetic disorder whose symptoms can be prevented by diet'],
      ],
      casino: {
        analogy:
          'Say one slot model is installed in two casinos with different payout settings. The machine hardware (genotype) is identical, but the settings (environment) change what pays out (phenotype). Reading the paytable means knowing both the machine and the setting.',
        breaks:
          'Breaks: a casino tunes payout settings on purpose to keep its edge. Environmental effects on organisms are not chosen and give no "edge"; they come from how proteins and gene expression respond to conditions.',
      },
      hawks: {
        analogy:
          'The same playbook (genotype) looks different in a dry September game than in a December downpour at Lumen Field: say the rain makes the team run more and throw less. Same plan, different results, depending on conditions.',
        breaks:
          'Breaks: a coach changes plays on purpose. A hydrangea does not decide to turn blue; soil chemistry changes which pigment form shows, with no choice involved.',
      },
      mnemonic:
        '"Genes load the dice, environment rolls them": the genotype sets the possible range, and the conditions pick where in that range the phenotype lands.',
      palace:
        'In a corner of the Draft Room, a hydrangea in a pot of acidic soil glows blue while its identical twin in basic soil glows pink. A Himalayan rabbit sits on an ice pack with dark ears, and a turtle egg on a heat lamp hatches with a tiny jersey whose number depends on the thermostat.',
      apply: [
        'If the genotype is the same but phenotypes differ, name the environmental factor (temperature, pH, diet, day length).',
        'Explain the mechanism when possible, for example a temperature-sensitive enzyme.',
        'State clearly that the DNA sequence did not change.',
      ],
      traps: [
        'Saying the environment changes the genotype.',
        'Assuming identical twins must have identical phenotypes.',
        'Claiming genetic disorders can never be affected by environment (PKU and diet).',
      ],
    },
  ],
  strategy: {
    memorize: [
      'Walk the Draft Room in order: zipping decks (meiosis), torn-and-taped cards (variation), Punnett whiteboard with × and + (probability), pink snapdragon and roan calf (non-Mendelian), measuring tape (linkage), critical-value scoreboard (chi-square), family tree of cards (pedigrees), blue/pink hydrangeas (environment).',
      'Memorize the four critical values as a chant: "3.84, 5.99, 7.81, 9.49" and drill it on days 1, 3, 7, and 14.',
      'Make one card for the single-gene paytable (AA, Aa, aa from each cross) and quiz it until each cross is instant.',
      'Keep two contrast cards: homologs vs. sister chromatids, and epistasis vs. pleiotropy.',
      'Learn the six pedigree tells as a flowchart: recessive/dominant first, then X-linkage, then maternal.',
    ],
    apply: [
      'Break every multi-gene problem into one Punnett square per gene, then multiply.',
      'Translate words into operations: "and" = multiply, "or" = add, "at least one" = 1 − none, "given that" = shrink the sample space.',
      'For map problems, always divide recombinants by the total, and keep frequencies under 50%.',
      'In chi-square FRQs, show the expected counts, each (O − E)²/E term, df, the critical value, and the reject/fail-to-reject conclusion in biological terms.',
      'Never let earlier children change your answer: each child is an independent event.',
      'For pedigree FRQs, justify the pattern by pointing to the specific individuals that rule out each alternative.',
    ],
  },
}
