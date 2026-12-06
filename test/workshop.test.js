// Course Workshop: courses made by the player. Pure logic plus the registry, the
// bank and the engine. (test/render.test.js server-renders the screens with one.)
import { test, beforeEach, after } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { COURSES, COURSE_BY_ID, UNITS, UNIT_BY_ID, frqTemplates } from '../src/data/courses.js'
import { UNIT_THEME } from '../src/data/theme.js'
import { WILDCARD_BY_KEY } from '../src/data/wildcards.js'
import { CHAPTERS } from '../src/data/chapters.js'
import { makeGenerators, makeBank } from '../src/gen/bank.js'
import { build, makeRng } from '../src/gen/core.js'
import { challengeQuestions, challengeScopes, encodeChallenge, decodeChallenge, scopeLabel } from '../src/lib/challenge.js'
import * as E from '../src/lib/engine.js'
import * as W from '../src/lib/workshop.js'

const here = dirname(fileURLToPath(import.meta.url))
const srcGen = join(here, '../src/gen/units')
const builtinMods = await Promise.all(readdirSync(srcGen).filter((f) => f.endsWith('.js')).sort().map(async (f) => (await import(pathToFileURL(join(srcGen, f)))).default))
const bank = makeBank(makeGenerators(builtinMods))
const BUILTIN_UNITS = UNITS.length

const memory = (initial = {}) => {
  const m = new Map(Object.entries(initial))
  return { map: m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }
}
const wipe = () => W.installStore(W.emptyStore(), bank)
beforeEach(wipe)
after(wipe)

/** Run an edit that must succeed. */
const ok = (r) => { assert.equal(r.error, undefined, r.error); return r }
const card = (front, back) => ({ kind: 'card', front, back })
const mc = (prompt, correct = 'yes', wrong = ['no', 'maybe', 'never'], explanation = '') => ({ kind: 'mc', prompt, correct, wrong, explanation })

/** One course, one unit, one concept, holding the given questions. */
function oneCourse(questions = [], name = 'Pond Life', store = W.emptyStore()) {
  let r = ok(W.createCourse(store, name))
  const id = r.id
  r = ok(W.addUnit(r.store, id, 'Shallows'))
  const num = r.num
  r = ok(W.addConcept(r.store, id, num, 'Frogs', 'They hop.'))
  const conceptId = r.conceptId
  let s = r.store
  for (const q of questions) s = ok(W.saveQuestion(s, id, conceptId, q)).store
  return { store: s, id, num, conceptId, unitId: `${id}-${num}`, key: `${id}-${num}/${conceptId}` }
}
const only = (store) => store.courses[0]
const fourCards = [card('Largest frog?', 'Goliath'), card('Smallest frog?', 'Paedophryne'), card('Frog young?', 'Tadpole'), card('Frog group?', 'Army')]

const assertBuiltinsFine = () => {
  assert.deepEqual(COURSES.filter((c) => c.source === 'builtin').map((c) => c.id), ['stats', 'bio'])
  assert.equal(frqTemplates().length, 10)
  assert.ok(bank.nextQuestion('stats-1', { seed: 1 }))
}

// ---------------------------------------------------------------------------
test('sanitizing: any junk in storage becomes a safe store, and built-ins never notice', () => {
  for (const junk of [null, 5, 'x', [], {}, { courses: 'no' }, { courses: [null, 3, 'x', []] }]) {
    assert.deepEqual(W.sanitizeStore(junk).store, W.emptyStore())
  }
  for (const raw of ['{not json', '"a string"', 'null', '[1,2]', JSON.stringify({ courses: [null, { units: [null, 7, { concepts: 'x' }, { concepts: [null, { questions: [null, { kind: 'mc' }, { kind: 'zzz' }] }] }] }] })]) {
    const storage = memory({ [W.WORKSHOP_KEY]: raw })
    const loaded = W.bootUserCourses({ bank, storage })
    assert.ok(loaded.problem, `no warning for ${raw}`)
    assert.equal(storage.getItem(`${W.WORKSHOP_KEY}:backup`), raw, 'the original is set aside')
    assertBuiltinsFine()
  }
  assert.deepEqual(W.loadStore(memory()), { store: W.emptyStore(), problem: null })
  const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
  assert.deepEqual(W.bootUserCourses({ bank, storage: blocked }).store, W.emptyStore())
  assert.deepEqual(W.bootUserCourses({ bank, storage: null }).store, W.emptyStore())
  assert.equal(W.saveStore(W.emptyStore(), blocked).ok, false)
  assertBuiltinsFine()
})

