// Server-render smoke test: every screen is rendered to HTML through Vite (the
// same module graph the app uses, JSX and glob imports included) with a played-in
// save. It runs three times: built-in courses only, with the non-exam fixture
// course added, and with only the fixture course switched on. No screen file or
// engine file knows the fixture exists.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { createElement as h, Suspense } from 'react'
import { renderToString } from 'react-dom/server'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
let vite
const mod = (p) => vite.ssrLoadModule(p)

// the few browser globals the screens touch while rendering
const store = new Map()
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }
globalThis.window = { location: { hash: '', pathname: '/', search: '', protocol: 'http:' }, addEventListener() {}, removeEventListener() {}, scrollTo() {}, matchMedia: () => ({ matches: false }), navigator: {} }
globalThis.location = globalThis.window.location

before(async () => {
  vite = await createServer({ root, configFile: false, logLevel: 'silent', appType: 'custom', plugins: [react()], server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } })
})
after(async () => { await vite?.close() })

const noop = () => {}
const html = (el) => renderToString(h(Suspense, { fallback: null }, el))

/** A save with some of everything: answers, misses, review boxes, a critter, a rival win, written-answer scores. */
async function playedSave(unitIds) {
  const E = await mod('/src/lib/engine.js')
  const G = await mod('/src/gen/index.js')
  let s = E.rollDaily(E.newSave(), Date.now())
  let n = 0
  for (const unitId of unitIds) {
    for (let i = 0; i < 4; i++) {
      const q = G.nextQuestion(unitId, { seed: 1000 + n++ })
      if (!q) continue
      const correct = i % 3 !== 0
      s = E.campAnswer(s, q, correct, Date.now() - i * 3600e3, { picked: correct ? q.correctId : q.choices.find((c) => c.id !== q.correctId).id }).save
      if (correct && q.concept) s = E.signWildcard(s, `${q.unitId}/${q.concept}`, Date.now())
    }
  }
  s = E.frqFinish(s, { templateId: 'frq-stats-binomial', earned: 7, possible: 9, onTime: true }, Date.now()).save
  s = E.challengeFinish(s, { code: 'AAAA-BBBBB-CCCC', score: 4, count: 5, secs: 61 }, Date.now()).save
  s = { ...s, gear: { [Object.keys(E.GEAR_BY_ID)[0]]: 2 }, chips: 5000 }
  return s
}

