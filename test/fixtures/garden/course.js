// TEST FIXTURE ONLY: a tiny course that is nothing like the built-in ones.
// It has no exam weights, no exam date, no banned terms, no trademark notice,
// no free response, no chapters, no hand-named critters and no unit themes.
// If the app works with this, it works with any course. Never imported by src/.
export default {
  id: 'garden',
  name: 'Kitchen Garden Basics',
  shortLabel: 'Garden',
  units: [
    { num: 1, name: 'Soil and Water' },
    { num: 2, name: 'Seeds and Seasons' },
  ],
}