test('sanitizing: ids that collide with built-ins, repeat or look wrong are replaced, the same way every load', () => {
  const unit = { num: 1, title: 'U', concepts: [{ id: 'c1', title: 'C', questions: [{ id: 'q1', ...mc('p') }] }] }
  const raw = { courses: ['stats', 'bio', 'uabc', 'uabc', 'Bad-Id', 'a/b', '__proto__', undefined, 'garden'].map((id, i) => ({ id, name: `N${i}`, units: [unit] })) }
  const storage = memory({ [W.WORKSHOP_KEY]: JSON.stringify(raw) })
  const first = W.bootUserCourses({ bank, storage }).store
  const ids = first.courses.map((c) => c.id)
  assert.equal(ids.length, 9)
  assert.equal(new Set(ids).size, 9)
  assert.ok(ids.every((id) => /^u[a-z0-9]{1,23}$/.test(id)), ids.join())
  assert.equal(ids[2], 'uabc', 'the first holder of a good id keeps it')
  assert.equal(storage.getItem(W.WORKSHOP_KEY), JSON.stringify(first), 'replacements are written back')
  assert.deepEqual(W.loadStore(storage).store, first)
  assert.deepEqual(W.sanitizeStore(raw).store, first, 'and are derived from the data, not rolled')
  assert.equal(COURSE_BY_ID.stats.name, 'AP Statistics')
  assert.equal(COURSE_BY_ID.stats.units.length, 5)
})

test('sanitizing: only known fields survive, ids inside a course are repaired, and text stays text', () => {
  const evil = {
    courses: [{
      id: 'uevil', name: '  <img src=x onerror=alert(1)>\n\t ', disclaimer: 'x', frq: [{ id: 'f' }], bannedTerms: '.*', examDate: '2027-05', source: 'builtin', nextUnit: 'nan',
      units: [
        { num: 2, title: 'a/b-c', weight: 999, concepts: [{ id: '../x', title: '', note: 'line\r\ntwo\u0000', questions: [{ id: 'q9', ...card('f', 'b') }, { id: 'q9', ...card('g', 'h') }] }] },
        { num: 2, title: '', concepts: [] },
        { num: -4 },
      ],
    }],
  }
  const c = only(W.sanitizeStore(evil).store)
  assert.deepEqual(Object.keys(c), ['id', 'name', 'nextUnit', 'nextConcept', 'nextQuestion', 'units'])
  assert.equal(c.name, '<img src=x onerror=alert(1)>')
  assert.deepEqual(c.units.map((u) => u.num), [2, 3, 4])
  assert.equal(c.units[1].title, 'Unit 3')
  assert.deepEqual(c.units[0].concepts[0].id, 'c1')
  assert.equal(c.units[0].concepts[0].note, 'line\ntwo')
  assert.deepEqual(c.units[0].concepts[0].questions.map((q) => q.id), ['q9', 'q10'])
  assert.deepEqual([c.nextUnit, c.nextConcept, c.nextQuestion], [5, 2, 11])
  W.installStore(W.sanitizeStore(evil).store, bank)
  const reg = COURSE_BY_ID.uevil
  assert.equal(reg.source, 'user')
  assert.equal(reg.disclaimer, undefined)
  assert.equal(reg.bannedTerms, undefined)
  assert.equal(reg.examDate, undefined)
  assert.deepEqual(reg.frq, [])
  assert.deepEqual(reg.units.map((u) => u.id), ['uevil-2', 'uevil-3', 'uevil-4'], 'unit ids come from numbers, never from titles')
})