async function renderEverything(label, { courses = [] } = {}) {
  const C = await mod('/src/data/courses.js')
  const E = await mod('/src/lib/engine.js')
  const G = await mod('/src/gen/index.js')
  const T = await mod('/src/data/theme.js')
  const F = await mod('/src/gen/frq/index.js')
  const units = C.UNITS.map((u) => u.id)
  let save = await playedSave(units)
  save = { ...save, settings: { ...save.settings, courses } }
  const ctx = { save, setSave: noop, go: noop, seen: new Set(), openStudy: noop, setLocked: noop }
  const out = {}
  const screen = async (name, path, props = {}, exportName = 'default') => {
    const Comp = (await mod(path))[exportName]
    let text
    try { text = html(h(Comp, { ...ctx, ...props })) } catch (e) { assert.fail(`${label}: ${name} threw while rendering: ${e.stack}`) }
  // React's server renderer does not throw for an error inside <Suspense>: it emits the fallback marker instead
  assert.ok(!text.includes('<!--$!-->'), `${label}: ${name} failed inside Suspense: ${(text.match(/data-msg="[^"]*"/) || [''])[0]}`)
  assert.ok(text.length > 200, `${label}: ${name} rendered almost nothing`)
    assert.ok(!/undefined|NaN|\[object Object\]/.test(text.replace(/<[^>]+>/g, ' ')), `${label}: ${name} shows a broken value: ${(text.replace(/<[^>]+>/g, ' ').match(/.{60}(undefined|NaN|\[object Object\]).{60}/) || [''])[0]}`)
    out[name] = text
    return text
  }

  await screen('App', '/src/App.jsx', {})
  await screen('Lobby', '/src/screens/Lobby.jsx')
  await screen('Machine', '/src/screens/Machine.jsx')
  await screen('Camp', '/src/screens/Camp.jsx')
  await screen('Arena', '/src/screens/Arena.jsx')
  await screen('Guide', '/src/screens/Guide.jsx')
  await screen('Binder', '/src/screens/Binder.jsx')
  await screen('Write', '/src/screens/Write.jsx')
  await screen('Journal', '/src/screens/Journal.jsx')
  await screen('Challenge', '/src/screens/Challenge.jsx')
  await screen('Lodge', '/src/screens/Lodge.jsx')
  await screen('Legal', '/src/screens/Legal.jsx')
  const W = await mod('/src/lib/workshop.js')
  await screen('Workshop', '/src/screens/Workshop.jsx', { workshop: W.emptyStore(), changeWorkshop: noop })
  await screen('PalaceWalk', '/src/screens/Guide.jsx', { back: noop, open: noop }, 'PalaceWalk')
  // every unit: its chapter page, a question card, and a fight in each phase
  for (const unitId of units) {
    await screen(`Guide ${unitId}`, '/src/screens/Guide.jsx', { study: { unitId, concept: null, n: 1 } })
    const q = G.nextQuestion(unitId, { seed: 5 })
    assert.ok(q, `${label}: ${unitId} has no questions`)
    await screen(`QuestionCard ${unitId}`, '/src/components/QuestionCard.jsx', { q, onAnswer: noop, onNext: noop }, 'QuestionCard')
    const f0 = E.startFight(save, unitId, 0.5)
    await screen(`Fight ${unitId}`, '/src/screens/Arena.jsx', { fight: f0, setFight: noop, onEnd: noop }, 'Fight')
    const move = E.movesFor(f0.heroId)[0]
    const f1 = E.resolveRound(save, { ...f0, move, question: q }, { correct: true, fast: true, rolls: { crit: 0.5, telegraph: 0.2 } })
    await screen(`Fight answered ${unitId}`, '/src/screens/Arena.jsx', { fight: { ...f1, move, question: q, phase: 'answered', pending: 'result' }, setFight: noop, onEnd: noop }, 'Fight')
    await screen(`FightEnd ${unitId}`, '/src/screens/Arena.jsx', { end: { fight: { ...f1, phase: 'won' }, drop: null, levelUps: 1, rewards: E.fightRewards(f1), heroLevel: 2 }, onDone: noop }, 'FightEnd')
    assert.ok(T.UNIT_THEME[unitId].boss, `${label}: ${unitId} has no rival`)
  }
  // every written-answer template, before and after submitting
  for (const t of F.frqTemplates()) {
    const q = F.makeFrq(t.id, 12345)
    const drive = { q, start: Date.now(), answers: q.parts.map(() => 'A full sentence answer in context.'), checks: q.parts.map((p) => (p.checks || []).map(() => '1')), submittedAt: null, marks: q.parts.map((p) => p.rubric.map(() => true)), result: null }
    await screen(`Drive ${t.id}`, '/src/screens/Write.jsx', { drive, setDrive: noop, onNew: noop }, 'Drive')
    await screen(`Drive submitted ${t.id}`, '/src/screens/Write.jsx', { drive: { ...drive, submittedAt: Date.now() }, setDrive: noop, onNew: noop }, 'Drive')
  }
  return out
}

