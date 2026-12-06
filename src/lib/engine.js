// =============================================================================
// GAME ENGINE: pure reducer + pure helpers. All randomness is rolled in event
// handlers and passed in on the action (rolls/seeds), so StrictMode can't
// double-roll and every transition is replayable.
// =============================================================================
import { UNIT_BY_ID } from '../data/units.js'
import { COURSES, COURSE_BY_ID, enabledCourseIds, enabledUnits } from '../data/courses.js'
import { WORLD, HEROES, GEAR, BANNERS, UNIT_THEME, unitElement } from '../data/theme.js'
import { WILDCARD_BY_KEY, WILDCARD_STAGES } from '../data/wildcards.js'

// Its own key: a save from any other game in the same browser is never read or overwritten.
export const SAVE_KEY = 'capybara-study:v1'

export const HERO_BY_ID = Object.fromEntries(HEROES.map((h) => [h.id, h]))
export const GEAR_BY_ID = Object.fromEntries(GEAR.map((g) => [g.id, g]))
export const RARITY_ORDER = ['common', 'rare', 'epic', 'mythic']

// ----------------------------------------------------------------------------
// ECONOMY: every reward number lives here.
// ----------------------------------------------------------------------------
export const PULL_COST = 100
export const TEN_PULL_COST = 900
export const RARITY_ODDS = { common: 0.6, rare: 0.28, epic: 0.1, mythic: 0.02 }
export const HERO_SHARE = 0.3 // share of drops that are heroes (rest are gear)
export const PITY_EPIC = 10 // 10th pull without epic+ is guaranteed epic+
export const PITY_MYTHIC = 60 // 60th pull without mythic is guaranteed mythic
export const FEATURED_SHARE = 0.5 // a hero drop at the featured hero's rarity is the featured hero 50% of the time
export const DUPE_REFUND = { common: 40, rare: 80, epic: 150, mythic: 400 } // chips back when a hero is already at max stars
export const GEAR_SCRAP = { common: 15, rare: 35, epic: 80, mythic: 200 }
export const MAX_STARS = 5
export const MAX_LEVEL = 50
export const CAMP_CHIPS = 10
export const CAMP_HERO_XP = 25
export const FEVER_AT = 3

// ----------------------------------------------------------------------------
// SAVE
// ----------------------------------------------------------------------------
const starter = HEROES.find((h) => h.rarity === 'common') || HEROES[0]

export function newSave() {
  return {
    version: 2,
    chips: 600,
    lifetimeChips: 600,
    heroes: { [starter.id]: newHero() },
    activeHero: starter.id,
    gear: {}, // gearId -> count
    pity: { sinceEpic: 0, sinceMythic: 0, total: 0 },
    unitStats: {}, // unitId -> { correct, attempts }
    concepts: {}, // `${unitId}/${conceptId}` -> { box: 1..5, due: ms, correct, attempts }
    bosses: {}, // unitId -> { level, wins, losses, bestTurns }
    combo: { streak: 0, best: 0 },
    daily: { date: '', progress: {}, claimed: {}, closed: false, learned: [] }, // closed: the valley is shut for this local day; learned: concept keys answered right today
    collectionLog: [], // last 30 pulls
    settings: { muted: false, courses: [], weakness: false }, // courses: enabled course ids; empty means all
    totals: { answered: 0, correct: 0, bossesBeaten: 0, pulls: 0 },
    wildcards: newWildcards(),
    history: {}, // 'YYYY-MM-DD' -> { a: answered, c: correct } (multiple choice, every mode)
    mistakes: [], // newest first, capped at MISTAKE_CAP: the Journal's second-look pile
    frq: { runs: 0, earned: 0, possible: 0, best: {} }, // written answers: self-scored rubric points; best: templateId -> fraction
    challenges: [], // newest first: { code, score, n, secs, at }
  }
}

export const MISTAKE_CAP = 80
export const LEARNED_CAP = 100
export const HISTORY_DAYS = 180

export function newWildcards() {
  return { signed: {}, seen: {}, buddy: null } // signed: key -> { stage, at }
}

export function newHero() {
  return { level: 1, xp: 0, stars: 1, equip: { hat: null, scarf: null, clogs: null, charm: null } }
}

export function loadSave() {
  let raw = null
  try {
    raw = localStorage.getItem(SAVE_KEY)
    if (raw) return mergeSave(JSON.parse(raw))
  } catch {
    // corrupted save or a merge bug: keep a copy before the fresh save overwrites it
    try { if (raw) localStorage.setItem(`${SAVE_KEY}:backup-${Date.now()}`, raw) } catch { /* storage blocked */ }
  }
  return newSave()
}

export function mergeSave(s) {
  const d = newSave()
  const heroes = Object.fromEntries(Object.entries(s.heroes || {}).filter(([id]) => HERO_BY_ID[id]).map(([id, h]) => [id, { ...newHero(), ...h, equip: { ...newHero().equip, ...(h.equip || {}) } }]))
  if (!Object.keys(heroes).length) heroes[starter.id] = newHero()
  return {
    ...d,
    ...s,
    heroes,
    activeHero: heroes[s.activeHero] ? s.activeHero : Object.keys(heroes)[0],
    gear: Object.fromEntries(Object.entries(s.gear || {}).filter(([id]) => GEAR_BY_ID[id])),
    pity: { ...d.pity, ...(s.pity || {}) },
    combo: { ...d.combo, ...(s.combo || {}) },
    daily: mergeDaily(s.daily),
    settings: mergeSettings(s.settings),
    totals: { ...d.totals, ...(s.totals || {}) },
    wildcards: mergeWildcards(s.wildcards),
    history: mergeHistory(s.history),
    mistakes: Array.isArray(s.mistakes) ? s.mistakes.filter(validMistake).slice(0, MISTAKE_CAP) : [],
    frq: mergeFrq(s.frq),
    challenges: Array.isArray(s.challenges) ? s.challenges.filter((c) => c && typeof c.code === 'string' && Number.isFinite(c.score)).slice(0, 30) : [],
  }
}

/**
 * Settings from any older save. The single `subject` filter ('both' or one course id)
 * became a list of enabled course ids; unknown ids are dropped, and an empty list means all.
 */
