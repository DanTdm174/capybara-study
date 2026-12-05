// Engine tests: the reducer is pure and takes its random rolls as inputs, so
// every economy rule can be pinned down exactly. Run: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  newSave, mergeSave, resolvePull, effectiveRates, campAnswer, recordAnswer, dueConcepts,
  startFight, resolveRound, finishFight, equip, scrap, claimQuest, questsFor, rollDaily,
  RARITY_ODDS, PITY_EPIC, PITY_MYTHIC, CAMP_CHIPS, FEVER_AT, MAX_STARS, DUPE_REFUND, movesFor, HERO_BY_ID,
} from '../src/lib/engine.js'
import { BANNERS, GEAR, UNIT_THEME } from '../src/data/theme.js'

const COMMON_ROLL = 0.99 // lands in the common band
const q = (unitId = 'stats-1', concept = 'x') => ({ unitId, concept })

test('epic pity: the 10th pull without epic+ is epic or better', () => {
  let s = newSave()
  for (let i = 1; i < PITY_EPIC; i++) {
    const r = resolvePull(s, { rarity: COMMON_ROLL, kind: 0.9, pick: 0, featured: 1 }, BANNERS[0].id)
    assert.equal(r.result.rarity, 'common')
    s = r.save
  }
  const r = resolvePull(s, { rarity: COMMON_ROLL, kind: 0.9, pick: 0, featured: 1 }, BANNERS[0].id)
  assert.equal(r.result.rarity, 'epic')
  assert.equal(r.result.pity, true)
  assert.equal(r.save.pity.sinceEpic, 0)
})

test('mythic pity: the 60th pull without mythic is mythic', () => {
  let s = newSave()
  s = { ...s, pity: { sinceEpic: 0, sinceMythic: PITY_MYTHIC - 1, total: 0 } }
  const r = resolvePull(s, { rarity: COMMON_ROLL, kind: 0.9, pick: 0, featured: 1 }, BANNERS[0].id)
  assert.equal(r.result.rarity, 'mythic')
  assert.deepEqual([r.save.pity.sinceEpic, r.save.pity.sinceMythic], [0, 0])
})

test('a lucky natural roll is not labeled as a pity hit', () => {
  const r = resolvePull(newSave(), { rarity: 0, kind: 0.9, pick: 0, featured: 1 }, BANNERS[0].id)
  assert.equal(r.result.rarity, 'mythic')
  assert.equal(r.result.pity, false)
})

test('max-star dupes refund chips instead of adding stars', () => {
  const s0 = newSave()
  const id = s0.activeHero
  const rarity = HERO_BY_ID[id].rarity
  const s = { ...s0, heroes: { [id]: { ...s0.heroes[id], stars: MAX_STARS } } }
  // force a hero drop of the starter's rarity, picking the starter
  const band = { common: 0.99, rare: RARITY_ODDS.mythic + RARITY_ODDS.epic + 0.01, epic: RARITY_ODDS.mythic + 0.01, mythic: 0 }[rarity]
  for (let pick = 0; pick < 1; pick += 0.05) {
    const r = resolvePull(s, { rarity: band, kind: 0, pick, featured: 1 }, BANNERS[0].id)
    if (r.result.id !== id) continue
    assert.equal(r.result.refund, DUPE_REFUND[rarity])
    assert.equal(r.save.chips, s.chips + DUPE_REFUND[rarity])
    return
  }
  assert.fail('never drew the starter hero')
})

test('effective rates: sum to 1, and pity lifts epic and mythic above base', () => {
  const r = effectiveRates()
  const sum = Object.values(r).reduce((a, b) => a + b, 0)
  assert.ok(Math.abs(sum - 1) < 1e-9)
  assert.ok(r.mythic > RARITY_ODDS.mythic)
  assert.ok(r.epic > RARITY_ODDS.epic)
})

test('camp: fever doubles chips at the 3rd straight correct answer; golden is ×5', () => {
  let s = newSave()
  const gains = []
  for (let i = 0; i < FEVER_AT; i++) {
    const r = campAnswer(s, q(), true, 0)
    gains.push(r.gain.chips)
    s = r.save
  }
  assert.deepEqual(gains, [CAMP_CHIPS, CAMP_CHIPS, CAMP_CHIPS * 2])
  assert.equal(campAnswer(newSave(), q(), true, 0, { golden: true }).gain.chips, CAMP_CHIPS * 5)
  const miss = campAnswer(s, q(), false, 0)
  assert.equal(miss.gain.chips, 0)
  assert.equal(miss.save.combo.streak, 0)
})

