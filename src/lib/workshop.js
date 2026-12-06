// =============================================================================
// COURSE WORKSHOP: courses the player makes on this device. Pure logic: no Vite,
// no React, no DOM, so tests and the app go through the same door. Anything that
// touches the question bank takes it as an argument ({ setUnitGenerators,
// removeUnits }).
//
// Stored under its own localStorage key, apart from the save, and sanitized on
// every load:
//   { version, courses: [ { id, name, nextUnit, nextConcept, nextQuestion,
//       units: [ { num, title, concepts: [ { id, title, note,
//         questions: [ { id, kind: 'mc', prompt, correct, wrong: [3], explanation }
//                    | { id, kind: 'card', front, back } ] } ] } ] } ] }
//
// IDS ARE NEVER BUILT FROM WHAT THE PLAYER TYPES. Course ids are 'u' + random,
// units carry a number, concepts are c1, c2 and questions q1, q2, all handed out
// by counters that never go backwards. Progress in the save hangs off these ids,
// so deleting or renaming something never moves progress onto something else.
// User text lives only in name / title / text fields and is shown as plain text.
// =============================================================================
import { COURSES, COURSE_BY_ID, UNIT_RAMP, builtinCourses } from '../data/courses.js'
import { installCourse, uninstallCourse } from './registry.js'
import { pruneSave } from './engine.js'
import { hash } from '../gen/core.js'

export const WORKSHOP_KEY = 'capybara-study:workshop:v1'
export const NOTICE = 'Course and exam names may be trademarks of their owners. Courses you make stay on this device.'
const EXPORT_TYPE = 'capybara-study-course'
const VERSION = 1

export const LIMITS = {
  courses: 20,
  units: 40, // per course: one for every stop on the memory walk
  concepts: 50, // per unit
  questions: 2000, // per course
  name: 60, // course name
  title: 80, // unit and concept titles
  note: 1000,
  prompt: 400, // question text, flashcard front
  answer: 200, // choices, flashcard back
  explanation: 600,
  // All courses together, in characters. Browsers give the whole app a few
  // million, and the progress save has to keep fitting beside the courses.
  store: 2_000_000,
}
export const CHOICES_NEEDED = 4 // distinct flashcard backs before cards can become multiple choice

export const emptyStore = () => ({ version: VERSION, courses: [] })

// ----------------------------------------------------------------------------
// TEXT AND IDS
// ----------------------------------------------------------------------------
const oneLine = (s) => (typeof s === 'string' ? s.replace(/[\p{Cc}\s]+/gu, ' ').trim() : '')
const block = (s) => (typeof s === 'string' ? s.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, ' ').trim() : '')
const cut = (s, n) => (s.length <= n ? s : s.slice(0, n).replace(/[\uD800-\uDBFF]$/, '').trim())
/** The comparison used for answers: the same one the question builder applies. */
export const sameAs = (s) => String(s).trim().toLowerCase()

const COURSE_ID = /^u[a-z0-9]{1,23}$/
const CONCEPT_ID = /^c[1-9]\d{0,8}$/
const QUESTION_ID = /^q[1-9]\d{0,8}$/
const isNum = (n) => Number.isInteger(n) && n >= 1 && n <= 999_999_999
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
const list = (a) => (Array.isArray(a) ? a : [])

const isBuiltin = (id) => !!COURSE_BY_ID[id] && COURSE_BY_ID[id].source !== 'user'
const usableId = (id, taken) => typeof id === 'string' && COURSE_ID.test(id) && !taken.has(id) && !isBuiltin(id)
/** A replacement id that depends only on what was there, so it is the same on every load. */
function derivedId(seed, taken) {
  for (let n = 0; ; n++) {
    const id = `u${hash(`${seed}#${n}`)}`
    if (usableId(id, taken)) return id
  }
}
function randomId(taken, random = Math.random) {
  for (let i = 0; i < 100; i++) {
    const id = `u${Math.floor(random() * 36 ** 8).toString(36).padStart(8, '0')}`
    if (usableId(id, taken)) return id
  }
  return derivedId('new', taken)
}

