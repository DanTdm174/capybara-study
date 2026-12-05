// Validates every registered course: the hand-written bank, every generator (by
// sampling with fixed seeds), every chapter, critter and free-response template.
// Each course is checked against its OWN rules (its bannedTerms, if any).
// Used by `npm run validate` (scripts/validate.mjs) and by tests, which pass extra
// content folders for a fixture course.
import { readdirSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { QUESTIONS } from '../src/data/questions.js'
import { COURSES, COURSE_BY_ID, UNITS, UNIT_BY_ID, frqTemplates, MAX_UNITS_IN_CODE } from '../src/data/courses.js'
import { UNIT_THEME } from '../src/data/theme.js'
import { build, makeRng } from '../src/gen/core.js'
import { WILDCARDS, WILDCARD_BY_KEY } from '../src/data/wildcards.js'
import { critterSprite, CRITTER_SIZE } from '../src/lib/critters.js'
import { makeFrq } from '../src/gen/frq/index.js'
import { ensureCritters, ensureUnitThemes } from '../src/lib/registry.js'

const jsFiles = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => ({ f, path: join(dir, f) })) : [])
const deepStrings = (o) => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(deepStrings) : o && typeof o === 'object' ? Object.values(o).flatMap(deepStrings) : [])

/**
 * @param {{ genDirs: string[], chapterDirs: string[], samples?: number }} opts
 * @returns {Promise<{ errors: string[], lines: string[], total: number, spaceByUnit: object, counts: object }>}
 */