function mergeSettings(old) {
  const o = old && typeof old === 'object' ? old : {}
  let courses = Array.isArray(o.courses) ? o.courses.filter((id) => typeof id === 'string') : null
  if (!courses) courses = typeof o.subject === 'string' && COURSE_BY_ID[o.subject] ? [o.subject] : []
  courses = [...new Set(courses)].filter((id) => COURSE_BY_ID[id])
  return { muted: !!o.muted, weakness: !!o.weakness, courses }
}

/** Today's record from any older save: the closed flag is a real boolean and the learned list is short strings. */
function mergeDaily(old) {
  const o = old && typeof old === 'object' && !Array.isArray(old) ? old : {}
  const learned = Array.isArray(o.learned) ? [...new Set(o.learned.filter((k) => typeof k === 'string' && k.length <= 120))].slice(0, LEARNED_CAP) : []
  return { ...newSave().daily, ...o, closed: o.closed === true, learned }
}

const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0)
function mergeHistory(h) {
  if (!h || typeof h !== 'object') return {}
  const days = Object.keys(h).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-HISTORY_DAYS)
  return Object.fromEntries(days.map((k) => [k, { a: num(h[k]?.a), c: num(h[k]?.c), f: num(h[k]?.f) }]))
}
const validMistake = (m) => m && typeof m.prompt === 'string' && Array.isArray(m.choices) && m.choices.length === 4 && typeof m.correctId === 'string' && UNIT_BY_ID[m.unitId]
function mergeFrq(f) {
  const d = { runs: 0, earned: 0, possible: 0, best: {} }
  if (!f || typeof f !== 'object') return d
  const best = Object.fromEntries(Object.entries(f.best && typeof f.best === 'object' ? f.best : {}).filter(([, v]) => Number.isFinite(v)).map(([k, v]) => [k, Math.max(0, Math.min(1, v))]))
  return { runs: num(f.runs), earned: num(f.earned), possible: num(f.possible), best }
}

function mergeWildcards(w) {
  const d = newWildcards()
  if (!w || typeof w !== 'object') return d
  const known = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => WILDCARD_BY_KEY[k]))
  const signed = Object.fromEntries(Object.entries(known(w.signed)).map(([k, v]) => [k, { stage: Math.min(3, Math.max(1, Number(v?.stage) || 1)), at: Number(v?.at) || 0 }]))
  return { signed, seen: known(w.seen), buddy: signed[w.buddy] ? w.buddy : null }
}

export function writeSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save))
  } catch {
    /* quota / private mode: play on without persistence */
  }
}

// ----------------------------------------------------------------------------
// HERO STATS
// ----------------------------------------------------------------------------
const ROLE_BASE = {
  striker: { atk: 15, def: 6, hp: 95, crit: 0.12 },
  tank: { atk: 10, def: 13, hp: 135, crit: 0.06 },
  support: { atk: 13, def: 9, hp: 115, crit: 0.1 },
  trickster: { atk: 13, def: 7, hp: 100, crit: 0.18 },
}
export const xpToNext = (level) => 80 + level * 40

export function heroStats(save, heroId = save.activeHero) {
  const def = HERO_BY_ID[heroId]
  const h = save.heroes[heroId]
  if (!def || !h) return null
  const b = ROLE_BASE[def.role] || ROLE_BASE.striker
  const L = h.level - 1
  const starMult = 1 + 0.08 * (h.stars - 1)
  const s = {
    atk: (b.atk + 1.6 * L) * starMult,
    def: (b.def + 0.9 * L) * starMult,
    hp: (b.hp + 9 * L) * starMult,
    crit: b.crit,
  }
  for (const gid of Object.values(h.equip)) {
    const g = gid && GEAR_BY_ID[gid]
    if (!g) continue
    if (g.stat === 'crit') s.crit += g.value / 100
    else if (g.stat === 'hp') s[g.stat] += g.value * 4
    else s[g.stat] += g.value
  }
  return { atk: Math.round(s.atk), def: Math.round(s.def), hp: Math.round(s.hp), crit: Math.min(0.6, s.crit) }
}

export function power(save, heroId) {
  const s = heroStats(save, heroId)
  return s ? Math.round(s.atk * 4 + s.def * 3 + s.hp * 0.6 + s.crit * 200) : 0
}

function grantHeroXp(save, heroId, amount) {
  const h = save.heroes[heroId]
  if (!h) return save
  let { level, xp } = h
  xp += amount
  let ups = 0
  while (level < MAX_LEVEL && xp >= xpToNext(level)) {
    xp -= xpToNext(level)
    level++
    ups++
  }
  if (level >= MAX_LEVEL) xp = 0
  return { ...save, heroes: { ...save.heroes, [heroId]: { ...h, level, xp } }, _levelUps: (save._levelUps || 0) + ups }
}

// ----------------------------------------------------------------------------
// DAILY: banner rotation + quests (deterministic from the date, no RNG needed)
// ----------------------------------------------------------------------------
export const todayKey = (now = Date.now()) => new Date(now).toLocaleDateString('en-CA')
const dayIndex = (key) => Math.floor(new Date(`${key}T12:00:00`).getTime() / 86400000)

export function bannerFor(key) {
  return BANNERS[((dayIndex(key) % BANNERS.length) + BANNERS.length) % BANNERS.length]
}

// Quests that fit any course. One more per enabled course is generated from the registry.
const BASE_QUESTS = [
  { id: 'answer20', text: 'Answer 20 questions in the Study Springs', stat: 'answered', goal: 20, reward: 150 },
  { id: 'correct15', text: 'Land 15 correct answers', stat: 'correct', goal: 15, reward: 150 },
  { id: 'streak8', text: 'Get 8 right in a row', stat: 'bestStreak', goal: 8, reward: 200 },
  { id: 'boss1', text: 'Convince 1 rival on the Debate Deck', stat: 'bossWins', goal: 1, reward: 200 },
  { id: 'boss3', text: 'Convince 3 rivals', stat: 'bossWins', goal: 3, reward: 400 },
  { id: 'pond1', text: 'Open today’s free gift at the Gift Pond', stat: 'gifts', goal: 1, reward: 100 },
  { id: 'guide3', text: 'Practice 3 different Field Guide concepts', stat: 'drills', goal: 3, reward: 150 },
  { id: 'weak10', text: 'Answer 10 with Weakness Hunter ON', stat: 'weakAnswers', goal: 10, reward: 150 },
  { id: 'sign1', text: 'Befriend a critter in the Study Springs', stat: 'signs', goal: 1, reward: 150 },
  { id: 'write1', text: 'Finish one Long Soak written answer', stat: 'write', goal: 1, reward: 150, needsFrq: true },
  { id: 'challenge1', text: 'Play a postcard code', stat: 'challenges', goal: 1, reward: 120, needsBuiltin: true },
]
export const courseStat = (courseId) => `correct:${courseId}`
const courseQuest = (c) => ({ id: `course:${c.id}`, text: `Get 10 ${c.shortLabel} questions right`, stat: courseStat(c.id), goal: 10, reward: 150 })

