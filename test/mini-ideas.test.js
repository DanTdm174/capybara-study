// Ideas ported from Mini Capybara Study, rebuilt on this app's engine:
// 1. the valley closes for the day, 2. paste-to-course, 3. a rival's confident claim.
import { test } from 'node:test'
import assert from 'node:assert/strict'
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
