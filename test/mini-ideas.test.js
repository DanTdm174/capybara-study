// Ideas ported from Mini Capybara Study, rebuilt on this app's engine:
// 1. the valley closes for the day, 2. paste-to-course, 3. a rival's confident claim.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { UNIT_THEME, VOICE } from '../src/data/theme.js'
import { proceduralRival } from '../src/lib/rivals.js'
import { rivalClaim, claimAfter, rivalName } from '../src/lib/claims.js'
import {
  newSave, mergeSave, rollDaily, campAnswer, dueForEnabled, valleyShouldClose, isValleyClosed, closeValley, todaySummary,
  CLOSING_ANSWERS, LEARNED_CAP,
} from '../src/lib/engine.js'

const DAY = 86400000
const NOON = new Date(2027, 0, 5, 12).getTime()
const card = (i, unitId = 'stats-1') => ({ unitId, concept: `k${i}`, id: `k${i}`, prompt: 'p', choices: [], correctId: 'c0' })
/** Answer n different concepts right, one a minute apart. */
function study(save, n, { unitId = 'stats-1', from = 0, correct = true } = {}) {
  let s = save
  for (let i = from; i < from + n; i++) s = campAnswer(s, card(i, unitId), correct, NOON + i * 60000).save
  return s
}
const fresh = () => rollDaily(newSave(), NOON)

// ---------------------------------------------------------------------------
// 1. THE VALLEY CLOSES FOR TODAY
// ---------------------------------------------------------------------------
test('a fresh save has nothing due, but is not closed: closing needs a real session', () => {
  const s = fresh()
  assert.deepEqual(dueForEnabled(s, NOON), [])
  assert.equal(valleyShouldClose(s, NOON), false)
  assert.equal(isValleyClosed(s, NOON), false)
})

test('the valley closes on the answer that finishes a session with no reviews due', () => {
  let s = study(fresh(), CLOSING_ANSWERS - 1)
  assert.equal(isValleyClosed(s, NOON + 3600e3), false, 'one answer short')
  s = study(s, 1, { from: 50 })
  assert.equal(isValleyClosed(s, NOON + 3600e3), true)
  assert.deepEqual(todaySummary(s), { answered: CLOSING_ANSWERS, correct: CLOSING_ANSWERS, learned: s.daily.learned })
  assert.equal(s.daily.learned.length, CLOSING_ANSWERS)
  assert.equal(s.daily.learned[0], 'stats-1/k0')
})

test('a review that is still due keeps the valley open', () => {
  let s = study(fresh(), CLOSING_ANSWERS - 1)
  s = campAnswer(s, card(99), false, NOON + 99 * 60000).save // a miss goes to box 1, due now
  assert.equal(s.daily.progress.answered, CLOSING_ANSWERS)
  assert.equal(isValleyClosed(s, NOON + 4 * 3600e3), false)
  assert.deepEqual(dueForEnabled(s, NOON + 4 * 3600e3), ['stats-1/k99'])
})

test('only the courses switched on count: a due review in another course does not hold the valley open', () => {
  let s = study(fresh(), CLOSING_ANSWERS - 1)
  s = campAnswer(s, card(99, 'bio-1'), false, NOON + 99 * 60000).save // due, but in biology
  s = { ...s, settings: { ...s.settings, courses: ['stats'] } }
  assert.deepEqual(dueForEnabled(s, NOON + 4 * 3600e3), [])
  assert.equal(valleyShouldClose(s, NOON + 4 * 3600e3), true)
  s = { ...s, settings: { ...s.settings, courses: ['bio'] } }
  assert.deepEqual(dueForEnabled(s, NOON + 4 * 3600e3), ['bio-1/k99'])
})

test('once closed it stays closed all day, even after a later miss, and opens on the next local day', () => {
  let s = study(fresh(), CLOSING_ANSWERS)
  assert.equal(isValleyClosed(s, NOON), true)
  s = campAnswer(s, card(0), false, NOON + 5 * 3600e3).save // a miss elsewhere (a Field Guide drill) makes a review due
  assert.equal(dueForEnabled(s, NOON + 5 * 3600e3).length, 1)
  assert.equal(isValleyClosed(s, NOON + 5 * 3600e3), true, 'nothing reopens practice')
  assert.equal(closeValley(s, NOON), s, 'closing twice changes nothing')
  const tomorrow = NOON + DAY
  assert.equal(isValleyClosed(s, tomorrow), false, 'the day stamp alone reopens it, before anything rolls')
  const rolled = rollDaily(s, tomorrow)
  assert.equal(rolled.daily.closed, false)
  assert.deepEqual(rolled.daily.learned, [])
  assert.equal(rolled.daily.progress.answered, undefined)
  assert.equal(rollDaily(s, NOON + 3600e3), s, 'the same day keeps it')
})

