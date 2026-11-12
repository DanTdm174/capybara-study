// Red Zone Rush templates: every seed must produce a complete, self-consistent
// question whose auto-checked numbers match an independent recomputation.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { frqTemplates, makeFrq, gradeCheck, parseNumber, frqPossible, frqScore, driveResult } from '../src/gen/frq/index.js'
import { CODON_TABLE } from '../src/gen/units/bio-6.js'
import { fmt, choose } from '../src/gen/core.js'

const SEEDS = 300
const BAD = /NaN|undefined|Infinity|\[object|\bnull\b(?! hypothesis)/
const strings = (q) => [q.stem, ...(q.table ? q.table.rows.flat().concat(q.table.head) : []), ...q.parts.flatMap((p) => [p.prompt, p.model, ...p.rubric, ...(p.checks || []).map((c) => c.label)])]

test('every template, many seeds: complete, clean, and its own key passes its checks', () => {
  assert.ok(frqTemplates().length >= 10)
  for (const t of frqTemplates()) {
    const stems = new Set()
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = makeFrq(t.id, seed * 7919)
      assert.ok(q.parts.length >= 3, `${t.id}: too few parts`)
      for (const s of strings(q)) assert.ok(s && !BAD.test(s), `${t.id}#${seed}: bad text: ${String(s).slice(0, 120)}`)
      for (const p of q.parts) {
        assert.ok(p.rubric.length >= 1 && p.model, `${t.id}: part without rubric/model`)
        for (const c of p.checks || []) {
          const typed = c.text != null ? c.text : fmt(c.value, c.dp)
          assert.ok(gradeCheck(c, typed), `${t.id}#${seed}: key "${typed}" fails its own check ${c.label}`)
          if (c.text == null) {
            assert.ok(!gradeCheck(c, fmt(c.value + 5 * c.tol + 0.5, c.dp)), `${t.id}: tolerance too loose on ${c.label}`)
            assert.ok(c.tol <= Math.max(0.05, Math.abs(c.value) * 0.1, (c.scale || 0) * 0.05), `${t.id}: tolerance ${c.tol} too loose vs ${c.value}`)
          }
        }
      }
      assert.ok(frqPossible(q) >= 6, `${t.id}: only ${frqPossible(q)} points`)
      stems.add(q.stem + JSON.stringify(q.table || null))
    }
    assert.ok(stems.size >= 20, `${t.id}: only ${stems.size} distinct stems in ${SEEDS}`)
    assert.deepEqual(makeFrq(t.id, 42), makeFrq(t.id, 42), `${t.id}: not deterministic`)
  }
})

test('stats numbers match independent recomputation', () => {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const bin = makeFrq('frq-stats-binomial', seed)
    const [, n, ] = bin.stem.match(/select (\d+) /)
    const p = Number(bin.stem.match(/^Suppose (\d+)%/)[1]) / 100
    const k = Number(bin.parts[1].prompt.match(/P\(X = (\d+)\)/)[1])
    const pk = choose(Number(n), k) * p ** k * (1 - p) ** (Number(n) - k)
    assert.ok(Math.abs(bin.parts[1].checks[0].value - pk) < 1e-9)
    assert.ok(Math.abs(bin.parts[3].checks[0].value - Number(n) * p) < 1e-9)

    const reg = makeFrq('frq-stats-regression', seed)
    const [, a, sign, b] = reg.stem.match(/ŷ = ([\d.]+) ([+−]) ([\d.]+)x/)
    const x0 = Number(reg.parts[1].prompt.match(/had x = (\d+)/)[1])
    const yobs = Number(reg.parts[1].prompt.match(/actual .* of ([\d.-]+) /)[1])
    const yhat = Number(a) + (sign === '−' ? -1 : 1) * Number(b) * x0
    assert.ok(Math.abs(reg.parts[1].checks[0].value - yhat) < 1e-9)
    assert.ok(Math.abs(reg.parts[1].checks[1].value - (yobs - yhat)) < 1e-9)

    const tp = makeFrq('frq-stats-two-prop-test', seed)
    const reject = tp.parts[2].checks[1].value < 0.05
    assert.ok(tp.parts[3].rubric[0].includes(reject ? 'reject H₀' : 'fail to reject'), 'two-prop decision text disagrees with P-value')
  }
})

