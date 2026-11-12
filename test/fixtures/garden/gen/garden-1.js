import { factPool } from '../../../../src/gen/core.js'

export default {
  unitId: 'garden-1',
  generators: [
    factPool({
      id: 'garden1-compost', concept: 'compost', stem: 'compost',
      truths: ['Finished compost is dark and crumbly.', 'A compost pile needs air to break down well.', 'Dry leaves add carbon to a compost pile.', 'Compost improves how well soil holds water.'],
      falses: ['Compost must be sealed airtight.', 'Only meat scraps can be composted.', 'A compost pile works best when bone dry.', 'Finished compost smells strongly of ammonia.'],
    }),
    {
      id: 'garden1-watering', concept: 'watering', kind: 'calc', space: 9 * 6,
      make(rng) {
        const beds = rng.int(2, 10)
        const litres = rng.int(3, 8)
        return {
          prompt: `Each raised bed needs ${litres} litres of water. How many litres do ${beds} beds need?`,
          correct: String(beds * litres),
          wrongs: [String(beds + litres), String(beds * litres + litres), String(beds * litres - beds)], // added instead of multiplied; one bed too many; subtracted the bed count
          explanation: `${beds} beds × ${litres} litres each = ${beds * litres} litres. Adding the two numbers is the usual slip.`,
        }
      },
    },
  ],
}