test('leitner: correct answers climb boxes, a miss drops to box 1 and is due now', () => {
  const DAY = 86400000
  let s = newSave()
  s = recordAnswer(s, q(), true, 0)
  assert.equal(s.concepts['stats-1/x'].box, 2)
  s = recordAnswer(s, q(), true, 0)
  assert.equal(s.concepts['stats-1/x'].box, 3)
  assert.equal(s.concepts['stats-1/x'].due, 3 * DAY)
  assert.deepEqual(dueConcepts(s, DAY), [])
  s = recordAnswer(s, q(), false, DAY)
  assert.equal(s.concepts['stats-1/x'].box, 1)
  assert.deepEqual(dueConcepts(s, DAY), ['stats-1/x'])
})

// The v1 -> v2 migration of the game this one grew out of was removed on purpose,
// together with its save keys: this game must never read or overwrite that game's saves.
test('a save under any other game\'s key is ignored and left untouched', () => {
  const other = JSON.stringify({ xp: 500, chips: 99999, heroes: {} })
  withStorage({ 'some-other-game:v1': other, 'some-other-game:v2': other }, (store) => {
    const s = loadSave()
    assert.equal(s.chips, newSave().chips)
    assert.equal(store.get('some-other-game:v1'), other)
    assert.equal(store.get('some-other-game:v2'), other)
    assert.ok(SAVE_KEY.startsWith('capybara-study:'))
  })
})

test('settings migration: the old single-subject filter becomes a list of enabled course ids', () => {
  const base = newSave()
  const old = (settings) => mergeSave({ ...base, settings }).settings
  assert.deepEqual(old({ muted: true, subject: 'both', weakness: true, playlistId: 'x', musicSource: 'apple' }), { muted: true, weakness: true, courses: [] })
  assert.deepEqual(old({ subject: 'stats' }).courses, ['stats'])
  assert.deepEqual(old({ subject: 'bio' }).courses, ['bio'])
  assert.deepEqual(old({ subject: 'nonsense' }).courses, [])
  assert.deepEqual(old({ courses: ['bio', 'gone', 'bio', 7] }).courses, ['bio'], 'unknown, duplicate and junk ids are dropped')
  assert.deepEqual(old(undefined), { muted: false, weakness: false, courses: [] })
  // an empty list means every course: nothing is filtered out of practice
  assert.equal(unitPool(mergeSave({ ...base, settings: { subject: 'both' } })).length, 13)
  assert.ok(unitPool(mergeSave({ ...base, settings: { subject: 'bio' } })).every((w) => w.unit.courseId === 'bio'))
})

test('gear: cannot equip more copies than owned; worn gear cannot be scrapped', () => {
  const g = GEAR[0]
  let s = newSave()
  s = { ...s, gear: { [g.id]: 1 } }
  s = equip(s, s.activeHero, g.id)
  assert.equal(s.heroes[s.activeHero].equip[g.slot], g.id)
  assert.equal(scrap(s, g.id), s) // the only copy is worn
})

test('quests: claim pays once and only when the goal is met', () => {
  let s = rollDaily(newSave(), Date.UTC(2027, 0, 5, 12))
  const quest = questsFor(s.daily.date)[0]
  assert.equal(claimQuest(s, quest.id), s)
  s = { ...s, daily: { ...s.daily, progress: { [quest.stat]: quest.goal } } }
  const paid = claimQuest(s, quest.id)
  assert.equal(paid.chips, s.chips + quest.reward)
  assert.equal(claimQuest(paid, quest.id), paid)
})

test('fight: a fully correct run beats a level-1 boss and levels it up', () => {
  const s = newSave()
  let f = startFight(s, 'stats-1', 0)
  const moves = movesFor(f.heroId)
  const brace = moves.find((m) => m.kind === 'brace')
  let guard = 0
  while (f.phase !== 'won' && f.phase !== 'lost' && guard++ < 60) {
    // play like a person: brace into telegraphed heavy hits, otherwise attack; telegraphs rotate
    const move = UNIT_THEME['stats-1'].telegraphs[f.telegraph].kind === 'heavy' ? brace : moves[0]
    f = resolveRound(s, { ...f, move }, { correct: true, fast: false, rolls: { crit: 0.99, telegraph: (guard * 0.37) % 1 } })
  }
  assert.equal(f.phase, 'won')
  const done = finishFight(s, f, 0.99, 0.99)
  assert.equal(done.save.bosses['stats-1'].level, 2)
  assert.ok(done.save.chips > s.chips)
})