test('bio numbers and genetics match independent recomputation', () => {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const hw = makeFrq('frq-bio-hardy-weinberg', seed)
    const [, N, R] = hw.stem.match(/population of (\d+) .*?, (\d+) have/)
    const q = Math.sqrt(Number(R) / Number(N))
    assert.ok(Math.abs(hw.parts[0].checks[0].value - q) < 1e-9)
    assert.ok(Math.abs(hw.parts[1].checks[0].value - 2 * q * (1 - q) * Number(N)) < 1e-6)

    const chi = makeFrq('frq-bio-chi-square', seed)
    const obs = chi.table.rows.slice(0, -1).map((r) => Number(r[1]))
    const total = obs.reduce((s, x) => s + x, 0)
    assert.equal(String(total), chi.table.rows.at(-1)[1])
    const ratio = { 2: [3, 1], 4: chi.stem.includes('ggvv') ? [1, 1, 1, 1] : [9, 3, 3, 1] }[obs.length]
    const rs = ratio.reduce((s, x) => s + x, 0)
    const x2 = obs.reduce((s, o, i) => s + (o - (total * ratio[i]) / rs) ** 2 / ((total * ratio[i]) / rs), 0)
    assert.ok(Math.abs(chi.parts[1].checks[0].value - x2) < 1e-9)
    const crit = { 1: 3.84, 3: 7.81 }[obs.length - 1]
    assert.ok(chi.parts[2].rubric[1].includes(x2 > crit ? 'REJECT' : 'FAIL TO REJECT'))

    const mu = makeFrq('frq-bio-mutation', seed)
    const tmpl = mu.stem.match(/3′-([ACGT]+)-5′/)[1]
    const mrna = tmpl.split('').map((b) => ({ T: 'A', A: 'U', C: 'G', G: 'C' })[b]).join('')
    assert.equal(mu.parts[0].checks[0].text, mrna)
    const codons = mrna.match(/.{3}/g)
    assert.equal(codons[0], 'AUG')
    assert.equal(CODON_TABLE[codons[4]], 'Stop')
    assert.equal(mu.parts[1].checks[0].text, codons.slice(0, 4).map((c) => CODON_TABLE[c]).join('-'))
    // apply the described substitution and classify it ourselves
    const [, ordinal, from, to] = mu.parts[2].prompt.match(/changes the (\d+)\w\w nucleotide .* from ([ACGT]) to ([ACGT])/)
    const i = Number(ordinal) - 1
    assert.equal(tmpl[i], from)
    const mut = mrna.slice(0, i) + { T: 'A', A: 'U', C: 'G', G: 'C' }[to] + mrna.slice(i + 1)
    const before = CODON_TABLE[codons[Math.floor(i / 3)]]
    const after = CODON_TABLE[mut.match(/.{3}/g)[Math.floor(i / 3)]]
    const kind = after === 'Stop' ? 'NONSENSE' : after === before ? 'SILENT' : 'MISSENSE'
    assert.ok(mu.parts[2].rubric[0].includes(kind), `mutation labeled wrong: expected ${kind}: ${mu.parts[2].rubric[0]}`)
    for (const cd of [...codons, mut.match(/.{3}/g)[Math.floor(i / 3)]]) assert.ok(mu.stem.includes(`${cd} = `), `codon chart is missing ${cd}`)
  }
})

test('typed answers: numbers, percents, sequences', () => {
  assert.equal(parseNumber('0.25'), 0.25)
  assert.equal(parseNumber('.25'), 0.25)
  assert.equal(parseNumber('25%'), 0.25)
  assert.equal(parseNumber('−3.10'), -3.1)
  assert.equal(parseNumber('≈ 1,200'), 1200)
  assert.equal(parseNumber('abc'), null)
  assert.ok(gradeCheck({ text: 'AUGGCU', mode: 'rna' }, "5'- aug gcu -3'"))
  assert.ok(gradeCheck({ text: 'Met-Ala', mode: 'aa' }, 'met ala'))
  assert.ok(!gradeCheck({ text: 'Met-Ala', mode: 'aa' }, 'Met-Ala-Stop'))
  assert.ok(!gradeCheck({ value: 0.8, tol: 0.04 }, '80'), 'a z of 0.8 must not accept "80"')
})

test('drive results', () => {
  assert.equal(driveResult(0.85).kind, 'td')
  assert.equal(driveResult(0.6).kind, 'fg')
  assert.equal(driveResult(0.2).kind, 'downs')
})

test('prompts agree with their own data and rubric', () => {
  for (let seed = 1; seed <= SEEDS; seed++) {
    // enzyme: "stops by minute 2" must be true of the 60°C row
    const enz = makeFrq('frq-bio-enzyme', seed)
    const hot = enz.table.rows.find((r) => r[0] === '60°C').slice(1).map(Number)
    assert.ok(hot[2] > 0 && hot[2] === hot[3] && hot[3] === hot[4] && hot[4] === hot[5], `60°C row keeps rising: ${hot}`)
    const mid = enz.table.rows.find((r) => r[0] === '37°C').slice(1).map(Number)
    assert.ok(mid.every((v, i) => i === 0 || v > mid[i - 1]), '37°C row should keep rising')
    // two-proportion: a two-sided alternative must not be introduced with one-sided wording
    const tp = makeFrq('frq-stats-two-prop-test', seed)
    const twoSided = tp.parts[0].rubric[1].includes('≠')
    assert.equal(/works better/.test(tp.stem), !twoSided, 'stem direction disagrees with Hₐ')
    // Hardy–Weinberg: the organism's name must not assert the dominant phenotype
    const hw = makeFrq('frq-bio-hardy-weinberg', seed)
    assert.ok(!/\d+ banded snails/.test(hw.stem))
  }
})

test('rubric-only parts (essay courses) are scored by the player alone', () => {
  // no auto-checks anywhere: the shape a course without numeric answers would use
  const essay = {
    parts: [
      { prompt: 'Explain the cause.', model: 'A model answer.', rubric: ['Names the cause', 'Gives evidence'] },
      { prompt: 'Explain the effect.', model: 'Another model answer.', rubric: ['Names the effect'] },
    ],
  }
  assert.equal(frqPossible(essay), 3)
  const marks = [[true, true], [true]]
  // part (b) was left blank, so its ticked rubric line earns nothing
  const s = frqScore(essay, { answers: ['The cause was a long drought.', ''], checks: [[], []], marks })
  assert.deepEqual([s.auto, s.self, s.earned, s.possible], [0, 2, 2, 3])
  assert.deepEqual(s.attempted, [true, false])
  const full = frqScore(essay, { answers: ['The cause was a long drought.', 'Harvests failed that year.'], checks: [[], []], marks })
  assert.equal(full.earned, 3)
})
