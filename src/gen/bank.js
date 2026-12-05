// Pure bank logic, shared by the app (src/gen/index.js) and by Node tests.
// Nothing here holds a list of generated questions; questions are produced on demand in O(1).
import { build, makeRng, hash } from './core.js'
import { QUESTIONS } from '../data/questions.js'
import { UNITS } from '../data/units.js'

// The original hand-written questions become one more generator per unit.
function legacyGenerator(unitId) {
  const list = QUESTIONS[unitId] || []
  return {
    id: `${unitId}-classic`,
    concept: null,
    kind: 'classic',
    space: list.length,
    make(rng) {
      const q = rng.pick(list)
      const correct = q.choices.find((c) => c.id === q.correctId).text
      return { prompt: q.prompt, correct, wrongs: q.choices.filter((c) => c.id !== q.correctId).map((c) => c.text), explanation: q.explanation }
    },
  }
}

/** Build GENERATORS from the unit modules' default exports. */
export function makeGenerators(unitModules) {
  const G = {}
  // a unit with no hand-written questions simply has no 'classic' generator
  for (const u of UNITS) G[u.id] = QUESTIONS[u.id]?.length ? [legacyGenerator(u.id)] : []
  for (const m of unitModules) {
    if (!m?.unitId || !G[m.unitId]) continue
    G[m.unitId].push(...m.generators)
  }
  return G
}

/** Everything the app needs from a set of generators. */
export function makeBank(GENERATORS) {
  const conceptKeys = (unitId, gens) => [...new Set(gens.map((g) => g.concept).filter(Boolean))].map((c) => `${unitId}/${c}`)
  /** Every `${unitId}/${concept}` key the bank can quiz, in unit order (for introducing unseen concepts). A live array. */
  const ALL_CONCEPTS = Object.entries(GENERATORS).flatMap(([unitId, gens]) => conceptKeys(unitId, gens))

  /** Total distinct questions per unit = sum of each generator's parameter space. */
  function bankSize(unitId) {
    const gens = unitId ? GENERATORS[unitId] || [] : Object.values(GENERATORS).flat()
    return gens.reduce((s, g) => s + (g.space || 0), 0)
  }

  // Generators are picked with weight ~ log(space) so a 10-million-variant calc
  // template doesn't drown out the hand-written conceptual items.
  const genWeight = (g) => 1 + Math.log10(1 + (g.space || 1))

  const groupCache = new WeakMap()
  function groupByConcept(gens) {
    if (groupCache.has(gens)) return groupCache.get(gens)
    const m = new Map()
    for (const g of gens) {
      const k = g.concept || '__classic'
      if (!m.has(k)) m.set(k, [])
      m.get(k).push(g)
    }
    const out = [...m.values()]
    groupCache.set(gens, out)
    return out
  }

  /**
   * Produce one question for a unit. O(1) amortized: at most `tries` attempts,
   * each O(1); `seen` is a Set of keys from this session.
   * Optional `concept` restricts to one concept (used by Field Guide drills).
   */
  function nextQuestion(unitId, { seed = (Math.random() * 2 ** 32) >>> 0, seen, concept, tries = 24 } = {}) {
    const rng = makeRng(seed)
    let gens = GENERATORS[unitId]
    if (!gens?.length) return null // a unit with no questions yet
    if (concept) {
      const only = gens.filter((g) => g.concept === concept)
      if (only.length) gens = only
    }
    // Two-stage pick: a concept uniformly (so huge calc templates can't crowd out
    // conceptual topics), then a generator within it weighted by log(space).
    const groups = groupByConcept(gens)
    let fallback = null
    for (let i = 0; i < tries; i++) {
      const grp = groups[Math.floor(rng.next() * groups.length)]
      const total = grp.reduce((s, g) => s + genWeight(g), 0)
      let r = rng.next() * total
      let g = grp[grp.length - 1]
      for (const cand of grp) {
        r -= genWeight(cand)
        if (r <= 0) { g = cand; break }
      }
      let q = null
      try { q = build(g, rng, unitId) } catch { q = null }
      if (!q) continue
      fallback = q
      if (!seen || !seen.has(q.key)) {
        seen?.add(q.key)
        return q
      }
    }
    return fallback // every try was a repeat: tiny pools only
  }

  // A short fingerprint of the bank's shape: two devices with the same fingerprint
  // generate identical questions from the same seed (used by challenge codes).
  // Fixed when the bank is built, so courses added on this device afterwards never change it.
  const fingerprint = parseInt(hash(Object.values(GENERATORS).flat().map((g) => `${g.id}:${g.space}`).join('|')), 36) & 0xff

  /** Replace the generators of the given units at runtime (courses made on this device). Mutates the live views. */
  function setUnitGenerators(unitModules) {
    for (const m of unitModules) {
      if (!m?.unitId) continue
      GENERATORS[m.unitId] = [...(m.generators || [])]
    }
    refreshConcepts()
  }
  /** Drop units that no longer exist. */
  function removeUnits(unitIds) {
    for (const id of unitIds) delete GENERATORS[id]
    refreshConcepts()
  }
  function refreshConcepts() {
    const next = Object.entries(GENERATORS).flatMap(([unitId, gens]) => conceptKeys(unitId, gens))
    ALL_CONCEPTS.length = 0
    ALL_CONCEPTS.push(...next)
  }
  return { GENERATORS, ALL_CONCEPTS, bankSize, nextQuestion, fingerprint, setUnitGenerators, removeUnits }
}

export { makeRng, hash }
