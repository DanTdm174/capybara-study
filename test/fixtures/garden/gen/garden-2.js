import { factPool } from '../../../../src/gen/core.js'

export default {
  unitId: 'garden-2',
  generators: [
    factPool({
      id: 'garden2-germination', concept: 'germination', stem: 'germination',
      truths: ['A seed needs water to germinate.', 'Many seeds germinate faster in warm soil.', 'The root usually emerges before the shoot.', 'A seed carries stored food for the seedling.'],
      falses: ['Seeds germinate only in direct sunlight.', 'A seed has no stored food at all.', 'Germination needs no water.', 'The leaves always emerge before the root.'],
    }),
    factPool({
      id: 'garden2-frost', concept: 'frost-dates', stem: 'frost dates',
      truths: ['Tender seedlings are planted out after the last frost.', 'A frost date is an average, not a promise.', 'Row covers can protect plants from a light frost.', 'Cold air settles in low spots.'],
      falses: ['Frost only happens in midwinter.', 'A frost date guarantees no later frost.', 'Tomatoes are best planted before the last frost.', 'Cold air rises to the tops of hills.'],
    }),
  ],
}
