import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ALLOW, COURSES_FILE, loadDenylist, scanRepo, scanText } from '../scripts/trademark-scan.mjs'

const rules = loadDenylist()
const termsIn = (text, file = 'src/x.js') => scanText(text, file, rules).map((h) => h.term)

test('the repo passes the trademark scan', () => {
  const { files, hits } = scanRepo()
  assert.ok(files.includes('index.html') && files.includes('README.md') && files.includes(COURSES_FILE))
  for (const dir of ['src/', 'public/', 'native/']) assert.ok(files.some((f) => f.startsWith(dir)), `${dir} was not scanned`)
  assert.deepEqual(hits, [])
})

test('a planted term is caught', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'scan-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'src'))
  writeFileSync(join(root, 'src/planted.js'), 'const a = 1\nconst note = "better than Quizlet"\n')
  const { hits } = scanRepo(root)
  assert.deepEqual(hits.map((h) => [h.file, h.line, h.term]), [['src/planted.js', 2, 'Quizlet']])
})

test('every denylist entry catches itself', () => {
  assert.ok(rules.length > 100)
  for (const r of rules) assert.ok(termsIn(`see ${r.term}, then`).includes(r.term), `${r.term} is not caught`)
})

test('short acronyms are case-sensitive whole words', () => {
  assert.deepEqual(termsIn('saturated fat; act on the map; Act now; sat, gre, ib, ap; SATURATED MAPS; ACTION; GREEN'), [])
  assert.deepEqual(termsIn('AP® and the SAT, ACT, IB, GRE.').sort(), ['ACT', 'AP', 'GRE', 'IB', 'SAT'])
})

test('only course name and disclaimer fields are exempt', () => {
  const course = (body) => `const BUILTIN = [\n  {\n${body}\n  },\n]\n`
  assert.deepEqual(termsIn(course("    name: 'AP Statistics',\n    disclaimer: 'AP® and the College Board.',"), COURSES_FILE), [])
  assert.deepEqual(termsIn(course("    level: 'AP level',"), COURSES_FILE), ['AP'])
  assert.deepEqual(termsIn(course("      { num: 1, name: 'AP unit' },"), COURSES_FILE), ['AP'])
  assert.deepEqual(termsIn(course("    name: 'AP Statistics', // AP"), COURSES_FILE), ['AP'])
  assert.deepEqual(termsIn("    name: 'AP Statistics',", COURSES_FILE), ['AP'], 'outside the registry')
  assert.deepEqual(termsIn(course("    name: 'AP Statistics',"), 'src/other.js'), ['AP'], 'in any other file')
})

test('the allowlist is narrow and every entry says why', () => {
  for (const a of ALLOW) assert.ok(a.reason && a.terms.length && a.files.length)
  assert.deepEqual(termsIn('open it in Safari', 'src/screens/Lobby.jsx'), [])
  assert.deepEqual(termsIn('open it in Safari', 'src/screens/Camp.jsx'), ['Safari'])
  assert.deepEqual(termsIn('Quizlet in Safari', 'src/screens/Lobby.jsx'), ['Quizlet'])
})
