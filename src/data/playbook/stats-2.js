// Playbook chapter: AP Statistics (2026–27) Unit 2, Probability, Random Variables, and Probability Distributions.
// Locus: The Main Concourse. Boss: Binomialisk the Coin-Flip Hydra.
// 2027 scope: no "trials until first success" distribution and no totals/differences of random variables.
export default {
  unitId: 'stats-2',
  hook: 'CHOWDER STEAM ON THE MAIN CONCOURSE. Binomialisk the Coin-Flip Hydra swears your luck is DUE. It is lying: every head flips on its own. Read the paytable, not the streak.',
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
      casino: {
        analogy: 'Read RTP like the law of large numbers: say a machine is certified at 92% RTP. Over millions of spins, total payouts approach 92% of total bets; over your 40 spins, anything can happen. The certification describes the long run only.',
        breaks: 'A losing streak does not make a win "due"; the machine has no memory, so the law of large numbers works by swamping early results with many more trials, never by correcting them.',
      },
      hawks: {
        analogy: 'Say a kicker makes extra points with probability 0.80 (illustrative). Over a season of 50 tries, his make rate will be near 80%; in one game with 3 tries, missing 2 is unlikely but possible. Simulate it: let digits 0–7 be a make and 8–9 a miss, and read off random digits.',
        breaks: 'Real kicks are not identical trials: wind, snap, and pressure change the chance from kick to kick, while a simulation assumes the same probability every time.',
      },
      table: {
        caption: 'SIMULATION PAYTABLE: assign the digits',
        cols: ['Probability of success', 'Single digits 0–9', 'Two-digit numbers 00–99'],
        rows: [
          ['0.3', '0–2 = success (3 digits)', '00–29 = success'],
          ['0.7', '0–6 = success (7 digits)', '00–69 = success'],
          ['0.45', 'Not possible with one digit', '00–44 = success (45 numbers)'],
          ['0.08', 'Not possible with one digit', '00–07 = success (8 numbers)'],
        ],
      },
      mnemonic: '"LONG RUN, NOT NEXT ONE." And for digits: "COUNT THE DIGITS, NOT THE ENDPOINT" (0–6 is SEVEN digits).',
      palace: 'On the Main Concourse, a cash register spits out one endless receipt of the long-run average; it flaps against your face, smells like clam, and the printed proportion wobbles less and less the longer it gets. A hydra head at the start of the line shouts "YOU\'RE DUE!" and gets a chowder bowl in the face.',
      apply: [
        'Interpret any probability as a long-run proportion: "in many repetitions, about 30% of ..."',
        'For "at least one," compute 1 − P(none).',
        'For a simulation, state: the digit assignment, how one trial is run, what is recorded, and how many trials; then estimate with the proportion of trials.',
        'Check that the digit assignment uses exactly the right count of digits.',
      ],
      traps: [
        'Thinking the law of large numbers balances out short runs (the gambler\'s fallacy).',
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
      casino: {
        analogy: 'A roulette paytable (American wheel): P(red) = 18/38 and P(green) = 2/38 are mutually exclusive, so P(red or green) = 20/38. But P(red) and P(even) overlap (the red even numbers), so P(red or even) = 18/38 + 18/38 − P(red and even); with 8 red even numbers that is 28/38.',
        breaks: 'Roulette outcomes are perfectly countable, but real-world events such as "buys fries" and "wears a poncho" have overlaps you can only estimate from data.',
      },
      hawks: {
        analogy: 'A single play is a run OR a pass, never both, so those are mutually exclusive: add them. But "the play gains 10+ yards" and "the play is a pass" can overlap, so subtract the passes that gained 10+ to avoid counting them twice.',
        breaks: 'Real play classification has fuzzy cases (a sack on a pass play, a backward pass), while mutually exclusive events in probability are defined so they can never both occur.',
      },
      table: {
        caption: 'RULES PAYTABLE',
        cols: ['Want', 'Rule', 'Shortcut condition'],
        rows: [
          ['P(not A)', '1 − P(A)', 'Always'],
          ['P(A or B)', 'P(A) + P(B) − P(A and B)', 'If disjoint: P(A) + P(B)'],
          ['P(A and B)', 'P(A)·P(B | A)', 'If independent: P(A)·P(B)'],
          ['P(neither)', '1 − P(A or B)', 'Always'],
        ],
      },
      mnemonic: '"OR = ADD, then SUBTRACT the overlap that was counted twice." Disjoint means "Don\'t Join": no overlap to subtract.',
      palace: 'On the Main Concourse, two food carts (FRIES and PONCHOS) push into each other, and the fans standing in both lines at once get stamped twice in purple ink. A hydra head with an eraser rubs out ONE of the two stamps on each double-stamped fan.',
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
      casino: {
        analogy: 'Say surveillance software flags card counters: it catches 90% of counters but also flags 5% of ordinary players, and only 2% of players count. The tree gives P(flag) = 0.02(0.90) + 0.98(0.05) = 0.067, so P(counter | flag) = 0.018 / 0.067 ≈ 0.27. Most flags are innocent players, which is why casinos double-check before acting.',
        breaks: 'Real surveillance learns and updates its rates over time, while a tree diagram assumes the branch probabilities are fixed and known.',
      },
      hawks: {
        analogy: 'P(the Seahawks win | they lead at halftime) is not the same as P(they lead at halftime | they win). The first restricts to games with a halftime lead; the second restricts to wins. Always find the "given" group first, then ask what fraction of that group has the other trait.',
        breaks: 'Numbers like these would come from past games played under changing rosters and opponents, so they are not stable probabilities the way a die\'s are.',
      },
      table: {
        caption: 'TREE PAYTABLE (illustrative screening test)',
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
      palace: 'On the Main Concourse, a hydra head stands behind a velvet rope labeled "GIVEN"; only fans already holding chowder may pass, and inside the rope it counts how many of THEM also wear ponchos. A tree of hanging chowder ladles splits at each stand, and the drips multiply as they slide down each branch.',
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
      core: 'Events A and B are independent if knowing that one occurred does not change the probability of the other: P(A | B) = P(A), or equivalently P(B | A) = P(B). For independent events, P(A and B) = P(A)·P(B), and this multiplication rule only works when independence holds. To check independence from data, compare P(A | B) with P(A) (or P(A and B) with P(A)·P(B)); if they differ, the events are not independent. Independence is not the same as mutually exclusive: mutually exclusive events with positive probabilities are always dependent, because if one happens the other cannot. Repeated spins of a fair machine, rolls of a die, or flips of a coin are independent. When sampling without replacement, draws are approximately independent if the sample is less than 10% of the population.',
      keyTerms: [
        ['independent events', 'P(A | B) = P(A); one occurring does not change the other\'s chance'],
        ['multiplication rule (independent)', 'P(A and B) = P(A)·P(B)'],
        ['dependent events', 'knowing one changes the probability of the other'],
        ['10% condition', 'sample < 10% of the population, so draws without replacement are nearly independent'],
      ],
      casino: {
        analogy: 'A paytable for two independent spins: say P(win) = 0.2 per spin. Then P(win both) = 0.2 × 0.2 = 0.04, and P(win the second | lost the first) is still 0.2. The machine\'s chance on the next spin is printed on the paytable, not written by your last spin.',
        breaks: 'Card games dealt from a shoe without replacement are NOT independent: each card removed changes the remaining deck, which is exactly why blackjack differs from slots.',
      },
      hawks: {
        analogy: 'If "it rains at kickoff" and "the home team wins" were independent, P(win | rain) would equal P(win). Comparing those two rates from past games is exactly how you would check independence.',
        breaks: 'Football plays and games are not independent identical trials: defenses adjust, players tire, and momentum (or fatigue) shifts the chances from snap to snap.',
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
      palace: 'On the Main Concourse, every hydra head flips its own chowder bowl with its eyes shut, never peeking at the head next to it (independent). Two heads that try to grab the SAME bowl bonk skulls and only one can ever hold it (mutually exclusive), so knowing one has it tells you the other does not.',
      apply: [
        'Compute P(A | B) and P(A), or P(A and B) and P(A)·P(B), with actual numbers.',
        'Conclude: equal means independent; different means dependent. Show the comparison in your answer.',
        'Use P(A)·P(B) for "and" only after independence is given or justified.',
        'If draws are without replacement, check the 10% condition before treating them as independent.',
      ],
      traps: [
        'Thinking mutually exclusive events are independent.',
        'Multiplying probabilities for "and" when events are dependent.',
        'Believing a slot or coin "remembers" past results.',
      ],
    },
    {
      id: 'discrete-random-variables',
      title: 'Discrete Random Variables: Expected Value and Standard Deviation',
      core: 'A random variable assigns a numerical value to each outcome of a random process. A discrete random variable has a countable set of values, and its probability distribution lists each value with its probability; the probabilities are between 0 and 1 and sum to 1. The mean (expected value) is μ = E(X) = Σ x·P(x), the long-run average of X over many repetitions; it need not be a value X can actually take. The variance is σ² = Σ (x − μ)²·P(x), and the standard deviation σ is its square root, the typical distance of X from μ over many repetitions. For a game, expected net gain = Σ payout·P(payout) − cost; a negative value means players lose money on average in the long run. Interpret both μ and σ in context and as long-run quantities.',
      keyTerms: [
        ['random variable', 'a numerical outcome of a random process'],
        ['probability distribution', 'every value of X with its probability; probabilities sum to 1'],
        ['expected value', 'μ = Σ x·P(x), the long-run average'],
        ['standard deviation of X', 'σ = √(Σ (x − μ)²·P(x)), typical distance from μ'],
        ['house edge', 'the player\'s expected loss as a fraction of the bet (100% minus RTP)'],
      ],
      casino: {
        analogy: 'A paytable IS a probability distribution. Say a $2 ticket pays $100 with probability 0.005 and $5 with probability 0.2: expected payout = 100(0.005) + 5(0.2) = $1.50, so expected net = −$0.50 per ticket. RTP = 1.50/2 = 75%, house edge 25%. The SD tells you how wild the swings are around that −$0.50.',
        breaks: 'Expected value describes the average over a huge number of plays, never the next play; and because the house edge is built in, the long-run expectation for the player is always a loss.',
      },
      hawks: {
        analogy: 'Fourth-and-short (illustrative): going for it converts with probability 0.6 and is worth, say, 3 expected points if it works and −1 if it fails, so E = 0.6(3) + 0.4(−1) = 1.4 points. Coaches who play the option with the higher expected value win more in the long run, even though any single try can fail.',
        breaks: 'Football outcomes are not fixed distributions: the defense adjusts, and the point values themselves are estimates, while a probability distribution is assumed to be exactly known.',
      },
      table: {
        caption: 'PAYTABLE → DISTRIBUTION (illustrative $2 ticket)',
        cols: ['Payout x', 'P(x)', 'x·P(x)'],
        rows: [
          ['$100', '0.005', '$0.50'],
          ['$5', '0.200', '$1.00'],
          ['$0', '0.795', '$0.00'],
          ['Expected payout', '1.000', '$1.50 (net −$0.50 after the $2 cost)'],
        ],
      },
      mnemonic: '"MULTIPLY, then ADD UP" for the mean (Σ x·P). For σ: "SQUARE the gaps, WEIGHT them, ADD, ROOT" (SWAR).',
      palace: 'On the Main Concourse, a chowder-stand menu board is really a paytable: each price is multiplied by a glowing probability, and the products slide down into a single bowl labeled μ. Beside it, a hydra head squares every gap from μ with a waffle iron, weights the squares on a scale, and pulls the square root out with tongs.',
      apply: [
        'Check the probabilities sum to 1; solve for any missing probability first.',
        'Compute μ = Σ x·P(x); interpret: "over many [trials], the average [X] is about μ."',
        'Compute σ = √(Σ (x − μ)²·P(x)); interpret as the typical distance of X from μ.',
        'For games, subtract the cost (or use net values for each outcome) before summing.',
        'Use cumulative probabilities like P(X ≤ 2) by adding the probabilities of each value up to 2.',
      ],
      traps: [
        'Averaging the values without weighting by probability.',
        'Reporting the variance instead of the standard deviation.',
        'Interpreting E(X) as the most likely value or the value on the next trial.',
        'Forgetting the cost to play when computing expected net gain.',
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
      casino: {
        analogy: 'Read a bonus feature like a binomial paytable: say each spin triggers the bonus with p = 0.1, independently. In n = 20 spins, the expected number of bonuses is np = 2 with SD √(20 × 0.1 × 0.9) ≈ 1.34, and P(no bonus at all) = 0.9^20 ≈ 0.12. The count, not the order, is what X tracks.',
        breaks: 'A slot\'s per-spin chance is fixed by design, so BINS holds exactly; in most real data p is unknown and must be estimated, and independence has to be justified.',
      },
      hawks: {
        analogy: 'Say a kicker makes each 40-yard attempt with probability 0.85 (illustrative) and kicks 10 in practice. If attempts are treated as independent with the same p, X = makes is binomial(10, 0.85): expect 8.5 makes, and P(all 10) = 0.85^10 ≈ 0.20.',
        breaks: 'Real kicks are not independent, identical trials: fatigue, wind, and confidence change the chance from kick to kick, so the binomial model is an approximation at best.',
      },
      table: {
        caption: 'BINOMIAL PAYTABLE',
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
      palace: 'Down the Main Concourse, a hydra runs the whole row of food carts: a fixed number of heads (n), each flipping a chowder bowl that lands SPLAT or SAVE (binary), the same chance each flip (same p), no head watching any other (independent). A scoreboard above the carts counts the SAVEs and flashes "NP!" in purple neon.',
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
      'Walk the Main Concourse scene every morning for a week: endless receipt (law of large numbers), double-stamped fans (addition rule), GIVEN velvet rope (conditional), eyes-shut heads (independence), menu-board paytable (expected value), cart row (BINS).',
      'Spaced retrieval on days 1, 3, 7, and 14: write the rules table (complement, addition, multiplication, conditional) and the binomial formulas from memory, then check.',
      'Drill the "disjoint vs independent" table until you can explain why disjoint events with positive probabilities are dependent in one sentence.',
      'Make flashcards for word-to-symbol translation: at least, at most, more than, fewer than, exactly, neither, given.',
      'Re-derive one paytable\'s expected value a day using made-up payouts, ending with the house edge, to lock in Σ x·P(x).',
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
