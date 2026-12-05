// bio-5 · Heredity — concept chapter.
// Locus: The Stepping Stones. Rival: Speckle the Ladybug.
export default {
  unitId: 'bio-5',
  hook: 'The Stepping Stones, in the lantern-lit evening. Speckle the Ladybug is dealing two decks of pressed leaves into four small piles that never match, and blaming every surprise on luck. Each offspring is a fresh deal that remembers nothing about the last one, and you are about to out-count a ladybug.',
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
      valley: {
        analogy:
          'Speckle splits each matched pair of leaf bundles between two stones, one bundle each (meiosis I: homologs separate and the number halves). Then on each stone she pulls apart every doubled leaf (meiosis II: sister chromatids separate), ending with four piles, each with half a deck.',
        breaks:
          'A ladybug could sort her leaves however she liked, but which homolog goes to which side is chance. Real chromatids may also have swapped segments earlier, so sisters are not always still identical.',
      },
      everyday: {
        analogy:
          'Say your recipe box holds pairs of cards, one from each side of the family, and every card has been photocopied and clipped to its copy. First you split each pair between two boxes (homologs, meiosis I), then unclip every card from its copy (sister chromatids, meiosis II): four boxes, each with one card per recipe.',
        breaks:
          'Recipe cards are sorted by someone who can read them. Chromosomes separate with no choosing, and genes on one chromosome travel on the same "card" unless crossing over swaps segments.',
      },
      table: {
        caption: 'Mitosis vs. meiosis side by side',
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
        'On the Stepping Stones in the lantern-lit evening, Speckle lays two matching leaf decks (homologs) face to face, stitches them together with a loud ZZZIP of grass thread (synapsis), then pulls the pairs apart onto two stones (meiosis I). She then tears each doubled leaf down the middle (meiosis II), leaving four small, green-smelling piles.',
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
      valley: {
        analogy:
          'Suppose a kit gets one sandal out of each of n pairs from a parent, with each pair left to chance (independent assortment). The possible sets number 2 × 2 × … = 2ⁿ, not 2n; two parents give 2ⁿ × 2ⁿ matchings (random fertilization), and trading straps between partner sandals (crossing over) adds still more.',
        breaks:
          'Separate pairs of sandals are free of one another, but independent assortment applies only to genes on different chromosomes (or far apart). Genes close together on one chromosome tend to be handed down as a block.',
      },
      everyday: {
        analogy:
          'Picking an outfit from n drawers that each hold 2 items, say shirts in one and socks in another, gives 2ⁿ outfits: each drawer is a chromosome pair and the item you grab is the copy that enters the gamete. A second person choosing separately multiplies the combinations again.',
        breaks:
          'You pick clothes on purpose, but each homologous pair orients at random. Crossing over also splices parts of two homologs into one new chromosome, like nothing in your drawers.',
      },
      table: {
        caption: 'Sources of variation',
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
        'Speckle tears matching leaves in half and pastes the halves together the other way round (crossing over), with the sticky smell of tree sap. Every stone flips its leaf pair at the same time over a heap of 2ⁿ glowing piles (independent assortment), and a gust of wind pairs any sperm leaf with any egg leaf (random fertilization).',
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
      title: 'Mendel and Probability',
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
      valley: {
        analogy:
          'For Aa × Aa, say each parent flips one sandal: strap-up passes A and strap-down passes a, so P(aa) = 1/2 × 1/2 = 1/4 for every kit. Two particular kits both being aa is 1/4 × 1/4 = 1/16 (product rule), and three aa kits in a row do not make the fourth "due" for anything else.',
        breaks:
          'This sandal picture assumes both parents are heterozygous. The chances depend on the parents\' genotypes: Aa × aa gives 1/2 for aa, and aa × aa gives 1.',
      },
      everyday: {
        analogy:
          'It is like two kitchen coin flips with known chances: one flip for which allele comes from each parent. For several unlinked genes, solve each separately and multiply, just as you multiply the chances of independent flips.',
        breaks:
          'Coins are always 50/50 and unrelated to anyone. Allele chances come from the parents\' genotypes, and linked genes do not behave like separate flips.',
      },
      table: {
        caption: 'Single-gene crosses (complete dominance)',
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
        'In a square grid scratched in the mud by the Stepping Stones, four boxes of two-letter combos glisten. Speckle holds a big × twig marked "AND" and a + twig marked "OR". A pair of sandals, each landing strap-up or strap-down with equal chance, flop over again and again with the same odds every time, no matter what the last landing was.',
      apply: [
        'Write each parent\'s genotype and split the problem gene by gene.',
        'Find each gene\'s probability from a 2×2 Punnett square or the cross table.',
        'Multiply across genes (AND), add mutually exclusive outcomes (OR), and use 1 − P(none) for "at least one."',
        'Check for given information that shrinks the sample space (for example, "the child is unaffected").',
        'Reduce fractions and sanity-check: probabilities must stay between 0 and 1.',
      ],
      traps: [
        'Thinking earlier children change the odds for the next child (nothing is ever "due").',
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
      valley: {
        analogy:
          'A son\'s single X comes only from his mother, like a kit handed one of her two sandals, while the father hands that son the Y. So "given a son, P(affected)" reads straight off her two X alleles, while "the next child is an affected son" also multiplies by the 1/2 chance of a son.',
        breaks:
          'A mother cannot choose which sandal to hand over, and the sex of each child is another independent 1/2 event, never "balanced out" by earlier children. This picture covers only X-linked genes.',
      },
      everyday: {
        analogy:
          'In a kitchen, red and white batter that bakes up pink resembles incomplete dominance, while a cake with distinct red patches and white patches resembles codominance. One broken fridge spoiling many dishes is pleiotropy; a power cut that makes the oven dial irrelevant is epistasis.',
        breaks:
          'Batter stays mixed forever, but incomplete dominance does not blend alleles: the original alleles come back out unchanged in later generations.',
      },
      table: {
        caption: 'Off-script patterns',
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
        'On the Stepping Stones, a pink snapdragon and a red-and-white roan calf sit side by side (incomplete vs. codominance). Speckle holds an X leaf and gives a son only the one from his mother\'s pile, while a glowing mitochondrion rides on the mother\'s back into every child\'s pile. Over everything, a big leaf marked "ee" lies on top of the B leaves, hiding them (epistasis).',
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
      valley: {
        analogy:
          'Picture two beads on a long vine that can snap at random spots and trade ends with a partner vine (crossing over). Beads far apart have more vine between them, so they get separated more often; the recombination frequency counted over many offspring estimates the distance.',
        breaks:
          'The estimate tops out near 50%, because with genes far apart, multiple crossovers make them look unlinked. Crossover rates also vary along real chromosomes, so map units are not exact physical distances.',
      },
      everyday: {
        analogy:
          'Two friends sharing a long group-chat screenshot are like linked genes: say it gets cropped at one random spot. Messages far apart are more likely to end up on different sides of the cut than neighboring ones.',
        breaks:
          'Cropping is someone\'s decision and discards the rest. Crossing over is a random event in prophase I that exchanges matching segments between homologs, so nothing is simply thrown away.',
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
        'Along the Stepping Stones, Speckle stretches a knotted measuring vine from stone to stone. Every time two leaves she pasted together "the other way round" turn up (recombinants), she presses one pawprint per 1%. The two leaves farthest apart on the vine are pinned at the ends with a loud clack, and the third gene leaf hangs in the middle.',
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
      valley: {
        analogy:
          'Say Speckle claims her seedlings should come out 3 pointed leaves : 1 round, and you count 70 pointed and 30 round. Chi-square asks whether the gap from the expected 75 : 25 is ordinary chance, by comparing χ² with the critical value.',
        breaks:
          'Failing to reject never proves Speckle\'s ratio is right; other ratios could fit those counts too. A big χ² says the ratio fits poorly, not which explanation (linkage, lethality, epistasis) is the reason.',
      },
      everyday: {
        analogy:
          'Say a trail mix label promises raisins and nuts at 3 : 1, and your 100 pieces come out 70 and 30. Chi-square measures how far observed counts sit from the expected 75 and 25, and whether chance can reasonably explain it.',
        breaks:
          'Pieces scooped from a poorly stirred bag are not independent. The test relies on independent outcomes, which offspring from separate fertilizations usually are, and it needs counts, not percentages.',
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
        'On the tallest stepping stone, four numbers glow in lantern light: 3.84, 5.99, 7.81, 9.49. Speckle subtracts expected leaves from observed leaves, squares each difference into a crunchy little square, divides by the expected pile, adds them up, and holds the total against the stone: if it is bigger, a frog bellows REJECT.',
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
      valley: {
        analogy:
          'A leaf family tree is a record you read to infer how a trait is inherited (dominant or recessive, autosomal or X-linked). Nondisjunction is a misdeal in which both leaves of a pair land in one pile: that gamete has an extra chromosome and its partner is short one, and if it happens in meiosis I all four piles come out wrong.',
        breaks:
          'A misdeal can be redealt, but an aneuploid zygote cannot be fixed that way. A pedigree also shows what happened, and earlier children never change the chances for the next one.',
      },
      everyday: {
        analogy:
          'Reading a pedigree is like scrolling back through a long group chat to work out an unwritten rule from who did what. Nondisjunction is two socks of a pair clinging together into one laundry basket, leaving the other basket with none.',
        breaks:
          'People in a chat choose their behavior, but inheritance follows from where a gene sits and how its alleles interact. And a gamete with an extra or missing chromosome is not a mix-up you notice and undo.',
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
        'In the mud beside the stones, a family tree of pressed leaves is laid out with shaded and open squares and circles. Speckle refuses to let go of one pair of leaves, so one pile gets 2 chromosome-21 leaves and, after fertilization, a child with 3 (trisomy), with a sour smell of crushed stems, while the partner pile gets none.',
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
      valley: {
        analogy:
          'Suppose two cuttings from one hydrangea go to different sides of the valley, one into acidic soil and one into basic soil. The shared DNA is the genotype, the soil is the environment, and blue or pink blooms are the phenotypes.',
        breaks:
          'A plant does not choose its color and its genes have not changed. Not every trait is this responsive: how far the environment can move a phenotype depends on the genotype\'s norm of reaction.',
      },
      everyday: {
        analogy:
          'One bread recipe (genotype) can give a tall loaf in a warm kitchen and a dense one in a cold kitchen, say, from the very same card. The conditions change the result (phenotype), while the written recipe stays as it was.',
        breaks:
          'A baker can adjust the recipe or the room on purpose. Organisms do not decide: the differences come from how proteins and gene expression respond to conditions.',
      },
      mnemonic:
        '"Genes set the range, environment picks the spot": the genotype sets the possible range, and the conditions pick where in that range the phenotype lands.',
      palace:
        'Beside the Stepping Stones, a hydrangea in a pot of acidic soil glows blue while its genetically identical twin in basic soil glows pink. A Himalayan rabbit sits on a cold stone with dark ears, and a turtle egg warmed by a lantern hatches female or male depending on how warm it was kept.',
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
      'Walk the Stepping Stones in order: stitched leaf decks (meiosis), torn-and-pasted leaves (variation), mud Punnett grid with × and + (probability), pink snapdragon and roan calf (non-Mendelian), knotted vine (linkage), glowing critical values (chi-square), leaf family tree (pedigrees), blue and pink hydrangeas (environment).',
      'Memorize the four critical values as a chant: "3.84, 5.99, 7.81, 9.49" and drill it on days 1, 3, 7, and 14.',
      'Make one card for the single-gene cross table (AA, Aa, aa from each cross) and quiz it until each cross is instant.',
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
