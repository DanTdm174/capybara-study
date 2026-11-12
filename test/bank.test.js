// Bank + challenge-code tests. Builds the bank the same way the app does, minus Vite's glob.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { makeGenerators, makeBank } from '../src/gen/bank.js'
import { encodeChallenge, decodeChallenge, challengeQuestions, challengeFromHash, challengeScopes, COUNTS, normalizeCode, CODE_LENGTH } from '../src/lib/challenge.js'

const dir = join(dirname(fileURLToPath(import.meta.url)), '../src/gen/units')
const mods = await Promise.all(readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => import(pathToFileURL(join(dir, f)))))
const bank = makeBank(makeGenerators(mods.map((m) => m.default)))

test('challenge codes round-trip every scope and count', () => {
  const scopes = challengeScopes()
  assert.ok(scopes.includes('all') && scopes.includes('stats') && scopes.includes('bio-8'))
  for (const scope of scopes) for (const count of COUNTS) {
    const seed = (Math.random() * 2 ** 32) >>> 0
    const code = encodeChallenge({ scope, count, seed, fingerprint: bank.fingerprint })
    assert.match(code, /^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{4}$/)
    assert.deepEqual(decodeChallenge(code), { scope, count, seed, fingerprint: bank.fingerprint })
  }
})

test('a mistyped code is rejected, a sloppy one is forgiven', () => {
  const code = encodeChallenge({ scope: 'stats', count: 10, seed: 123456789, fingerprint: 42 })
  assert.equal(normalizeCode(code.toLowerCase().replace(/-/g, ' ')), code)
  let rejected = 0
  for (let i = 0; i < code.length; i++) {
    if (code[i] === '-') continue
    const swapped = code.slice(0, i) + (code[i] === 'Z' ? 'Y' : 'Z') + code.slice(i + 1)
    if (!decodeChallenge(swapped)) rejected++
  }
  assert.equal(code.replace(/-/g, '').length, CODE_LENGTH)
  assert.ok(rejected >= CODE_LENGTH - 2, `only ${rejected}/${CODE_LENGTH} single-character typos caught`)
  assert.equal(decodeChallenge('NOPE'), null)
})

test('the same code builds the same questions, regardless of what else ran first', () => {
  const d = { scope: 'all', count: 20, seed: 987654321 }
  const a = challengeQuestions(d, bank.nextQuestion).map((q) => q.key)
  // churn the generators with unrelated draws (the player's own session), then rebuild
  for (let i = 0; i < 200; i++) bank.nextQuestion('bio-3', { seen: new Set() })
  const b = challengeQuestions(d, bank.nextQuestion).map((q) => q.key)
  assert.deepEqual(a, b)
  assert.equal(new Set(a).size, a.length, 'no repeats inside one challenge')
  const fresh = makeBank(makeGenerators(mods.map((m) => m.default)))
  assert.deepEqual(challengeQuestions(d, fresh.nextQuestion).map((q) => q.key), a)
})

test('unit scope draws only that unit; course scope only that course', () => {
  assert.ok(challengeQuestions({ scope: 'bio-6', count: 10, seed: 5 }, bank.nextQuestion).every((q) => q.unitId === 'bio-6'))
  assert.ok(challengeQuestions({ scope: 'stats', count: 20, seed: 9 }, bank.nextQuestion).every((q) => q.unitId.startsWith('stats')))
})

test('share links carry a score to beat', () => {
  const code = encodeChallenge({ scope: 'bio', count: 5, seed: 77, fingerprint: 3 })
  assert.deepEqual(challengeFromHash(`#c=${code}&s=4&t=95`), { code, target: { score: 4, secs: 95 } })
  assert.deepEqual(challengeFromHash(`#c=${code}`), { code, target: null })
  assert.equal(challengeFromHash('#c=garbage'), null)
})