test('every screen renders with the built-in courses', async () => {
  const out = await renderEverything('built-in')
  assert.match(out.Guide, /AP STATISTICS/)
  assert.match(out.Guide, /College Board/, 'the trademark notice shows with the course that carries one')
  assert.doesNotMatch(out.App + out.Lobby + out.Camp + out.Arena + out.Lodge + out.Machine + out.Challenge + out.Binder + out.Write + out.Journal + out.Workshop, /College Board/, 'and nowhere as global text')
  assert.match(out.Lobby, /ABOUT &amp; LEGAL/, 'the home screen has a way to the Legal screen')
  assert.match(out.Legal, /College Board/)
  assert.match(out.Legal, /All data stays on your device/)
  assert.match(out.Legal, /SIL Open Font License/)
  const { NOTICE } = await mod('/src/lib/workshop.js')
  assert.ok(out.Legal.includes(NOTICE), 'the Workshop trademark notice is on the Legal screen')
  const T = await mod('/src/data/theme.js')
  assert.equal(T.MODE_BY_ID.legal.name, 'About & Legal')
  assert.ok(T.HIDDEN_MODES.some((m) => m.id === 'legal'))
  // the font notices shown in the app match the license files that ship with it
  for (const f of ['Inter', 'PressStart2P', 'VT323']) {
    const first = readFileSync(join(root, `public/fonts/OFL-${f}.txt`), 'utf8').split('\n')[0].trim()
    assert.ok(out.Legal.replaceAll('&quot;', '"').includes(first), `${f}: copyright line differs from its license file`)
  }
  // a link straight to the screen routes there
  globalThis.window.location.hash = '#go=legal'
  const App = (await mod('/src/App.jsx')).default
  const routed = html(h(App))
  globalThis.window.location.hash = ''
  assert.match(routed.replaceAll('<!-- -->', ''), /OPENING ABOUT &amp; LEGAL|All data stays on your device/) // lazy screens render their loading line here
})

test('every screen renders with a non-exam fixture course, with no screen or engine changes', async (t) => {
  const R = await mod('/src/lib/registry.js')
  const G = await mod('/src/gen/index.js')
  const GARDEN = (await mod('/test/fixtures/garden/course.js')).default
  const mods = [(await mod('/test/fixtures/garden/gen/garden-1.js')).default, (await mod('/test/fixtures/garden/gen/garden-2.js')).default]
  R.installCourse(GARDEN, { source: 'builtin', modules: mods })
  G.setUnitGenerators(mods)
  t.after(() => { G.removeUnits(['garden-1', 'garden-2']); R.uninstallCourse('garden') })

  const all = await renderEverything('with fixture')
  for (const name of ['Camp', 'Arena', 'Guide', 'Binder', 'Journal', 'Challenge']) assert.match(all[name], /Garden|GARDEN/, `${name} does not show the fixture course`)
  assert.match(all.Guide, /KITCHEN GARDEN BASICS/)
  assert.match(all['Guide garden-2'], /SEEDS AND SEASONS/)
  // the fixture course carries no notice, so its section shows none
  const gardenSection = all.Guide.slice(all.Guide.indexOf('KITCHEN GARDEN BASICS'))
  assert.doesNotMatch(gardenSection, /College Board|trademark/i)

  const only = await renderEverything('fixture only', { courses: ['garden'] })
  assert.match(only.Arena, /KITCHEN GARDEN BASICS/)
  assert.doesNotMatch(only.Arena, /AP STATISTICS|AP BIOLOGY/, 'courses that are switched off stay out of the rival board')
  assert.match(only.Write, /None of the courses you have switched on include written-answer questions/)
})

/** A course made the way a player makes one, through the Workshop's own functions. */
function workshopCourse(W) {
  const ok = (r) => { assert.equal(r.error, undefined, r.error); return r }
  let r = ok(W.createCourse(W.emptyStore(), 'Tide Pools <b>& Kin</b>'))
  const id = r.id
  const ids = []
  for (const [unit, concept] of [['Rock Shelf', 'Anemones'], ['Sandy Floor', 'Crabs']]) {
    r = ok(W.addUnit(r.store, id, unit))
    const num = r.num
    r = ok(W.addConcept(r.store, id, num, concept, `${concept} live here.\nLook closely.`))
    ids.push({ num, conceptId: r.conceptId })
    r = { ...r, ...ok(W.quickPaste(r.store, id, r.conceptId, `${concept} front one? | ${concept} one\n${concept} front two? | ${concept} two\n<img src=x> ${concept}? | yes | no | maybe | never`)) }
  }
  return { store: r.store, id, ...ids[0] }
}