/** Today's quest pool: the shared quests plus one per course in play. */
export function questPool(courseIds) {
  const courses = (courseIds ? courseIds.map((id) => COURSE_BY_ID[id]).filter(Boolean) : COURSES)
  const hasFrq = courses.some((c) => c.frq.length)
  const hasBuiltin = courses.some((c) => c.source === 'builtin')
  const base = BASE_QUESTS.filter((q) => (!q.needsFrq || hasFrq) && (!q.needsBuiltin || hasBuiltin))
  return [...base.slice(0, 8), ...courses.filter((c) => !c.empty).map(courseQuest), ...base.slice(8)]
}

/** Three quests for the day, deterministic from the date. `courseIds` defaults to every registered course. */
export function questsFor(key, courseIds) {
  const pool = questPool(courseIds)
  const d = dayIndex(key)
  const n = pool.length
  const a = ((d % n) + n) % n
  const b = (a + 3 + (d % 3)) % n
  let c = (a + 6 + (d % 2)) % n
  if (c === b) c = (c + 1) % n
  return [pool[a], pool[b], pool[c]]
}
export const questsForSave = (save) => questsFor(save.daily.date, enabledCourseIds(save.settings))

function rollDaily(save, now) {
  const key = todayKey(now)
  if (save.daily.date === key) return save
  return { ...save, daily: { date: key, progress: {}, claimed: {}, drilled: [], closed: false, learned: [] } }
}

function bumpDaily(save, stat, by = 1, mode = 'add') {
  const p = save.daily.progress
  const v = mode === 'max' ? Math.max(p[stat] || 0, by) : (p[stat] || 0) + by
  return { ...save, daily: { ...save.daily, progress: { ...p, [stat]: v } } }
}

// ----------------------------------------------------------------------------
// THE GIFT POND: fixed prices, you choose what you get. No rolls, no odds.
// (The older random-pull code below is kept, tested, and not shown in the app.)
// ----------------------------------------------------------------------------
export const SHOP_PRICE = { common: 150, rare: 350, epic: 800, mythic: 1600 }
export const DAILY_GIFT = 100

/** Trade yuzu for one specific companion or item. Returns the same save if it is not possible. */
export function buyGift(save, id, now = Date.now()) {
  const hero = HERO_BY_ID[id]
  const item = hero || GEAR_BY_ID[id]
  if (!item) return save
  const price = SHOP_PRICE[item.rarity]
  if (save.chips < price || (hero && save.heroes[id])) return save
  const s = hero
    ? { ...save, heroes: { ...save.heroes, [id]: newHero() } }
    : { ...save, gear: { ...save.gear, [id]: (save.gear[id] || 0) + 1 } }
  const entry = { type: hero ? 'hero' : 'gear', id, rarity: item.rarity, t: now }
  return { ...s, chips: s.chips - price, collectionLog: [entry, ...s.collectionLog].slice(0, 30) }
}

/** One free, fixed amount of yuzu per day. Skipping a day costs nothing. */
export function claimDailyGift(save) {
  if (save.daily.claimed.gift) return save
  const s = { ...save, chips: save.chips + DAILY_GIFT, lifetimeChips: save.lifetimeChips + DAILY_GIFT, daily: { ...save.daily, claimed: { ...save.daily.claimed, gift: true } } }
  return bumpDaily(s, 'gifts')
}

// ----------------------------------------------------------------------------
// GACHA
// ----------------------------------------------------------------------------
/** rolls: { rarity: [0,1), kind: [0,1), pick: [0,1), featured: [0,1) } */
export function resolvePull(save, rolls, bannerId) {
  const banner = BANNERS.find((b) => b.id === bannerId) || BANNERS[0]
  const pity = { ...save.pity, total: save.pity.total + 1, sinceEpic: save.pity.sinceEpic + 1, sinceMythic: save.pity.sinceMythic + 1 }
  let rarity
  if (pity.sinceMythic >= PITY_MYTHIC) rarity = 'mythic'
  else {
    let r = rolls.rarity
    rarity = 'common'
    for (const k of ['mythic', 'epic', 'rare', 'common']) {
      if (r < RARITY_ODDS[k]) { rarity = k; break }
      r -= RARITY_ODDS[k]
    }
    if (pity.sinceEpic >= PITY_EPIC && (rarity === 'common' || rarity === 'rare')) rarity = 'epic'
  }
  const pityHit = (rarity === 'mythic' && save.pity.sinceMythic + 1 >= PITY_MYTHIC) || (rarity === 'epic' && save.pity.sinceEpic + 1 >= PITY_EPIC && rolls.rarity >= RARITY_ODDS.mythic + RARITY_ODDS.epic)
  if (rarity === 'mythic') { pity.sinceMythic = 0; pity.sinceEpic = 0 }
  if (rarity === 'epic') pity.sinceEpic = 0

  const heroesOfRarity = HEROES.filter((h) => h.rarity === rarity)
  const gearOfRarity = GEAR.filter((g) => g.rarity === rarity)
  const isHero = heroesOfRarity.length && (rolls.kind < HERO_SHARE || !gearOfRarity.length)
  let s = { ...save, pity }
  let result
  if (isHero) {
    const featured = HERO_BY_ID[banner.featuredHero]
    const hero = featured?.rarity === rarity && rolls.featured < FEATURED_SHARE ? featured : heroesOfRarity[Math.floor(rolls.pick * heroesOfRarity.length)]
    const owned = s.heroes[hero.id]
    if (!owned) {
      s = { ...s, heroes: { ...s.heroes, [hero.id]: newHero() } }
      result = { type: 'hero', id: hero.id, rarity, isNew: true }
    } else if (owned.stars < MAX_STARS) {
      s = { ...s, heroes: { ...s.heroes, [hero.id]: { ...owned, stars: owned.stars + 1 } } }
      result = { type: 'hero', id: hero.id, rarity, starUp: owned.stars + 1 }
    } else {
      s = { ...s, chips: s.chips + DUPE_REFUND[rarity] }
      result = { type: 'hero', id: hero.id, rarity, refund: DUPE_REFUND[rarity] }
    }
    result.featured = hero.id === banner.featuredHero
  } else {
    const g = gearOfRarity[Math.floor(rolls.pick * gearOfRarity.length)]
    s = { ...s, gear: { ...s.gear, [g.id]: (s.gear[g.id] || 0) + 1 } }
    result = { type: 'gear', id: g.id, rarity, isNew: !save.gear[g.id] }
  }
  result.pity = pityHit
  s = { ...s, collectionLog: [{ ...result, t: rolls.t }, ...s.collectionLog].slice(0, 30), totals: { ...s.totals, pulls: s.totals.pulls + 1 } }
  return { save: bumpDaily(s, 'pulls'), result }
}

