// Free-response template lookup + grading helpers. Pure: no Vite, no DOM.
// Templates belong to their course entry (src/data/courses.js, `frq`); a course
// with none simply has no free response.
import { makeRng } from '../core.js'
import { frqTemplates } from '../../data/courses.js'

/** Every template from every registered course (read at call time: courses can be added at runtime). */
export { frqTemplates }
export const frqById = (id) => frqTemplates().find((t) => t.id === id) || null

/** Build one free-response question. Same (id, seed) gives the same question. */
export function makeFrq(id, seed) {
  const t = frqById(id)
  if (!t) return null
  const q = t.make(makeRng(seed >>> 0))
  return { ...q, id: t.id, seed: seed >>> 0, title: t.title, courseId: t.courseId, unitId: t.unitId, concept: t.concept, minutes: t.minutes }
}

/** Parse what a student typed into a number: accepts "0.25", ".25", "25%", "−3.1", "1,200", "≈ 4.2". */
export function parseNumber(input) {
  const s = String(input ?? '').trim().replace(/[≈~,\s]/g, '').replace(/[−–]/g, '-')
  const m = s.match(/^(-?\d*\.?\d+(?:e-?\d+)?)(%?)/i)
  if (!m) return null
  const v = Number(m[1])
  if (!Number.isFinite(v)) return null
  return m[2] ? v / 100 : v
}

const rnaOnly = (s) => String(s || '').toUpperCase().replace(/[^ACGUT]/g, '')
const aaTokens = (s) => String(s || '').toLowerCase().match(/[a-z]{3}/g) || []

/** Auto-grade one check. Numbers: within tolerance. Text: normalized match. */
export function gradeCheck(check, input) {
  if (check.text != null) {
    if (check.mode === 'rna') return rnaOnly(input) === check.text
    if (check.mode === 'aa') return aaTokens(input).join('-') === aaTokens(check.text).join('-')
    return String(input || '').trim().toLowerCase() === check.text.toLowerCase()
  }
  const v = parseNumber(input)
  if (v == null) return false
  return Math.abs(v - check.value) <= check.tol // "25%" already parsed to 0.25 above
}

/** Points available in a question: one per rubric line plus one per auto-check. */
export const frqPossible = (q) => q.parts.reduce((s, p) => s + p.rubric.length + (p.checks?.length || 0), 0)

/**
 * Score a written response. `answers[i]` is the text for part i, `checks[i][j]` the typed
 * value for its j-th auto-check, `marks[i][j]` whether the player ticked rubric line j.
 * A part with no auto-checks is rubric-only (essay courses): it is scored entirely by the
 * player, and only if something was actually written for it.
 */
export function frqScore(q, { answers, checks, marks }) {
  const auto = q.parts.reduce((s, p, i) => s + (p.checks || []).filter((c, j) => gradeCheck(c, checks?.[i]?.[j])).length, 0)
  const attempted = q.parts.map((_, i) => String(answers?.[i] || '').trim().length >= 8 || (checks?.[i] || []).some((v) => String(v || '').trim()))
  const self = q.parts.reduce((s, p, i) => s + (attempted[i] ? p.rubric.filter((_, j) => marks?.[i]?.[j]).length : 0), 0)
  return { auto, self, attempted, earned: auto + self, possible: frqPossible(q) }
}

export { driveResult } from '../../lib/engine.js'