export async function runValidation({ genDirs, chapterDirs, samples = Number(process.env.SAMPLES || 400) }) {
  const errors = []
  const fail = (m) => errors.push(m)
  const bannedFor = (unitId) => COURSE_BY_ID[UNIT_BY_ID[unitId]?.courseId]?.bannedTerms || null
  const SAMPLES = samples

  // ---------- 0. the registry itself ----------
  for (const c of COURSES) {
    if (!c.name || !c.shortLabel) fail(`course ${c.id}: needs name + shortLabel`)
    if (c.units.length > MAX_UNITS_IN_CODE && c.source === 'builtin') fail(`course ${c.id}: ${c.units.length} units will not fit in a challenge code (max ${MAX_UNITS_IN_CODE})`)
    if (new Set(c.units.map((u) => u.id)).size !== c.units.length) fail(`course ${c.id}: duplicate unit numbers`)
    if (c.bannedTerms && !(c.bannedTerms instanceof RegExp)) fail(`course ${c.id}: bannedTerms must be a RegExp`)
    if (c.examDate && !/^\d{4}-\d{2}(-\d{2})?$/.test(c.examDate)) fail(`course ${c.id}: examDate must be YYYY-MM or YYYY-MM-DD`)
  }

  // ---------- 1. hand-written bank ----------
  for (const u of UNITS) {
    const banned = bannedFor(u.id)
    for (const q of QUESTIONS[u.id] || []) {
      if (q.choices.length !== 4) fail(`${q.id}: ${q.choices.length} choices`)
      if (q.choices.filter((c) => c.id === q.correctId).length !== 1) fail(`${q.id}: correct id invalid`)
      if (new Set(q.choices.map((c) => c.text)).size !== 4) fail(`${q.id}: duplicate choice text`)
      if (!q.explanation) fail(`${q.id}: no explanation`)
      if (banned) {
        const blob = [q.prompt, ...q.choices.map((c) => c.text), q.explanation].join(' ')
        if (banned.test(blob)) fail(`${q.id}: banned topic term for this course: ${blob.match(banned)[0]}`)
      }
    }
  }
  for (const id of Object.keys(QUESTIONS)) if (!UNIT_BY_ID[id]) fail(`questions.js: "${id}" is not a registered unit`)

  // ---------- 2. generators ----------
  const genFiles = genDirs.flatMap(jsFiles)
  const modules = []
  const spaceByUnit = {}
  const conceptsUsed = {}
  const allGenIds = new Set()
  for (const { f, path } of genFiles) {
    const m = (await import(pathToFileURL(path))).default
    const unit = UNIT_BY_ID[m?.unitId]
    if (!unit) { fail(`${f}: bad unitId`); continue }
    if (f !== `${m.unitId}.js`) fail(`${f}: filename must be ${m.unitId}.js`)
    modules.push(m)
    const banned = bannedFor(unit.id)
    spaceByUnit[unit.id] = 0
    conceptsUsed[unit.id] = new Set()
    for (const g of m.generators) {
      if (allGenIds.has(g.id)) fail(`${f}: duplicate generator id ${g.id}`)
      allGenIds.add(g.id)
      if (!g.concept) fail(`${g.id}: no concept`)
      conceptsUsed[unit.id].add(g.concept)
      if (!(g.space >= 1) || !Number.isFinite(g.space)) fail(`${g.id}: bad space ${g.space}`)
      spaceByUnit[unit.id] += g.space || 0
      if (typeof g.make !== 'function') { fail(`${g.id}: no make()`); continue }
      let ok = 0
      let rejected = 0
      const keys = new Set()
      let uniqLongest = 0
      let keyLongest = 0
      let uniqShortest = 0
      let keyShortest = 0
      for (let s = 1; s <= SAMPLES; s++) {
        const rng = makeRng(s * 7919 + 13)
        let q
        try { q = build(g, rng, unit.id) } catch (e) { fail(`${g.id} seed ${s}: threw ${e.message}`); break }
        if (!q) { rejected++; continue }
        ok++
        keys.add(q.key)
        const lens = q.choices.map((c) => c.text.length)
        const mx = Math.max(...lens)
        if (lens.filter((x) => x === mx).length === 1) {
          uniqLongest++
          if (q.choices.find((c) => c.id === q.correctId).text.length === mx) keyLongest++
        }
        const mn = Math.min(...lens)
        if (lens.filter((x) => x === mn).length === 1) {
          uniqShortest++
          if (q.choices.find((c) => c.id === q.correctId).text.length === mn) keyShortest++
        }
        if (q.choices.filter((c) => c.id === q.correctId).length !== 1) fail(`${g.id}: key missing`)
        if (banned) {
          const blob = [q.prompt, ...q.choices.map((c) => c.text), q.explanation].join(' ')
          if (banned.test(blob)) { fail(`${g.id}: banned topic term "${blob.match(banned)[0]}"`); break }
        }
      }
      // Length tell: when one option is clearly the longest, it should be the key ~25% of the time.
      // Word-based generators (fact/scenario/concept) must stay under 50%; calc answers vary with magnitude, so they get 75%.
      const tellCap = g.kind === 'calc' ? 0.75 : 0.5
      if (uniqLongest >= 40 && keyLongest / uniqLongest > tellCap) fail(`${g.id}: key is the longest option ${Math.round((100 * keyLongest) / uniqLongest)}% of the time (cap ${tellCap * 100}%); balance distractor lengths`)
      if (uniqShortest >= 40 && keyShortest / uniqShortest > tellCap) fail(`${g.id}: key is the shortest option ${Math.round((100 * keyShortest) / uniqShortest)}% of the time (cap ${tellCap * 100}%); balance distractor lengths`)
      if (rejected / SAMPLES > 0.35) fail(`${g.id}: ${rejected}/${SAMPLES} samples rejected (duplicate choices / bad output); fix make()`)
      if (ok && g.space > 50 && keys.size < Math.min(g.space, SAMPLES) * 0.25) fail(`${g.id}: claims space ${g.space} but only ${keys.size} distinct in ${ok} samples`)
    }
  }
  // every unit of a built-in course needs something to ask
  for (const u of UNITS) {
    if (COURSE_BY_ID[u.courseId].source !== 'builtin') continue
    if (!(QUESTIONS[u.id]?.length) && !spaceByUnit[u.id]) fail(`${u.id}: no questions (no generator file and nothing hand-written)`)
  }

  // ---------- 3. chapters ----------
  const pbFiles = chapterDirs.flatMap(jsFiles)
  for (const { f, path } of pbFiles) {
    const p = (await import(pathToFileURL(path))).default
    const unit = UNIT_BY_ID[p?.unitId]
    if (!unit) { fail(`playbook ${f}: bad unitId`); continue }
    if (!p.concepts?.length) fail(`playbook ${f}: no concepts`)
    const ids = new Set()
    for (const c of p.concepts || []) {
      ids.add(c.id)
      for (const k of ['id', 'title', 'core', 'mnemonic', 'palace']) if (!c[k]) fail(`playbook ${unit.id}/${c.id}: missing ${k}`)
      for (const k of ['valley', 'everyday']) if (!c[k]?.analogy || !c[k]?.breaks) fail(`playbook ${unit.id}/${c.id}: ${k} needs analogy + breaks`)
      if (!c.apply?.length) fail(`playbook ${unit.id}/${c.id}: no apply steps`)
      if (c.table && !(c.table.cols?.length && c.table.rows?.every((r) => r.length === c.table.cols.length))) fail(`playbook ${unit.id}/${c.id}: table rows/cols mismatch`)
    }
    if (!p.strategy?.memorize?.length || !p.strategy?.apply?.length) fail(`playbook ${unit.id}: strategy missing`)
    const banned = bannedFor(unit.id)
    if (banned) {
      for (const s of deepStrings(p)) if (banned.test(s)) { fail(`playbook ${unit.id}: banned topic term "${s.match(banned)[0]}" in: ${s.slice(0, 80)}`); break }
    }
    for (const cid of conceptsUsed[unit.id] || []) if (!ids.has(cid)) fail(`${unit.id}: generator concept "${cid}" has no playbook chapter`)
  }

  // ---------- 4. critters: one per generator concept, text clean, sprites well-formed ----------
  // A course either hand-names all of its critters or none of them (then they are procedural).
  const genKeys = new Set(Object.entries(conceptsUsed).flatMap(([u, set]) => [...set].map((c) => `${u}/${c}`)))
  const handWritten = WILDCARDS.filter((w) => !w.procedural)
  const coursesWithNames = new Set(handWritten.map((w) => UNIT_BY_ID[w.key.split('/')[0]]?.courseId))
  for (const k of genKeys) {
    const courseId = UNIT_BY_ID[k.split('/')[0]].courseId
    if (coursesWithNames.has(courseId) && !WILDCARD_BY_KEY[k]) fail(`wildcards: concept ${k} has no Wildcard`)
  }
  for (const w of handWritten) {
    if (!genKeys.has(w.key)) fail(`wildcards: ${w.key} matches no generator concept`)
    if (!w.name || !w.blurb) fail(`wildcards: ${w.key} needs name + blurb`)
    const banned = bannedFor(w.key.split('/')[0])
    if (banned && banned.test(`${w.name} ${w.blurb}`)) fail(`wildcards: ${w.key} uses banned topic term "${`${w.name} ${w.blurb}`.match(banned)[0]}"`)
  }
  // same rule for unit themes: all of a course's units, or none
  const coursesWithThemes = new Set(UNITS.filter((u) => UNIT_THEME[u.id] && !UNIT_THEME[u.id].procedural).map((u) => u.courseId))
  for (const u of UNITS) if (coursesWithThemes.has(u.courseId) && !UNIT_THEME[u.id]) fail(`theme: ${u.id} has no UNIT_THEME entry (its course has hand-written themes for other units)`)
  // now fill the gaps the way the app does, and check that every concept ends up with art
  ensureUnitThemes()
  ensureCritters(modules)
  for (const k of genKeys) {
    const w = WILDCARD_BY_KEY[k]
    if (!w?.name || !w?.blurb) { fail(`wildcards: ${k} ended up with no critter`); continue }
    for (const stage of [1, 2, 3]) {
      const { rows, palette } = critterSprite(w.key, stage)
      if (rows.length !== CRITTER_SIZE || rows.some((r) => r.length !== CRITTER_SIZE)) fail(`wildcards: ${w.key} stage ${stage} sprite is not ${CRITTER_SIZE}x${CRITTER_SIZE}`)
      if (rows.some((r) => /[^.0-9]/.test(r) || [...r].some((c) => c !== '.' && Number(c) >= palette.length))) fail(`wildcards: ${w.key} stage ${stage} sprite has a bad palette index`)
      if (!rows.join('').includes('4')) fail(`wildcards: ${w.key} stage ${stage} sprite has no eyes`)
    }
  }
  if (new Set(WILDCARDS.map((w) => w.name)).size !== WILDCARDS.length) fail('wildcards: duplicate names')
  for (const u of UNITS) {
    const t = UNIT_THEME[u.id]
    if (!t?.boss || !t.telegraphs?.length || !t.taunt?.length) fail(`theme: ${u.id} has an incomplete unit theme`)
  }

  // ---------- 5. free response: concepts exist, course text clean ----------
  const templates = frqTemplates()
  if (new Set(templates.map((t) => t.id)).size !== templates.length) fail('free response: duplicate template ids')
  for (const t of templates) {
    const unit = UNIT_BY_ID[t.unitId]
    if (!unit) { fail(`${t.id}: unknown unit ${t.unitId}`); continue }
    if (!genKeys.has(`${t.unitId}/${t.concept}`)) fail(`${t.id}: concept ${t.concept} is not a known concept in ${t.unitId}`)
    if (unit.courseId !== t.courseId) fail(`${t.id}: listed under course ${t.courseId} but its unit ${t.unitId} belongs to ${unit.courseId}`)
    const banned = bannedFor(unit.id)
    for (let i = 1; i <= 200; i++) {
      const q = makeFrq(t.id, i * 104729)
      if (!q.parts?.length || q.parts.some((p) => !p.rubric?.length)) { fail(`${t.id}: every part needs at least one rubric line`); break }
      if (!banned) continue
      const blob = [q.stem, ...q.parts.flatMap((p) => [p.prompt, p.model, ...p.rubric])].join(' ')
      if (banned.test(blob)) { fail(`${t.id}: banned topic term "${blob.match(banned)[0]}"`); break }
    }
  }

  // ---------- report ----------
  const legacy = Object.values(QUESTIONS).reduce((s, l) => s + l.length, 0)
  let total = legacy
  const lines = []
  for (const u of UNITS) {
    const s = (spaceByUnit[u.id] || 0) + (QUESTIONS[u.id]?.length || 0)
    total += spaceByUnit[u.id] || 0
    lines.push(`${u.id.padEnd(8)} ${String(s.toLocaleString()).padStart(16)} distinct questions${spaceByUnit[u.id] == null ? '   (no generators yet)' : ''}`)
  }
  const counts = { courses: COURSES.length, genFiles: genFiles.length, chapters: pbFiles.length, critters: WILDCARDS.length, frq: templates.length }
  lines.push(`TOTAL ${total.toLocaleString()} distinct questions · ${counts.courses} courses · ${counts.genFiles} generator files · ${counts.chapters} playbook chapters · ${counts.critters} Wildcards · ${counts.frq} free-response templates · ${errors.length} errors`)
  return { errors, lines, total, spaceByUnit, counts }
}