/**
 * Effective odds INCLUDING pity, computed exactly with a Markov chain over
 * (sinceEpic, sinceMythic) states. A small
 * lesson in expected value: pity raises the long-run rate above the base rate.
 * Cost: O(PITY_EPIC * PITY_MYTHIC * iterations), about 600 states, run once.
 */
export function effectiveRates() {
  const E = PITY_EPIC
  const M = PITY_MYTHIC
  let dist = new Map([['0,0', 1]])
  const totals = { common: 0, rare: 0, epic: 0, mythic: 0 }
  const STEPS = 3000
  for (let step = 0; step < STEPS; step++) {
    const next = new Map()
    const add = (k, p) => next.set(k, (next.get(k) || 0) + p)
    for (const [k, p] of dist) {
      const [e, m] = k.split(',').map(Number)
      const e1 = e + 1
      const m1 = m + 1
      if (m1 >= M) { totals.mythic += p; add('0,0', p); continue }
      const pm = RARITY_ODDS.mythic
      const pe = e1 >= E ? 1 - pm : RARITY_ODDS.epic
      const pr = e1 >= E ? 0 : RARITY_ODDS.rare
      const pc = e1 >= E ? 0 : RARITY_ODDS.common
      totals.mythic += p * pm; add('0,0', p * pm)
      totals.epic += p * pe; add(`0,${m1}`, p * pe)
      totals.rare += p * pr; add(`${e1},${m1}`, p * pr)
      totals.common += p * pc; add(`${e1},${m1}`, p * pc)
    }
    dist = next
  }
  const sum = Object.values(totals).reduce((a, b) => a + b, 0)
  return Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, v / sum]))
}

// ----------------------------------------------------------------------------
// STUDY SPRINGS + SPACED REPETITION (Leitner boxes)
// ----------------------------------------------------------------------------
const BOX_DAYS = [0, 0, 1, 3, 7, 16] // box -> days until due
export function missRate(st) {
  const a = st?.attempts || 0
  const c = st?.correct || 0
  return (a - c + 1) / (a + 2)
}

export function unitPool(save) {
  const { weakness } = save.settings
  return enabledUnits(save.settings).map((u) => ({
    unit: u,
    weight: u.weight * (weakness ? 0.25 + 3 * missRate(save.unitStats[u.id]) : 1),
  }))
}

export function pickUnit(save, roll) {
  const pool = unitPool(save)
  const total = pool.reduce((s, w) => s + w.weight, 0)
  let r = roll * total
  for (const w of pool) {
    r -= w.weight
    if (r <= 0) return w.unit.id
  }
  return pool[pool.length - 1].unit.id
}

export function dueConcepts(save, now = Date.now()) {
  return Object.entries(save.concepts)
    .filter(([, c]) => c.due <= now)
    .sort((a, b) => a[1].box - b[1].box || a[1].due - b[1].due)
    .map(([k]) => k)
}

/** Due concepts in the courses that are switched on. `live`, when given, is the set of concept keys that still have a question to ask. */
export function dueForEnabled(save, now = Date.now(), live = null) {
  const on = new Set(enabledCourseIds(save.settings))
  return dueConcepts(save, now).filter((k) => on.has(UNIT_BY_ID[k.split('/')[0]]?.courseId) && (!live || live.has(k)))
}

// ----------------------------------------------------------------------------
// THE VALLEY CLOSES FOR TODAY: once a real session is done and no review is
// waiting, the Study Springs shut until the next local day. The flag lives in
// `daily`, so rollDaily clears it at midnight, and nothing else clears it:
// a later miss does not reopen the day.
// ----------------------------------------------------------------------------
export const CLOSING_ANSWERS = 10

/** Enough answered today and nothing due in the courses in play. A fresh save has nothing due, so the answer count matters. */
export const valleyShouldClose = (save, now = Date.now(), live = null) => (save.daily.progress.answered || 0) >= CLOSING_ANSWERS && !dueForEnabled(save, now, live).length

/** True for the rest of the local day the valley closed on. */
export const isValleyClosed = (save, now = Date.now()) => save.daily.closed === true && save.daily.date === todayKey(now)

export const closeValley = (save, now = Date.now()) => (isValleyClosed(save, now) ? save : { ...save, daily: { ...save.daily, closed: true } })

/** What the closing screen sums up: answers today, right answers, and the concepts answered right. */
export const todaySummary = (save) => ({ answered: save.daily.progress.answered || 0, correct: save.daily.progress.correct || 0, learned: save.daily.learned || [] })

function noteLearned(save, key) {
  const have = save.daily.learned || []
  if (have.includes(key) || have.length >= LEARNED_CAP) return save
  return { ...save, daily: { ...save.daily, learned: [...have, key] } }
}

