// CHALLENGE CODES: a short code that rebuilds the exact same question set on any
// device, with no server. The code packs a seed, the scope (every built-in
// course, one course, or one unit), the question count, and the bank
// fingerprint; the questions are regenerated from that seed by the same O(1)
// generators.
//
// Version 2 layout (version 1 packed the scope into 5 bits and could not grow):
//   version(2) course(6) unit(6) count(2) seed(32) fingerprint(8) = 56 bits,
//   plus a 9-bit checksum = 65 bits = 13 Crockford base-32 characters, XXXX-XXXXX-XXXX.
//   course: 0 = every built-in course, else 1 + the course's position among built-ins (up to 63)
//   unit:   0 = the whole course,      else 1 + the unit's position in its course (up to 63)
// Built-in course order and unit order are append-only for this reason.
//
// Only built-in courses can be challenged: a course made on one device does not
// exist on the other, so the two players would not get the same questions.
import { builtinCourses, COURSE_BY_ID, UNIT_BY_ID, unitLabel, MAX_COURSES_IN_CODE, MAX_UNITS_IN_CODE } from '../data/courses.js'
import { APP_NAME } from '../data/theme.js'
import { makeRng, hash } from '../gen/core.js'

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ' // Crockford: no I, L, O, U
export const COUNTS = [5, 10, 15, 20]
export const CODE_LENGTH = 13
export const ALL = 'all'
const VERSION = 2n

const checksum = (v) => parseInt(hash(`cs:${v}`), 36) & 0x1ff // FNV-1a of the payload: a typo slips through with p = 1/512

/** Every scope a code can carry right now: 'all', each built-in course id, each of their unit ids. */
export function challengeScopes() {
  const courses = builtinCourses().slice(0, MAX_COURSES_IN_CODE)
  return [ALL, ...courses.map((c) => c.id), ...courses.flatMap((c) => c.units.slice(0, MAX_UNITS_IN_CODE).map((u) => u.id))]
}

/** Can this scope be shared? False for courses made on this device (and anything unknown). */
export const canChallenge = (scope) => scopeIndex(scope) !== null

/** scope -> [courseField, unitField], or null if it cannot be encoded. */
function scopeIndex(scope) {
  if (scope === ALL) return [0, 0]
  const courses = builtinCourses()
  const unit = UNIT_BY_ID[scope]
  const course = unit ? COURSE_BY_ID[unit.courseId] : COURSE_BY_ID[scope]
  const ci = courses.indexOf(course)
  if (ci < 0 || ci >= MAX_COURSES_IN_CODE) return null
  if (!unit) return [ci + 1, 0]
  const ui = course.units.indexOf(unit)
  return ui < 0 || ui >= MAX_UNITS_IN_CODE ? null : [ci + 1, ui + 1]
}

function scopeFromIndex(cf, uf) {
  if (cf === 0) return uf === 0 ? ALL : null
  const course = builtinCourses()[cf - 1]
  if (!course) return null
  if (uf === 0) return course.id
  return course.units[uf - 1]?.id || null
}

const dashed = (s) => `${s.slice(0, 4)}-${s.slice(4, 9)}-${s.slice(9)}`

export function encodeChallenge({ scope = ALL, count = 10, seed, fingerprint }) {
  const si = scopeIndex(scope)
  const ci = COUNTS.indexOf(count)
  if (!si || ci < 0) throw new Error('bad challenge scope or count')
  let v = VERSION
  v = (v << 6n) | BigInt(si[0])
  v = (v << 6n) | BigInt(si[1])
  v = (v << 2n) | BigInt(ci)
  v = (v << 32n) | BigInt(seed >>> 0)
  v = (v << 8n) | BigInt(fingerprint & 0xff)
  v = (v << 9n) | BigInt(checksum(v))
  let s = ''
  for (let i = 0; i < CODE_LENGTH; i++) { s = ALPHABET[Number(v & 31n)] + s; v >>= 5n }
  return dashed(s)
}

/** Returns { scope, count, seed, fingerprint } or null if the code is mistyped. Forgiving: case, spaces, dashes, O/0, I/L/1. */
export function decodeChallenge(code) {
  const clean = String(code || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  if (clean.length !== CODE_LENGTH) return null
  let v = 0n
  for (const ch of clean) {
    const d = ALPHABET.indexOf(ch)
    if (d < 0) return null
    v = (v << 5n) | BigInt(d)
  }
  const check = Number(v & 0x1ffn)
  const body = v >> 9n
  if (checksum(body) !== check) return null
  const fingerprint = Number(body & 0xffn)
  const seed = Number((body >> 8n) & 0xffffffffn)
  const ci = Number((body >> 40n) & 3n)
  const uf = Number((body >> 42n) & 63n)
  const cf = Number((body >> 48n) & 63n)
  const ver = body >> 54n
  const scope = scopeFromIndex(cf, uf)
  if (ver !== VERSION || !scope) return null
  return { scope, count: COUNTS[ci], seed, fingerprint }
}

export const normalizeCode = (code) => {
  const d = decodeChallenge(code)
  return d ? encodeChallenge(d) : null
}

/** Units a scope draws from, with their weights. */
export function scopeUnits(scope) {
  if (scope === ALL) return builtinCourses().flatMap((c) => c.units)
  if (UNIT_BY_ID[scope]) return [UNIT_BY_ID[scope]]
  return COURSE_BY_ID[scope]?.units || []
}

/**
 * The challenge's questions, identical on every device with the same bank.
 * Uses its own seen-set and its own RNG: never the player's settings or session.
 */
export function challengeQuestions({ scope, count, seed }, nextQuestion) {
  const rng = makeRng(seed)
  const units = scopeUnits(scope)
  const total = units.reduce((s, u) => s + u.weight, 0)
  const seen = new Set()
  const out = []
  for (let i = 0; i < count; i++) {
    let r = rng.next() * total
    let unit = units[units.length - 1]
    for (const u of units) { r -= u.weight; if (r <= 0) { unit = u; break } }
    const qseed = Math.floor(rng.next() * 2 ** 32) >>> 0
    out.push(nextQuestion(unit.id, { seed: qseed, seen }))
  }
  return out
}

export const scopeLabel = (scope) => {
  if (scope === ALL) return builtinCourses().map((c) => c.shortLabel).join(' + ')
  if (UNIT_BY_ID[scope]) return unitLabel(scope)
  return COURSE_BY_ID[scope]?.name || scope
}

export const fmtSecs = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

/** Text to paste into a group chat. `link` is optional (only useful when the game is hosted). */
export function shareText({ code, score, count, secs, link }) {
  return `${APP_NAME} challenge ${code}: I got ${score}/${count} in ${fmtSecs(secs)}. Same ${count} questions for you. Your turn.${link ? `\n${link}` : ''}`
}

/** Read a challenge from the page hash: #c=CODE&s=SCORE&t=SECS */
export function challengeFromHash(hash) {
  const p = new URLSearchParams(String(hash || '').replace(/^#/, ''))
  const code = normalizeCode(p.get('c'))
  if (!code) return null
  const s = Number(p.get('s'))
  const t = Number(p.get('t'))
  return { code, target: Number.isFinite(s) && p.has('s') ? { score: s, secs: Number.isFinite(t) ? t : null } : null }
}
