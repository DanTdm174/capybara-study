// Red Zone Rush template registry + grading helpers. Pure: no Vite, no DOM.
import { makeRng } from '../core.js'
import STATS from './stats.js'
import BIO from './bio.js'

export const FRQ_TEMPLATES = [...STATS, ...BIO]
export const FRQ_BY_ID = Object.fromEntries(FRQ_TEMPLATES.map((t) => [t.id, t]))

/** Build one free-response question. Same (id, seed) gives the same question. */
export function makeFrq(id, seed) {
  const t = FRQ_BY_ID[id]
  if (!t) return null
  const q = t.make(makeRng(seed >>> 0))
  return { ...q, id: t.id, seed: seed >>> 0, title: t.title, subject: t.subject, unitId: t.unitId, concept: t.concept, minutes: t.minutes }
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

export { driveResult } from '../../lib/engine.js'