/** Shared answer bookkeeping for camp + fight + drills. */
function recordAnswer(save, q, correct, now, { weak = false, picked = null } = {}) {
  const us = save.unitStats[q.unitId] || { correct: 0, attempts: 0 }
  let s = {
    ...save,
    history: bumpHistory(save.history, now, { a: 1, c: correct ? 1 : 0 }),
    mistakes: !correct && picked && q.choices ? logMistake(save.mistakes, q, picked, now) : save.mistakes,
    unitStats: { ...save.unitStats, [q.unitId]: { correct: us.correct + (correct ? 1 : 0), attempts: us.attempts + 1 } },
    totals: { ...save.totals, answered: save.totals.answered + 1, correct: save.totals.correct + (correct ? 1 : 0) },
  }
  if (q.concept) {
    const k = `${q.unitId}/${q.concept}`
    const c = s.concepts[k] || { box: 1, due: now, correct: 0, attempts: 0 }
    const box = correct ? Math.min(5, c.box + 1) : 1
    s = { ...s, concepts: { ...s.concepts, [k]: { box, due: now + BOX_DAYS[box] * 86400000, correct: c.correct + (correct ? 1 : 0), attempts: c.attempts + 1 } } }
    s = wildcardAfterAnswer(s, k, box)
  }
  s = bumpDaily(s, 'answered')
  if (correct) {
    s = bumpDaily(s, 'correct')
    if (q.concept) s = noteLearned(s, `${q.unitId}/${q.concept}`)
    const courseId = UNIT_BY_ID[q.unitId]?.courseId
    if (courseId) s = bumpDaily(s, courseStat(courseId))
  }
  if (weak) s = bumpDaily(s, 'weakAnswers')
  return s
}

export function campAnswer(save, q, correct, now, { golden = false, picked = null } = {}) {
  let s = recordAnswer(save, q, correct, now, { weak: save.settings.weakness, picked })
  let streak = correct ? save.combo.streak + 1 : 0
  const fever = streak >= FEVER_AT
  const mult = (fever ? 2 : 1) * (golden ? 5 : 1)
  const chips = correct ? CAMP_CHIPS * mult : 0
  const xp = correct ? CAMP_HERO_XP * mult : 4 // a little XP even for misses: you still learned something
  s = { ...s, chips: s.chips + chips, lifetimeChips: s.lifetimeChips + chips, combo: { streak, best: Math.max(save.combo.best, streak) } }
  s = bumpDaily(s, 'bestStreak', streak, 'max')
  s = grantHeroXp({ ...s, _levelUps: 0 }, s.activeHero, xp)
  const levelUps = s._levelUps
  delete s._levelUps
  if (valleyShouldClose(s, now)) s = closeValley(s, now) // the card on screen can still be finished; the next draw finds the valley closed
  return { save: s, gain: { chips, xp, fever, streak, levelUps, golden } }
}

// ----------------------------------------------------------------------------
// JOURNAL: daily history + missed questions
// ----------------------------------------------------------------------------
/** Add counts to today's history row; keeps the newest HISTORY_DAYS days. */
export function bumpHistory(history = {}, now, add) {
  const k = todayKey(now)
  const row = history[k] || { a: 0, c: 0, f: 0 }
  const next = { ...history, [k]: { a: row.a + (add.a || 0), c: row.c + (add.c || 0), f: (row.f || 0) + (add.f || 0) } }
  const keys = Object.keys(next)
  if (keys.length <= HISTORY_DAYS) return next
  const keep = keys.sort().slice(-HISTORY_DAYS)
  return Object.fromEntries(keep.map((d) => [d, next[d]]))
}

/** A missed question goes on the tape (newest first). Missing it again moves it back to the top. */
export function logMistake(mistakes = [], q, picked, now) {
  const entry = {
    id: q.id, at: now, unitId: q.unitId, concept: q.concept || null, genId: q.genId || null, kind: q.kind || null,
    prompt: q.prompt, choices: q.choices, correctId: q.correctId, explanation: q.explanation, picked, fixed: false, misses: 1,
  }
  const prev = mistakes.find((m) => m.id === q.id)
  if (prev) entry.misses = (prev.misses || 1) + 1
  return [entry, ...mistakes.filter((m) => m.id !== q.id)].slice(0, MISTAKE_CAP)
}

/** Re-answering a taped question: right marks it fixed (it stays on file); wrong counts another miss. */
export function retryMistake(save, id, correct, picked, now) {
  return {
    ...save,
    mistakes: save.mistakes.map((m) => (m.id !== id ? m : correct ? { ...m, fixed: true, fixedAt: now } : { ...m, picked, fixed: false, misses: (m.misses || 1) + 1, at: now })),
  }
}

export function clearFixedMistakes(save) {
  return { ...save, mistakes: save.mistakes.filter((m) => !m.fixed) }
}

/** The concepts you miss most, from the tape: [{ key, misses, open }] sorted by misses. */
export function mistakePatterns(mistakes) {
  const m = new Map()
  for (const x of mistakes) {
    if (!x.concept) continue
    const k = `${x.unitId}/${x.concept}`
    const r = m.get(k) || { key: k, misses: 0, open: 0 }
    r.misses += x.misses || 1
    if (!x.fixed) r.open += 1
    m.set(k, r)
  }
  return [...m.values()].sort((a, b) => b.misses - a.misses || b.open - a.open)
}

// ----------------------------------------------------------------------------
// WRITTEN ANSWERS + CHALLENGE CODES
// ----------------------------------------------------------------------------
export const FRQ_POINT_CHIPS = 10
export const FRQ_BONUS = { td: 60, fg: 25, downs: 0 }
export const FRQ_CLOCK_BONUS = 25 // finished before the clock ran out

/** Where the drive ends, from the share of rubric points earned. */
export function driveResult(frac) {
  if (frac >= 0.8) return { kind: 'td', label: WORLD.results.full.label, points: 7 }
  if (frac >= 0.5) return { kind: 'fg', label: WORLD.results.half.label, points: 3 }
  return { kind: 'downs', label: WORLD.results.steep.label, points: 0 }
}

/** Score a finished free-response drive. Self-scored points, so rewards stay flat. */
export function frqFinish(save, { templateId, earned, possible, onTime }, now) {
  const e = Math.max(0, Math.min(possible, Math.round(earned)))
  const frac = possible ? e / possible : 0
  const drive = driveResult(frac)
  const chips = e * FRQ_POINT_CHIPS + FRQ_BONUS[drive.kind] + (onTime ? FRQ_CLOCK_BONUS : 0)
  const f = save.frq
  let s = {
    ...save,
    chips: save.chips + chips,
    lifetimeChips: save.lifetimeChips + chips,
    frq: { runs: f.runs + 1, earned: f.earned + e, possible: f.possible + possible, best: { ...f.best, [templateId]: Math.max(f.best[templateId] || 0, frac) } },
    history: bumpHistory(save.history, now, { f: 1 }),
  }
  s = grantHeroXp({ ...s, _levelUps: 0 }, s.activeHero, e * CAMP_HERO_XP)
  delete s._levelUps
  return { save: bumpDaily(s, 'write'), reward: { chips, drive, frac, earned: e } }
}

