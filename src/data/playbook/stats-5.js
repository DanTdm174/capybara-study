// Playbook chapter: AP Statistics Unit 5 (2026–27 framework)
// Regression Analysis (descriptive). Arena/locus: The Home Sideline.
export default {
  unitId: 'stats-5',
  hook: 'DOWN ON THE HOME SIDELINE THE WRAITH IS DRAGGING ITS CHALK LINE THROUGH THE CLEAT PRINTS. It says correlation means cause and its line is good forever. Measure the gaps, read the slope, and stop at the edge of the data.',
  bigIdea: 'For two quantitative variables, a scatterplot shows direction, form, and strength; r measures linear strength and direction; the least-squares line ŷ = a + bx, built from b = r·s_y/s_x and a = ȳ − b·x̄, gives predictions whose residuals and r² describe how well the line fits, all without implying causation or justifying extrapolation.',
  concepts: [
    {
      id: 'scatterplots-correlation',
      title: 'Scatterplots and Correlation r',
      core: 'A scatterplot displays two quantitative variables: the explanatory variable x on the horizontal axis and the response variable y on the vertical axis. Describe it with direction (positive or negative), form (linear or not), strength (how closely points follow the form), and any unusual features, always in context. The correlation r measures the direction and strength of a LINEAR relationship. r is always between −1 and 1; values near ±1 mean points lie close to a line, and values near 0 mean little linear association. r has no units and does not change if x and y are swapped. The sign of r gives the direction; |r| gives the strength, so r = −0.9 is stronger than r = 0.6. Correlation describes association only; it does not show that x causes y.',
      keyTerms: [
        ['explanatory variable', 'x; the variable used to predict or explain'],
        ['response variable', 'y; the outcome being predicted'],
        ['correlation r', 'unitless measure of linear direction and strength, −1 ≤ r ≤ 1'],
        ['DFS', 'direction, form, strength: the three things to describe in a scatterplot'],
      ],
      casino: {
        analogy: 'Plot, say, bet size against the size of each session\'s swing. If the dots hug an upward line, r is near +1: bigger bets go with bigger swings, the same way a high-variance paytable promises bigger ups and downs. A shapeless cloud is r near 0.',
        breaks: 'Breaks: r describes a pattern in past sessions; it is not a lever, and betting more does not "cause" a win, since every spin is independent with the same house edge.',
      },
      hawks: {
        analogy: 'Plot practice reps against game-day yards for many players. If the cleat prints form a tight upward band, r is strongly positive; if they scatter everywhere, r is near 0.',
        breaks: 'Breaks: more reps going with more yards does not show reps cause yards; better players may simply practice more.',
      },
      table: {
        caption: 'r PAYTABLE (how to read strength)',
        cols: ['r', 'Direction', 'Linear strength'],
        rows: [
          ['−1', 'Negative', 'Perfect line'],
          ['about −0.8', 'Negative', 'Strong'],
          ['about −0.4', 'Negative', 'Moderate to weak'],
          ['0', 'None', 'No linear association'],
          ['about 0.4', 'Positive', 'Moderate to weak'],
          ['about 0.8', 'Positive', 'Strong'],
          ['1', 'Positive', 'Perfect line'],
        ],
      },
      mnemonic: '"DFS in context" (Direction, Form, Strength, plus anything unusual). For r: "Sign for direction, size for strength, never cause."',
      palace: 'On the home sideline, muddy cleat prints are scattered across the grass; the wraith squints and shouts a number between −1 and 1 depending on how tightly the prints line up. When the prints form a perfect diagonal the number glows +1 and the crowd roars; when they scatter like spilled popcorn it whispers 0.',
      apply: [
        'Identify x (explanatory) and y (response) in context.',
        'Describe direction, form, strength, and unusual features, using the variable names.',
        'Use |r| for strength and the sign for direction.',
        'Never conclude causation from r alone.',
      ],
      traps: [
        'Thinking a positive r is always stronger than a negative r.',
        'Giving r units, or thinking swapping x and y changes r.',
        'Equating correlation with causation.',
        'Describing a scatterplot without context.',
      ],
    },
    {
      id: 'lsrl-summary',
      title: 'The Least-Squares Regression Line from Summary Statistics',
      core: 'The least-squares regression line (LSRL) ŷ = a + bx is the line that makes the sum of the squared residuals as small as possible. From summary statistics: slope b = r·(s_y/s_x) and intercept a = ȳ − b·x̄. The line always passes through (x̄, ȳ), the residuals always sum to 0, and the slope has the same sign as r. If r = 0 the slope is 0 and the line predicts ȳ for every x. The slope formula also says: if x is k standard deviations above x̄, the predicted y is r·k standard deviations above ȳ, so predictions are pulled toward the mean in SD units. Regressing y on x generally gives a different line than regressing x on y, even though r is the same.',
      keyTerms: [
        ['LSRL', 'the line minimizing Σ(y − ŷ)²'],
        ['slope b', 'r·s_y/s_x; predicted change in y per unit of x'],
        ['intercept a', 'ȳ − b·x̄; predicted y when x = 0'],
        ['(x̄, ȳ)', 'a point every LSRL passes through'],
      ],
      casino: {
        analogy: 'Read b = r·s_y/s_x like a payout multiplier on a paytable: r says how tightly the two things move together, and s_y/s_x converts "one unit of x" into "units of y." The intercept is then set so the line runs through the average session, (x̄, ȳ), the same way RTP is anchored to the long-run average.',
        breaks: 'Breaks: a paytable multiplier is a fixed rule set by the casino; the LSRL slope is estimated from data and would change with a different sample.',
      },
      hawks: {
        analogy: 'The chain gang stretches the chalk line so that the squared gaps from each cleat print up or down to the line add up to as little as possible. The line must pass through the "average player" spot, (x̄, ȳ), like the chains are always anchored at the line of scrimmage.',
        breaks: 'Breaks: the real chain gang measures one spot on the field; the LSRL balances every point at once, and it measures only vertical gaps, never sideways ones.',
      },
      table: {
        caption: 'LSRL PAYTABLE',
        cols: ['Piece', 'Formula', 'Note'],
        rows: [
          ['Slope', 'b = r·s_y/s_x', 'y spread on top'],
          ['Intercept', 'a = ȳ − b·x̄', 'line goes through (x̄, ȳ)'],
          ['Prediction', 'ŷ = a + bx', 'use the hat on y'],
          ['SD units', 'x is k SDs from x̄ → ŷ is r·k SDs from ȳ', 'pulled toward the mean'],
        ],
      },
      mnemonic: '"Ruby Sees Yonder Stars eXactly": b = r·s_y/s_x (r times s_Y over s_X, Y on top). Then "Y-bar minus B x-bar" for a.',
      palace: 'The wraith on the home sideline tilts a glowing chalk line through the scattered cleat prints until the squared gaps above and below are as small as possible; the chain gang measures each gap straight up and down. The line is pinned with a golden stake at the spot marked (x̄, ȳ), and the chalk smells like wet grass.',
      apply: [
        'Write b = r·s_y/s_x with numbers substituted; check the sign matches r.',
        'Compute a = ȳ − b·x̄; watch the sign if b is negative.',
        'Write the equation with a hat and variable names: predicted [y] = a + b([x]).',
        'Sanity check: plugging in x̄ should give ȳ.',
      ],
      traps: [
        'Flipping the ratio (s_x/s_y).',
        'Using ȳ as the intercept.',
        'Forgetting the hat on ŷ, or writing y instead of "predicted y."',
        'Assuming the line predicting x from y is the same line.',
      ],
    },
    {
      id: 'prediction-residuals',
      title: 'Predicted Values and Residuals',
      core: 'Plug an x-value into the LSRL to get the predicted value ŷ, which estimates the average y for individuals with that x. A residual is the vertical gap between an actual point and the line: residual = y − ŷ (actual minus predicted). A positive residual means the point lies above the line, so the line underpredicted; a negative residual means the point lies below the line, so the line overpredicted. Residuals have the units of y. For the LSRL, the residuals always sum to 0, and the line minimizes the sum of their squares. Interpret a residual in context: "The actual [y] was __ [units] higher (or lower) than predicted by the line."',
      keyTerms: [
        ['predicted value ŷ', 'a + bx; the line\'s estimate of y at that x'],
        ['residual', 'y − ŷ; actual minus predicted'],
        ['positive residual', 'point above the line; the line underpredicted'],
        ['negative residual', 'point below the line; the line overpredicted'],
      ],
      casino: {
        analogy: 'ŷ is the paytable\'s expected result for a session of a given size; the residual is how far the actual session landed from that expectation. A positive residual is a session that did better than the line predicted, a negative one did worse.',
        breaks: 'Breaks: sessions above the line never have to be balanced out by sessions below it later; each session is independent, and the line describes the average, not a schedule.',
      },
      hawks: {
        analogy: 'The chalk line says a player with 40 reps should gain, say, 85 yards. He actually gains 92, so his residual is +7 yards: the line underpredicted him. The chain gang measures that gap straight up and down.',
        breaks: 'Breaks: a player\'s residual is not a talent rating; it mixes in luck, opponents, and weather the model never saw.',
      },
      table: {
        caption: 'RESIDUAL READOUT',
        cols: ['Residual', 'Point location', 'Line did what?'],
        rows: [
          ['Positive', 'Above the line', 'Underpredicted'],
          ['Zero', 'On the line', 'Exact for that point'],
          ['Negative', 'Below the line', 'Overpredicted'],
        ],
      },
      mnemonic: '"Residual = Actual minus Predicted: A − P, like the A-P exam." Positive = point Pops above.',
      palace: 'On the home sideline, the chain gang drops a yardstick straight down (or up) from each cleat print to the wraith\'s chalk line; prints above the line get a green flag (positive residual), prints below get a red flag (negative). The yardsticks clatter on the turf.',
      apply: [
        'Compute ŷ by substituting x into the equation.',
        'Compute residual = y − ŷ, keeping the sign.',
        'Interpret: "the actual __ was __ units above/below the predicted __."',
        'Check that the x-value is within the data range before trusting ŷ.',
      ],
      traps: [
        'Computing predicted − actual.',
        'Dropping the intercept when computing ŷ.',
        'Saying a positive residual means the line overpredicted.',
        'Treating ŷ as the exact y for every individual.',
      ],
    },
    {
      id: 'r-squared',
      title: 'The Coefficient of Determination r²',
      core: 'r² is the square of the correlation, and it measures the fraction of the variation in y that is accounted for by the linear model using x. Interpret it as: "About __% of the variation in [y] is accounted for by the linear relationship with [x]." r² is between 0 and 1 and has no sign, so it cannot tell you direction; to recover r from r², take the square root and attach the sign of the slope. r² stays the same if x and y are swapped. A high r² means the line\'s predictions are closer to the actual values overall, but it does not mean any prediction is exactly right and it says nothing about causation.',
      keyTerms: [
        ['r²', 'proportion of variation in y accounted for by the linear model'],
        ['r from r²', 'r = ±√r², with the sign of the slope'],
        ['variation in y', 'how much the response values differ from ȳ'],
      ],
      casino: {
        analogy: 'Think of r² like the share of a game\'s session-to-session swing that a single known factor (bet size, say) accounts for. If r² = 0.64, about 64% of the variation in swing size goes with bet size; the other 36% is everything else, such as the random outcomes of the spins.',
        breaks: 'Breaks: r² is not a win rate or an RTP, and it does not mean 64% of sessions are predicted correctly.',
      },
      hawks: {
        analogy: 'If r² = 0.49 for reps vs yards, about 49% of the variation in players\' yards is accounted for by the linear relationship with reps; the rest comes from blocking, defenses, weather, and luck.',
        breaks: 'Breaks: "accounted for" is a statistical statement, not a claim that reps produce 49% of a player\'s yards.',
      },
      table: {
        caption: 'r ↔ r² CONVERSION TABLE',
        cols: ['r', 'r²', 'Interpretation'],
        rows: [
          ['±0.3', '0.09', '9% of variation in y accounted for'],
          ['±0.5', '0.25', '25%'],
          ['±0.7', '0.49', '49%'],
          ['±0.9', '0.81', '81%'],
        ],
      },
      mnemonic: '"Square it to share it": r² is the SHARE of y\'s variation the line accounts for. "Root it and sign it" to go back to r.',
      palace: 'At the home sideline the wraith holds up a pie-shaped foam finger; the slice painted with the chalk line is r², the share of the cleat prints\' up-and-down scatter the line accounts for. The rest of the pie is soggy and labeled "other."',
      apply: [
        'Square r to get r², or root r² and use the slope\'s sign to get r.',
        'Write the full template: "About __% of the variation in [y] is accounted for by the linear relationship with [x]."',
        'Never use r² to state direction or causation.',
      ],
      traps: [
        'Reporting |r| as the percent (forgetting to square).',
        'Forgetting the sign when converting r² back to r.',
        'Reading r² as the percent of correct predictions.',
        'Treating r² as proof of causation.',
      ],
    },
    {
      id: 'slope-intercept-meaning',
      title: 'Interpreting Slope and Intercept in Context',
      core: 'The slope b is the predicted change in y for each one-unit increase in x: "For each additional [x unit], the predicted [y] increases (or decreases) by about b [y units]." The intercept a is the predicted y when x = 0: "When [x] is 0, the predicted [y] is a." Use the word "predicted" (or "on average") because the line describes the average trend, not every individual. The intercept may have no practical meaning when x = 0 is impossible or far outside the data. The slope\'s units are y-units per x-unit. Do not claim that x causes y unless the data came from a randomized experiment.',
      keyTerms: [
        ['slope interpretation', 'predicted change in y per one-unit increase in x'],
        ['intercept interpretation', 'predicted y when x = 0'],
        ['"predicted"', 'the key word that keeps the statement about the average trend'],
      ],
      casino: {
        analogy: 'Read the slope like a paytable line: "for each extra chip bet, the predicted swing grows by, say, $2.40." The intercept is the predicted swing at a 0-chip bet, which may mean nothing, like reading the payout for a bet nobody can place.',
        breaks: 'Breaks: a paytable is an exact rule for every play, but a slope is an average trend, so no individual session is promised that change.',
      },
      hawks: {
        analogy: 'If predicted yards = 15 + 1.8(reps), each extra weekly rep goes with about 1.8 more predicted yards. The intercept says a player with 0 reps is predicted to gain 15 yards, which is meaningless if every player in the data took at least 20 reps.',
        breaks: 'Breaks: the slope does not say an extra rep will give any specific player 1.8 more yards, and it does not show reps cause yards.',
      },
      table: {
        caption: 'INTERPRETATION TEMPLATES',
        cols: ['Piece', 'Template'],
        rows: [
          ['Slope b', 'For each 1-[unit] increase in [x], the predicted [y] changes by b [y units].'],
          ['Intercept a', 'When [x] = 0, the predicted [y] is a [y units].'],
          ['Caution', 'Intercept may be meaningless if x = 0 is outside the data.'],
        ],
      },
      mnemonic: '"PCU": Predicted, Context, Units. Every slope or intercept sentence needs all three.',
      palace: 'On the home sideline the wraith\'s chalk line has a staircase carved into it: one step right (one unit of x) and the step\'s height is painted with the slope in y-units. Where the line hits the sideline wall at x = 0, a sign reads "intercept: maybe nobody lives here."',
      apply: [
        'Name the units of x and y from the stem.',
        'Slope: "For each 1-[x unit] increase in [x], the predicted [y] increases/decreases by |b| [y units]."',
        'Intercept: "When [x] is 0, the predicted [y] is a." Then judge whether x = 0 makes sense.',
        'Avoid causal language unless there was random assignment.',
      ],
      traps: [
        'Leaving out "predicted," which makes the statement deterministic.',
        'Swapping x and y in the slope sentence.',
        'Interpreting a meaningless intercept literally.',
        'Saying the slope proves x causes y.',
      ],
    },
    {
      id: 'regression-cautions',
      title: 'Extrapolation, Lurking Variables, and Causation',
      core: 'A regression line is trustworthy only within the range of x-values used to fit it. Extrapolation, predicting for x-values outside that range, assumes the pattern continues where there is no data, and it is unreliable even when r is close to ±1. Association does not imply causation: in observational data, a lurking variable (a third variable not in the study) may drive both x and y. Only a well-designed experiment with random assignment can support the claim that changing x causes changes in y. Correlation and the LSRL describe linear relationships only, and the line describes averages, not individuals.',
      keyTerms: [
        ['extrapolation', 'predicting outside the observed range of x; unreliable'],
        ['interpolation', 'predicting inside the observed range of x'],
        ['lurking variable', 'a variable not in the study that may affect both x and y'],
        ['causation', 'supported only by randomized experiments'],
      ],
      casino: {
        analogy: 'A line built from bets of, say, 5 to 50 chips cannot tell you what a 500-chip bet does, just as a paytable for the penny slots tells you nothing about the high-limit room. And a trend between two things in past sessions, like time in the casino and money spent, may come from a third factor, such as how much money a player walked in with.',
        breaks: 'Breaks: in a casino you could read the high-limit paytable directly; in real data there is no table beyond the range you observed, which is why extrapolation is a guess.',
      },
      hawks: {
        analogy: 'The wraith\'s chalk line runs off the last cleat print and into the tunnel fog, where nobody has any data; its voice cracks because predictions out there are unreliable. And if players with bigger cleat sizes rush for more yards, size of player (a lurking variable) may explain both.',
        breaks: 'Breaks: football coaches can sometimes test changes in practice; without random assignment in a real experiment, a sideline pattern still cannot prove cause.',
      },
      table: {
        caption: 'CAUTION PAYTABLE',
        cols: ['Situation', 'Verdict'],
        rows: [
          ['x inside the data range', 'Prediction reasonable'],
          ['x outside the data range', 'Extrapolation: unreliable'],
          ['Observational data, strong r', 'Association only; consider lurking variables'],
          ['Randomized experiment, strong effect', 'Cause and effect can be supported'],
        ],
      },
      mnemonic: '"Stay on the field": don\'t run the line into the tunnel (extrapolation). "Third wheel" for lurking variables. "No random assignment, no cause."',
      palace: 'At the end of the home sideline, the wraith\'s chalk line keeps running past the last cleat print and vanishes into the cold, wet tunnel fog where nobody has any data; its voice cracks into a squeal. Behind it, an unseen figure (the lurking variable) pulls both the x-rope and the y-rope at once.',
      apply: [
        'Check the x-range of the data before using any prediction; flag extrapolation by name.',
        'For a causal claim, ask: was there random assignment? If not, name a plausible lurking variable.',
        'Phrase conclusions about association, not cause, for observational data.',
        'Remember a great fit inside the range says nothing about outside it.',
      ],
      traps: [
        'Trusting extrapolation because r is high.',
        'Concluding causation from observational data.',
        'Using the line to make exact predictions for one individual.',
        'Forgetting to name a specific lurking variable when asked.',
      ],
    },
  ],
  strategy: {
    memorize: [
      'Spaced review on days 1, 3, 7: write b = r·s_y/s_x, a = ȳ − b·x̄, residual = y − ŷ, and r² meaning from memory.',
      'Chunk the unit into "build the line" (b, a), "use the line" (ŷ, residuals), and "judge the line" (r, r², cautions).',
      'Memorize the three interpretation templates (slope, intercept, r²) word for word, then swap in new contexts.',
      'Walk the home sideline palace: scattered cleat prints (r), chalk line with golden stake (LSRL), yardsticks and flags (residuals), pie finger (r²), staircase (slope), tunnel fog (extrapolation).',
      'Retrieval cue: "Y on top, A minus P, square to share, stay on the field."',
    ],
    apply: [
      'Always write the equation with a hat and variable names: predicted [y] = a + b([x]).',
      'Show substitution for every calculation (b, a, ŷ, residual).',
      'Interpretations must include "predicted," the context, and units.',
      'Before predicting, check whether x is inside the data range; if not, call it extrapolation.',
      'When asked about cause, mention random assignment or name a lurking variable.',
      'For an r-from-r² question, take the square root and use the sign of the slope.',
    ],
  },
}