test('every screen renders with a course made in the Workshop', async (t) => {
  const W = await mod('/src/lib/workshop.js')
  const G = await mod('/src/gen/index.js')
  const C = await mod('/src/data/courses.js')
  const made = workshopCourse(W)
  const fingerprint = G.fingerprint
  W.installStore(made.store, G)
  t.after(() => W.installStore(W.emptyStore(), G))
  assert.equal(C.COURSE_BY_ID[made.id].source, 'user')
  assert.equal(G.fingerprint, fingerprint)

  const all = await renderEverything('with a Workshop course')
  for (const name of ['Camp', 'Arena', 'Guide', 'Binder', 'Journal']) assert.match(all[name], /Tide Pools|TIDE POOLS/, `${name} does not show the course`)
  assert.match(all[`Guide ${made.id}-1`], /Anemones live here\./, 'concept notes read as a chapter')
  assert.doesNotMatch(all[`Guide ${made.id}-1`], /Big idea|still being written/)
  assert.doesNotMatch(Object.values(all).join(''), /<img src=x|<b>&/, 'typed markup stays text')
  assert.match(all.Guide, /&lt;B&gt;&amp; KIN/)
  const only = await renderEverything('Workshop course only', { courses: [made.id] })
  assert.doesNotMatch(only.Arena, /AP STATISTICS/)

  // the Workshop itself, at every depth
  const E = await mod('/src/lib/engine.js')
  const Workshop = (await mod('/src/screens/Workshop.jsx')).default
  const view = (start, store = made.store) => html(h(Workshop, { save: E.newSave(), go: noop, workshop: store, changeWorkshop: noop, start }))
  const views = [view(null), view({ courseId: made.id }), view({ courseId: made.id, num: made.num }), view({ courseId: made.id, num: made.num, conceptId: made.conceptId })]
  for (const [i, text] of views.entries()) {
    assert.ok(!text.includes('<!--$!-->') && text.length > 200, `Workshop view ${i} failed`)
    assert.ok(text.includes(W.NOTICE), `Workshop view ${i} has no notice`)
    assert.doesNotMatch(text, /<img src=x|<b>&/)
    assert.doesNotMatch(text.replace(/<[^>]+>/g, ' '), /undefined|NaN|\[object Object\]/)
  }
  assert.match(views[1], /Rock Shelf/)
  assert.match(views[3], /QUICK PASTE/)
  assert.match(views[0], /PASTE A COURSE[^]*COPY FLASHCARD PROMPT/, 'the course list can make a course from pasted lines')
  assert.match(views[3], /COPY FLASHCARD PROMPT/)

  // a half-built course: nothing playable yet, and no screen minds
  let half = W.createCourse(W.emptyStore(), 'Half Built')
  const halfId = half.id
  half = W.addUnit(half.store, halfId, 'Start')
  half = W.addConcept(half.store, halfId, half.num, 'Only a card')
  half = W.saveQuestion(half.store, halfId, half.conceptId, { kind: 'card', front: 'f', back: 'b' })
  W.installStore(half.store, G)
  const ctx = { save: { ...E.newSave(), settings: { muted: false, weakness: false, courses: [halfId] } }, setSave: noop, go: noop, seen: new Set(), openStudy: noop, setLocked: noop }
  const page = async (path, props = {}) => html(h((await mod(path)).default, { ...ctx, ...props }))
  assert.match(await page('/src/screens/Arena.jsx'), /disabled=""[^]*no questions yet/)
  assert.match(await page('/src/screens/Camp.jsx'), /have no questions yet/)
  assert.match(await page('/src/screens/Guide.jsx', { study: { unitId: `${halfId}-1`, concept: null, n: 1 } }), /No playable questions/)
  assert.match(view({ courseId: halfId }, half.store), /different back/)
})