/** Record a finished challenge: chips for correct answers, kept on the challenge board. */
export function challengeFinish(save, { code, score, count, secs }, now) {
  const chips = score * CAMP_CHIPS
  const entry = { code, score, n: count, secs: Math.round(secs), at: now }
  const s = { ...save, chips: save.chips + chips, lifetimeChips: save.lifetimeChips + chips, challenges: [entry, ...save.challenges].slice(0, 30) }
  return { save: bumpDaily(s, 'challenges'), chips }
}

/** Your best run on a code: most correct, then fastest. */
export function bestOnCode(save, code) {
  return save.challenges.filter((c) => c.code === code).sort((a, b) => b.score - a.score || a.secs - b.secs)[0] || null
}

export function claimQuest(save, questId) {
  const q = questsForSave(save).find((x) => x.id === questId)
  if (!q || save.daily.claimed[questId] || (save.daily.progress[q.stat] || 0) < q.goal) return save
  return { ...save, chips: save.chips + q.reward, lifetimeChips: save.lifetimeChips + q.reward, daily: { ...save.daily, claimed: { ...save.daily.claimed, [questId]: true } } }
}

// ----------------------------------------------------------------------------
// BOSS FIGHT
// ----------------------------------------------------------------------------
export function bossStats(unitId, level) {
  const L = level - 1
  return { hp: Math.round(105 + 30 * L), atk: Math.round(7 + 1.3 * L), def: Math.round(2 + 0.8 * L) }
}

/** A hero is at home in half the valley: ×1.2 when the unit's stop on the route matches (or the hero is at home everywhere). */
export const ELEMENT_BONUS = 1.2
export const elementBonus = (heroDef, unit) => (heroDef?.element === 'any' || (unit && heroDef?.element === unitElement(unit)) ? ELEMENT_BONUS : 1)

export const MAX_CHARGE = 5
// Every hero can BRACE: free, deals no damage, halves-plus the next boss hit and blocks drain/flag.
export const BRACE = { id: 'brace', name: 'Brace', cost: 0, kind: 'brace', desc: 'No points, +1 extra charge. Steady yourself against the next claim (−75%, keeps your charge and focus).' }
export const movesFor = (heroId) => [...(HERO_BY_ID[heroId]?.moves || []), BRACE]
export const DRILL_SECONDS = 20 // answer within this for a bonus charge (quick-answer window)

export function startFight(save, unitId, telegraphRoll, now = Date.now()) {
  const level = save.bosses[unitId]?.level || 1
  const hero = heroStats(save)
  const boss = bossStats(unitId, level)
  const t = UNIT_THEME[unitId].telegraphs
  return {
    unitId,
    heroId: save.activeHero,
    bossLevel: level,
    turn: 1,
    hero: { hp: hero.hp, maxHp: hero.hp, charge: 1, atkBuff: 0, flagged: 0, guard: false },
    boss: { hp: boss.hp, maxHp: boss.hp, shield: 0, weakened: 0 },
    telegraph: Math.floor(telegraphRoll * t.length),
    phase: 'choose', // choose -> question -> result -> (choose | won | lost)
    move: null,
    question: null,
    log: [],
    streak: 0,
    correct: 0,
    answered: 0,
    lastEvent: null,
    buddy: fightBuddy(save, now),
  }
}

function fightBuddy(save, now) {
  const key = save.wildcards?.buddy
  const mine = key && save.wildcards.signed[key]
  return mine ? { key, stage: mine.stage, restless: isRestless(save, key, now) } : null
}

function moveEffect(move, heroAtkEff, crit) {
  const c = move.cost
  switch (move.kind) {
    case 'heavy': return { dmg: heroAtkEff * (1.7 + 0.45 * c) * crit, breaksShield: true }
    case 'guard': return { dmg: heroAtkEff * 0.35 * crit, guard: true, bonusCharge: 1 }
    case 'brace': return { dmg: 0, guard: true, bonusCharge: 1 }
    case 'heal': return { dmg: heroAtkEff * (0.8 + 0.3 * c) * crit, healPct: 0.2 + 0.05 * c }
    case 'buff': return { dmg: heroAtkEff * (0.8 + 0.3 * c) * crit, buff: 2 }
    case 'debuff': return { dmg: heroAtkEff * (0.8 + 0.4 * c) * crit, weaken: 2, breaksShield: true }
    case 'attack':
    default: return { dmg: heroAtkEff * (1 + 0.5 * c) * crit }
  }
}

/**
 * Resolve one full round after the question is answered.
 * rolls: { crit:[0,1), telegraph:[0,1) }
 */
