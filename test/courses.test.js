// Proof that the app is course-neutral: a tiny non-exam fixture course (2 units,
// 2 concepts each, no weights, no banned terms, no free response, no themes, no
// hand-named critters) is registered here, at test time only, and must show up
// in the bank, the validator, challenge codes and the engine with NO change to
// src/screens or src/lib/engine.js. (test/render.test.js server-renders the screens with it.)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { COURSES, COURSE_BY_ID, UNITS, UNIT_BY_ID, builtinCourses, enabledCourses, enabledUnits, unitTag, unitLabel, frqTemplates, daysToExam, registerCourse, unregisterCourse } from '../src/data/courses.js'
import { UNIT_THEME } from '../src/data/theme.js'
import { WILDCARD_BY_KEY } from '../src/data/wildcards.js'
import { installCourse, uninstallCourse } from '../src/lib/registry.js'
import { makeGenerators, makeBank } from '../src/gen/bank.js'
import { encodeChallenge, decodeChallenge, challengeScopes, challengeQuestions, canChallenge, scopeLabel, COUNTS } from '../src/lib/challenge.js'
import { newSave, mergeSave, recordAnswer, unitPool, questPool, questsFor, startFight, resolveRound, movesFor, pruneSave, courseStat, canEncounter, signWildcard } from '../src/lib/engine.js'
import { critterSprite, CRITTER_SIZE } from '../src/lib/critters.js'
import { runValidation } from '../scripts/validate-lib.mjs'
import GARDEN from './fixtures/garden/course.js'

const here = dirname(fileURLToPath(import.meta.url))
const load = async (dir) => Promise.all(readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map(async (f) => (await import(pathToFileURL(join(dir, f)))).default))
const srcGen = join(here, '../src/gen/units')
const fxGen = join(here, 'fixtures/garden/gen')
const builtinMods = await load(srcGen)
const gardenMods = await load(fxGen)

test('the registry drives units; nothing is hard-coded', () => {
  assert.deepEqual(COURSES.map((c) => c.id), ['stats', 'bio'])
  assert.equal(UNITS.length, 13)
  assert.equal(UNIT_BY_ID['bio-6'].courseId, 'bio')
  assert.equal(unitTag('stats-3'), 'Stats U3')
  assert.match(unitLabel('bio-8'), /^Bio U8: Ecology$/)
  // optional exam facts live on the course, never in shared code
  assert.ok(COURSE_BY_ID.stats.bannedTerms instanceof RegExp)
  assert.equal(COURSE_BY_ID.bio.bannedTerms, undefined)
  assert.ok(COURSE_BY_ID.stats.disclaimer && COURSE_BY_ID.bio.disclaimer)
  assert.equal(frqTemplates().length, 10)
  assert.equal(daysToExam({ examDate: '2027-05' }, new Date(2027, 3, 21).getTime()), 10)
  assert.equal(daysToExam({ examDate: '2027-05-10' }, new Date(2027, 5, 1).getTime()), null, 'a past exam shows no countdown')
  assert.equal(daysToExam({}), null)
})

