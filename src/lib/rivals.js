// Procedural rivals: every unit needs someone to study against, including units
// in courses nobody wrote a theme for (future built-ins, courses made in the
// Workshop). The name, title and attack set are derived from the unit id, so
// they are the same on every launch. Pure: no DOM.
import { hash, makeRng } from '../gen/core.js'

const FIRST = ['Bram', 'Odo', 'Pip', 'Wren', 'Tansy', 'Moss', 'Juno', 'Fig', 'Sorrel', 'Tolly', 'Nettle', 'Quill', 'Hobb', 'Marlow', 'Peony', 'Birch', 'Dill', 'Yarrow', 'Cobb', 'Plum']
const KIND = ['Otter', 'Heron', 'Tanuki', 'Marten', 'Pika', 'Badger', 'Crane', 'Newt', 'Hare', 'Loach', 'Macaque', 'Stoat', 'Egret', 'Dormouse', 'Toad', 'Vole']
const TITLE = ['Certain, and Mistaken', 'Read It Once, Years Ago', 'Skimmed the Summary', 'Has a Theory', 'Never Checks the Notes', 'Confident Since Breakfast', 'Heard It Somewhere', 'Will Not Be Looking It Up']

// Study-habit misconceptions fit any course. Each is followed by its correction.
const TAUNTS = [
  { wrong: 'Rereading the notes again is the same as knowing them!', right: 'Rereading feels fluent but builds little memory. Closing the notes and recalling is what makes it stick.' },
  { wrong: 'One long cram the night before beats a week of short reviews!', right: 'Spaced practice wins: the same minutes spread over several days are remembered far longer.' },
  { wrong: 'If you got it right once, you never need to see it again!', right: 'One correct answer can be luck or short-term memory. It is learned when you can still recall it days later.' },
  { wrong: 'Missing a question means you are bad at this!', right: 'A miss is information: it shows exactly what to review next, and correcting it is when the learning happens.' },
  { wrong: 'Study one topic until it is perfect before touching the next!', right: 'Mixing topics is harder in the moment and better for the test, because the test will not sort questions for you.' },
  { wrong: 'Highlighting the whole page counts as studying it!', right: 'Marking text is not retrieval. Ask yourself a question about it and answer from memory.' },
]

const TELEGRAPH_SETS = [
  [
    { name: 'Confident Hunch', tell: 'Your rival takes a deep breath and prepares to be very sure about something.', kind: 'heavy' },
    { name: 'Change of Subject', tell: 'Your rival glances at the snack table and starts a different conversation.', kind: 'debuff' },
    { name: 'Wall of Notes', tell: 'A stack of unread notes rises between you.', kind: 'shield' },
  ],
  [
    { name: 'Three Quick Guesses', tell: 'Your rival holds up three fingers and starts guessing.', kind: 'multi' },
    { name: 'Borrowed Pencil', tell: 'Your rival eyes your supplies with interest.', kind: 'drain' },
    { name: 'Big Wrong Idea', tell: 'Your rival stands on a rock to make an announcement.', kind: 'heavy' },
  ],
  [
    { name: 'Long Story', tell: 'Your rival begins, "So, funny thing about that..."', kind: 'debuff' },
    { name: 'Second Helping', tell: 'Your rival reaches toward your basket.', kind: 'drain' },
    { name: 'Folded Arms', tell: 'Your rival settles in and refuses to be convinced.', kind: 'shield' },
  ],
]

/** A complete unit theme for a unit that has none. Same unit id, same rival. */
export function proceduralRival(unit, stopName) {
  const rng = makeRng(parseInt(hash(`rival:${unit.id}`), 36) >>> 0)
  const first = rng.pick(FIRST)
  const kind = rng.pick(KIND)
  return {
    boss: `${first} the ${kind}`,
    bossTitle: rng.pick(TITLE),
    sprite: null, // drawn procedurally from the unit id (src/lib/critters.js, rivalSprite)
    bossColor: unit.color,
    arena: stopName || 'The Study Rocks',
    taunt: rng.sample(TAUNTS, 3),
    telegraphs: rng.pick(TELEGRAPH_SETS),
    procedural: true,
  }
}