// ----------------------------------------------------------------------------
// SANITIZING: anything may be in storage or in an imported file.
// ----------------------------------------------------------------------------
/** A clean question (without its id), or the reason it cannot be one. `strict` rejects over-long text instead of trimming it. */
export function checkQuestion(input, { strict = true } = {}) {
  if (!isObj(input)) return { error: 'That is not a question.' }
  let error = null
  const field = (raw, limit, label, clean = oneLine) => {
    const s = clean(raw)
    if (!s) error ||= `The ${label} is empty.`
    else if (strict && s.length > limit) error ||= `The ${label} is too long (${s.length} characters, the limit is ${limit}).`
    return cut(s, limit)
  }
  if (input.kind === 'card') {
    const front = field(input.front, LIMITS.prompt, 'front', block)
    const back = field(input.back, LIMITS.answer, 'back')
    return error ? { error } : { question: { kind: 'card', front, back } }
  }
  if (input.kind !== 'mc') return { error: 'Unknown kind of question.' }
  const prompt = field(input.prompt, LIMITS.prompt, 'question', block)
  const correct = field(input.correct, LIMITS.answer, 'correct answer')
  if (!Array.isArray(input.wrong) || input.wrong.length !== 3) return { error: 'It needs exactly 3 wrong answers.' }
  const wrong = input.wrong.map((w, i) => field(w, LIMITS.answer, `wrong answer ${i + 1}`))
  const explanation = block(input.explanation)
  if (strict && explanation.length > LIMITS.explanation) error ||= `The explanation is too long (the limit is ${LIMITS.explanation}).`
  if (!error && new Set([correct, ...wrong].map(sameAs)).size !== 4) error = 'The four answers must all be different (capitals and spaces at the ends do not count).'
  return error ? { error } : { question: { kind: 'mc', prompt, correct, wrong, explanation: cut(explanation, LIMITS.explanation) } }
}

/**
 * Rebuild one course from untrusted data, copying only known fields.
 * Returns { course, dropped } where `dropped` counts entries that could not be kept.
 * The course id is passed through untouched: the caller decides it.
 */
function cleanCourse(raw) {
  let dropped = 0
  const rawUnits = list(raw.units)
  // counters start past every id in the data, so a replacement id never collides with a later entry
  const top = { unit: 0, concept: 0, question: 0 }
  const see = (k, n) => { if (isNum(n) && n > top[k]) top[k] = n }
  for (const u of rawUnits) {
    see('unit', u?.num)
    for (const c of list(u?.concepts)) {
      if (CONCEPT_ID.test(c?.id)) see('concept', Number(c.id.slice(1)))
      for (const q of list(c?.questions)) if (QUESTION_ID.test(q?.id)) see('question', Number(q.id.slice(1)))
    }
  }
  const start = (stored, seen) => Math.max(isNum(stored) ? stored : 1, seen + 1)
  let nextUnit = start(raw.nextUnit, top.unit)
  let nextConcept = start(raw.nextConcept, top.concept)
  let nextQuestion = start(raw.nextQuestion, top.question)

  const unitNums = new Set()
  const conceptIds = new Set()
  const questionIds = new Set()
  let questions = 0
  const units = []
  for (const u of rawUnits) {
    if (!isObj(u) || units.length >= LIMITS.units) { dropped++; continue }
    const num = isNum(u.num) && !unitNums.has(u.num) ? u.num : nextUnit++
    unitNums.add(num)
    const concepts = []
    for (const c of list(u.concepts)) {
      if (!isObj(c) || concepts.length >= LIMITS.concepts) { dropped++; continue }
      const cid = CONCEPT_ID.test(c.id) && !conceptIds.has(c.id) ? c.id : `c${nextConcept++}`
      conceptIds.add(cid)
      const kept = []
      for (const q of list(c.questions)) {
        const checked = questions < LIMITS.questions ? checkQuestion(q, { strict: false }) : {}
        if (!checked.question) { dropped++; continue }
        const qid = QUESTION_ID.test(q.id) && !questionIds.has(q.id) ? q.id : `q${nextQuestion++}`
        questionIds.add(qid)
        kept.push({ id: qid, ...checked.question })
        questions++
      }
      concepts.push({ id: cid, title: cut(oneLine(c.title), LIMITS.title) || 'Untitled concept', note: cut(block(c.note), LIMITS.note), questions: kept })
    }
    units.push({ num, title: cut(oneLine(u.title), LIMITS.title) || `Unit ${num}`, concepts })
  }
  const name = cut(oneLine(raw.name), LIMITS.name) || 'Untitled course'
  return { course: { id: raw.id, name, nextUnit, nextConcept, nextQuestion, units }, dropped }
}