// ---------------------------------------------------------------------------
test('caps: courses, units, concepts and questions', () => {
  let s = W.emptyStore()
  for (let i = 0; i < W.LIMITS.courses; i++) s = ok(W.createCourse(s, `C${i}`)).store
  assert.match(W.createCourse(s, 'one more').error, /20 courses/)
  assert.match(W.importCourse(s, W.exportCourse(only(s))).error, /20 courses/)
  const over = { courses: [...s.courses, { ...only(s), id: 'uextra' }] }
  assert.equal(W.sanitizeStore(over).store.courses.length, 20)
  assert.equal(W.sanitizeStore(over).dropped, 1)

  let r = ok(W.createCourse(W.emptyStore(), 'big'))
  const id = r.id
  for (let i = 0; i < W.LIMITS.units; i++) r = ok(W.addUnit(r.store, id, `U${i}`))
  assert.match(W.addUnit(r.store, id, 'x').error, /40 units/)
  let c = only(r.store)
  assert.equal(W.sanitizeStore({ courses: [{ ...c, units: [...c.units, { num: 99, title: 'x', concepts: [] }] }] }).store.courses[0].units.length, 40)

  for (let i = 0; i < W.LIMITS.concepts; i++) r = ok(W.addConcept(r.store, id, 1, `K${i}`))
  assert.match(W.addConcept(r.store, id, 1, 'x').error, /50 concepts/)
  c = structuredClone(only(r.store))
  c.units[0].concepts.push({ id: 'c999', title: 'x', questions: [] })
  assert.equal(W.sanitizeStore({ courses: [c] }).store.courses[0].units[0].concepts.length, 50)

  c = structuredClone(only(r.store))
  c.units[0].concepts[0].questions = Array.from({ length: W.LIMITS.questions - 1 }, (_, i) => ({ id: `q${i + 1}`, ...card(`f${i}`, `b${i}`) }))
  c.nextQuestion = W.LIMITS.questions
  const nearly = W.sanitizeStore({ courses: [c] }).store
  const pasted = W.quickPaste(nearly, c.id, 'c1', 'a | b\nc | d\ne | f')
  assert.equal(pasted.added, 1)
  assert.deepEqual(pasted.errors.map((e) => e.line), [2, 3])
  assert.equal(W.questionCount(only(pasted.store)), 2000)
  assert.match(W.saveQuestion(pasted.store, c.id, 'c2', card('x', 'y')).error, /2000 questions/)
  assert.ok(ok(W.saveQuestion(pasted.store, c.id, 'c1', card('x', 'y'), 'q1')), 'editing is still allowed when full')
  const stuffed = structuredClone(only(pasted.store))
  stuffed.units[0].concepts[1].questions.push({ id: 'q5000', ...card('x', 'y') })
  const trimmed = W.sanitizeStore({ courses: [stuffed] })
  assert.equal(W.questionCount(only(trimmed.store)), 2000)
  assert.equal(trimmed.dropped, 1)
})

test('caps: text lengths are refused while typing and trimmed on load', () => {
  const { store, id, num, conceptId } = oneCourse()
  const x = (n) => 'x'.repeat(n)
  const L = W.LIMITS
  assert.ok(ok(W.createCourse(store, x(L.name))))
  assert.ok(W.createCourse(store, x(L.name + 1)).error)
  assert.ok(W.createCourse(store, '   ').error)
  assert.ok(W.renameCourse(store, id, x(L.name + 1)).error)
  assert.ok(W.addUnit(store, id, x(L.title + 1)).error)
  assert.ok(W.renameUnit(store, id, num, '').error)
  assert.ok(W.addConcept(store, id, num, x(L.title + 1)).error)
  assert.ok(ok(W.addConcept(store, id, num, x(L.title), x(L.note))))
  assert.ok(W.addConcept(store, id, num, 't', x(L.note + 1)).error)
  assert.ok(W.updateConcept(store, id, conceptId, { title: 't', note: x(L.note + 1) }).error)
  assert.ok(ok(W.saveQuestion(store, id, conceptId, mc(x(L.prompt), x(L.answer), ['a', 'b', 'c'], x(L.explanation)))))
  for (const bad of [mc(x(L.prompt + 1)), mc('p', x(L.answer + 1)), mc('p', 'a', ['b', 'c', x(L.answer + 1)]), mc('p', 'a', ['b', 'c', 'd'], x(L.explanation + 1)), card(x(L.prompt + 1), 'b'), card('f', x(L.answer + 1))]) {
    assert.match(W.saveQuestion(store, id, conceptId, bad).error, /long/)
  }
  const long = { courses: [{ id: 'ulong', name: x(999), units: [{ num: 1, title: x(999), concepts: [{ id: 'c1', title: x(999), note: x(9999), questions: [{ id: 'q1', ...card(x(999), x(999)) }] }] }] }] }
  const c = only(W.sanitizeStore(long).store)
  const k = c.units[0].concepts[0]
  assert.deepEqual([c.name.length, c.units[0].title.length, k.title.length, k.note.length, k.questions[0].front.length, k.questions[0].back.length], [L.name, L.title, L.title, L.note, L.prompt, L.answer])
})

test('caps: the whole Workshop has a size budget, so the progress save keeps fitting', () => {
  const huge = { version: 1, courses: [{ pad: 'x'.repeat(W.LIMITS.store) }] }
  const r = W.saveStore(huge, memory())
  assert.deepEqual([r.ok, r.tooBig], [false, true])
  assert.equal(W.saveStore(huge, memory({ [W.WORKSHOP_KEY]: 'x'.repeat(W.LIMITS.store * 2) })).ok, true, 'shrinking an oversized store is allowed')
  assert.match(W.importCourse(W.emptyStore(), 'x'.repeat(W.LIMITS.store * 2 + 1)).error, /too big/)
})

