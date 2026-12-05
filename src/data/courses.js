// =============================================================================
// COURSE REGISTRY: the one place that knows which courses exist.
//
// Nothing else in the app may assume a particular course. Labels, filters,
// colors, exam facts, banned-topic rules and free-response templates are all
// looked up here. Unit ids are `${courseId}-${num}` and concept keys are
// `${unitId}/${concept}`, so generators (src/gen/units), chapters
// (src/data/guide), critters (src/data/wildcards.js) and unit themes
// (src/data/theme.js) attach by id: adding files adds content.
//
// A course entry:
//   {
//     id,            // short, lowercase, no '-' or '/': 'stats'
//     name,          // full display name (the ONLY place a brand such as an exam program may appear)
//     shortLabel,    // compact label for chips and tables: 'Stats'
//     units: [{ num, name, weight?, range?, color? }],
//     color?,        // accent for headings; defaults from a built-in ramp
//     edition?,      // which syllabus this content follows
//     level?,        // free text, shown on the Legal screen
//     examName?,     // what to call the test; shared copy says "your exam" when absent
//     examDate?,     // 'YYYY-MM' or 'YYYY-MM-DD': turns on the countdown
//     disclaimer?,   // trademark notice, shown ONLY with this course
//     bannedTerms?,  // RegExp of topics this course must never teach (validator-enforced)
//     frq?,          // free-response templates (src/gen/frq/*.js)
//   }
// Everything marked ? is optional. A course with none of them works in every mode:
// units weigh the same, nothing is banned, no countdown, no free response.
//
// BUILT-IN ORDER IS APPEND-ONLY. Challenge codes store a course by its position
// in BUILTIN, so inserting or reordering would silently break shared codes.
// =============================================================================
import STATS_FRQ from '../gen/frq/stats.js'
import BIO_FRQ from '../gen/frq/bio.js'