/** Rebuild the whole store from untrusted data. Never throws. Returns { store, dropped }. */
export function sanitizeStore(raw) {
  const store = emptyStore()
  if (!isObj(raw) || !Array.isArray(raw.courses)) return { store, dropped: raw == null ? 0 : 1 }
  let dropped = 0
  const kept = []
  for (const c of raw.courses) {
    if (!isObj(c) || kept.length >= LIMITS.courses) { dropped++; continue }
    try {
      const r = cleanCourse(c)
      dropped += r.dropped
      kept.push(r.course)
    } catch {
      dropped++
    }
  }
  // good ids are claimed first, so a replacement can never take one from a later course
  const taken = new Set()
  const needsId = []
  for (const c of kept) {
    if (usableId(c.id, taken)) taken.add(c.id)
    else needsId.push(c)
  }
  for (const c of needsId) {
    c.id = derivedId(`${c.id}|${c.name}|${kept.indexOf(c)}`, taken)
    taken.add(c.id)
  }
  store.courses = kept
  return { store, dropped }
}

// ----------------------------------------------------------------------------
// STORAGE
// ----------------------------------------------------------------------------
function deviceStorage() {
  try { return typeof localStorage === 'undefined' ? null : localStorage } catch { return null }
}

/**
 * Read and sanitize the stored courses. Returns { store, problem } where
 * `problem` is a sentence for the player when something could not be read.
 * Whenever sanitizing changed the data it is written back at once (so replaced
 * ids stay put), after keeping a copy of the original if anything was lost.
 */
export function loadStore(storage = deviceStorage()) {
  let raw = null
  try { raw = storage?.getItem(WORKSHOP_KEY) ?? null } catch { return { store: emptyStore(), problem: 'This browser is blocking storage, so courses cannot be kept.' } }
  if (raw == null) return { store: emptyStore(), problem: null }
  let data = null
  let readable = true
  try { data = JSON.parse(raw) } catch { readable = false }
  const { store, dropped } = sanitizeStore(data)
  const lost = !readable || dropped > 0 || !isObj(data)
  const next = JSON.stringify(store)
  if (next !== raw) {
    try {
      if (lost) storage.setItem(`${WORKSHOP_KEY}:backup`, raw)
      storage.setItem(WORKSHOP_KEY, next)
    } catch { /* storage full or blocked: play on with what was read */ }
  }
  return { store, problem: lost ? 'Some saved course data was damaged and could not be read. A copy of the original was set aside on this device.' : null }
}

/**
 * Write the courses. Returns { ok, tooBig, error }. `tooBig` means the change
 * should not be applied; any other failure only means it will not outlast this visit.
 */
export function saveStore(store, storage = deviceStorage()) {
  const json = JSON.stringify(store)
  let before = 0
  try { before = storage?.getItem(WORKSHOP_KEY)?.length || 0 } catch { /* blocked: reported below */ }
  if (json.length > LIMITS.store && json.length > before) return { ok: false, tooBig: true, error: 'The Workshop is full. Export a course and delete it to make room.' }
  try {
    if (!storage) throw new Error('no storage')
    storage.setItem(WORKSHOP_KEY, json)
  } catch {
    return { ok: false, tooBig: false, error: 'Could not save: storage is full or blocked. Export your course so you do not lose it.' }
  }
  return { ok: true, tooBig: false, error: null }
}

// ----------------------------------------------------------------------------
// EDITING: every function is pure and returns { store, error?, ... }.
// On an error the store comes back unchanged.
// ----------------------------------------------------------------------------
const fail = (store, error) => ({ store, error })
const required = (raw, limit, label) => {
  const s = oneLine(raw)
  if (!s) return { error: `Give the ${label} a name first.` }
  if (s.length > limit) return { error: `That ${label} name is too long (the limit is ${limit}).` }
  return { value: s }
}
const noteText = (raw) => {
  const s = block(raw)
  return s.length > LIMITS.note ? { error: `The note is too long (the limit is ${LIMITS.note}).` } : { value: s }
}