test('fight: a wrong answer makes the move fizzle and deals no damage', () => {
  const s = newSave()
  const f = startFight(s, 'bio-1', 0)
  const next = resolveRound(s, { ...f, move: movesFor(f.heroId)[0] }, { correct: false, fast: false, rolls: { crit: 0, telegraph: 0 } })
  assert.equal(next.boss.hp, f.boss.hp)
  assert.equal(next.lastEvent.dmgDealt, 0)
})

// ---------------------------------------------------------------------------
// WILDCARDS
// ---------------------------------------------------------------------------
import { unitPool, signWildcard, setBuddy, evolutions, canEncounter, buddyAssist, stageForBox, SIGN_BONUS, EVOLVE_BONUS, BUDDY_ASSIST, HOME_FIELD, loadSave, SAVE_KEY } from '../src/lib/engine.js'
import { WILDCARDS } from '../src/data/wildcards.js'

const WK = 'bio-1/water-hydrogen-bonding'
const wq = { unitId: 'bio-1', concept: 'water-hydrogen-bonding' }

test('wildcards: answering marks seen; only unsigned + correct can trigger scouting', () => {
  let s = recordAnswer(newSave(), wq, false, 0)
  assert.equal(s.wildcards.seen[WK], true)
  assert.equal(canEncounter(s, wq, false), false)
  assert.equal(canEncounter(s, wq, true), true)
  assert.equal(canEncounter(s, { unitId: 'bio-1', concept: null }, true), false) // classic questions
  s = signWildcard(s, WK, 0)
  assert.equal(canEncounter(s, wq, true), false)
})

test('wildcards: signing pays once, sets the first buddy, and matches the box stage', () => {
  let s = newSave()
  s = recordAnswer(s, wq, true, 0) // box 2
  s = recordAnswer(s, wq, true, 0) // box 3 -> REGULAR
  const signed = signWildcard(s, WK, 5)
  assert.equal(signed.chips, s.chips + SIGN_BONUS)
  assert.equal(signed.wildcards.signed[WK].stage, 2)
  assert.equal(signed.wildcards.buddy, WK)
  assert.equal(signWildcard(signed, WK, 6), signed)
  assert.equal(setBuddy(signed, 'stats-1/bias'), signed) // can't buddy an unsigned one
})

test('wildcards: evolve with the Leitner box, pay a bonus, and never de-evolve', () => {
  let s = signWildcard(newSave(), WK, 0)
  assert.equal(s.wildcards.signed[WK].stage, 1)
  let prev = s
  for (let i = 0; i < 4; i++) { prev = s; s = recordAnswer(s, wq, true, 0) } // box 1 -> 5
  assert.equal(s.wildcards.signed[WK].stage, 3)
  assert.deepEqual(evolutions(prev, s), [{ key: WK, stage: 3 }])
  const chipsBefore = signWildcard(newSave(), WK, 0).chips
  assert.equal(s.chips, chipsBefore + EVOLVE_BONUS[2] + EVOLVE_BONUS[3])
  s = recordAnswer(s, wq, false, 0) // box drops to 1
  assert.equal(s.wildcards.signed[WK].stage, 3)
})

test('wildcards: buddy assist scales by stage, home spring and restlessness', () => {
  assert.equal(buddyAssist(null, 'bio-1'), 0)
  assert.equal(buddyAssist({ key: WK, stage: 3, restless: false }, 'stats-1'), BUDDY_ASSIST[3])
  assert.equal(buddyAssist({ key: WK, stage: 3, restless: false }, 'bio-1'), Math.round(BUDDY_ASSIST[3] * HOME_FIELD))
  assert.ok(buddyAssist({ key: WK, stage: 3, restless: true }, 'bio-1') < buddyAssist({ key: WK, stage: 3, restless: false }, 'bio-1'))
  assert.deepEqual([1, 2, 3, 4, 5].map(stageForBox), [1, 1, 2, 2, 3])
})

