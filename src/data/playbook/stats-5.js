// Field Guide chapter: AP Statistics Unit 5 (2026–27 framework)
// Regression Analysis (descriptive). Stop: The Stepping Stones. Rival: Stilts the Heron.
export default {
  unitId: 'stats-5',
  hook: 'AT FIRST LIGHT ON THE STEPPING STONES, STILTS THE HERON IS LAYING HER BAMBOO POLE THROUGH THE WET PAWPRINTS. She says correlation means cause and her line is good forever; it means neither. Measure the gaps, read the slope, and stop at the edge of the data.',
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
      valley: {
        analogy: 'Plot each guest’s minutes in the hot pool (x) against cups of tea afterward (y). If the points hug an upward-sloping line, r is near +1; a shapeless cloud of points means r is near 0.',
        breaks: 'A strong r does not show that soaking causes thirst. Something else, such as a cold day, could lengthen the soaks and also send guests to the kettle.',
      },
      everyday: {
        analogy: 'Plot hours of practice against songs learned for many students in a music club. A tight upward band means r is strongly positive, a tight downward band would mean strongly negative, and points scattered everywhere give r near 0.',
        breaks: 'More practice going with more songs does not by itself show practice caused it; students who learn quickly may simply enjoy practicing more.',
      },
      table: {
        caption: 'HOW TO READ r STRENGTH',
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
      palace: 'At first light on the Stepping Stones, wet pawprints are scattered across the flat rocks; Stilts the Heron squints and croaks a number between −1 and 1 depending on how tightly the prints line up. When they form a perfect rising diagonal the number glows +1; when they scatter like spilled seeds she whispers 0.',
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
      valley: {
        analogy: 'Stilts lays a bamboo pole through the pawprints: its slope b = r·s_y/s_x uses how tightly the prints line up (r) and converts the spread in x into the spread in y. The pole is pinned at the average print, (x̄, ȳ), which fixes the intercept a = ȳ − b·x̄.',
        breaks: 'A heron can nudge a pole until it looks right. The LSRL is the one line that makes the sum of squared vertical residuals smallest, and a different sample of prints would give a different line.',
      },
      everyday: {
        analogy: 'A phone app draws a trend line for your hours of sleep (x) and quiz score (y): the slope is r times s_y over s_x, and the line runs through your average night and average score, (x̄, ȳ). From there the intercept follows.',
        breaks: 'The app’s line is estimated from past data, not a rule your body obeys. Add a few more nights and both slope and intercept can shift.',
      },
      table: {
        caption: 'LSRL FORMULAS',
        cols: ['Piece', 'Formula', 'Note'],
        rows: [
          ['Slope', 'b = r·s_y/s_x', 'y spread on top'],
          ['Intercept', 'a = ȳ − b·x̄', 'line goes through (x̄, ȳ)'],
          ['Prediction', 'ŷ = a + bx', 'use the hat on y'],
          ['SD units', 'x is k SDs from x̄ → ŷ is r·k SDs from ȳ', 'pulled toward the mean'],
        ],
      },
      mnemonic: '"Ruby Sees Yonder Stars eXactly": b = r·s_y/s_x (r times s_Y over s_X, Y on top). Then "Y-bar minus B x-bar" for a.',
      palace: 'At first light, Stilts tilts a long bamboo pole through the pawprints on the Stepping Stones until the squared gaps above and below it are as small as possible, measuring each gap straight up and down with a dripping reed. The pole is pinned with a golden peg at the spot marked (x̄, ȳ), and it smells like wet bamboo.',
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
      valley: {
        analogy: 'The line says that with 40 minutes of stone-skipping practice, a capybara should get, say, 85 skips in the next round. She gets 92, so her residual is +7 skips: the point sits above the line, and the line underpredicted her.',
        breaks: 'A residual is not a talent score. It mixes in luck, wind, the particular stones and everything else the line never saw.',
      },
      everyday: {
        analogy: 'A delivery app predicts your food will take 30 minutes for that distance (ŷ), and it takes 26. The residual is actual minus predicted, −4 minutes: below the line, so the app overpredicted.',
        breaks: 'One late or early order does not have to be balanced out by the next one. Residuals summing to 0 is a property of the least-squares fit on its own data, not a schedule for future orders.',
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
      palace: 'At first light on the Stepping Stones, the heron drops a marked reed straight down (or up) from the pole to each pawprint; prints above the pole get a green leaf (positive residual), prints below get a red leaf (negative). The reeds clack on the stone.',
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
      valley: {
        analogy: 'Suppose r² = 0.64 for soak length predicting cups of tea. Then about 64% of the variation in cups is accounted for by the linear relationship with soak length, and the other 36% goes with everything else.',
        breaks: 'r² is not the fraction of guests whose tea count is predicted correctly, and it does not mean soaking produces 64% of anyone’s thirst.',
      },
      everyday: {
        analogy: 'If r² = 0.49 for hours of practice predicting songs learned, about 49% of the variation in songs among students is accounted for by the linear relationship with practice. The rest comes from things such as song difficulty, prior experience and chance.',
        breaks: '"Accounted for" is a statistical statement, not a claim that practice produced 49% of any one student’s songs.',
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
      palace: 'At first light on the Stepping Stones, Stilts holds up a round rice cake; the slice brushed with bamboo green is r², the share of the pawprints’ up-and-down scatter that the pole accounts for. The rest of the cake is soggy and labeled "other."',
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
      valley: {
        analogy: 'If predicted skips = 15 + 1.8(practice throws), each extra practice throw goes with about 1.8 more predicted skips. The intercept says 0 practice throws gives 15 predicted skips, which is meaningless if every capybara in the data made at least 20 throws.',
        breaks: 'The slope does not promise any one capybara 1.8 more skips for one more throw, and it does not show the throws cause the skips.',
      },
      everyday: {
        analogy: 'On a trend line of pizza price against number of toppings, the slope reads: for each extra topping, the predicted price rises by, say, $2.40. The intercept is the predicted price with 0 toppings.',
        breaks: 'A printed menu charge is an exact rule for every order, but a regression slope is an average trend, so no individual pizza is promised that change.',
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
      palace: 'At first light, the heron’s bamboo pole has little steps notched into it above the Stepping Stones: one step right (one unit of x) and the step’s height is painted with the slope in y-units. Where the pole meets the bank post at x = 0, a sign reads "intercept: maybe nobody lives here."',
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
      valley: {
        analogy: 'A line built from soaks of, say, 5 to 50 minutes cannot tell you how much tea follows a 500-minute soak (extrapolation). And the trend between soak length and tea may come from a lurking variable such as a cold day, which drives both.',
        breaks: 'The heron could at least wade out and look. In a real data set there is nothing beyond the observed range of x to check, and only a randomized experiment can settle the question of cause.',
      },
      everyday: {
        analogy: 'Among young children, bigger shoe size goes with higher reading scores, but age, a lurking variable, drives both. And a line fitted to ages 5 through 10 says nothing trustworthy about a 40-year-old’s shoes.',
        breaks: 'Here the lurking variable is easy to guess. In many studies it is hidden or unmeasured, so failing to think of one is not evidence of causation.',
      },
      table: {
        caption: 'CAUTION CHECK',
        cols: ['Situation', 'Verdict'],
        rows: [
          ['x inside the data range', 'Prediction reasonable'],
          ['x outside the data range', 'Extrapolation: unreliable'],
          ['Observational data, strong r', 'Association only; consider lurking variables'],
          ['Randomized experiment, strong effect', 'Cause and effect can be supported'],
        ],
      },
      mnemonic: '"Stay on the stones": don\'t run the line out over open water (extrapolation). "Third wheel" for lurking variables. "No random assignment, no cause."',
      palace: 'At first light, the heron’s bamboo pole keeps running past the last stepping stone, out over open water where there are no pawprints at all; she walks out along it and lands with a cold splash. Beneath the ripples, an unseen shape (the lurking variable) tugs both the x-string and the y-string at once.',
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
      'Walk the Stepping Stones palace: scattered pawprints (r), bamboo pole with golden peg (LSRL), reeds and leaves (residuals), rice cake (r²), notched steps (slope), open water (extrapolation).',
      'Retrieval cue: "Y on top, A minus P, square to share, stay on the stones."',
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
