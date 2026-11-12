// Validates the hand-written bank, every generator (by sampling with fixed seeds),
// and every playbook chapter. Run: npm run validate
import { readdirSync, existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { QUESTIONS } from '../src/data/questions.js'
import { UNITS } from '../src/data/units.js'
import { build, makeRng } from '../src/gen/core.js'
import { WILDCARDS } from '../src/data/wildcards.js'
import { critterSprite, CRITTER_SIZE } from '../src/lib/critters.js'
import { FRQ_TEMPLATES, makeFrq } from '../src/gen/frq/index.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
let errors = 0
const fail = (m) => { errors++; if (errors < 200) console.error('FAIL', m) }
const banned = /geometric|chi-?square|χ|combin(e|ing) random|sum of (two )?random|difference of (two )?random|transform|log\(|slope (test|interval)|t-test for slope|inference for (the )?slope|influential|leverage|departure|residual plot/i
const SAMPLES = Number(process.env.SAMPLES || 400)

// ---------- 1. legacy hand-written bank ----------
for (const u of UNITS) {
  const qs = QUESTIONS[u.id]
  if (!qs) { fail(`${u.id}: no questions`); continue }
  for (const q of qs) {
    if (q.choices.length !== 4) fail(`${q.id}: ${q.choices.length} choices`)
    if (q.choices.filter((c) => c.id === q.correctId).length !== 1) fail(`${q.id}: correct id invalid`)
    if (new Set(q.choices.map((c) => c.text)).size !== 4) fail(`${q.id}: duplicate choice text`)
    if (!q.explanation) fail(`${q.id}: no explanation`)
    if (u.subject === 'stats') {
      const blob = [q.prompt, ...q.choices.map((c) => c.text), q.explanation].join(' ')
      if (banned.test(blob)) fail(`${q.id}: banned 2027 topic term: ${blob.match(banned)[0]}`)
    }
  }
}

// ---------- 2. generators ----------
const genDir = join(root, 'src/gen/units')
const genFiles = existsSync(genDir) ? readdirSync(genDir).filter((f) => f.endsWith('.js')) : []
const spaceByUnit = {}
const conceptsUsed = {}
const allGenIds = new Set()
for (const f of genFiles) {
  const m = (await import(pathToFileURL(join(genDir, f)))).default
  const unit = UNITS.find((u) => u.id === m?.unitId)
  if (!unit) { fail(`${f}: bad unitId`); continue }
  if (f !== `${m.unitId}.js`) fail(`${f}: filename must be ${m.unitId}.js`)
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
      if (unit.subject === 'stats') {
        const blob = [q.prompt, ...q.choices.map((c) => c.text), q.explanation].join(' ')
        if (banned.test(blob)) { fail(`${g.id}: banned 2027 term "${blob.match(banned)[0]}"`); break }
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

// ---------- 3. playbook ----------
const pbDir = join(root, 'src/data/playbook')
const pbFiles = existsSync(pbDir) ? readdirSync(pbDir).filter((f) => f.endsWith('.js')) : []
const deepStrings = (o) => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(deepStrings) : o && typeof o === 'object' ? Object.values(o).flatMap(deepStrings) : [])
for (const f of pbFiles) {
  const p = (await import(pathToFileURL(join(pbDir, f)))).default
  const unit = UNITS.find((u) => u.id === p?.unitId)
  if (!unit) { fail(`playbook ${f}: bad unitId`); continue }
  if (!p.concepts?.length) fail(`playbook ${f}: no concepts`)
  const ids = new Set()
  for (const c of p.concepts || []) {
    ids.add(c.id)
    for (const k of ['id', 'title', 'core', 'mnemonic', 'palace']) if (!c[k]) fail(`playbook ${unit.id}/${c.id}: missing ${k}`)
    for (const k of ['casino', 'hawks']) if (!c[k]?.analogy || !c[k]?.breaks) fail(`playbook ${unit.id}/${c.id}: ${k} needs analogy + breaks`)
    if (!c.apply?.length) fail(`playbook ${unit.id}/${c.id}: no apply steps`)
    if (c.table && !(c.table.cols?.length && c.table.rows?.every((r) => r.length === c.table.cols.length))) fail(`playbook ${unit.id}/${c.id}: table rows/cols mismatch`)
  }
  if (!p.strategy?.memorize?.length || !p.strategy?.apply?.length) fail(`playbook ${unit.id}: strategy missing`)
  if (unit.subject === 'stats') {
    for (const s of deepStrings(p)) if (banned.test(s)) { fail(`playbook ${unit.id}: banned 2027 term "${s.match(banned)[0]}" in: ${s.slice(0, 80)}`); break }
  }
  for (const cid of conceptsUsed[unit.id] || []) if (!ids.has(cid)) fail(`${unit.id}: generator concept "${cid}" has no playbook chapter`)
}

// ---------- 4. wildcards: one per generator concept, stats text clean, sprites well-formed ----------
const wcKeys = new Set(WILDCARDS.map((w) => w.key))
const genKeys = new Set(Object.entries(conceptsUsed).flatMap(([u, set]) => [...set].map((c) => `${u}/${c}`)))
for (const k of genKeys) if (!wcKeys.has(k)) fail(`wildcards: concept ${k} has no Wildcard`)
for (const w of WILDCARDS) {
  if (!genKeys.has(w.key)) fail(`wildcards: ${w.key} matches no generator concept`)
  if (!w.name || !w.blurb) fail(`wildcards: ${w.key} needs name + blurb`)
  if (w.key.startsWith('stats') && banned.test(`${w.name} ${w.blurb}`)) fail(`wildcards: ${w.key} uses banned 2027 term "${`${w.name} ${w.blurb}`.match(banned)[0]}"`)
  for (const stage of [1, 2, 3]) {
    const { rows, palette } = critterSprite(w.key, stage)
    if (rows.length !== CRITTER_SIZE || rows.some((r) => r.length !== CRITTER_SIZE)) fail(`wildcards: ${w.key} stage ${stage} sprite is not ${CRITTER_SIZE}x${CRITTER_SIZE}`)
    if (rows.some((r) => /[^.0-9]/.test(r) || [...r].some((c) => c !== '.' && Number(c) >= palette.length))) fail(`wildcards: ${w.key} stage ${stage} sprite has a bad palette index`)
    if (!rows.join('').includes('4')) fail(`wildcards: ${w.key} stage ${stage} sprite has no eyes`)
  }
}
if (new Set(WILDCARDS.map((w) => w.name)).size !== WILDCARDS.length) fail('wildcards: duplicate names')

// ---------- 5. Red Zone free response: concepts exist, stats text clean ----------
for (const t of FRQ_TEMPLATES) {
  const unit = UNITS.find((u) => u.id === t.unitId)
  if (!unit) { fail(`${t.id}: unknown unit ${t.unitId}`); continue }
  if (!WILDCARDS.some((w) => w.key === `${t.unitId}/${t.concept}`)) fail(`${t.id}: concept ${t.concept} is not a known concept in ${t.unitId}`)
  if (unit.subject !== t.subject) fail(`${t.id}: subject ${t.subject} does not match ${t.unitId}`)
  for (let i = 1; i <= 200; i++) {
    const q = makeFrq(t.id, i * 104729)
    if (unit.subject !== 'stats') continue
    const blob = [q.stem, ...q.parts.flatMap((p) => [p.prompt, p.model, ...p.rubric])].join(' ')
    if (banned.test(blob)) { fail(`${t.id}: banned 2027 term "${blob.match(banned)[0]}"`); break }
  }
}

// ---------- report ----------
const legacy = Object.values(QUESTIONS).reduce((s, l) => s + l.length, 0)
let total = legacy
for (const u of UNITS) {
  const s = (spaceByUnit[u.id] || 0) + (QUESTIONS[u.id]?.length || 0)
  total += spaceByUnit[u.id] || 0
  console.log(`${u.id.padEnd(8)} ${String(s.toLocaleString()).padStart(16)} distinct questions${spaceByUnit[u.id] == null ? '   (no generators yet)' : ''}`)
}
console.log(`TOTAL ${total.toLocaleString()} distinct questions · ${genFiles.length} generator files · ${pbFiles.length} playbook chapters · ${WILDCARDS.length} Wildcards · ${FRQ_TEMPLATES.length} free-response templates · ${errors} errors`)
process.exit(errors ? 1 : 0)