test('wildcards: the buddy adds damage to a landed move in a fight', () => {
  const base = newSave()
  const withBuddy = signWildcard(base, WK, 0)
  const run = (s) => {
    const f = startFight(s, 'bio-1', 0, 0)
    return resolveRound(s, { ...f, move: movesFor(f.heroId)[0] }, { correct: true, fast: false, rolls: { crit: 0.99, telegraph: 0 } }).lastEvent.dmgDealt
  }
  assert.equal(run(withBuddy) - run(base), Math.round(BUDDY_ASSIST[1] * HOME_FIELD))
})

test('every concept has exactly one Wildcard with a unique name', () => {
  assert.equal(new Set(WILDCARDS.map((w) => w.key)).size, WILDCARDS.length)
  assert.equal(new Set(WILDCARDS.map((w) => w.name)).size, WILDCARDS.length)
})

// ---------------------------------------------------------------------------
// SAVE SAFETY
// ---------------------------------------------------------------------------
function withStorage(init, fn) {
  const store = new Map(Object.entries(init))
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) }
  try { return fn(store) } finally { delete globalThis.localStorage }
}

test('a pre-Wildcards v2 save loads with progress intact and empty Wildcards', () => {
  const old = newSave()
  delete old.wildcards
  old.chips = 4321
  old.concepts = { 'bio-1/water-hydrogen-bonding': { box: 4, due: 0, correct: 3, attempts: 3 } }
  const s = withStorage({ [SAVE_KEY]: JSON.stringify(old) }, () => loadSave())
  assert.equal(s.chips, 4321)
  assert.equal(s.concepts['bio-1/water-hydrogen-bonding'].box, 4)
  assert.deepEqual(s.wildcards, { signed: {}, seen: {}, buddy: null })
})

test('junk Wildcard data is sanitized, not fatal', () => {
  const old = newSave()
  old.wildcards = { signed: { 'nope/x': { stage: 3 }, [WK]: { stage: 99 } }, seen: 'bad', buddy: 'nope/x' }
  const s = withStorage({ [SAVE_KEY]: JSON.stringify(old) }, () => loadSave())
  assert.deepEqual(s.wildcards.signed, { [WK]: { stage: 3, at: 0 } })
  assert.equal(s.wildcards.buddy, null)
})

test('an unreadable save is backed up before a fresh one replaces it', () => {
  withStorage({ [SAVE_KEY]: '{not json' }, (store) => {
    const s = loadSave()
    assert.equal(s.chips, newSave().chips)
    assert.ok([...store.keys()].some((k) => k.startsWith(`${SAVE_KEY}:backup-`)))
  })
})

// ---------------------------------------------------------------------------
// Journal, written answers, challenges
// ---------------------------------------------------------------------------
import { logMistake, retryMistake, mistakePatterns, bumpHistory, frqFinish, challengeFinish, bestOnCode, MISTAKE_CAP, HISTORY_DAYS, FRQ_POINT_CHIPS, FRQ_BONUS, todayKey } from '../src/lib/engine.js'

const mcq = (id, unitId = 'stats-3', concept = 'one-prop-test') => ({
  id, unitId, concept, genId: 'g', kind: 'calc', prompt: `Q ${id}?`, explanation: 'because',
  choices: [{ id: 'c0', text: 'right' }, { id: 'c1', text: 'a' }, { id: 'c2', text: 'b' }, { id: 'c3', text: 'c' }], correctId: 'c0',
})

test('a miss goes on the tape with what you picked; a hit does not', () => {
  let s = newSave()
  s = recordAnswer(s, mcq('q1'), false, 1000, { picked: 'c2' })
  s = recordAnswer(s, mcq('q2'), true, 2000, { picked: 'c0' })
  assert.equal(s.mistakes.length, 1)
  assert.equal(s.mistakes[0].picked, 'c2')
  assert.equal(s.mistakes[0].fixed, false)
  // missing it again bumps it to the top with a miss count, no duplicate
  s = recordAnswer(s, mcq('q3'), false, 3000, { picked: 'c1' })
  s = recordAnswer(s, mcq('q1'), false, 4000, { picked: 'c3' })
  assert.deepEqual(s.mistakes.map((m) => m.id), ['q1', 'q3'])
  assert.equal(s.mistakes[0].misses, 2)
})

