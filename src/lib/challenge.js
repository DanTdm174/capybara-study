// CHALLENGE CODES: a short code that rebuilds the exact same question set on any
// device, with no server. The code packs a seed, the scope (both subjects, one
// subject, or one unit), the question count, and the bank fingerprint; the
// questions are regenerated from that seed by the same O(1) generators.
//
// Bits: version(2) scope(5) count(2) seed(32) fingerprint(8) = 49, plus a 6-bit
// checksum = 55 bits = 11 Crockford base-32 characters, shown as XXXX-XXXX-XXX.
import { UNITS } from '../data/units.js'
import { makeRng, hash } from '../gen/core.js'

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ' // Crockford: no I, L, O, U
export const COUNTS = [5, 10, 15, 20]
const VERSION = 1n
export const SCOPES = ['both', 'stats', 'bio', ...UNITS.map((u) => u.id)] // index fits in 5 bits (16 entries)

const checksum = (v) => parseInt(hash(`dc:${v}`), 36) & 0x3f // FNV-1a of the payload: any typo changes it with p = 63/64

export function encodeChallenge({ scope = 'both', count = 10, seed, fingerprint }) {
  const si = SCOPES.indexOf(scope)
  const ci = COUNTS.indexOf(count)
  if (si < 0 || ci < 0) throw new Error('bad challenge scope or count')
  let v = VERSION
  v = (v << 5n) | BigInt(si)
  v = (v << 2n) | BigInt(ci)
  v = (v << 32n) | BigInt(seed >>> 0)
  v = (v << 8n) | BigInt(fingerprint & 0xff)
  v = (v << 6n) | BigInt(checksum(v))
  let s = ''
  for (let i = 0; i < 11; i++) { s = ALPHABET[Number(v & 31n)] + s; v >>= 5n }
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`
}

/** Returns { scope, count, seed, fingerprint } or null if the code is mistyped. Forgiving: case, spaces, dashes, O/0, I/L/1. */
export function decodeChallenge(code) {
  const clean = String(code || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  if (clean.length !== 11) return null
  let v = 0n
  for (const ch of clean) {
    const d = ALPHABET.indexOf(ch)
    if (d < 0) return null
    v = (v << 5n) | BigInt(d)
  }
  const check = Number(v & 0x3fn)
  const body = v >> 6n
  if (checksum(body) !== check) return null
  const fingerprint = Number(body & 0xffn)
  const seed = Number((body >> 8n) & 0xffffffffn)
  const ci = Number((body >> 40n) & 3n)
  const si = Number((body >> 42n) & 31n)
  const ver = body >> 47n
  if (ver !== VERSION || !SCOPES[si]) return null
  return { scope: SCOPES[si], count: COUNTS[ci], seed, fingerprint }
}

export const normalizeCode = (code) => {
  const d = decodeChallenge(code)
  return d ? encodeChallenge(d) : null
}

/** Units a scope draws from, with exam weights. */
export function scopeUnits(scope) {
  if (scope === 'stats' || scope === 'bio') return UNITS.filter((u) => u.subject === scope)
  if (scope === 'both') return UNITS
  return UNITS.filter((u) => u.id === scope)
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
  if (scope === 'both') return 'Stats + Bio'
  if (scope === 'stats') return 'AP Stats'
  if (scope === 'bio') return 'AP Bio'
  const u = UNITS.find((x) => x.id === scope)
  return u ? `${u.subject === 'stats' ? 'Stats' : 'Bio'} U${u.num}: ${u.name}` : scope
}

export const fmtSecs = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

/** Text to paste into a group chat. `link` is optional (only useful when the game is hosted). */
export function shareText({ code, score, count, secs, link }) {
  return `🏈 Dopamine Casino challenge ${code}: I got ${score}/${count} in ${fmtSecs(secs)}. Same ${count} questions for you. Beat it.${link ? `\n${link}` : ''}`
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
