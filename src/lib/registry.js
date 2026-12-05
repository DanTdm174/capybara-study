// Installs a course into every live registry at once: the course list, unit
// themes, critters and chapters. Pure (no Vite, no DOM), so tests, the validator
// and the app all go through the same door. The question bank is the caller's:
// pass the returned modules to makeGenerators(...) or bank.setUnitGenerators(...).
//
// Anything a course does not bring is filled in procedurally, so no course is
// ever left without a rival, critters or art:
//   no unit theme     -> a procedural rival (src/lib/rivals.js)
//   no critter entry  -> a procedural critter named from its concept key
import { registerCourse, unregisterCourse, COURSE_BY_ID, UNITS } from '../data/courses.js'
import { UNIT_THEME, routeStop } from '../data/theme.js'
import { WILDCARDS, WILDCARD_BY_KEY } from '../data/wildcards.js'
import { addChapters, removeChapters, conceptOf } from '../data/chapters.js'
import { proceduralRival } from './rivals.js'
import { critterName } from './critters.js'

/** Fill in a rival for every registered unit that lacks one. */
export function ensureUnitThemes() {
  for (const u of UNITS) if (!UNIT_THEME[u.id]) UNIT_THEME[u.id] = proceduralRival(u, routeStop(u)?.locus)
}

/** Fill in a critter for every concept the given generator modules can quiz. */
export function ensureCritters(modules) {
  const taken = new Set(WILDCARDS.map((w) => w.name))
  for (const m of modules) {
    for (const concept of new Set((m?.generators || []).map((g) => g.concept).filter(Boolean))) {
      const key = `${m.unitId}/${concept}`
      if (WILDCARD_BY_KEY[key]) continue
      const c = conceptOf(key)
      const w = { key, name: critterName(key, taken), blurb: c?.title ? `Turns up whenever you remember: ${c.title}.` : 'Turns up whenever you remember this one.', procedural: true }
      taken.add(w.name)
      WILDCARDS.push(w)
      WILDCARD_BY_KEY[key] = w
    }
  }
}

/**
 * Add a course and its content. `modules` are generator modules ({ unitId, generators }),
 * `chapters` are study-guide chapters ({ unitId, concepts, ... }). Returns the stored course.
 */
export function installCourse(def, { source = 'builtin', modules = [], chapters = [] } = {}) {
  if (COURSE_BY_ID[def.id]) uninstallCourse(def.id)
  const course = registerCourse(def, { source })
  addChapters(chapters)
  ensureUnitThemes()
  ensureCritters(modules)
  return course
}

/** Remove a course and everything that was generated for it. Hand-written data files are left alone. */
export function uninstallCourse(id) {
  const course = COURSE_BY_ID[id]
  if (!course) return
  const unitIds = course.units.map((u) => u.id)
  for (const uid of unitIds) if (UNIT_THEME[uid]?.procedural) delete UNIT_THEME[uid]
  // one pass, compacting in place: a large course has thousands of critters
  const gone = new Set(unitIds)
  let kept = 0
  for (const w of WILDCARDS) {
    if (w.procedural && gone.has(w.key.split('/')[0])) delete WILDCARD_BY_KEY[w.key]
    else WILDCARDS[kept++] = w
  }
  WILDCARDS.length = kept
  removeChapters(unitIds)
  unregisterCourse(id)
}