function editCourse(store, id, fn) {
  const course = store.courses.find((c) => c.id === id)
  if (!course) return fail(store, 'That course is not here any more.')
  const copy = structuredClone(course)
  const out = fn(copy) || {}
  if (out.error) return fail(store, out.error)
  return { ...out, store: { ...store, courses: store.courses.map((c) => (c.id === id ? copy : c)) } }
}
const editUnit = (store, id, num, fn) => editCourse(store, id, (c) => {
  const unit = c.units.find((u) => u.num === num)
  return unit ? fn(unit, c) : { error: 'That unit is not here any more.' }
})
const editConcept = (store, id, conceptId, fn) => editCourse(store, id, (c) => {
  for (const unit of c.units) {
    const concept = unit.concepts.find((x) => x.id === conceptId)
    if (concept) return fn(concept, c, unit)
  }
  return { error: 'That concept is not here any more.' }
})

export const questionCount = (course) => course.units.reduce((n, u) => n + u.concepts.reduce((m, c) => m + c.questions.length, 0), 0)

export function createCourse(store, name, random) {
  if (store.courses.length >= LIMITS.courses) return fail(store, `The Workshop holds ${LIMITS.courses} courses. Delete one to make room.`)
  const n = required(name, LIMITS.name, 'course')
  if (n.error) return fail(store, n.error)
  const id = randomId(new Set(store.courses.map((c) => c.id)), random)
  const course = { id, name: n.value, nextUnit: 1, nextConcept: 1, nextQuestion: 1, units: [] }
  return { store: { ...store, courses: [...store.courses, course] }, id }
}

export const renameCourse = (store, id, name) => editCourse(store, id, (c) => {
  const n = required(name, LIMITS.name, 'course')
  if (n.error) return n
  c.name = n.value
})

export function deleteCourse(store, id) {
  return { store: { ...store, courses: store.courses.filter((c) => c.id !== id) } }
}

export const addUnit = (store, id, title) => editCourse(store, id, (c) => {
  if (c.units.length >= LIMITS.units) return { error: `A course holds ${LIMITS.units} units.` }
  const t = required(title, LIMITS.title, 'unit')
  if (t.error) return t
  const num = c.nextUnit++
  c.units.push({ num, title: t.value, concepts: [] })
  return { num }
})

export const renameUnit = (store, id, num, title) => editUnit(store, id, num, (u) => {
  const t = required(title, LIMITS.title, 'unit')
  if (t.error) return t
  u.title = t.value
})

export const deleteUnit = (store, id, num) => editUnit(store, id, num, (u, c) => { c.units = c.units.filter((x) => x !== u) })

export const addConcept = (store, id, num, title, note = '') => editUnit(store, id, num, (u, c) => {
  if (u.concepts.length >= LIMITS.concepts) return { error: `A unit holds ${LIMITS.concepts} concepts.` }
  const t = required(title, LIMITS.title, 'concept')
  const n = noteText(note)
  if (t.error || n.error) return t.error ? t : n
  const conceptId = `c${c.nextConcept++}`
  u.concepts.push({ id: conceptId, title: t.value, note: n.value, questions: [] })
  return { conceptId }
})

export const updateConcept = (store, id, conceptId, { title, note }) => editConcept(store, id, conceptId, (concept) => {
  const t = required(title, LIMITS.title, 'concept')
  const n = noteText(note)
  if (t.error || n.error) return t.error ? t : n
  concept.title = t.value
  concept.note = n.value
})

export const deleteConcept = (store, id, conceptId) => editConcept(store, id, conceptId, (concept, c, unit) => { unit.concepts = unit.concepts.filter((x) => x !== concept) })

/** Add a question to a concept, or replace the one with `questionId`. */
export const saveQuestion = (store, id, conceptId, input, questionId = null) => editConcept(store, id, conceptId, (concept, c) => {
  const checked = checkQuestion(input)
  if (checked.error) return checked
  if (questionId) {
    const i = concept.questions.findIndex((q) => q.id === questionId)
    if (i < 0) return { error: 'That question is not here any more.' }
    concept.questions[i] = { id: questionId, ...checked.question }
    return { questionId }
  }
  if (questionCount(c) >= LIMITS.questions) return { error: `A course holds ${LIMITS.questions} questions.` }
  const qid = `q${c.nextQuestion++}`
  concept.questions.push({ id: qid, ...checked.question })
  return { questionId: qid }
})