export function resolveRound(save, f, { correct, fast, rolls }) {
  const def = HERO_BY_ID[f.heroId]
  const stats = heroStats(save, f.heroId)
  const bossBase = bossStats(f.unitId, f.bossLevel)
  const unit = UNIT_BY_ID[f.unitId]
  const move = f.move
  const tele = UNIT_THEME[f.unitId].telegraphs[f.telegraph]
  const log = []
  let hero = { ...f.hero, guard: false }
  let boss = { ...f.boss }
  const streak = correct ? f.streak + 1 : 0
  const ev = { correct, crit: false, fever: streak >= FEVER_AT, dmgDealt: 0, dmgTaken: 0, healed: 0, shieldBroken: false, fast: false }

  // ---- hero acts ----
  if (correct) {
    hero.charge = Math.max(0, hero.charge - move.cost)
    const element = elementBonus(def, unit)
    const atkEff = stats.atk * (hero.atkBuff > 0 ? 1.4 : 1) * (hero.flagged > 0 ? 0.75 : 1) * element
    const crit = ev.fever || rolls.crit < stats.crit
    ev.crit = crit
    const eff = moveEffect(move, atkEff, crit ? 1.6 : 1)
    let dmg = eff.dmg > 0 ? Math.max(1, Math.round(eff.dmg - bossBase.def * 0.5)) : 0
    const assist = buddyAssist(f.buddy, f.unitId) // the soak buddy joins every landed move
    dmg += assist
    ev.assist = assist
    if (boss.shield > 0) {
      if (eff.breaksShield) { ev.shieldBroken = true; boss.shield = 0; log.push('Shield washed away!') }
      else { const absorbed = Math.min(boss.shield, dmg); boss.shield -= absorbed; dmg -= absorbed; if (absorbed) log.push(`Shield absorbed ${absorbed}.`) }
    }
    boss.hp = Math.max(0, boss.hp - dmg)
    ev.dmgDealt = dmg
    if (eff.healPct) { const h = Math.round(hero.maxHp * eff.healPct); ev.healed = Math.min(h, hero.maxHp - hero.hp); hero.hp = Math.min(hero.maxHp, hero.hp + h) }
    if (eff.guard) hero.guard = true
    if (eff.buff) hero.atkBuff = eff.buff + 1 // +1 because it ticks down this round
    if (eff.weaken) boss.weakened = eff.weaken + 1
    hero.charge = Math.min(MAX_CHARGE, hero.charge + 1 + (eff.bonusCharge || 0) + (fast ? 1 : 0))
    ev.fast = !!fast
    log.push(`${move.name}${crit ? ' — sharp point!' : ''}${dmg ? ` lands for ${dmg}` : ''}${ev.healed ? ` heals ${ev.healed}` : ''}.`)
    if (assist) log.push(`${WILDCARD_BY_KEY[f.buddy.key].name} chimes in from beside you (+${assist}).`)
  } else {
    log.push(`${move.name} fizzled: not quite, no points land.`)
  }

  // ---- boss acts (if alive) ----
  if (boss.hp > 0) {
    const enraged = boss.hp / boss.maxHp < 0.3
    const atk = bossBase.atk * (boss.weakened > 0 ? 0.7 : 1) * (enraged ? 1.3 : 1)
    const mitig = (raw) => Math.max(1, Math.round(raw * (hero.guard ? 0.25 : 1) - stats.def * 0.35))
    let taken = 0
    switch (tele.kind) {
      case 'heavy': taken = mitig(atk * 5.5); break
      case 'multi': taken = mitig(atk * 0.5) + mitig(atk * 0.5) + mitig(atk * 0.5); break
      case 'drain': {
        taken = mitig(atk * 0.6)
        const stolen = Math.min(hero.guard ? 0 : 3, hero.charge)
        hero.charge -= stolen
        const heal = Math.round(boss.maxHp * 0.06 * stolen)
        boss.hp = Math.min(boss.maxHp, boss.hp + heal)
        if (stolen) log.push(`Drained ${stolen} charge${stolen > 1 ? 's' : ''}; your rival regains ${heal}.`)
        break
      }
      case 'shield': taken = mitig(atk * 0.4); boss.shield = Math.round(boss.maxHp * 0.28); log.push(`Your rival digs in behind a ${boss.shield}-point shield.`); break
      case 'debuff': taken = mitig(atk * 0.6); if (!hero.guard) { hero.flagged = 3; log.push('Flustered: your points are weaker for 2 turns.') } break
      default: taken = mitig(atk)
    }
    hero.hp = Math.max(0, hero.hp - taken)
    ev.dmgTaken = taken
    log.push(`${tele.name}${enraged ? ' (digging in)' : ''} takes ${taken} calm${hero.guard ? ' (guarded)' : ''}.`)
  }

  // ---- tick timers ----
  hero.atkBuff = Math.max(0, hero.atkBuff - 1)
  hero.flagged = Math.max(0, hero.flagged - 1)
  boss.weakened = Math.max(0, boss.weakened - 1)

  const tCount = UNIT_THEME[f.unitId].telegraphs.length
  const phase = boss.hp <= 0 ? 'won' : hero.hp <= 0 ? 'lost' : 'result'
  return {
    ...f,
    hero,
    boss,
    streak,
    correct: f.correct + (correct ? 1 : 0),
    answered: f.answered + 1,
    turn: f.turn + 1,
    telegraph: Math.floor(rolls.telegraph * tCount),
    phase,
    lastEvent: ev,
    log: [...log.map((text) => ({ turn: f.turn, text })), ...f.log].slice(0, 40),
  }
}

export function fightRewards(f) {
  const L = f.bossLevel
  return { chips: 120 + 40 * L, xp: 90 + 30 * L }
}

/** Apply the end of a fight to the save. gearRoll: [0,1) for the drop. */
export function finishFight(save, f, gearRoll, rarityRoll) {
  const won = f.phase === 'won'
  const b = save.bosses[f.unitId] || { level: 1, wins: 0, losses: 0, bestTurns: null }
  let s = { ...save }
  let drop = null
  let levelUps = 0
  if (won) {
    const r = fightRewards(f)
    s.bosses = { ...s.bosses, [f.unitId]: { ...b, level: b.level + 1, wins: b.wins + 1, bestTurns: b.bestTurns ? Math.min(b.bestTurns, f.turn - 1) : f.turn - 1 } }
    s.chips += r.chips
    s.lifetimeChips += r.chips
    s.totals = { ...s.totals, bossesBeaten: s.totals.bossesBeaten + 1 }
    s = grantHeroXp({ ...s, _levelUps: 0 }, f.heroId, r.xp)
    levelUps = s._levelUps
    delete s._levelUps
    s = bumpDaily(s, 'bossWins')
    // gear drop: better odds than the machine at higher boss levels
    if (gearRoll < 0.6) {
      const boost = Math.min(0.25, 0.03 * (b.level - 1))
      const rarity = rarityRoll < 0.03 + boost / 3 ? 'mythic' : rarityRoll < 0.18 + boost ? 'epic' : rarityRoll < 0.5 + boost ? 'rare' : 'common'
      const pool = GEAR.filter((g) => g.rarity === rarity)
      const g = pool[Math.floor(gearRoll / 0.6 * pool.length) % pool.length]
      s.gear = { ...s.gear, [g.id]: (s.gear[g.id] || 0) + 1 }
      drop = g.id
    }
  } else {
    s.bosses = { ...s.bosses, [f.unitId]: { ...b, losses: b.losses + 1 } }
    // consolation: XP for the answers you got right
    s = grantHeroXp({ ...s, _levelUps: 0 }, f.heroId, f.correct * 10)
    levelUps = s._levelUps
    delete s._levelUps
  }
  return { save: s, drop, levelUps }
}