// ---------------------------------------------------------------------------
test('multiple choice needs exactly three wrong answers, all four different', () => {
  const { store, id, conceptId } = oneCourse()
  assert.match(W.saveQuestion(store, id, conceptId, mc('p', 'a', ['b', 'c'])).error, /exactly 3/)
  assert.match(W.saveQuestion(store, id, conceptId, mc('p', 'a', ['b', 'c', 'd', 'e'])).error, /exactly 3/)
  assert.match(W.saveQuestion(store, id, conceptId, mc('p', 'Newt', [' newt ', 'c', 'd'])).error, /different/)
  assert.match(W.saveQuestion(store, id, conceptId, mc('p', 'a', ['b', 'B', 'd'])).error, /different/)
  assert.match(W.saveQuestion(store, id, conceptId, mc('p', 'a', ['b', ' ', 'd'])).error, /empty/)
})

test('flashcards become multiple choice from other backs, comparing trimmed and lowercased', () => {
  const dupes = [card('1', 'Frog'), card('2', ' frog '), card('3', 'FROG'), card('4', 'Toad'), card('5', 'Newt')]
  let t = oneCourse(dupes)
  assert.deepEqual(W.flashcardStatus(only(t.store)), { cards: 5, distinct: 3, needed: 1 })
  W.installStore(t.store, bank)
  assert.equal(bank.nextQuestion(t.unitId, { seed: 1 }), null)
  assert.equal(COURSE_BY_ID[t.id].empty, true)

  const store = ok(W.saveQuestion(t.store, t.id, t.conceptId, card('6', 'Salamander'))).store
  assert.equal(W.flashcardStatus(only(store)).needed, 0)
  W.installStore(store, bank)
  assert.equal(bank.bankSize(t.unitId), 6)
  const keys = new Map()
  for (let seed = 1; seed <= 400; seed++) {
    const q = bank.nextQuestion(t.unitId, { seed })
    const texts = q.choices.map((c) => c.text.trim().toLowerCase())
    assert.equal(new Set(texts).size, 4)
    assert.ok(texts.every((x) => ['frog', 'toad', 'newt', 'salamander'].includes(x)))
    const front = only(store).units[0].concepts[0].questions.find((c) => c.front === q.prompt)
    assert.equal(q.choices.find((c) => c.id === q.correctId).text, front.back)
    assert.deepEqual(bank.nextQuestion(t.unitId, { seed }), q, 'same seed, same question')
    if (!keys.has(q.prompt)) keys.set(q.prompt, q.key)
    assert.equal(q.key, keys.get(q.prompt), 'one stable key per card, whichever wrong answers are drawn')
  }
  assert.equal(keys.size, 6)
  assert.equal(new Set(keys.values()).size, 6)
  const seen = new Set()
  for (let i = 0; i < 6; i++) bank.nextQuestion(t.unitId, { seed: 90 + i, seen, tries: 400 })
  assert.equal(seen.size, 6, 'every card comes round before any repeats')

  assert.deepEqual(W.flashcardStatus(only(oneCourse([mc('p')]).store)), { cards: 0, distinct: 0, needed: 0 })
  assert.equal(W.flashcardStatus(only(oneCourse([card('a', 'b')]).store)).needed, 3)
})

test('flashcards draw on backs from the whole course, and never from another course', () => {
  let a = oneCourse(fourCards.slice(0, 2))
  let r = ok(W.addUnit(a.store, a.id, 'Deeps'))
  r = ok(W.addConcept(r.store, a.id, r.num, 'More'))
  let s = r.store
  for (const q of fourCards.slice(2)) s = ok(W.saveQuestion(s, a.id, r.conceptId, q)).store
  const b = oneCourse([card('x', 'ex'), card('y', 'why')], 'Other', s)
  W.installStore(b.store, bank)
  assert.ok(bank.nextQuestion(a.unitId, { seed: 2 }).choices.every((c) => fourCards.some((q) => q.back === c.text)))
  assert.equal(bank.nextQuestion(b.unitId, { seed: 2 }), null)
})

