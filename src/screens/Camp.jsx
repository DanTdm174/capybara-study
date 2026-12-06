import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { UNIT_BY_ID } from '../data/units.js'
import { enabledUnits, enabledCourseIds } from '../data/courses.js'
import { WORLD, VOICE } from '../data/theme.js'
import { nextQuestion, bankSize, ALL_CONCEPTS } from '../gen/index.js'
import { campAnswer, pickUnit, dueConcepts, isValleyClosed, valleyShouldClose, closeValley, todaySummary, FEVER_AT, HERO_BY_ID, canEncounter, signWildcard, evolutions, ENCOUNTER_P, SIGN_STREAK, SIGN_BONUS, EVOLVE_BONUS } from '../lib/engine.js'
import { WILDCARD_BY_KEY, WILDCARD_STAGES } from '../data/wildcards.js'
import { Box, Title, HeroSprite, Floaters, CritterSprite, CourseToggles, UnitSelect } from '../components/ui.jsx'
import { useFloaters } from '../components/ui-kit.js'
import { QuestionCard } from '../components/QuestionCard.jsx'
import * as sfx from '../lib/audio.js'
import { rivalClaim } from '../lib/claims.js'
import { artFor } from '../data/art.js'

const GOLDEN_P = 0.04

export default function Camp({ save, setSave, seen, openStudy, setLocked, go }) {
  const [mode, setMode] = useState('auto') // auto | due | unitId
  const [q, setQ] = useState(null)
  const [draws, setDraws] = useState(0) // the same card can come up twice running: each draw gets a fresh card
  const [golden, setGolden] = useState(false)
  const [claim, setClaim] = useState(null) // the rival's claim on this card
  const [floaters, pushFloat] = useFloaters()
  const [banner, setBanner] = useState(null)
  const [encounter, setEncounter] = useState(null) // { key, got } while a wild Wildcard is on the field
  const [now, setNow] = useState(() => Date.now()) // refreshed on every answer, so the check for "anything due" stays current
  const [moment, setMoment] = useState(null) // { kind: 'signed' | 'evolved', key, stage } celebration card

  // no tab-hopping mid-encounter (it would silently drop the Wildcard)
  useEffect(() => { setLocked(!!encounter); return () => setLocked(false) }, [encounter, setLocked])
  const set = (k, v) => setSave((s) => ({ ...s, settings: { ...s.settings, [k]: v } }))
  const quizzable = new Set(ALL_CONCEPTS) // a card removed in the Workshop can leave a review with nothing to ask
  const due = dueConcepts(save).filter((k) => quizzable.has(k))
  // concepts never answered yet, limited to the courses that are switched on
  const units = enabledUnits(save.settings).filter((u) => bankSize(u.id))
  const unitIds = new Set(units.map((u) => u.id))
  const fresh = ALL_CONCEPTS.filter((k) => !save.concepts[k] && unitIds.has(k.split('/')[0]))

  // Reviews are clear after a real session: the valley shuts for the day. A card already on screen can be finished first.
  const wouldClose = () => isValleyClosed(save, now) || valleyShouldClose(save, now, quizzable)
  const closing = !encounter && wouldClose()
  useEffect(() => {
    if (!q && closing && !isValleyClosed(save, now)) setSave((s) => closeValley(s))
  }, [q, closing, save, now, setSave])

  const draw = (m = mode, enc = encounter) => {
    if (!enc && wouldClose()) { setQ(null); setBanner(null); setMoment(null); return }
    let unitId
    let concept
    if (enc) {
      ;[unitId, concept] = enc.key.split('/') // the Wildcard's own concept until it's signed or slips away
    } else if (m === 'due' && due.length) {
      ;[unitId, concept] = due[Math.floor(Math.random() * Math.min(due.length, 5))].split('/')
    } else if (m === 'new' && fresh.length) {
      ;[unitId, concept] = fresh[Math.floor(Math.random() * fresh.length)].split('/')
    } else if (UNIT_BY_ID[m]) unitId = m
    else unitId = pickUnit(save, Math.random())
    let next = nextQuestion(unitId, { seen, concept })
    // a unit can be empty (a course still being written): fall back to any enabled unit that has questions
    for (let i = 0; !next && i < units.length; i++) next = nextQuestion(units[i].id, { seen })
    setQ(next)
    setClaim(next ? rivalClaim(next, { choice: Math.random(), line: Math.random() }) : null) // rolled here, in the handler, never during render
    setDraws((n) => n + 1)
    setGolden(Math.random() < GOLDEN_P)
    setBanner(null)
    setMoment(null)
  }

  const onAnswer = (correct, picked) => {
    const at = Date.now()
    setNow(at)
    let { save: s, gain } = campAnswer(save, q, correct, at, { golden, picked })
    // ---- Wildcards: evolve, sign, or scout ----
    const evo = evolutions(save, s)
    let enc = encounter
    if (enc) {
      if (correct && `${q.unitId}/${q.concept}` === enc.key) {
        enc = { ...enc, got: enc.got + 1 }
        if (enc.got >= SIGN_STREAK) {
          s = signWildcard(s, enc.key, at)
          setTimeout(() => { sfx.playVictory(); setMoment({ kind: 'signed', key: enc.key, stage: s.wildcards.signed[enc.key].stage }) }, 250)
          confetti({ particleCount: 120, spread: 100, colors: ['#b79cf2', '#f6c945', '#fff'], shapes: ['square'], zIndex: 9999 })
          enc = null
        }
      } else if (!correct) {
        setTimeout(() => setBanner(`${WILDCARD_BY_KEY[enc.key].name.toUpperCase()} WANDERED OFF. Get its questions right and it may drop by again.`), 300)
        enc = null
      }
    } else if (canEncounter(s, q, correct) && Math.random() < ENCOUNTER_P) {
      enc = { key: `${q.unitId}/${q.concept}`, got: 0 }
    }
    setEncounter(enc)
    if (evo.length) setTimeout(() => { sfx.playVictory(); setMoment({ kind: 'evolved', ...evo[0] }) }, 350)
    setSave(s)
    if (correct) {
      sfx.playHit(gain.fever)
      pushFloat(`+${gain.chips} ${WORLD.currency.icon}`, '#f6c945', '20%')
      setTimeout(() => pushFloat(`+${gain.xp} XP`, '#4cc9c0', '35%'), 150)
      if (gain.streak === FEVER_AT) { sfx.playFever(); setBanner(VOICE.streak[Math.floor(Math.random() * VOICE.streak.length)]) }
      if (gain.fever) confetti({ particleCount: 30, spread: 50, shapes: ['square'], origin: { y: 0.5 }, zIndex: 9999 })
      if (golden) confetti({ particleCount: 160, spread: 120, colors: ['#f6c945', '#fff'], shapes: ['square'], zIndex: 9999 })
    } else {
      sfx.playMiss()
    }
    if (gain.levelUps) {
      setTimeout(() => { sfx.playVictory(); setBanner(`LEVEL UP! ${HERO_BY_ID[s.activeHero].name} is now LV ${s.heroes[s.activeHero].level}`) }, 300)
    }
  }

  const streak = save.combo.streak
  const fever = streak >= FEVER_AT

  if (!q && !encounter && isValleyClosed(save, now)) return <ClosedValley save={save} go={go} />

  return (
    <div className="grid gap-4">
      {fever && <div className="fever-bg pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-violet/20 via-transparent to-gold/15" />}
      <Box className="relative z-10">
        <div className="flex flex-wrap items-center gap-3">
          <HeroSprite heroId={save.activeHero} scale={4} attacking={!!q && fever} className="bob" />
          <div className="min-w-0 flex-1">
            <Title color="#8fd45a">{WORLD.trainingName.toUpperCase()}</Title>
            <div className="term text-xl text-white/70">Every correct answer earns {WORLD.currency.icon}10 + 25 XP. Get {FEVER_AT} in a row to be <span className="text-gold">{WORLD.streak.bonus}</span>.</div>
          </div>
          <div className="text-right">
            <div className={`pixel text-lg ${fever ? 'blink text-gold' : 'text-white'}`}>🔥{streak}</div>
            <div className="term text-base text-white/50">best {save.combo.best}</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1">
          <button className={`btn btn-sm ${mode === 'auto' ? 'btn-gold' : 'btn-dark'}`} onClick={() => { setMode('auto'); draw('auto') }}>🎲 Exam-weighted</button>
          <button className={`btn btn-sm ${mode === 'due' ? 'btn-gold' : 'btn-dark'}`} disabled={!due.length} onClick={() => { setMode('due'); draw('due') }}>🗂 Due reviews ({due.length})</button>
          <button className={`btn btn-sm ${mode === 'new' ? 'btn-gold' : 'btn-dark'}`} disabled={!fresh.length} onClick={() => { setMode('new'); draw('new') }} title="Concepts you haven't answered yet; each one enters the review boxes after its first rep">🆕 New ({fresh.length})</button>
          <button className={`btn btn-sm ${save.settings.weakness ? 'btn-red' : 'btn-dark'}`} onClick={() => set('weakness', !save.settings.weakness)} title="Boost units you miss most">🎯 Weakness {save.settings.weakness ? 'ON' : 'OFF'}</button>
        </div>
        <div className="mt-2"><CourseToggles enabledIds={enabledCourseIds(save.settings)} onChange={(ids) => set('courses', ids)} /></div>
        <UnitSelect className="mt-2 w-full" units={units} value={UNIT_BY_ID[mode] ? mode : ''} placeholder="Or lock one unit…" onChange={(v) => { const m = v || 'auto'; setMode(m); draw(m) }} />
      </Box>

      {banner && <div className="pixel pop text-center text-sm text-gold" style={{ textShadow: '3px 3px 0 #0e1a18' }}>{banner}</div>}

      {moment && <Moment moment={moment} onBinder={() => go('binder')} />}

      {encounter && (
        <Box tone="nes-rarity-epic" className="pop relative z-10">
          <div className="flex flex-wrap items-center gap-4">
            <CritterSprite wkey={encounter.key} stage={1} scale={5} className="bob" />
            <div className="min-w-0 flex-1">
              <div className="pixel text-[10px] text-violet">SOMEONE DROPPED BY!</div>
              <Title className="mt-1">{WILDCARD_BY_KEY[encounter.key].name.toUpperCase()}</Title>
              <p className="prose-study mt-1 text-white/80">{WILDCARD_BY_KEY[encounter.key].blurb}</p>
              <div className="term mt-2 text-xl">
                BEFRIEND: answer {SIGN_STREAK} of its questions in a row.{' '}
                {Array.from({ length: SIGN_STREAK }, (_, i) => <span key={i} className={i < encounter.got ? 'text-gold' : 'text-white/30'}>{i < encounter.got ? '◆' : '◇'}</span>)}
                <span className="text-white/50"> · a miss and it wanders off · +{SIGN_BONUS} {WORLD.currency.icon} when it stays</span>
              </div>
            </div>
            <button className="btn btn-sm btn-dark" onClick={() => { setEncounter(null); draw(mode, null) }}>WAVE GOODBYE</button>
          </div>
        </Box>
      )}

      <div className="relative z-10">
        <Floaters items={floaters} />
        {q ? (
          <QuestionCard key={`${draws}:${q.key}`} q={q} claim={claim} golden={golden} onAnswer={onAnswer} onNext={() => draw()} onStudy={openStudy} nextLabel={encounter ? `▶ ${WILDCARD_BY_KEY[encounter.key].name.toUpperCase()} QUESTION` : closing ? '🌙 CLOSE FOR TODAY' : undefined} />
        ) : (
          <Box className="text-center">
            <button className="btn btn-lg btn-gold" disabled={!units.length} onClick={() => { sfx.unlockAudio(); draw() }}>▶ START</button>
            {!units.length && <p className="term mt-3 text-lg text-gold">The courses you have switched on have no questions yet.</p>}
            <p className="term mt-3 text-lg text-white/50">Keys: A–D or 1–4 to answer · Enter for next</p>
          </Box>
        )}
      </div>
    </div>
  )
}