test('the tape is capped, and retrying fixes an entry', () => {
  let tape = []
  for (let i = 0; i < MISTAKE_CAP + 15; i++) tape = logMistake(tape, mcq(`q${i}`), 'c1', i)
  assert.equal(tape.length, MISTAKE_CAP)
  assert.equal(tape[0].id, `q${MISTAKE_CAP + 14}`)
  let s = { ...newSave(), mistakes: tape }
  s = retryMistake(s, tape[0].id, true, 'c0', 99)
  assert.equal(s.mistakes[0].fixed, true)
  s = retryMistake(s, tape[1].id, false, 'c2', 99)
  assert.equal(s.mistakes[1].misses, 2)
})

test('mistake patterns rank concepts by misses', () => {
  let tape = []
  tape = logMistake(tape, mcq('a', 'bio-6', 'mutations'), 'c1', 1)
  tape = logMistake(tape, mcq('b', 'bio-6', 'mutations'), 'c1', 2)
  tape = logMistake(tape, mcq('c', 'stats-5', 'r-squared'), 'c1', 3)
  const pats = mistakePatterns(tape)
  assert.equal(pats[0].key, 'bio-6/mutations')
  assert.equal(pats[0].misses, 2)
})

test('history counts every answer by day and keeps only recent days', () => {
  let s = newSave()
  const day = 86400000
  s = recordAnswer(s, q(), true, Date.UTC(2026, 10, 11, 18))
  s = recordAnswer(s, q(), false, Date.UTC(2026, 10, 11, 19))
  const k = todayKey(Date.UTC(2026, 10, 11, 18))
  assert.deepEqual(s.history[k], { a: 2, c: 1, f: 0 })
  let h = {}
  for (let i = 0; i < HISTORY_DAYS + 20; i++) h = bumpHistory(h, Date.UTC(2026, 0, 1, 12) + i * day, { a: 1 })
  assert.equal(Object.keys(h).length, HISTORY_DAYS)
})

test('written answers: rewards follow the drive result and stay bounded', () => {
  const td = frqFinish(newSave(), { templateId: 't', earned: 9, possible: 10, onTime: false }, 1)
  assert.equal(td.reward.drive.kind, 'td')
  assert.equal(td.reward.chips, 9 * FRQ_POINT_CHIPS + FRQ_BONUS.td)
  assert.equal(td.save.frq.best.t, 0.9)
  assert.equal(td.save.daily.progress.write, 1)
  const cheat = frqFinish(newSave(), { templateId: 't', earned: 999, possible: 10, onTime: true }, 1)
  assert.equal(cheat.reward.earned, 10, 'earned is clamped to possible')
  const none = frqFinish(newSave(), { templateId: 't', earned: 2, possible: 10, onTime: false }, 1)
  assert.equal(none.reward.drive.kind, 'downs')
})

test('challenges: chips per correct, best run per code', () => {
  let s = newSave()
  s = challengeFinish(s, { code: 'AAAA-BBBB-CCC', score: 6, count: 10, secs: 120 }, 1).save
  s = challengeFinish(s, { code: 'AAAA-BBBB-CCC', score: 8, count: 10, secs: 200 }, 2).save
  s = challengeFinish(s, { code: 'AAAA-BBBB-CCC', score: 8, count: 10, secs: 150 }, 3).save
  assert.deepEqual([bestOnCode(s, 'AAAA-BBBB-CCC').score, bestOnCode(s, 'AAAA-BBBB-CCC').secs], [8, 150])
  assert.equal(bestOnCode(s, 'ZZZZ-ZZZZ-ZZZ'), null)
})

test('old saves gain empty journal / written-answer / challenge data; junk is dropped', () => {
  const store = new Map()
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) }
  const old = newSave()
  delete old.history; delete old.mistakes; delete old.frq; delete old.challenges
  store.set(SAVE_KEY, JSON.stringify(old))
  let s = loadSave()
  assert.deepEqual([s.history, s.mistakes, s.challenges], [{}, [], []])
  assert.equal(s.frq.runs, 0)
  store.set(SAVE_KEY, JSON.stringify({ ...old, history: { junk: 1, '2026-11-01': { a: 'x', c: 2 } }, mistakes: [{ nope: 1 }, mcq('ok')], frq: { runs: 'NaN', best: { t: 7 } }, challenges: [null, { code: 'X', score: 3 }] }))
  s = loadSave()
  assert.deepEqual(Object.keys(s.history), ['2026-11-01'])
  assert.equal(s.history['2026-11-01'].a, 0)
  assert.equal(s.mistakes.length, 1)
  assert.equal(s.frq.best.t, 1)
  assert.equal(s.challenges.length, 1)
})