export const deleteQuestion = (store, id, conceptId, questionId) => editConcept(store, id, conceptId, (concept) => {
  concept.questions = concept.questions.filter((q) => q.id !== questionId)
})

/**
 * Quick paste, one question per line:
 *   question | answer                          -> a flashcard
 *   question | answer | wrong | wrong | wrong  -> multiple choice
 * Returns { questions, errors: [{ line, message }] }; blank lines are skipped.
 */
export function parsePaste(text) {
  const questions = []
  const errors = []
  String(text || '').split(/\r\n|\r|\n/).forEach((raw, i) => {
    if (!raw.trim()) return
    const line = i + 1
    const p = raw.split('|').map((s) => s.trim())
    if (p.length !== 2 && p.length !== 5) {
      errors.push({ line, message: p.length === 1 ? 'No "|" found. Write: question | answer' : `Found ${p.length} parts. Use 2 (question | answer) or 5 (question | answer | wrong | wrong | wrong).` })
      return
    }
    const checked = checkQuestion(p.length === 2 ? { kind: 'card', front: p[0], back: p[1] } : { kind: 'mc', prompt: p[0], correct: p[1], wrong: p.slice(2), explanation: '' })
    if (checked.error) errors.push({ line, message: checked.error })
    else questions.push({ line, question: checked.question })
  })
  return { questions, errors }
}

/** Add every good line to a concept. Returns { store, added, errors }. */
export function quickPaste(store, id, conceptId, text) {
  const parsed = parsePaste(text)
  const errors = [...parsed.errors]
  let added = 0
  const r = editConcept(store, id, conceptId, (concept, c) => {
    let total = questionCount(c)
    for (const { line, question } of parsed.questions) {
      if (total >= LIMITS.questions) { errors.push({ line, message: `Not added: a course holds ${LIMITS.questions} questions.` }); continue }
      concept.questions.push({ id: `q${c.nextQuestion++}`, ...question })
      total++
      added++
    }
  })
  errors.sort((a, b) => a.line - b.line)
  return r.error ? { store, added: 0, errors, error: r.error } : { store: added ? r.store : store, added, errors }
}

/** Text to hand to a chat assistant, so notes come back in the shape the paste boxes read. Copied word for word. */
export const FLASHCARD_PROMPT = "Turn my notes into flashcards. One per line: question | answer | wrong | wrong | wrong. Keep answers short and use only what's in my notes."

/** Pasted cards go in as one concept each (each gets its own review box and friend), 25 to a unit. */
export const PASTE_UNIT = 25
export const PASTE_CARDS = LIMITS.units * PASTE_UNIT

/**
 * Make a whole course from pasted lines (see parsePaste). Every good line becomes
 * its own concept holding one question. If any line is bad nothing is made unless
 * `skipBad` is set, so the player can fix the lines first. Returns
 * { store, id, added, errors } or, when nothing was made, { store, added: 0, errors, error?, needsFix? }.
 */
export function pasteCourse(store, name, text, { skipBad = false, random } = {}) {
  if (store.courses.length >= LIMITS.courses) return fail(store, `The Workshop holds ${LIMITS.courses} courses. Delete one to make room.`)
  const parsed = parsePaste(text)
  const errors = [...parsed.errors]
  const n = oneLine(name) ? required(name, LIMITS.name, 'course') : { value: 'Pasted cards' }
  if (n.error) return { ...fail(store, n.error), added: 0, errors }
  if (!parsed.questions.length) return { store, added: 0, errors, error: errors.length ? 'None of those lines could be used. Fix the ones listed.' : 'Paste at least one line: question | answer' }
  if (errors.length && !skipBad) return { store, added: 0, errors, needsFix: true }
  const id = randomId(new Set(store.courses.map((c) => c.id)), random)
  const course = { id, name: n.value, nextUnit: 1, nextConcept: 1, nextQuestion: 1, units: [] }
  let added = 0
  for (const { line, question } of parsed.questions) {
    if (added >= PASTE_CARDS) { errors.push({ line, message: `Not added: a pasted course holds ${PASTE_CARDS} cards.` }); continue }
    let unit = course.units.at(-1)
    if (!unit || unit.concepts.length >= PASTE_UNIT) {
      unit = { num: course.nextUnit++, title: '', concepts: [] }
      course.units.push(unit)
    }
    const title = cut(oneLine(question.kind === 'card' ? question.front : question.prompt), LIMITS.title) || 'Untitled card'
    unit.concepts.push({ id: `c${course.nextConcept++}`, title, note: '', questions: [{ id: `q${course.nextQuestion++}`, ...question }] })
    added++
  }
  let first = 1
  for (const u of course.units) {
    u.title = u.concepts.length === 1 ? `Card ${first}` : `Cards ${first} to ${first + u.concepts.length - 1}`
    first += u.concepts.length
  }
  errors.sort((a, b) => a.line - b.line)
  return { store: { ...store, courses: [...store.courses, course] }, id, added, errors }
}