test('a fixture course appears in the bank, the engine, challenge codes and the validator', async (t) => {
  const course = installCourse(GARDEN, { source: 'builtin', modules: gardenMods })
  t.after(() => uninstallCourse('garden'))

  // ---- registry: defaults for everything the course did not bring
  assert.deepEqual(course.units.map((u) => u.id), ['garden-1', 'garden-2'])
  assert.deepEqual(course.units.map((u) => u.weight), [50, 50], 'no exam weights: units count equally')
  assert.ok(course.units.every((u) => /^#[0-9a-f]{6}$/i.test(u.color)))
  assert.equal(course.disclaimer, undefined)
  assert.deepEqual(course.frq, [])
  assert.equal(frqTemplates().length, 10, 'no free response was invented for it')
  assert.equal(daysToExam(course), null)

  // ---- bank
  const bank = makeBank(makeGenerators([...builtinMods, ...gardenMods]))
  assert.deepEqual(bank.ALL_CONCEPTS.filter((k) => k.startsWith('garden-')), ['garden-1/compost', 'garden-1/watering', 'garden-2/germination', 'garden-2/frost-dates'])
  assert.ok(bank.bankSize('garden-1') > 0 && bank.bankSize('garden-2') > 0)
  const seen = new Set()
  for (let i = 0; i < 40; i++) {
    const q = bank.nextQuestion(i % 2 ? 'garden-1' : 'garden-2', { seed: i + 1, seen })
    assert.equal(q.choices.length, 4)
    assert.equal(UNIT_BY_ID[q.unitId].courseId, 'garden')
  }
  assert.equal(bank.nextQuestion('garden-1', { seed: 3, concept: 'watering' }).concept, 'watering')

  // ---- procedural content: a rival for each unit, a critter for each concept, with art
  for (const u of course.units) {
    const th = UNIT_THEME[u.id]
    assert.ok(th.procedural && th.boss && th.telegraphs.length === 3 && th.taunt.length === 3)
    assert.ok(th.taunt.every((x) => x.wrong && x.right), 'every rival line comes with its correction')
  }
  for (const k of ['garden-1/compost', 'garden-2/frost-dates']) {
    assert.ok(WILDCARD_BY_KEY[k].name && WILDCARD_BY_KEY[k].blurb)
    assert.equal(critterSprite(k, 2).rows.length, CRITTER_SIZE)
  }

  // ---- engine: answers, review boxes, quests, filters and a fight, all through unchanged engine code
  let s = newSave()
  const q = bank.nextQuestion('garden-2', { seed: 9, concept: 'germination' })
  s = recordAnswer(s, q, true, 0)
  assert.equal(s.concepts['garden-2/germination'].box, 2)
  assert.equal(s.daily.progress[courseStat('garden')], 1)
  assert.equal(canEncounter(s, q, true), true)
  s = signWildcard(s, 'garden-2/germination', 0)
  assert.ok(s.wildcards.signed['garden-2/germination'])
  assert.equal(unitPool(s).length, 15)
  const only = mergeSave({ ...s, settings: { courses: ['garden'] } })
  assert.deepEqual(unitPool(only).map((w) => w.unit.id), ['garden-1', 'garden-2'])
  assert.deepEqual(enabledCourses(only.settings).map((c) => c.id), ['garden'])
  assert.equal(enabledUnits(only.settings).length, 2)
  assert.ok(questPool(['garden']).some((x) => x.stat === courseStat('garden') && /Garden/.test(x.text)), 'a per-course daily quest is generated')
  assert.ok(!questPool(['garden']).some((x) => x.needsFrq), 'no written-answer quest for a course without free response')
  assert.equal(questsFor('2027-01-05', ['garden']).length, 3)
  let f = startFight(s, 'garden-1', 0, 0)
  for (let i = 0; i < 80 && f.phase !== 'won' && f.phase !== 'lost'; i++) {
    const moves = movesFor(f.heroId)
    const move = UNIT_THEME['garden-1'].telegraphs[f.telegraph].kind === 'heavy' ? moves.find((m) => m.kind === 'brace') : moves[0]
    f = resolveRound(s, { ...f, move }, { correct: true, fast: false, rolls: { crit: 0.99, telegraph: (i * 0.37) % 1 } })
  }
  assert.equal(f.phase, 'won')

  // ---- challenge codes: registered as a third built-in course, it gets scopes of its own
  const scopes = challengeScopes()
  for (const scope of ['garden', 'garden-1', 'garden-2']) {
    assert.ok(scopes.includes(scope))
    for (const count of COUNTS) {
      const code = encodeChallenge({ scope, count, seed: 4242, fingerprint: bank.fingerprint })
      assert.deepEqual(decodeChallenge(code), { scope, count, seed: 4242, fingerprint: bank.fingerprint })
    }
  }
  const qs = challengeQuestions({ scope: 'garden', count: 10, seed: 77 }, bank.nextQuestion)
  assert.ok(qs.every((x) => UNIT_BY_ID[x.unitId].courseId === 'garden'))
  assert.deepEqual(challengeQuestions({ scope: 'garden', count: 10, seed: 77 }, bank.nextQuestion).map((x) => x.key), qs.map((x) => x.key))
  assert.equal(scopeLabel('garden'), 'Kitchen Garden Basics')
  assert.equal(scopeLabel('garden-2'), 'Garden U2: Seeds and Seasons')
  assert.equal(scopeLabel('all'), 'Stats + Bio + Garden')
  // adding a course must not disturb the codes of the courses before it (append-only order)
  const before = encodeChallenge({ scope: 'bio-6', count: 10, seed: 1, fingerprint: 9 })
  assert.deepEqual(decodeChallenge(before).scope, 'bio-6')

  // ---- validator: the whole registry, fixture included, with zero errors
  const v = await runValidation({ genDirs: [srcGen, fxGen], chapterDirs: [join(here, '../src/data/playbook')], samples: 120 })
  assert.deepEqual(v.errors, [])
  assert.equal(v.counts.courses, 3)
  assert.ok(v.spaceByUnit['garden-1'] > 0 && v.spaceByUnit['garden-2'] > 0)
  assert.ok(v.lines.some((l) => l.startsWith('garden-1')))

  // ---- removing the course cleans up after itself and leaves saves loadable
  uninstallCourse('garden')
  assert.equal(COURSE_BY_ID.garden, undefined)
  assert.equal(UNIT_THEME['garden-1'], undefined)
  assert.equal(WILDCARD_BY_KEY['garden-2/germination'], undefined)
  const pruned = pruneSave(s)
  assert.deepEqual(Object.keys(pruned.concepts), [])
  assert.deepEqual(pruned.wildcards, { signed: {}, seen: {}, buddy: null })
  assert.equal(mergeSave(JSON.parse(JSON.stringify(s))).wildcards.buddy, null)
})

test('challenge codes: room for 32+ courses of 32+ units, and none for courses made on this device', (t) => {
  const made = []
  t.after(() => made.forEach(unregisterCourse))
  const units = Array.from({ length: 40 }, (_, i) => ({ num: i + 1, name: `Unit ${i + 1}` }))
  for (let i = 0; i < 38; i++) {
    const id = `big${i}`
    registerCourse({ id, name: `Big ${i}`, shortLabel: `B${i}`, units }, { source: 'builtin' })
    made.push(id)
  }
  assert.equal(builtinCourses().length, 40)
  for (const scope of ['big0', 'big37', 'big37-40', 'big20-33', 'stats-1', 'all']) {
    const code = encodeChallenge({ scope, count: 15, seed: 0xdeadbeef, fingerprint: 200 })
    assert.deepEqual(decodeChallenge(code), { scope, count: 15, seed: 0xdeadbeef, fingerprint: 200 })
  }
  assert.equal(new Set(challengeScopes().map((scope) => encodeChallenge({ scope, count: 5, seed: 1, fingerprint: 1 }))).size, challengeScopes().length, 'every scope gets a distinct code')

  registerCourse({ id: 'mine', name: 'My Own Course', units: [{ name: 'One' }] }, { source: 'user' })
  made.push('mine')
  assert.equal(canChallenge('mine'), false)
  assert.equal(canChallenge('mine-1'), false)
  assert.ok(!challengeScopes().includes('mine'))
  assert.throws(() => encodeChallenge({ scope: 'mine', count: 10, seed: 1, fingerprint: 1 }))
  assert.equal(canChallenge('stats'), true)
})

test('course ids are validated, and the old 11-character codes no longer decode', () => {
  assert.throws(() => registerCourse({ id: 'Bad-Id', name: 'x', units: [{ name: 'u' }] }))
  assert.throws(() => registerCourse({ id: 'empty', name: 'x', units: [] }))
  assert.equal(decodeChallenge('8KKX-9TC7-WCV'), null)
})