const BUILTIN = [
  {
    id: 'stats',
    name: 'AP Statistics',
    shortLabel: 'Stats',
    color: '#4cc9c0',
    edition: '2026–27 revised course framework (5 units)',
    level: 'Introductory college level',
    examDate: '2027-05',
    disclaimer: 'AP® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this app.',
    // Topics removed from the 2026–27 framework: never taught or quizzed, even in passing.
    bannedTerms: /geometric|chi-?square|χ|combin(e|ing) random|sum of (two )?random|difference of (two )?random|transform|log\(|slope (test|interval)|t-test for slope|inference for (the )?slope|influential|leverage|departure|residual plot/i,
    // weight = midpoint of the published exam-weight range for each unit
    units: [
      { num: 1, name: 'Exploring One-Variable Data and Collecting Data', range: '20–30%', weight: 25, color: '#22d3ee' },
      { num: 2, name: 'Probability, Random Variables, and Probability Distributions', range: '15–25%', weight: 20, color: '#a78bfa' },
      { num: 3, name: 'Inference for Categorical Data: Proportions', range: '15–25%', weight: 20, color: '#f472b6' },
      { num: 4, name: 'Inference for Quantitative Data: Means', range: '10–20%', weight: 15, color: '#fb923c' },
      { num: 5, name: 'Regression Analysis', range: '10–20%', weight: 15, color: '#4ade80' },
    ],
    frq: STATS_FRQ,
  },
  {
    id: 'bio',
    name: 'AP Biology',
    shortLabel: 'Bio',
    color: '#8fd45a',
    edition: '2025–27 course and exam description (8 units)',
    level: 'Introductory college level',
    examDate: '2027-05',
    disclaimer: 'AP® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this app.',
    units: [
      { num: 1, name: 'Chemistry of Life', range: '8–11%', weight: 9.5, color: '#38bdf8' },
      { num: 2, name: 'Cell Structure and Function', range: '10–13%', weight: 11.5, color: '#34d399' },
      { num: 3, name: 'Cellular Energetics', range: '12–16%', weight: 14, color: '#facc15' },
      { num: 4, name: 'Cell Communication and Cell Cycle', range: '10–15%', weight: 12.5, color: '#f87171' },
      { num: 5, name: 'Heredity', range: '8–11%', weight: 9.5, color: '#c084fc' },
      { num: 6, name: 'Gene Expression and Regulation', range: '12–16%', weight: 14, color: '#2dd4bf' },
      { num: 7, name: 'Natural Selection', range: '13–20%', weight: 16.5, color: '#a3e635' },
      { num: 8, name: 'Ecology', range: '10–15%', weight: 12.5, color: '#60a5fa' },
    ],
    frq: BIO_FRQ,
  },
]

// A unit without its own color takes the next one from this ramp (readable on the dark surface).
export const UNIT_RAMP = ['#4cc9c0', '#f4a259', '#a78bfa', '#8fd45a', '#f472b6', '#60a5fa', '#facc15', '#fb923c', '#2dd4bf', '#c084fc', '#a3e635', '#f87171']
export const MAX_COURSES_IN_CODE = 63 // challenge codes: 6 bits, 0 means "every built-in course"
export const MAX_UNITS_IN_CODE = 63 // 6 bits, 0 means "the whole course"

// ---------------------------------------------------------------------------
// Live views. These arrays/objects are mutated in place when a course is added
// or removed at runtime (Course Workshop, tests), so every importer sees it.
// ---------------------------------------------------------------------------
export const COURSES = []
export const COURSE_BY_ID = {}
export const UNITS = []
export const UNIT_BY_ID = {}

const ID_OK = /^[a-z][a-z0-9]{0,23}$/

/**
 * Add (or replace) a course. `source` is 'builtin' for courses that ship with
 * the app and 'user' for ones made on this device. Returns the stored course.
 */
export function registerCourse(def, { source = 'builtin' } = {}) {
  if (!def || !ID_OK.test(String(def.id || ''))) throw new Error(`bad course id: ${def?.id}`)
  if (!Array.isArray(def.units) || !def.units.length) throw new Error(`course ${def.id} has no units`)
  if (COURSE_BY_ID[def.id]) unregisterCourse(def.id)
  const n = def.units.length
  const course = {
    ...def,
    source,
    shortLabel: def.shortLabel || def.name,
    color: def.color || UNIT_RAMP[COURSES.length % UNIT_RAMP.length],
    frq: (def.frq || []).map((t) => ({ ...t, courseId: def.id })),
  }
  course.units = def.units.map((u, i) => ({
    ...u,
    id: `${def.id}-${u.num ?? i + 1}`,
    courseId: def.id,
    num: u.num ?? i + 1,
    index: i, // position in the course: picks the unit's stop on the memory-palace route
    weight: Number.isFinite(u.weight) && u.weight > 0 ? u.weight : 100 / n, // no exam weights: every unit counts the same
    color: u.color || UNIT_RAMP[i % UNIT_RAMP.length],
  }))
  COURSES.push(course)
  COURSE_BY_ID[course.id] = course
  for (const u of course.units) { UNITS.push(u); UNIT_BY_ID[u.id] = u }
  return course
}

export function unregisterCourse(id) {
  const course = COURSE_BY_ID[id]
  if (!course) return
  COURSES.splice(COURSES.indexOf(course), 1)
  delete COURSE_BY_ID[id]
  for (const u of course.units) { UNITS.splice(UNITS.indexOf(u), 1); delete UNIT_BY_ID[u.id] }
}

for (const def of BUILTIN) registerCourse(def)

// ---------------------------------------------------------------------------
// Lookups (always go through these; never compare course ids by hand)
// ---------------------------------------------------------------------------
export const builtinCourses = () => COURSES.filter((c) => c.source === 'builtin')
export const courseOfUnit = (unitId) => COURSE_BY_ID[UNIT_BY_ID[unitId]?.courseId] || null
export const courseOfKey = (conceptKey) => courseOfUnit(String(conceptKey).split('/')[0])
/** 'Stats U3' */
export const unitTag = (unitOrId) => {
  const u = typeof unitOrId === 'string' ? UNIT_BY_ID[unitOrId] : unitOrId
  if (!u) return ''
  return `${COURSE_BY_ID[u.courseId]?.shortLabel || u.courseId} U${u.num}`
}
/** 'Stats U3: Inference for Categorical Data' */
export const unitLabel = (unitOrId) => {
  const u = typeof unitOrId === 'string' ? UNIT_BY_ID[unitOrId] : unitOrId
  return u ? `${unitTag(u)}: ${u.name}` : ''
}

/** Courses the player has switched on. An empty or stale list means "all of them". */
export function enabledCourses(settings) {
  const want = Array.isArray(settings?.courses) ? settings.courses : []
  const on = COURSES.filter((c) => want.includes(c.id))
  return on.length ? on : [...COURSES]
}
export const enabledCourseIds = (settings) => enabledCourses(settings).map((c) => c.id)
export const enabledUnits = (settings) => {
  const ids = new Set(enabledCourseIds(settings))
  return UNITS.filter((u) => ids.has(u.courseId))
}

/** Every free-response template from every registered course. */
export const frqTemplates = () => COURSES.flatMap((c) => c.frq)

/**
 * Whole days until a course's exam, or null when it has no date or the date has passed.
 * A 'YYYY-MM' date counts to the first of that month (the exact day is the owner's to fill in).
 */
export function daysToExam(course, now = Date.now()) {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(course?.examDate || '')
  if (!m) return null
  const at = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3] || 1)).getTime()
  const days = Math.ceil((at - now) / 86400000)
  return days >= 0 ? days : null
}