// ----------------------------------------------------------------------------
// WILDCARDS: one creature per concept (src/data/wildcards.js).
// Scouting is a roll; SIGNING is skill (SIGN_STREAK correct in a row on that
// concept); evolution follows the concept's Leitner box and never goes back.
// ----------------------------------------------------------------------------
export const ENCOUNTER_P = 0.3 // after a correct answer on a concept whose Wildcard is unsigned
export const SIGN_STREAK = 2
export const SIGN_BONUS = 60
export const EVOLVE_BONUS = { 2: 80, 3: 150 }
export const BUDDY_ASSIST = [0, 3, 5, 8] // by stage: flat assist damage on each landed move
export const HOME_FIELD = 1.5 // buddy's own unit matches the boss
export const RESTLESS_MULT = 0.5 // buddy's concept is due for review

export const stageForBox = (box = 1) => (box >= WILDCARD_STAGES[3].box ? 3 : box >= WILDCARD_STAGES[2].box ? 2 : 1)
export const isRestless = (save, key, now = Date.now()) => !!save.concepts[key] && save.concepts[key].due <= now

/** Can this answer trigger a scouting roll? (UI rolls ENCOUNTER_P.) */
export function canEncounter(save, q, correct) {
  if (!correct || !q?.concept) return false
  const key = `${q.unitId}/${q.concept}`
  return !!WILDCARD_BY_KEY[key] && !save.wildcards.signed[key]
}

function wildcardAfterAnswer(save, key, box) {
  if (!WILDCARD_BY_KEY[key]) return save
  const w = save.wildcards
  let s = w.seen[key] ? save : { ...save, wildcards: { ...w, seen: { ...w.seen, [key]: true } } }
  const mine = s.wildcards.signed[key]
  const stage = stageForBox(box)
  if (mine && stage > mine.stage) {
    const bonus = EVOLVE_BONUS[stage] || 0
    s = {
      ...s,
      chips: s.chips + bonus,
      lifetimeChips: s.lifetimeChips + bonus,
      wildcards: { ...s.wildcards, signed: { ...s.wildcards.signed, [key]: { ...mine, stage } } },
    }
  }
  return s
}

/** Wildcards whose stage went up between two saves: [{ key, stage }]. */
export function evolutions(prev, next) {
  return Object.entries(next.wildcards.signed)
    .filter(([k, v]) => prev.wildcards.signed[k] && v.stage > prev.wildcards.signed[k].stage)
    .map(([key, v]) => ({ key, stage: v.stage }))
}

export function signWildcard(save, key, now) {
  if (!WILDCARD_BY_KEY[key] || save.wildcards.signed[key]) return save
  const stage = stageForBox(save.concepts[key]?.box)
  const w = save.wildcards
  const s = {
    ...save,
    chips: save.chips + SIGN_BONUS,
    lifetimeChips: save.lifetimeChips + SIGN_BONUS,
    wildcards: { ...w, seen: { ...w.seen, [key]: true }, signed: { ...w.signed, [key]: { stage, at: now } }, buddy: w.buddy || key },
  }
  return bumpDaily(s, 'signs')
}

export function setBuddy(save, key) {
  if (key !== null && !save.wildcards.signed[key]) return save
  return { ...save, wildcards: { ...save.wildcards, buddy: key } }
}

/** Assist damage the buddy adds to each landed move in this fight. */
export function buddyAssist(buddy, unitId) {
  if (!buddy) return 0
  const home = buddy.key.split('/')[0] === unitId
  return Math.round(BUDDY_ASSIST[buddy.stage] * (home ? HOME_FIELD : 1) * (buddy.restless ? RESTLESS_MULT : 1))
}

// ----------------------------------------------------------------------------
// COMPANIONS AND ITEMS
// ----------------------------------------------------------------------------
export function equip(save, heroId, gearId) {
  const g = GEAR_BY_ID[gearId]
  const h = save.heroes[heroId]
  if (!g || !h) return save
  const inUse = Object.values(save.heroes).reduce((n, x) => n + (x.equip[g.slot] === gearId ? 1 : 0), 0)
  if (h.equip[g.slot] !== gearId && inUse >= (save.gear[gearId] || 0)) return save // all copies already worn
  return { ...save, heroes: { ...save.heroes, [heroId]: { ...h, equip: { ...h.equip, [g.slot]: gearId } } } }
}
export function unequip(save, heroId, slot) {
  const h = save.heroes[heroId]
  if (!h) return save
  return { ...save, heroes: { ...save.heroes, [heroId]: { ...h, equip: { ...h.equip, [slot]: null } } } }
}
export function scrap(save, gearId) {
  const g = GEAR_BY_ID[gearId]
  const have = save.gear[gearId] || 0
  const worn = Object.values(save.heroes).reduce((n, x) => n + (x.equip[g?.slot] === gearId ? 1 : 0), 0)
  if (!g || have - worn < 1) return save
  return { ...save, gear: { ...save.gear, [gearId]: have - 1 }, chips: save.chips + GEAR_SCRAP[g.rarity] }
}

// ----------------------------------------------------------------------------
// COURSES COMING AND GOING (courses made on this device can be deleted)
// ----------------------------------------------------------------------------
/** Drop everything in a save that points at units which no longer exist. Progress in other courses is untouched. */
export function pruneSave(save) {
  const liveKey = (k) => !!UNIT_BY_ID[String(k).split('/')[0]]
  const keep = (o, ok) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => ok(k)))
  const signed = keep(save.wildcards.signed, (k) => liveKey(k) && WILDCARD_BY_KEY[k])
  return {
    ...save,
    unitStats: keep(save.unitStats, (k) => UNIT_BY_ID[k]),
    concepts: keep(save.concepts, liveKey),
    bosses: keep(save.bosses, (k) => UNIT_BY_ID[k]),
    mistakes: save.mistakes.filter((m) => UNIT_BY_ID[m.unitId]),
    wildcards: { signed, seen: keep(save.wildcards.seen, (k) => liveKey(k) && WILDCARD_BY_KEY[k]), buddy: signed[save.wildcards.buddy] ? save.wildcards.buddy : null },
    settings: { ...save.settings, courses: (save.settings.courses || []).filter((id) => COURSE_BY_ID[id]) },
  }
}

export { rollDaily, recordAnswer, bumpDaily, UNIT_BY_ID }