function Moment({ moment, onBinder }) {
  const card = WILDCARD_BY_KEY[moment.key]
  const stage = WILDCARD_STAGES[moment.stage]
  return (
    <Box tone={moment.stage === 3 ? 'nes-rarity-mythic' : 'nes-gold'} className="pop relative z-10 text-center">
      <div className="pixel text-[10px] text-gold">{moment.kind === 'signed' ? '🐾 NEW FRIEND!' : '✨ CLOSER FRIENDS!'}</div>
      <div className="mt-2 flex items-end justify-center gap-3">
        {moment.kind === 'evolved' && moment.stage > 1 && <><CritterSprite wkey={moment.key} stage={moment.stage - 1} scale={3} className="opacity-50" /><span className="pixel text-xs text-white/50">▸</span></>}
        <CritterSprite wkey={moment.key} stage={moment.stage} scale={6} className="bob" />
      </div>
      <Title className="mt-2">{card.name.toUpperCase()} · {stage.label}</Title>
      <p className="term mt-1 text-lg text-white/70">
        {moment.kind === 'signed'
          ? `+${SIGN_BONUS} ${WORLD.currency.icon}. You grow closer as this concept climbs your review boxes.`
          : `+${EVOLVE_BONUS[moment.stage]} ${WORLD.currency.icon}. That concept reached review box ${stage.box}. That's real retention.`}
      </p>
      <button className="btn btn-sm btn-blue mt-2" onClick={onBinder}>🐾 OPEN THE GUEST BOOK</button>
    </Box>
  )
}

