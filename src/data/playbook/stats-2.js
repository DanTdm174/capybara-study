// Field Guide chapter: AP Statistics (2026–27) Unit 2, Probability, Random Variables, and Probability Distributions.
// Locus: The Sandal Shelf. Rival: Dabble the Duck.
// 2027 scope: no "trials until first success" distribution and no totals/differences of random variables.
export default {
  unitId: 'stats-2',
  hook: 'First light at the Sandal Shelf. Dabble the Duck is sure a strap-up sandal is due after five strap-downs in a row. Each flip is independent, so read the probabilities, not the streak.',
  bigIdea: 'Probability is long-run relative frequency; the addition, multiplication, and conditional rules combine events; and a random variable\'s distribution (including the binomial) is summarized by its mean (expected value) and standard deviation.',
  concepts: [
    {
      id: 'probability-basics',
      title: 'Chance, Simulation, and the Law of Large Numbers',
      core: 'A random process has outcomes that are unpredictable in the short run but follow a regular pattern in the long run. The probability of an event is the proportion of times it would occur in a very long series of repetitions. The law of large numbers says that as the number of trials increases, the relative frequency of an event gets closer to its true probability; it says nothing about short runs balancing out. Every probability is between 0 and 1, the probabilities of all outcomes in the sample space add to 1, and P(not A) = 1 − P(A). When outcomes are equally likely, P(A) = (outcomes in A) / (total outcomes). A simulation imitates a random process with a chance device: assign outcomes to random digits so each outcome gets the correct probability, run many trials, and use the relative frequency as an estimate. "At least one" problems are usually easiest by the complement: 1 − P(none).',
      keyTerms: [
        ['probability', 'long-run relative frequency of an outcome'],
        ['law of large numbers', 'relative frequency approaches the true probability as trials increase'],
        ['sample space', 'the list of all possible outcomes'],
        ['complement rule', 'P(not A) = 1 − P(A)'],
        ['simulation', 'imitating a random process with a chance device to estimate probabilities'],
      ],
      valley: {
        analogy: 'Suppose a flipped sandal lands strap-up with probability 0.5, and Dabble records every flip on the long paper tally. Over thousands of flips the proportion of strap-ups settles near 0.5, but in the next 10 flips, 8 strap-ups can happen. The probability describes the long run only.',
        breaks: 'A run of strap-downs does not make a strap-up due; sandals have no memory. The law of large numbers works by swamping early results with many more trials, never by correcting them.',
      },
      everyday: {
        analogy: 'Say a seed sprouts with probability 0.80. In a tray of 50 seeds the fraction sprouting will tend to be near 80%, while in a pot of 3, having 2 fail is unlikely but possible. To simulate it, let digits 0–7 mean "sprouts" and 8–9 mean "fails," and read off random digits.',
        breaks: 'Real seeds are not identical trials: soil, water, and light differ from pot to pot, while a simulation assumes the same probability every time.',
      },
      table: {
        caption: 'Simulation: assign the digits',
        cols: ['Probability of success', 'Single digits 0–9', 'Two-digit numbers 00–99'],
        rows: [
          ['0.3', '0–2 = success (3 digits)', '00–29 = success'],
          ['0.7', '0–6 = success (7 digits)', '00–69 = success'],
          ['0.45', 'Not possible with one digit', '00–44 = success (45 numbers)'],
          ['0.08', 'Not possible with one digit', '00–07 = success (8 numbers)'],
        ],
      },
      mnemonic: '"LONG RUN, NOT NEXT ONE." And for digits: "COUNT THE DIGITS, NOT THE ENDPOINT" (0–6 is SEVEN digits).',
      palace: 'At the Sandal Shelf at first light, a long paper tally unrolls across the floor, tickling your ankles and smelling of wet ink, and its running proportion of strap-up sandals wobbles less and less the longer it gets. Dabble stands at the start quacking "It is DUE!" while the paper rolls right past.',
      apply: [
        'Interpret any probability as a long-run proportion: "in many repetitions, about 30% of ..."',
        'For "at least one," compute 1 − P(none).',
        'For a simulation, state: the digit assignment, how one trial is run, what is recorded, and how many trials; then estimate with the proportion of trials.',
        'Check that the digit assignment uses exactly the right count of digits.',
      ],
      traps: [
        'Thinking the law of large numbers balances out short runs (the "it is due" mistake).',
        'Assigning 0–7 for a probability of 0.7 (that is 8 digits).',
        'Adding probabilities for "at least one" instead of using the complement.',
      ],
    },
    {
      id: 'probability-rules',
      title: 'Addition Rules, Mutually Exclusive Events, and Two-Way Tables',
      core: 'Two events are mutually exclusive (disjoint) if they cannot occur together, so P(A and B) = 0. For any two events, the general addition rule is P(A or B) = P(A) + P(B) − P(A and B); the overlap is subtracted once because adding P(A) and P(B) counts it twice. When the events are mutually exclusive, this simplifies to P(A or B) = P(A) + P(B). In probability, "or" includes outcomes where both happen. Two-way tables and Venn diagrams make these probabilities countable: P(A or B) = (row total + column total − shared cell) / grand total. "Neither A nor B" is the complement of "A or B."',
      keyTerms: [
        ['mutually exclusive', 'cannot happen on the same trial; P(A and B) = 0'],
        ['general addition rule', 'P(A or B) = P(A) + P(B) − P(A and B)'],
        ['joint probability', 'P(A and B): both events happen'],
        ['marginal probability', 'probability of one variable\'s category, from a row or column total'],
        ['two-way table', 'counts classified by two categorical variables'],
      ],
      valley: {
        analogy: 'Say a bowl holds bath tokens numbered 1 to 20 and you draw one. "1, 2, or 3" (3/20) and "multiple of 5" (4/20) are mutually exclusive, so P(either) = 7/20. "Even" and "multiple of 5" overlap at 10 and 20, so P(even or multiple of 5) = 10/20 + 4/20 − 2/20 = 12/20.',
        breaks: 'Tokens can be counted exactly, but real events such as "drinks tea" and "brought a towel" have overlaps you can only estimate from data.',
      },
      everyday: {
        analogy: 'Say that each morning you either ride the bus the whole way or walk the whole way, never both, so those events are mutually exclusive and their probabilities simply add. But "rode the bus" and "arrived late" can overlap, so for "bus or late" subtract the late bus mornings that were counted twice.',
        breaks: 'Real mornings have fuzzy cases, such as walking halfway and then catching the bus, while mutually exclusive events are defined so they can never both occur.',
      },
      table: {
        caption: 'Probability rules',
        cols: ['Want', 'Rule', 'Shortcut condition'],
        rows: [
          ['P(not A)', '1 − P(A)', 'Always'],
          ['P(A or B)', 'P(A) + P(B) − P(A and B)', 'If disjoint: P(A) + P(B)'],
          ['P(A and B)', 'P(A)·P(B | A)', 'If independent: P(A)·P(B)'],
          ['P(neither)', '1 − P(A or B)', 'Always'],
        ],
      },
      mnemonic: '"OR = ADD, then SUBTRACT the overlap that was counted twice." Disjoint means "Don\'t Join": no overlap to subtract.',
      palace: 'At the Sandal Shelf at first light, a basket queue for TEA and a basket queue for TOWELS squish together, and the guests standing in both get stamped twice in squeaky plum ink. Dabble waddles along with a wet sponge, wiping ONE of the two stamps off each double-stamped guest.',
      apply: [
        'Decide whether the question is "or," "and," "not," or "neither."',
        'For "or," check for overlap; subtract P(A and B) once if it exists.',
        'From a two-way table: count the row plus the column, minus the shared cell, then divide by the grand total.',
        'For "neither," compute 1 − P(A or B).',
      ],
      traps: [
        'Adding P(A) + P(B) for overlapping events.',
        'Reading "or" as "exactly one."',
        'Using 1 − P(A and B) for "neither."',
      ],
    },
    {
      id: 'conditional-probability',
      title: 'Conditional Probability and Tree Diagrams',
      core: 'The conditional probability of A given B is P(A | B) = P(A and B) / P(B): you restrict attention to the outcomes where B happened. In a two-way table, the denominator is the total of the given row or column, not the grand total. In general P(A | B) ≠ P(B | A). The general multiplication rule is P(A and B) = P(A)·P(B | A). Tree diagrams organize multi-stage processes: multiply along a branch to get the probability of that path, and add the paths that end in the event of interest to get its total probability. To reverse a conditional, divide: P(A | B) = P(A and B) / P(B), where P(B) is the sum of every branch that ends in B. When a condition is rare, even an accurate test can produce many false positives, so P(condition | positive) can be surprisingly low.',
      keyTerms: [
        ['conditional probability', 'P(A | B) = P(A and B) / P(B)'],
        ['general multiplication rule', 'P(A and B) = P(A)·P(B | A)'],
        ['tree diagram', 'branches for each stage; multiply along, add across paths'],
        ['given', 'restricts the sample space to the given event'],
      ],
      valley: {
        analogy: 'Say a duckling inspector checks sandals for cracks: it flags 90% of cracked sandals but also flags 5% of sound ones, and only 2% of sandals are cracked. The tree gives P(flag) = 0.02(0.90) + 0.98(0.05) = 0.067, so P(cracked | flag) = 0.018 / 0.067 ≈ 0.27. Most flagged sandals are fine.',
        breaks: 'A real inspector gets better with practice, while a tree diagram assumes the branch probabilities are fixed and known.',
      },
      everyday: {
        analogy: 'P(it rained | you carried an umbrella) is not the same as P(you carried an umbrella | it rained). The first restricts to days you carried one; the second restricts to rainy days. Find the "given" group first, then ask what fraction of that group has the other trait.',
        breaks: 'Proportions from your own past days are estimates that shift with seasons and habits, so they are not fixed, known probabilities like the ones in a textbook model.',
      },
      table: {
        caption: 'Tree paths (illustrative screening test)',
        cols: ['Path', 'Multiply along the branch', 'Probability'],
        rows: [
          ['Condition, then positive', '0.02 × 0.90', '0.018'],
          ['Condition, then negative', '0.02 × 0.10', '0.002'],
          ['No condition, then positive', '0.98 × 0.05', '0.049'],
          ['No condition, then negative', '0.98 × 0.95', '0.931'],
          ['P(condition | positive)', '0.018 / (0.018 + 0.049)', '≈ 0.269'],
        ],
      },
      mnemonic: '"GIVEN GOES DOWN": the given event goes in the denominator. Trees: "MULTIPLY ALONG, ADD ACROSS."',
      palace: 'At the Sandal Shelf at first light, Dabble guards a reed rope labeled "GIVEN": only guests already wearing sandals may pass, and inside the rope it counts how many of THEM also carry towels. A tree of dripping ladles hangs from the shelf, and the drips multiply as they slide down each branch.',
      apply: [
        'Underline the "given" condition; that group is your denominator.',
        'From a table: cell count / given row or column total.',
        'From a tree: multiply along branches, then add the branches that end in the event you condition on.',
        'Reverse a conditional with P(A | B) = P(A and B) / P(B); never assume P(A | B) = P(B | A).',
      ],
      traps: [
        'Dividing by the grand total (gives the joint probability).',
        'Confusing P(positive | condition) with P(condition | positive).',
        'Averaging branch probabilities instead of weighting them by the first-stage probabilities.',
      ],
    },
    {
      id: 'independence',
      title: 'Independent Events',
      core: 'Events A and B are independent if knowing that one occurred does not change the probability of the other: P(A | B) = P(A), or equivalently P(B | A) = P(B). For independent events, P(A and B) = P(A)·P(B), and this multiplication rule only works when independence holds. To check independence from data, compare P(A | B) with P(A) (or P(A and B) with P(A)·P(B)); if they differ, the events are not independent. Independence is not the same as mutually exclusive: mutually exclusive events with positive probabilities are always dependent, because if one happens the other cannot. Repeated flips of a sandal, rolls of a die, or flips of a coin are independent. When sampling without replacement, draws are approximately independent if the sample is less than 10% of the population.',
      keyTerms: [
        ['independent events', 'P(A | B) = P(A); one occurring does not change the other\'s chance'],
        ['multiplication rule (independent)', 'P(A and B) = P(A)·P(B)'],
        ['dependent events', 'knowing one changes the probability of the other'],
        ['10% condition', 'sample < 10% of the population, so draws without replacement are nearly independent'],
      ],
      valley: {
        analogy: 'Say a skipped stone makes at least three hops with probability 0.2, and one throw does not affect the next. Then P(both of two throws make it) = 0.2 × 0.2 = 0.04, and P(second makes it | first did not) is still 0.2: knowing the first result changes nothing.',
        breaks: 'A real thrower can tire or learn, so independence has to be justified. Drawing bath tokens without putting them back is NOT independent, because each token removed changes what is left.',
      },
      everyday: {
        analogy: 'If "your phone buzzes during dinner" and "dinner is soup" are independent, then P(soup | buzz) equals P(soup). Comparing those two probabilities is exactly how you check independence.',
        breaks: 'Rates taken from a short diary will rarely match exactly even when two events are unrelated, and many everyday events, such as rain and slow buses, really are linked.',
      },
      table: {
        caption: 'DISJOINT vs INDEPENDENT',
        cols: ['Property', 'Mutually exclusive', 'Independent'],
        rows: [
          ['Can both happen?', 'No: P(A and B) = 0', 'Yes'],
          ['Does knowing A change P(B)?', 'Yes: P(B | A) = 0', 'No: P(B | A) = P(B)'],
          ['Formula for P(A and B)', '0', 'P(A)·P(B)'],
          ['Formula for P(A or B)', 'P(A) + P(B)', 'P(A) + P(B) − P(A)·P(B)'],
        ],
      },
      mnemonic: '"Disjoint can\'t JOIN; Independent doesn\'t CARE." Check: "Does the GIVEN change the ODDS? If no, independent."',
      palace: 'At the Sandal Shelf at first light, the sandals flip with their eyes shut, never peeking at the sandal beside them (independent). Two ducklings dive for the SAME single slipper and bonk soft heads, because only one can ever have it (mutually exclusive), so knowing one has it tells you the other does not.',
      apply: [
        'Compute P(A | B) and P(A), or P(A and B) and P(A)·P(B), with actual numbers.',
        'Conclude: equal means independent; different means dependent. Show the comparison in your answer.',
        'Use P(A)·P(B) for "and" only after independence is given or justified.',
        'If draws are without replacement, check the 10% condition before treating them as independent.',
      ],
      traps: [
        'Thinking mutually exclusive events are independent.',
        'Multiplying probabilities for "and" when events are dependent.',
        'Believing a coin or a sandal "remembers" past results.',
      ],
    },
    {
      id: 'discrete-random-variables',
      title: 'Discrete Random Variables: Expected Value and Standard Deviation',
      core: 'A random variable assigns a numerical value to each outcome of a random process. A discrete random variable has a countable set of values, and its probability distribution lists each value with its probability; the probabilities are between 0 and 1 and sum to 1. The mean (expected value) is μ = E(X) = Σ x·P(x), the long-run average of X over many repetitions; it need not be a value X can actually take. The variance is σ² = Σ (x − μ)²·P(x), and the standard deviation σ is its square root, the typical distance of X from μ over many repetitions. When there is a cost, expected net gain = Σ value·P(value) − cost; a negative result means money is lost on average in the long run. Interpret both μ and σ in context and as long-run quantities.',
      keyTerms: [
        ['random variable', 'a numerical outcome of a random process'],
        ['probability distribution', 'every value of X with its probability; probabilities sum to 1'],
        ['expected value', 'μ = Σ x·P(x), the long-run average'],
        ['standard deviation of X', 'σ = √(Σ (x − μ)²·P(x)), typical distance from μ'],
        ['expected net gain', 'expected value received minus the cost; negative means a loss on average'],
      ],
      valley: {
        analogy: 'Say the herb stall sells a mystery bulb for $2: with probability 0.005 it grows a rare flower worth $100, with probability 0.2 a common bloom worth $5, and otherwise nothing. The expected value is 100(0.005) + 5(0.2) = $1.50, so the expected net gain is −$0.50 per bulb. The SD describes how widely single results vary around that average.',
        breaks: 'Expected value is the average over a huge number of bulbs, never a promise about the next one; no single bulb is even worth exactly $1.50.',
      },
      everyday: {
        analogy: 'A shortcut home (illustrative): with probability 0.6 it saves 3 minutes, and with probability 0.4 a closed path costs you 1 minute, so E = 0.6(3) + 0.4(−1) = 1.4 minutes saved. Over many walks the shortcut comes out ahead on average, even though any single try can fail.',
        breaks: 'Real chances shift with the time of day and have to be estimated, while a probability distribution in a problem is treated as exactly known.',
      },
      table: {
        caption: 'From values to a distribution (illustrative $2 mystery bulb)',
        cols: ['Value x', 'P(x)', 'x·P(x)'],
        rows: [
          ['$100', '0.005', '$0.50'],
          ['$5', '0.200', '$1.00'],
          ['$0', '0.795', '$0.00'],
          ['Expected value', '1.000', '$1.50 (net −$0.50 after the $2 cost)'],
        ],
      },
      mnemonic: '"MULTIPLY, then ADD UP" for the mean (Σ x·P). For σ: "SQUARE the gaps, WEIGHT them, ADD, ROOT" (SWAR).',
      palace: 'At the Sandal Shelf at first light, a chalk price board becomes a distribution: each value is multiplied by its glowing probability, and the products slide down into a teacup labeled μ. Beside it, Dabble squares every gap from μ with a waffle iron, weighs the squares on a scale, and pulls the square root out with tea tongs.',
      apply: [
        'Check the probabilities sum to 1; solve for any missing probability first.',
        'Compute μ = Σ x·P(x); interpret: "over many [trials], the average [X] is about μ."',
        'Compute σ = √(Σ (x − μ)²·P(x)); interpret as the typical distance of X from μ.',
        'If there is a cost, subtract it (or use net values for each outcome).',
        'Use cumulative probabilities like P(X ≤ 2) by adding the probabilities of each value up to 2.',
      ],
      traps: [
        'Averaging the values without weighting by probability.',
        'Reporting the variance instead of the standard deviation.',
        'Interpreting E(X) as the most likely value or the value on the next trial.',
        'Forgetting to subtract the cost when computing expected net gain.',
      ],
    },
    {
      id: 'binomial',
      title: 'Binomial Distributions',
      core: 'A binomial random variable X counts the number of successes in a binomial setting, which requires four conditions (BINS): Binary outcomes on each trial (success/failure), Independent trials, a fixed Number of trials n, and the Same probability of success p on every trial. When sampling without replacement, trials are treated as independent if n is less than 10% of the population. P(X = k) = C(n, k)·p^k·(1 − p)^(n − k), where C(n, k) counts the orders in which k successes can occur (binompdf on a calculator); cumulative probabilities like P(X ≤ k) use binomcdf. The mean is μ = np and the standard deviation is σ = √(np(1 − p)). The distribution is symmetric when p = 0.5, skewed right when p is small, and skewed left when p is large (less so as n grows). Decide carefully whether the boundary is included: P(X ≥ k) = 1 − P(X ≤ k − 1).',
      keyTerms: [
        ['binomial setting', 'BINS: binary, independent, fixed n, same p'],
        ['binomial probability', 'P(X = k) = C(n, k)·p^k·(1 − p)^(n − k)'],
        ['binomial mean', 'μ = np'],
        ['binomial SD', 'σ = √(np(1 − p))'],
        ['10% condition', 'n < 10% of the population when sampling without replacement'],
      ],
      valley: {
        analogy: 'Say you plant 20 reed seeds and each sprouts with probability 0.1, independently. X = number of sprouts is binomial, with mean np = 2 and SD √(20 × 0.1 × 0.9) ≈ 1.34, and P(no sprouts at all) = 0.9^20 ≈ 0.12. X tracks the count, not which seeds or in what order.',
        breaks: 'Here p is simply stated. In most real data p is unknown and must be estimated, and seeds sharing one patch of mud may not be independent.',
      },
      everyday: {
        analogy: 'Say each message you send gets a same-day reply with probability 0.85 (illustrative) and you send 10. If the messages are treated as independent with the same p, X = replies is binomial(10, 0.85): expect 8.5 replies, and P(all 10) = 0.85^10 ≈ 0.20.',
        breaks: 'Real replies are not independent, identical trials: a friend who is away misses several in a row, so the binomial model is an approximation at best.',
      },
      table: {
        caption: 'Binomial toolkit',
        cols: ['Want', 'Calculator', 'By hand'],
        rows: [
          ['P(X = k)', 'binompdf(n, p, k)', 'C(n, k)·p^k·(1 − p)^(n − k)'],
          ['P(X ≤ k)', 'binomcdf(n, p, k)', 'Sum P(X = 0) to P(X = k)'],
          ['P(X ≥ k)', '1 − binomcdf(n, p, k − 1)', '1 − P(X ≤ k − 1)'],
          ['P(at least one)', '1 − binompdf(n, p, 0)', '1 − (1 − p)^n'],
          ['Mean / SD', 'n/a', 'np / √(np(1 − p))'],
        ],
      },
      mnemonic: '"BINS": Binary, Independent, Number fixed, Same p. Mean and SD: "NP, then ROOT of NPQ" (q = 1 − p).',
      palace: 'At the Sandal Shelf at first light, Dabble scoops exactly ten sandals off the shelf (n) and flips them: each lands strap-up or strap-down (binary), with the same chance every flip (same p), and no sandal cares how the last one landed (independent). A slate above the shelf counts the strap-ups and glows "NP!" in soft blue.',
      apply: [
        'Check BINS in context, naming the success, n, and p; check the 10% condition if sampling without replacement.',
        'Translate the words: "at most k" is ≤ k, "fewer than k" is ≤ k − 1, "at least k" is ≥ k, "more than k" is ≥ k + 1.',
        'Use binompdf for exactly k and binomcdf for cumulative; label the inputs (n, p, k) on FRQs.',
        'Compute μ = np and σ = √(np(1 − p)) and interpret them in context as long-run values.',
      ],
      traps: [
        'Forgetting the C(n, k) factor in P(X = k).',
        'Off-by-one errors with "at least" and "more than."',
        'Calling a setting binomial when p changes or the number of trials is not fixed.',
        'Using np(1 − p) as the standard deviation (it is the variance).',
      ],
    },
  ],
  strategy: {
    memorize: [
      'Walk the Sandal Shelf scene every morning for a week: long paper tally (law of large numbers), double-stamped guests (addition rule), GIVEN reed rope (conditional), eyes-shut sandals (independence), chalk price board (expected value), ten flipped sandals (BINS).',
      'Spaced retrieval on days 1, 3, 7, and 14: write the rules table (complement, addition, multiplication, conditional) and the binomial formulas from memory, then check.',
      'Drill the "disjoint vs independent" table until you can explain why disjoint events with positive probabilities are dependent in one sentence.',
      'Make flashcards for word-to-symbol translation: at least, at most, more than, fewer than, exactly, neither, given.',
      'Work one expected value a day from a made-up distribution with a cost, ending with the expected net gain, to lock in Σ x·P(x).',
    ],
    apply: [
      'Name events with letters and write the probability statement (P(A | B), P(X ≥ 3)) before calculating; AP graders reward correct notation.',
      'For conditional probability, identify the given group first and use its total as the denominator.',
      'For independence, show the numerical comparison and state the conclusion in context.',
      'For binomial FRQs, define X, state n and p, verify BINS (and 10%), show the calculator command with labeled inputs, and answer in context.',
      'Interpret expected value and standard deviation as long-run averages over many repetitions, in context with units.',
      'Sketch a tree or two-way table whenever a problem has two stages or two variables; it prevents most rule mix-ups.',
    ],
  },
}