test('old, odd and imported saves load with a real closed flag and a short list of strings', () => {
  assert.equal(mergeSave({ ...newSave(), daily: undefined }).daily.closed, false)
  const junk = mergeSave({ ...newSave(), daily: { date: '2027-01-05', progress: {}, claimed: {}, closed: 'yes', learned: [1, null, 'a/b', 'a/b', { x: 1 }, 'x'.repeat(500)] } })
  assert.equal(junk.daily.closed, false)
  assert.deepEqual(junk.daily.learned, ['a/b'])
  const real = mergeSave({ ...newSave(), daily: { date: '2027-01-05', progress: {}, claimed: {}, closed: true, drilled: ['k'], learned: Array.from({ length: 500 }, (_, i) => `u/${i}`) } })
  assert.equal(real.daily.closed, true)
  assert.equal(real.daily.learned.length, LEARNED_CAP)
  assert.deepEqual(real.daily.drilled, ['k'], 'other daily fields survive')
  assert.equal(mergeSave(JSON.parse(JSON.stringify(study(fresh(), CLOSING_ANSWERS)))).daily.closed, true, 'a closed day survives a save and load')
})

// ---------------------------------------------------------------------------
// 3. THE RIVAL'S CONFIDENT CLAIM
// ---------------------------------------------------------------------------
const quiz = (unitId = 'stats-1') => ({
  unitId, correctId: 'c2', explanation: 'Because.',
  choices: [{ id: 'c0', text: 'Mean' }, { id: 'c1', text: 'Mode' }, { id: 'c2', text: 'Median' }, { id: 'c3', text: 'Range' }],
})
const grid = Array.from({ length: 11 }, (_, i) => i / 10).flatMap((choice) => Array.from({ length: 11 }, (_, j) => ({ choice, line: j / 10 })))

test('the rival backs one of the wrong choices, never the right one, and quotes it', () => {
  const q = quiz()
  const backed = new Set()
  for (const rolls of grid) {
    const c = rivalClaim(q, rolls)
    assert.notEqual(c.choiceId, 'c2', 'the right answer is never claimed')
    assert.equal(q.choices.find((x) => x.id === c.choiceId).text, c.text)
    assert.ok(c.line.includes(`“${c.text}”`), c.line)
    assert.doesNotMatch(c.line, /undefined|NaN|\{a\}|\[object/)
    assert.equal(c.rival, 'Honk Loudwater')
    backed.add(c.choiceId)
  }
  assert.deepEqual([...backed].sort(), ['c0', 'c1', 'c3'], 'any wrong choice can be the one')
  assert.deepEqual(rivalClaim(q, { choice: 0.4, line: 0.7 }), rivalClaim(q, { choice: 0.4, line: 0.7 }), 'same rolls, same claim')
  assert.ok(rivalClaim(q, { choice: 1, line: 1 }), 'a roll of exactly 1 stays in range')
})

test('every line is in the theme voice and uses its choice exactly once', () => {
  assert.ok(VOICE.rivalClaims.length >= 4 && VOICE.rivalConcedes.length >= 3)
  for (const line of VOICE.rivalClaims) {
    assert.equal(line.split('{a}').length, 2, line)
    assert.doesNotMatch(line, /[A-Z]{4,}|!/, 'no shouting')
  }
  for (const line of VOICE.rivalConcedes) { assert.doesNotMatch(line, /[A-Z]{4,}|!/, 'no shouting'); assert.doesNotMatch(line, /fail/i) }
})

test('whatever the answer text holds, it stays text in the line', () => {
  const q = { ...quiz(), choices: [{ id: 'c0', text: '$& and $1 <b>x</b>' }, { id: 'c1', text: 'ok' }, { id: 'c2', text: 'right' }, { id: 'c3', text: 'fine' }] }
  const c = rivalClaim(q, { choice: 0, line: 0 })
  assert.equal(c.text, '$& and $1 <b>x</b>')
  assert.ok(c.line.includes('“$& and $1 <b>x</b>”'))
})

test('after the answer the correction comes with the claim, so a wrong statement is never left alone', () => {
  const q = quiz()
  const c = rivalClaim(q, { choice: 0, line: 0 })
  const after = claimAfter(c, q)
  assert.match(after.notSo, /^Not so: “Mean” is not the answer here\. It is “Median”\.$/)
  assert.ok(VOICE.rivalConcedes.includes(after.concede))
})

test('every kind of rival can make a claim: written, procedural, and none at all', () => {
  assert.equal(rivalName('stats-2'), 'Dabble')
  assert.equal(rivalName('bio-3') !== '', true)
  UNIT_THEME['zz-1'] = proceduralRival({ id: 'zz-1', color: '#ffffff' }, 'The Study Rocks') // what a course made in the Workshop gets
  try {
    const c = rivalClaim(quiz('zz-1'), { choice: 0.5, line: 0.5 })
    assert.match(c.rival, /^[A-Z][a-z]+$/)
    assert.doesNotMatch(c.line, /undefined/)
  } finally { delete UNIT_THEME['zz-1'] }
  assert.equal(rivalClaim(quiz('nowhere-1'), { choice: 0, line: 0 }), null, 'no rival, no claim')
  assert.equal(rivalClaim({ ...quiz(), choices: [{ id: 'c2', text: 'x' }] }, { choice: 0, line: 0 }), null, 'nothing wrong to back')
  assert.equal(rivalClaim({ ...quiz(), choices: [{ id: 'c0', text: ' ' }, { id: 'c2', text: 'x' }] }, { choice: 0, line: 0 }), null, 'a blank choice is not backed')
  assert.equal(rivalClaim(undefined, { choice: 0, line: 0 }), null)
})
