import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { UNITS, UNIT_BY_ID } from '../data/units.js'
import { WORLD, VOICE } from '../data/theme.js'
import { nextQuestion, ALL_CONCEPTS } from '../gen/index.js'
import { campAnswer, pickUnit, dueConcepts, FEVER_AT, HERO_BY_ID, canEncounter, signWildcard, evolutions, ENCOUNTER_P, SIGN_STREAK, SIGN_BONUS, EVOLVE_BONUS } from '../lib/engine.js'
import { WILDCARD_BY_KEY, WILDCARD_STAGES } from '../data/wildcards.js'
import { Box, Title, HeroSprite, Floaters, CritterSprite } from '../components/ui.jsx'
import { useFloaters } from '../components/ui-kit.js'
import { QuestionCard } from '../components/QuestionCard.jsx'
import * as sfx from '../lib/audio.js'

const GOLDEN_P = 0.04

export default function Camp({ save, setSave, seen, openStudy, setLocked, go }) {
  const [mode, setMode] = useState('auto') // auto | due | unitId
  const [q, setQ] = useState(null)
  const [golden, setGolden] = useState(false)
  const [floaters, pushFloat] = useFloaters()
  const [banner, setBanner] = useState(null)
  const [encounter, setEncounter] = useState(null) // { key, got } while a wild Wildcard is on the field
  const [moment, setMoment] = useState(null) // { kind: 'signed' | 'evolved', key, stage } celebration card

  // no tab-hopping mid-encounter (it would silently drop the Wildcard)
  useEffect(() => { setLocked(!!encounter); return () => setLocked(false) }, [encounter, setLocked])
  const set = (k, v) => setSave((s) => ({ ...s, settings: { ...s.settings, [k]: v } }))
  const due = dueConcepts(save)
  // concepts never answered yet, limited to the current subject filter
  const fresh = ALL_CONCEPTS.filter((k) => !save.concepts[k] && (save.settings.subject === 'both' || k.startsWith(save.settings.subject)))

  const draw = (m = mode, enc = encounter) => {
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
    setQ(nextQuestion(unitId, { seen, concept }))
    setGolden(Math.random() < GOLDEN_P)
    setBanner(null)
    setMoment(null)
  }

  const onAnswer = (correct, picked) => {
    const now = Date.now()
    let { save: s, gain } = campAnswer(save, q, correct, now, { golden, picked })
    // ---- Wildcards: evolve, sign, or scout ----
    const evo = evolutions(save, s)
    let enc = encounter
    if (enc) {
      if (correct && `${q.unitId}/${q.concept}` === enc.key) {
        enc = { ...enc, got: enc.got + 1 }
        if (enc.got >= SIGN_STREAK) {
          s = signWildcard(s, enc.key, now)
          setTimeout(() => { sfx.playVictory(); setMoment({ kind: 'signed', key: enc.key, stage: s.wildcards.signed[enc.key].stage }) }, 250)
          confetti({ particleCount: 120, spread: 100, colors: ['#b45cff', '#ffd23f', '#fff'], shapes: ['square'], zIndex: 9999 })
          enc = null
        }
      } else if (!correct) {
        setTimeout(() => setBanner(`${WILDCARD_BY_KEY[enc.key].name.toUpperCase()} SLIPPED BACK INTO THE CROWD. Get its questions right to scout it again.`), 300)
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
      pushFloat(`+${gain.chips} ${WORLD.currency.icon}`, '#ffd23f', '20%')
      setTimeout(() => pushFloat(`+${gain.xp} XP`, '#00a3e0', '35%'), 150)
      if (gain.streak === FEVER_AT) { sfx.playFever(); setBanner(VOICE.streak[Math.floor(Math.random() * VOICE.streak.length)]) }
      if (gain.fever) confetti({ particleCount: 30, spread: 50, shapes: ['square'], origin: { y: 0.5 }, zIndex: 9999 })
      if (golden) confetti({ particleCount: 160, spread: 120, colors: ['#ffd23f', '#fff'], shapes: ['square'], zIndex: 9999 })
    } else {
      sfx.playMiss()
    }
    if (gain.levelUps) {
      setTimeout(() => { sfx.playVictory(); setBanner(`LEVEL UP! ${HERO_BY_ID[s.activeHero].name} is now LV ${s.heroes[s.activeHero].level}`) }, 300)
    }
  }

  const streak = save.combo.streak
  const fever = streak >= FEVER_AT

  return (
    <div className="grid gap-4">
      {fever && <div className="fever-bg pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-violet/20 via-transparent to-gold/15" />}
      <Box className="relative z-10">
        <div className="flex flex-wrap items-center gap-3">
          <HeroSprite heroId={save.activeHero} scale={4} attacking={!!q && fever} className="bob" />
          <div className="min-w-0 flex-1">
            <Title color="#69be28">{WORLD.trainingName.toUpperCase()}</Title>
            <div className="term text-xl text-white/70">Every correct rep earns {WORLD.currency.icon}10 + 25 hero XP. Hit {FEVER_AT} in a row for <span className="text-gold">FEVER ×2</span>.</div>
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
          {['both', 'stats', 'bio'].map((s) => (
            <button key={s} className={`btn btn-sm ${save.settings.subject === s ? 'btn-blue' : 'btn-dark'}`} onClick={() => set('subject', s)}>{s === 'both' ? 'Stats+Bio' : s === 'stats' ? 'Stats' : 'Bio'}</button>
          ))}
        </div>
        <select className="term mt-2 w-full bg-ink px-2 py-1 text-lg" style={{ boxShadow: '0 0 0 3px #eef3f7' }} value={UNIT_BY_ID[mode] ? mode : ''} onChange={(e) => { const m = e.target.value || 'auto'; setMode(m); draw(m) }}>
          <option value="">Or lock one unit…</option>
          {UNITS.map((u) => <option key={u.id} value={u.id}>{u.subject === 'stats' ? 'Stats' : 'Bio'} U{u.num}: {u.name}</option>)}
        </select>
      </Box>

      {banner && <div className="pixel pop text-center text-sm text-gold" style={{ textShadow: '3px 3px 0 #05070f' }}>{banner}</div>}

      {moment && <Moment moment={moment} onBinder={() => go('binder')} />}

      {encounter && (
        <Box tone="nes-rarity-epic" className="pop relative z-10">
          <div className="flex flex-wrap items-center gap-4">
            <CritterSprite wkey={encounter.key} stage={1} scale={5} className="bob" />
            <div className="min-w-0 flex-1">
              <div className="pixel text-[10px] text-violet">A WILD WILDCARD WANDERED ONTO THE FIELD!</div>
              <Title className="mt-1">{WILDCARD_BY_KEY[encounter.key].name.toUpperCase()}</Title>
              <p className="prose-study mt-1 text-white/80">{WILDCARD_BY_KEY[encounter.key].blurb}</p>
              <div className="term mt-2 text-xl">
                SIGN IT: answer {SIGN_STREAK} of its questions in a row.{' '}
                {Array.from({ length: SIGN_STREAK }, (_, i) => <span key={i} className={i < encounter.got ? 'text-gold' : 'text-white/30'}>{i < encounter.got ? '◆' : '◇'}</span>)}
                <span className="text-white/50"> · a miss and it slips away · +{SIGN_BONUS} {WORLD.currency.icon} when signed</span>
              </div>
            </div>
            <button className="btn btn-sm btn-dark" onClick={() => { setEncounter(null); draw(mode, null) }}>LET IT GO</button>
          </div>
        </Box>
      )}

      <div className="relative z-10">
        <Floaters items={floaters} />
        {q ? (
          <QuestionCard key={q.id + q.key} q={q} golden={golden} onAnswer={onAnswer} onNext={() => draw()} onStudy={openStudy} nextLabel={encounter ? `▶ ${WILDCARD_BY_KEY[encounter.key].name.toUpperCase()} QUESTION` : undefined} />
        ) : (
          <Box className="text-center">
            <button className="btn btn-lg btn-gold" onClick={() => { sfx.unlockAudio(); draw() }}>▶ START REPS</button>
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
      <div className="pixel text-[10px] text-gold">{moment.kind === 'signed' ? '✍ SIGNED!' : '✨ EVOLVED!'}</div>
      <div className="mt-2 flex items-end justify-center gap-3">
        {moment.kind === 'evolved' && moment.stage > 1 && <><CritterSprite wkey={moment.key} stage={moment.stage - 1} scale={3} className="opacity-50" /><span className="pixel text-xs text-white/50">▸</span></>}
        <CritterSprite wkey={moment.key} stage={moment.stage} scale={6} className="bob" />
      </div>
      <Title className="mt-2">{card.name.toUpperCase()} · {stage.label}</Title>
      <p className="term mt-1 text-lg text-white/70">
        {moment.kind === 'signed'
          ? `+${SIGN_BONUS} ${WORLD.currency.icon}. It evolves as this concept climbs your review boxes.`
          : `+${EVOLVE_BONUS[moment.stage]} ${WORLD.currency.icon}. That concept reached review box ${stage.box}. That's real retention.`}
      </p>
      <button className="btn btn-sm btn-blue mt-2" onClick={onBinder}>🃏 OPEN THE BINDER</button>
    </Box>
  )
}