test('words that would mean a bug in generated text are fine on a card the player typed', () => {
  const t = oneCourse([mc('Slope of a vertical line?', 'undefined', ['Infinity', 'NaN', '[object Object]'])])
  W.installStore(t.store, bank)
  assert.equal(bank.nextQuestion(t.unitId, { seed: 1 }).choices.length, 4)
  const generated = { id: 'g', make: () => ({ prompt: 'p', correct: 'undefined', wrongs: ['a', 'b', 'c'], explanation: 'e' }) }
  assert.equal(build(generated, makeRng(1), 'stats-1'), null, 'built-in generators are still held to it')
})

// ---------------------------------------------------------------------------
test('quick paste reads both line shapes and says what is wrong with the rest', () => {
  const text = ['Capital of the pond? | The lily', '', 'Best soak? | Warm | Cold | Dry | None', 'no separator here', 'a | b | c', ' | empty front', 'same | x | x | y | z', `long | ${'y'.repeat(201)}`, '   '].join('\r\n')
  const { store, id, conceptId } = oneCourse()
  const r = W.quickPaste(store, id, conceptId, text)
  assert.equal(r.added, 2)
  assert.deepEqual(r.errors.map((e) => e.line), [4, 5, 6, 7, 8])
  assert.match(r.errors[0].message, /No "\|"/)
  assert.match(r.errors[1].message, /3 parts/)
  assert.match(r.errors[2].message, /front is empty/)
  assert.match(r.errors[3].message, /different/)
  assert.match(r.errors[4].message, /too long/)
  const [a, b] = only(r.store).units[0].concepts[0].questions
  assert.deepEqual(a, { id: 'q1', ...card('Capital of the pond?', 'The lily') })
  assert.deepEqual(b, { id: 'q2', ...mc('Best soak?', 'Warm', ['Cold', 'Dry', 'None']) })
  assert.equal(W.quickPaste(store, id, conceptId, 'nothing').store, store)
  assert.ok(W.quickPaste(store, id, 'c99', 'a | b').error)
})

// ---------------------------------------------------------------------------
test('a course survives export and import unchanged', () => {
  const t = oneCourse([...fourCards, mc('p', 'a', ['b', 'c', 'd'], 'because')])
  const original = only(t.store)
  const file = W.exportCourse(original)
  const back = ok(W.importCourse(W.emptyStore(), file))
  assert.deepEqual(only(back.store), original, 'a free id is kept, so a moved progress save still matches')
  assert.equal(back.dropped, 0)
  const twice = ok(W.importCourse(back.store, file))
  assert.equal(twice.store.courses.length, 2)
  assert.notEqual(twice.id, original.id)
  assert.deepEqual({ ...twice.store.courses[1], id: original.id }, original)
  const hijack = JSON.parse(file)
  hijack.course.id = 'stats'
  assert.match(ok(W.importCourse(W.emptyStore(), JSON.stringify(hijack))).id, /^u/)
  assert.match(W.exportFileName(original), /^capybara-course-pond-life\.json$/)

  const bad = (text, why) => { const r = W.importCourse(t.store, text); assert.match(r.error, why); assert.equal(r.store, t.store) }
  bad('{', /not JSON/)
  bad('[]', /not a course/)
  bad(JSON.stringify(E.newSave()), /progress save/)
  bad(JSON.stringify({ ...JSON.parse(file), version: 9 }), /different version/)
  bad(JSON.stringify({ type: 'capybara-study-course', version: 1 }), /damaged/)
  bad(JSON.stringify({ type: 'capybara-study-course', version: 1, course: { name: '', units: [] } }), /damaged/)
  const partly = JSON.parse(file)
  partly.course.units[0].concepts[0].questions.push({ kind: 'mc' }, null)
  assert.equal(ok(W.importCourse(W.emptyStore(), JSON.stringify(partly))).dropped, 2)
})

// ---------------------------------------------------------------------------
test('built-in challenge codes are untouched by a course made on this device', () => {
  const codeFields = { scope: 'all', count: 20, seed: 31337 }
  const before = makeBank(makeGenerators(builtinMods))
  const keys = challengeQuestions(codeFields, before.nextQuestion).map((q) => q.key)
  const code = encodeChallenge({ ...codeFields, fingerprint: before.fingerprint })
  const t = oneCourse(fourCards)
  W.installStore(t.store, before)
  assert.equal(before.fingerprint, makeBank(makeGenerators(builtinMods)).fingerprint, 'also for a bank built with the course already registered')
  assert.equal(before.fingerprint, bank.fingerprint)
  assert.deepEqual(challengeQuestions(codeFields, before.nextQuestion).map((q) => q.key), keys)
  assert.equal(encodeChallenge({ ...codeFields, fingerprint: before.fingerprint }), code)
  assert.equal(decodeChallenge(code).fingerprint, bank.fingerprint)
  assert.ok(!challengeScopes().some((s) => s.startsWith(t.id)))
  assert.equal(scopeLabel('all'), 'Stats + Bio')
})