/** The Study Springs after the valley has closed: a calm summary, and the places that stay open. */
function ClosedValley({ save, go }) {
  const { answered, correct, learned } = todaySummary(save)
  const [titles, setTitles] = useState([])
  // chapter text loads on demand, so the first screen stays small
  useEffect(() => {
    let live = true
    import('../data/chapters.glob.js').then((m) => { if (live) setTitles(learned.map((k) => m.conceptTitle(...k.split('/'))).filter((t) => typeof t === 'string' && t)) }).catch(() => {})
    return () => { live = false }
  }, [learned])
  const art = artFor('capybara-sleeping')
  const shown = titles.slice(0, 6)
  return (
    <div className="grid gap-4">
      <Box tone="nes-gold" className="text-center">
        <Title color="#f6c945">🌙 THE VALLEY CLOSES FOR TODAY</Title>
        {art ? <img src={art} alt="A capybara asleep in the warm water" className="mx-auto mt-3 w-64 max-w-full" style={{ imageRendering: 'pixelated' }} /> : <div className="mt-3 text-5xl">😴</div>}
        <p className="prose-study mt-3">{answered} question{answered === 1 ? '' : 's'} today, {correct} right. Nothing is waiting for review, so the capybaras are settling in. Sleep is when this gets saved.</p>
        {learned.length > 0 && (
          <div className="mt-3">
            <p className="term text-xl text-gold">{learned.length} concept{learned.length === 1 ? '' : 's'} you got right today</p>
            {shown.length > 0 && <p className="term text-lg leading-tight text-white/70">{shown.join(' · ')}{titles.length > shown.length ? ` · and ${titles.length - shown.length} more` : ''}</p>}
          </div>
        )}
        <p className="term mt-3 text-lg text-white/60">Practice opens again tomorrow. Missing a day costs nothing; the water will still be warm.</p>
      </Box>
      <Box>
        <Title className="text-[11px]">STILL OPEN</Title>
        <p className="term mt-1 text-lg text-white/60">Reading and looking back never close.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn btn-blue" onClick={() => go('guide')}>📖 THE FIELD GUIDE</button>
          <button className="btn btn-dark" onClick={() => go('journal')}>📓 THE JOURNAL</button>
          <button className="btn btn-dark" onClick={() => go('lodge')}>🛖 THE LODGE</button>
          <button className="btn btn-dark" onClick={() => go('lobby')}>🏡 THE PORCH</button>
        </div>
      </Box>
    </div>
  )
}