test('the app installs stored courses before it loads the save', async (t) => {
  const fresh = await createServer({ root, configFile: false, logLevel: 'silent', appType: 'custom', plugins: [react()], server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } })
  t.after(async () => { store.clear(); await fresh.close() })
  const W = await mod('/src/lib/workshop.js')
  const made = workshopCourse(W)
  const E = await mod('/src/lib/engine.js')
  const unitId = `${made.id}-${made.num}`
  const mistake = { id: 'm1', at: 1, unitId, concept: made.conceptId, prompt: 'p', choices: [0, 1, 2, 3].map((i) => ({ id: `c${i}`, text: `t${i}` })), correctId: 'c0', explanation: 'e', picked: 'c1', fixed: false, misses: 1 }
  store.clear()
  store.set(W.WORKSHOP_KEY, JSON.stringify(made.store))
  store.set(E.SAVE_KEY, JSON.stringify({ ...E.newSave(), mistakes: [mistake], settings: { courses: [made.id] } }))
  await fresh.ssrLoadModule('/src/App.jsx') // nothing else: importing the app has to be enough
  const loaded = (await fresh.ssrLoadModule('/src/lib/engine.js')).loadSave()
  assert.deepEqual(loaded.settings.courses, [made.id])
  assert.equal(loaded.mistakes.length, 1)
})

test('the Study Springs closes for the day, and the places that stay open say so', async () => {
  const E = await mod('/src/lib/engine.js')
  const at = Date.now()
  let s = E.rollDaily(E.newSave(), at)
  const ctx = (save) => ({ save, setSave: noop, go: noop, seen: new Set(), openStudy: noop, setLocked: noop })
  const page = async (path, save) => html(h((await mod(path)).default, ctx(save)))
  assert.match(await page('/src/screens/Camp.jsx', s), /START/, 'a fresh day is open')
  assert.doesNotMatch(await page('/src/screens/Lobby.jsx', s), /VALLEY CLOSES/)
  for (let i = 0; i < E.CLOSING_ANSWERS; i++) s = E.campAnswer(s, { unitId: 'stats-1', concept: `k${i}`, id: `k${i}` }, true, at).save
  assert.equal(E.isValleyClosed(s, at), true)
  const camp = (await page('/src/screens/Camp.jsx', s)).replaceAll('<!-- -->', '') // the renderer splits text at each value
  assert.match(camp, /THE VALLEY CLOSES FOR TODAY/)
  assert.match(camp, /10 questions today, 10 right/)
  assert.match(camp, /asleep in the warm water/)
  assert.match(camp, /FIELD GUIDE[^]*JOURNAL[^]*LODGE/)
  assert.doesNotMatch(camp, /START|Exam-weighted/, 'no way to start practice')
  assert.match(await page('/src/screens/Lobby.jsx', s), /VALLEY CLOSES/)
  for (const screen of ['Guide', 'Journal', 'Lodge']) assert.ok((await page(`/src/screens/${screen}.jsx`, s)).length > 200, `${screen} stays open`)
})

test('the rival speaks on every unit before you answer, and the card stays plain text', async () => {
  const C = await mod('/src/data/courses.js')
  const G = await mod('/src/gen/index.js')
  const L = await mod('/src/lib/claims.js')
  const Card = (await mod('/src/components/QuestionCard.jsx')).QuestionCard
  for (const u of C.UNITS) {
    const q = G.nextQuestion(u.id, { seed: 11 })
    if (!q) continue
    const claim = L.rivalClaim(q, { choice: 0.3, line: 0.6 })
    assert.ok(claim, `${u.id} has no claim`)
    const text = html(h(Card, { q, claim, onAnswer: noop, onNext: noop })).replaceAll('<!-- -->', '')
    assert.ok(text.includes(claim.rival.toUpperCase()), `${u.id}: the rival is named`)
    assert.ok(text.includes(claim.line.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')), `${u.id}: the claim is shown before answering`)
    assert.doesNotMatch(text, /Not so:/, 'the correction waits for the answer')
    assert.doesNotMatch(text.replace(/<[^>]+>/g, ' '), /undefined|NaN|\[object Object\]/)
  }
  const evil = { unitId: 'stats-1', id: 'e', key: 'e', prompt: 'p', explanation: 'e', correctId: 'c0', choices: [{ id: 'c0', text: 'right' }, { id: 'c1', text: '<img src=x onerror=1>' }, { id: 'c2', text: 'b' }, { id: 'c3', text: 'c' }] }
  const claim = L.rivalClaim(evil, { choice: 0, line: 0 })
  assert.equal(claim.text, '<img src=x onerror=1>')
  assert.doesNotMatch(html(h(Card, { q: evil, claim, onAnswer: noop })), /<img src=x/, 'typed markup is escaped')
})