test('an installed course reaches the registry, rivals, friends, chapters and the engine', () => {
  const t = oneCourse(fourCards)
  const store = ok(W.addUnit(t.store, t.id, 'Still empty')).store
  W.installStore(store, bank)
  W.installStore(store, bank) // installing again changes nothing
  assert.equal(UNITS.length, BUILTIN_UNITS + 2)
  assert.ok(UNIT_THEME[t.unitId].procedural)
  assert.ok(WILDCARD_BY_KEY[t.key].procedural)
  assert.match(WILDCARD_BY_KEY[t.key].blurb, /Frogs/)
  assert.deepEqual(CHAPTERS[t.unitId].concepts, [{ id: 'c1', title: 'Frogs', core: 'They hop.', practice: true }])
  assert.deepEqual(bank.ALL_CONCEPTS.filter((k) => k.startsWith(t.id)), [t.key])
  assert.deepEqual(COURSE_BY_ID[t.id].units.map((u) => u.weight > 1), [true, false], 'an empty unit is all but never drawn')
  let s = E.recordAnswer(E.newSave(), bank.nextQuestion(t.unitId, { seed: 4 }), false, 1, { picked: 'c1' })
  assert.equal(s.mistakes.length, 1)
  assert.equal(s.concepts[t.key].box, 1)
  s = E.mergeSave({ ...s, settings: { courses: [t.id] } })
  for (const roll of [0.01, 0.5, 0.999]) assert.equal(E.pickUnit(s, roll), t.unitId)
  assert.ok(E.questPool([t.id]).some((q) => q.stat === E.courseStat(t.id)))
  W.installStore(oneCourse().store, bank)
  assert.ok(!E.questPool().some((q) => /Pond Life/.test(q.text)), 'no daily goal for a course with nothing to ask')
})

/** A save with progress of every kind on the given course. */
function progressOn(t, base = E.newSave()) {
  const q = bank.nextQuestion(t.unitId, { seed: 8 })
  let s = E.recordAnswer(base, q, false, 5, { picked: q.choices.find((c) => c.id !== q.correctId).id })
  s = E.signWildcard(s, t.key, 6)
  s = { ...s, bosses: { ...s.bosses, [t.unitId]: { level: 3, wins: 2, losses: 0, bestTurns: 4 } }, settings: { ...s.settings, courses: ['stats', t.id] } }
  return s
}
function assertKept(s, t) {
  assert.ok(s.concepts[t.key], 'review box')
  assert.ok(s.wildcards.signed[t.key], 'friend')
  assert.ok(s.mistakes.some((m) => m.unitId === t.unitId), 'second-look pile')
  assert.equal(s.bosses[t.unitId].level, 3)
  assert.ok(s.settings.courses.includes(t.id), 'switched on')
}

test('progress on a course survives a reload, because courses are installed before the save loads', (t) => {
  const made = oneCourse(fourCards)
  const storage = memory()
  assert.equal(W.saveStore(made.store, storage).ok, true)
  W.installStore(made.store, bank)
  const text = JSON.stringify(progressOn(made))
  globalThis.localStorage = memory({ [E.SAVE_KEY]: text })
  t.after(() => delete globalThis.localStorage)

  wipe() // a fresh page without the Workshop would lose it
  assert.equal(E.loadSave().mistakes.length, 0)
  W.bootUserCourses({ bank, storage })
  assertKept(E.loadSave(), made)

  // even while its flashcards are one back short of playable
  const short = ok(W.deleteQuestion(made.store, made.id, made.conceptId, 'q4')).store
  W.saveStore(short, storage)
  wipe()
  W.bootUserCourses({ bank, storage })
  assert.equal(bank.nextQuestion(made.unitId, { seed: 1 }), null)
  assertKept(E.loadSave(), made)
})