// ----------------------------------------------------------------------------
// EXPORT / IMPORT one course
// ----------------------------------------------------------------------------
export const exportCourse = (course) => JSON.stringify({ type: EXPORT_TYPE, version: VERSION, course }, null, 1)
export const exportFileName = (course) => `capybara-course-${course.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || course.id}.json`

/** Add the course in an exported file. Returns { store, id, dropped } or { store, error }. */
export function importCourse(store, text, random) {
  if (store.courses.length >= LIMITS.courses) return fail(store, `The Workshop holds ${LIMITS.courses} courses. Delete one to make room.`)
  // pretty-printed JSON runs longer than the stored form, hence the margin
  if (String(text).length > LIMITS.store * 2) return fail(store, 'That file is too big to be a course.')
  let data
  try { data = JSON.parse(text) } catch { return fail(store, 'That file is not a course (it is not JSON).') }
  if (!isObj(data) || data.type !== EXPORT_TYPE) {
    return fail(store, isObj(data) && data.heroes ? 'That is a progress save, not a course. Import it from the Porch.' : 'That file is not a course from this app.')
  }
  if (data.version !== VERSION) return fail(store, 'That course file comes from a different version of the app and cannot be read.')
  if (!isObj(data.course) || !oneLine(data.course.name) || !Array.isArray(data.course.units)) return fail(store, 'That course file is damaged: it has no name or no unit list.')
  const { course, dropped } = cleanCourse(data.course)
  // keep the file's id when it is free, so a progress save moved from another device still matches
  const taken = new Set(store.courses.map((c) => c.id))
  course.id = usableId(course.id, taken) ? course.id : randomId(taken, random)
  return { store: { ...store, courses: [...store.courses, course] }, id: course.id, dropped }
}

// ----------------------------------------------------------------------------
// PLAYING: turn stored courses into registry content and question generators.
// ----------------------------------------------------------------------------
/** Distinct flashcard backs in a course, in card order (first spelling wins). */
function backsOf(course) {
  const backs = new Map()
  for (const u of course.units) {
    for (const c of u.concepts) for (const q of c.questions) if (q.kind === 'card' && !backs.has(sameAs(q.back))) backs.set(sameAs(q.back), q.back)
  }
  return backs
}

/** { cards, distinct, needed }: `needed` more distinct backs before flashcards can be played. */
export function flashcardStatus(course) {
  const cards = course.units.reduce((n, u) => n + u.concepts.reduce((m, c) => m + c.questions.filter((q) => q.kind === 'card').length, 0), 0)
  const distinct = backsOf(course).size
  return { cards, distinct, needed: cards ? Math.max(0, CHOICES_NEEDED - distinct) : 0 }
}

// One generator per question. `ownCard` tells build() that the text is the
// player's own and that the card keeps one key whatever its choices are.
function generatorFor(courseId, conceptId, q, backs) {
  const base = { id: `${courseId}-${q.id}`, concept: conceptId, ownCard: true, space: 1 }
  if (q.kind === 'mc') {
    return { ...base, kind: 'concept', make: () => ({ prompt: q.prompt, correct: q.correct, wrongs: [...q.wrong], explanation: q.explanation || `The answer is: ${q.correct}` }) }
  }
  if (backs.length < CHOICES_NEEDED) return null
  const own = sameAs(q.back)
  return {
    ...base,
    kind: 'fact',
    make(rng) {
      const picked = new Set() // indexes into backs; at least 3 of them differ from this card's own back
      while (picked.size < 3) {
        const i = rng.int(0, backs.length - 1)
        if (sameAs(backs[i]) !== own) picked.add(i)
      }
      return { prompt: q.front, correct: q.back, wrongs: [...picked].map((i) => backs[i]), explanation: `The back of this card reads: ${q.back}` }
    },
  }
}