test('deleting a course, unit or concept removes it and its progress, and nothing else', () => {
  const a = oneCourse(fourCards, 'Keep')
  let b = oneCourse(fourCards, 'Drop', a.store)
  let r = ok(W.addUnit(b.store, b.id, 'Second'))
  const num = r.num
  r = ok(W.addConcept(r.store, b.id, num, 'Toads'))
  const toads = r.conceptId
  let store = ok(W.saveQuestion(r.store, b.id, toads, mc('toad?'))).store
  const b2 = { id: b.id, unitId: `${b.id}-${num}`, key: `${b.id}-${num}/${toads}` }
  W.installStore(store, bank)
  let s = progressOn(a)
  s = progressOn(b, s)
  s = progressOn(b2, s)
  s = E.recordAnswer(s, bank.nextQuestion('bio-1', { seed: 2 }), true, 9)
  s.settings.courses = ['stats', a.id, b.id]
  const bioKeys = Object.keys(s.concepts).filter((k) => k.startsWith('bio-'))

  // a concept
  const noToads = ok(W.deleteConcept(store, b.id, toads)).store
  W.installStore(noToads, bank)
  let p = W.reconcileSave(s, noToads)
  assert.equal(p.concepts[b2.key], undefined)
  assert.equal(p.wildcards.signed[b2.key], undefined)
  assert.ok(!p.mistakes.some((m) => m.unitId === b2.unitId))
  assert.ok(p.concepts[b.key])
  const fresh = ok(W.addConcept(noToads, b.id, num, 'Newts'))
  assert.notEqual(fresh.conceptId, toads, 'ids are never handed out twice')

  // a unit
  const noUnit = ok(W.deleteUnit(store, b.id, num)).store
  W.installStore(noUnit, bank)
  p = W.reconcileSave(s, noUnit)
  assert.equal(p.bosses[b2.unitId], undefined)
  assert.equal(bank.GENERATORS[b2.unitId], undefined)
  assert.notEqual(ok(W.addUnit(noUnit, b.id, 'Again')).num, num)

  // the course
  const gone = W.deleteCourse(store, b.id).store
  W.installStore(gone, bank)
  p = W.reconcileSave(s, gone)
  assert.equal(COURSE_BY_ID[b.id], undefined)
  assert.equal(UNIT_BY_ID[b.unitId], undefined)
  assert.equal(UNIT_THEME[b.unitId], undefined)
  assert.equal(WILDCARD_BY_KEY[b.key], undefined)
  assert.equal(CHAPTERS[b.unitId], undefined)
  assert.equal(bank.GENERATORS[b.unitId], undefined)
  assert.ok(!bank.ALL_CONCEPTS.some((k) => k.startsWith(b.id)))
  for (const o of [p.concepts, p.bosses, p.unitStats, p.wildcards.signed, p.wildcards.seen]) assert.ok(!Object.keys(o).some((k) => k.startsWith(b.id)))
  assert.deepEqual(p.settings.courses, ['stats', a.id])
  assertKept(p, a)
  assert.deepEqual(Object.keys(p.concepts).filter((k) => k.startsWith('bio-')), bioKeys)
})

test('a new course is switched on for a player who picked their courses', () => {
  const t = oneCourse(fourCards)
  W.installStore(t.store, bank)
  const picked = { ...E.newSave(), settings: { muted: false, weakness: false, courses: ['bio'] } }
  assert.deepEqual(W.reconcileSave(picked, t.store, [t.id]).settings.courses, ['bio', t.id])
  assert.deepEqual(W.reconcileSave(E.newSave(), t.store, [t.id]).settings.courses, [], 'empty already means all')
})

// ---------------------------------------------------------------------------
// PASTE A COURSE: lines in, a playable course out
// ---------------------------------------------------------------------------
test('the flashcard prompt is copied word for word', () => {
  assert.equal(W.FLASHCARD_PROMPT, "Turn my notes into flashcards. One per line: question | answer | wrong | wrong | wrong. Keep answers short and use only what's in my notes.")
})

test('pasting lines makes a course: lines with wrong answers are multiple choice, the rest are cards', () => {
  const text = ['Largest frog? | Goliath', 'Best soak? | Warm | Cold | Dry | None', '', '  Frog young? | Tadpole  ', 'Frog group? | Army', 'Smallest frog? | Paedophryne'].join('\n')
  const r = W.pasteCourse(W.emptyStore(), '  Pond   Life ', text)
  assert.equal(r.added, 5)
  assert.deepEqual(r.errors, [])
  assert.match(r.id, /^u[a-z0-9]+$/)
  const c = only(r.store)
  assert.equal(c.name, 'Pond Life')
  assert.equal(c.units.length, 1)
  assert.equal(c.units[0].title, 'Cards 1 to 5')
  assert.deepEqual(c.units[0].concepts.map((x) => x.id), ['c1', 'c2', 'c3', 'c4', 'c5'], 'one concept per line')
  assert.deepEqual(c.units[0].concepts.map((x) => x.title), ['Largest frog?', 'Best soak?', 'Frog young?', 'Frog group?', 'Smallest frog?'])
  assert.deepEqual(c.units[0].concepts.map((x) => x.questions[0].kind), ['card', 'mc', 'card', 'card', 'card'])
  assert.deepEqual(c.units[0].concepts[1].questions[0], { id: 'q2', ...mc('Best soak?', 'Warm', ['Cold', 'Dry', 'None']) })
  assert.deepEqual(c.units[0].concepts[2].questions[0], { id: 'q3', ...card('Frog young?', 'Tadpole') })
  assert.equal(c.nextConcept, 6)
  assert.equal(c.nextQuestion, 6)
  assert.equal(W.questionCount(c), 5)
  assert.equal(W.sanitizeStore(JSON.parse(JSON.stringify(r.store))).dropped, 0, 'it is a course the loader accepts as it is')
})