const shortName = (name) => (name.length <= 14 ? name : `${cut(name, 13)}…`)

/** Everything one stored course adds to the app. Only whitelisted fields reach the registry. */
export function courseContent(course) {
  const backs = [...backsOf(course).values()]
  const modules = course.units.map((u) => ({
    unitId: `${course.id}-${u.num}`,
    generators: u.concepts.flatMap((c) => c.questions.map((q) => generatorFor(course.id, c.id, q, backs)).filter(Boolean)),
  }))
  const playable = modules.filter((m) => m.generators.length).length
  const chapters = course.units.map((u, i) => ({
    unitId: modules[i].unitId,
    concepts: u.concepts.map((c) => ({ id: c.id, title: c.title, core: c.note, practice: modules[i].generators.some((g) => g.concept === c.id) })),
  }))
  const def = {
    id: course.id,
    name: course.name,
    shortLabel: shortName(course.name),
    color: UNIT_RAMP[parseInt(hash(course.id), 36) % UNIT_RAMP.length],
    empty: !playable, // nothing to quiz yet
    // a unit with nothing to quiz keeps its place and its notes, but is all but never drawn
    units: course.units.map((u, i) => ({ num: u.num, name: u.title, weight: modules[i].generators.length ? 100 / playable : 1e-9 })),
  }
  // every concept gets a critter, playable or not, so progress survives a card being removed for a while
  const critters = course.units.map((u, i) => ({ unitId: modules[i].unitId, generators: u.concepts.map((c) => ({ concept: c.id })) }))
  return { def, modules, chapters, critters }
}

const userCourses = () => COURSES.filter((c) => c.source === 'user')
export const installedUserIds = () => userCourses().map((c) => c.id)

/**
 * Make the registry and the bank match the stored courses: every earlier user
 * course comes out, then each stored one goes in. A course without units has
 * nothing to register yet. A course that fails to install is skipped.
 */
export function installStore(store, bank) {
  const oldUnits = userCourses().flatMap((c) => c.units.map((u) => u.id))
  for (const id of installedUserIds()) uninstallCourse(id)
  const modules = []
  for (const course of store.courses.slice(0, LIMITS.courses)) {
    try {
      if (!course.units.length || COURSE_BY_ID[course.id] || builtinCourses().some((c) => c.id === course.id)) continue
      const content = courseContent(course)
      installCourse(content.def, { source: 'user', modules: content.critters, chapters: content.chapters })
      modules.push(...content.modules)
    } catch {
      if (COURSE_BY_ID[course.id]?.source === 'user') uninstallCourse(course.id)
    }
  }
  const live = new Set(modules.map((m) => m.unitId))
  bank.removeUnits(oldUnits.filter((id) => !live.has(id)))
  bank.setUnitGenerators(modules)
}

/** Load and install at startup. Must run before the progress save is loaded: loading drops ids it does not know. */
export function bootUserCourses({ bank, storage } = {}) {
  const loaded = loadStore(storage === undefined ? deviceStorage() : storage)
  installStore(loaded.store, bank)
  return loaded
}

/**
 * Bring the save in line after courses changed (call after installStore):
 * progress on deleted courses, units and concepts goes, and a newly added course
 * is switched on if the player keeps an explicit list of courses.
 */
export function reconcileSave(save, store, added = []) {
  const pruned = pruneSave(save)
  const concepts = new Map()
  for (const c of store.courses) for (const u of c.units) concepts.set(`${c.id}-${u.num}`, new Set(u.concepts.map((x) => x.id)))
  const live = (unitId, concept) => !concept || !concepts.has(unitId) || concepts.get(unitId).has(concept)
  const on = pruned.settings.courses
  const fresh = added.filter((id) => COURSE_BY_ID[id] && !on.includes(id))
  return {
    ...pruned,
    concepts: Object.fromEntries(Object.entries(pruned.concepts).filter(([k]) => live(...k.split('/')))),
    mistakes: pruned.mistakes.filter((m) => live(m.unitId, m.concept)),
    settings: on.length && fresh.length ? { ...pruned.settings, courses: [...on, ...fresh] } : pruned.settings,
  }
}