test('a pasted course plays, and each line has its own review concept', () => {
  const r = W.pasteCourse(W.emptyStore(), '', ['A? | one', 'B? | two', 'C? | three', 'D? | four', 'E? | Warm | Cold | Dry | None'].join('\n'))
  assert.equal(only(r.store).name, 'Pasted cards', 'a blank name gets a plain default')
  W.installStore(r.store, bank)
  const unitId = `${r.id}-1`
  assert.equal(UNIT_BY_ID[unitId].courseId, r.id)
  const q = bank.nextQuestion(unitId, { seed: 3 })
  assert.equal(q.choices.length, 4)
  assert.match(q.concept, /^c[1-5]$/)
  assert.equal(bank.ALL_CONCEPTS.filter((k) => k.startsWith(`${unitId}/`)).length, 5)
  assert.ok(UNIT_THEME[unitId].boss, 'a rival comes with it')
})

test('a bad line stops the paste until it is fixed, or is left out on request', () => {
  const text = ['A? | one', 'no separator', 'B? | two | x', 'C? | three', ' | empty front', 'D? | same | same | y | z'].join('\n')
  const store = W.emptyStore()
  const held = W.pasteCourse(store, 'X', text)
  assert.equal(held.needsFix, true)
  assert.equal(held.store, store, 'nothing is made')
  assert.equal(held.id, undefined)
  assert.deepEqual(held.errors.map((e) => e.line), [2, 3, 5, 6])
  const made = W.pasteCourse(store, 'X', text, { skipBad: true })
  assert.equal(made.added, 2)
  assert.deepEqual(made.errors.map((e) => e.line), [2, 3, 5, 6])
  assert.deepEqual(only(made.store).units[0].concepts.map((c) => c.title), ['A?', 'C?'])
  const none = W.pasteCourse(store, 'X', 'no separator\nstill none')
  assert.match(none.error, /None of those lines/)
  assert.equal(none.store, store)
  assert.match(W.pasteCourse(store, 'X', '  \n\n').error, /Paste at least one line/)
  assert.match(W.pasteCourse(store, 'x'.repeat(61), 'a | b').error, /too long/)
})

test('pasted text stays text, and a big paste is cut at the limits', () => {
  const evil = '<img src=x onerror=alert(1)> What? | <b>bold</b> & more'
  const r = W.pasteCourse(W.emptyStore(), '<script>x</script>', evil)
  const c = only(r.store)
  assert.equal(c.name, '<script>x</script>')
  assert.equal(c.units[0].concepts[0].questions[0].back, '<b>bold</b> & more', 'stored as typed; the screens print it as text')
  const lines = Array.from({ length: W.PASTE_CARDS + 3 }, (_, i) => `Card ${i}? | Answer ${i}`).join('\n')
  const big = W.pasteCourse(W.emptyStore(), 'Big', lines, { skipBad: true })
  assert.equal(big.added, W.PASTE_CARDS)
  assert.equal(only(big.store).units.length, W.PASTE_CARDS / W.PASTE_UNIT)
  assert.equal(big.errors.length, 3)
  assert.match(big.errors[0].message, /holds 1000 cards/)
  let full = W.emptyStore()
  for (let i = 0; i < 20; i++) full = ok(W.createCourse(full, `C${i}`)).store
  assert.match(W.pasteCourse(full, 'More', 'a | b').error, /holds 20 courses/)
})

test('the Workshop screen never writes typed text as markup', async () => {
  const { readFileSync } = await import('node:fs')
  const source = readFileSync(join(here, '../src/screens/Workshop.jsx'), 'utf8')
  assert.doesNotMatch(source, /innerHTML|dangerouslySetInnerHTML/)
  assert.match(source, /FLASHCARD_PROMPT/)
})
