import { useEffect, useState } from 'react'
import { UNITS, UNIT_BY_ID } from '../data/units.js'
import { UNIT_THEME, PALACE, VOICE } from '../data/theme.js'
import { nextQuestion, bankSize } from '../gen/index.js'
import { campAnswer, bumpDaily } from '../lib/engine.js'
import { Box, Title, BossSprite } from '../components/ui.jsx'
import { QuestionCard } from '../components/QuestionCard.jsx'
import * as sfx from '../lib/audio.js'

const chapters = Object.fromEntries(Object.values(import.meta.glob('../data/playbook/*.js', { eager: true })).map((m) => [m.default.unitId, m.default]))

const BOX_LABEL = ['', 'NEW/MISSED', 'LEARNING', 'FAMILIAR', 'SOLID', 'LOCKED IN']
const BOX_COLOR = ['', '#e63946', '#ff9f1c', '#ffd23f', '#00a3e0', '#69be28']

export default function Playbook({ save, setSave, seen, study }) {
  const [unitId, setUnitId] = useState(study?.unitId || null)
  const [view, setView] = useState(study ? 'unit' : 'index') // index | unit | palace | methods
  const [focus, setFocus] = useState(study?.concept || null)
  const [drill, setDrill] = useState(null) // { concept, q }

  useEffect(() => {
    if (focus) setTimeout(() => document.getElementById(`c-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }, [focus, unitId])

  const startDrill = (concept) => {
    sfx.playClick()
    setDrill({ concept, q: nextQuestion(unitId, { seen, concept }) })
    const key = `${unitId}/${concept}`
    setSave((s) => {
      const drilled = s.daily.drilled || []
      if (drilled.includes(key)) return s
      return bumpDaily({ ...s, daily: { ...s.daily, drilled: [...drilled, key] } }, 'drills')
    })
  }

  if (view === 'palace') return <PalaceWalk back={() => setView('index')} open={(id) => { setUnitId(id); setView('unit'); setFocus(null) }} />
  if (view === 'methods') return <Methods back={() => setView('index')} />

  if (view === 'unit' && unitId) {
    const ch = chapters[unitId]
    const unit = UNIT_BY_ID[unitId]
    const t = UNIT_THEME[unitId]
    const locus = PALACE.route.find((r) => r.unitId === unitId)
    return (
      <div className="grid gap-4">
        <div className="flex flex-wrap gap-1">
          <button className="btn btn-sm btn-dark" onClick={() => { setView('index'); setDrill(null) }}>◂ ALL UNITS</button>
          <button className="btn btn-sm btn-dark" onClick={() => setView('palace')}>🏟 PALACE WALK</button>
        </div>
        <Box>
          <div className="flex items-center gap-3">
            <BossSprite unitId={unitId} scale={3} />
            <div className="min-w-0 flex-1">
              <div className="pixel text-[9px] text-white/50">{unit.subject === 'stats' ? 'AP STATS' : 'AP BIO'} · UNIT {unit.num} · EXAM WEIGHT {unit.range}</div>
              <Title color={unit.color}>{unit.name.toUpperCase()}</Title>
              <div className="term text-lg text-white/50">{bankSize(unitId).toLocaleString()} distinct questions in this unit</div>
            </div>
          </div>
          {ch ? <p className="prose-study mt-3 italic">{ch.hook}</p> : <p className="prose-study mt-3 text-white/60">This chapter is still being written.</p>}
          {ch && <p className="prose-study mt-2"><b>Big idea:</b> {ch.bigIdea}</p>}
        </Box>

        <div className="grid gap-4 sm:grid-cols-2">
          <Lens title="🏈 THE HAWKS LENS" color="#69be28" text={t.hawkLens} breaks={t.hawkBreaks} />
          <Lens title="🎰 THE CASINO LENS" color="#ffd23f" text={t.casinoLens} breaks={t.casinoBreaks} />
        </div>

        {locus && (
          <Box tone="nes-rarity-rare">
            <Title color="#00a3e0">🏟 PALACE LOCUS: {locus.locus.toUpperCase()}</Title>
            <p className="term mt-1 text-lg text-white/60">{locus.walk}</p>
            <p className="prose-study mt-2">{locus.image}</p>
          </Box>
        )}

        {ch?.concepts.map((c) => {
          const m = save.concepts[`${unitId}/${c.id}`]
          return (
            <div key={c.id} id={`c-${c.id}`} className={`nes p-4 ${focus === c.id ? 'nes-gold' : ''}`}>
              <div className="flex flex-wrap items-center gap-2">
                <Title color="#eef3f7" className="flex-1">{c.title}</Title>
                {m && <span className="pixel px-1.5 py-0.5 text-[8px]" style={{ background: BOX_COLOR[m.box], color: '#05070f' }}>{BOX_LABEL[m.box]} · {m.correct}/{m.attempts}</span>}
              </div>
              <p className="prose-study mt-2">{c.core}</p>
              {c.keyTerms?.length > 0 && (
                <dl className="mt-3 grid gap-1">
                  {c.keyTerms.map(([term, def]) => <div key={term} className="prose-study"><b className="text-gold">{term}:</b> {def}</div>)}
                </dl>
              )}
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Analogy icon="🎰" label="READ IT LIKE A PAYTABLE" a={c.casino} color="#ffd23f" />
                <Analogy icon="🏈" label="HAWKS FILM ROOM" a={c.hawks} color="#69be28" />
              </div>
              {c.table && (
                <div className="mt-3 overflow-x-auto bg-ink p-2" style={{ boxShadow: '0 0 0 3px #ffd23f' }}>
                  <div className="pixel mb-1 text-[9px] text-gold">📜 {c.table.caption}</div>
                  <table className="paytable">
                    <thead><tr>{c.table.cols.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                    <tbody>{c.table.rows.map((r, i) => <tr key={i}>{r.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              )}
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="bg-ink p-3" style={{ boxShadow: '0 0 0 2px #b45cff' }}>
                  <div className="pixel text-[9px] text-violet">🧠 MNEMONIC</div>
                  <p className="prose-study mt-1">{c.mnemonic}</p>
                </div>
                <div className="bg-ink p-3" style={{ boxShadow: '0 0 0 2px #00a3e0' }}>
                  <div className="pixel text-[9px] text-sea">🏟 PALACE IMAGE @ {locus?.locus}</div>
                  <p className="prose-study mt-1">{c.palace}</p>
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="pixel text-[9px] text-hawk">▶ RUN THE PLAY (APPLY)</div>
                  <ol className="prose-study mt-1 list-decimal pl-5">{c.apply.map((s, i) => <li key={i}>{s}</li>)}</ol>
                </div>
                {c.traps?.length > 0 && (
                  <div>
                    <div className="pixel text-[9px] text-blood">⚠ TRAP PLAYS</div>
                    <ul className="prose-study mt-1 list-disc pl-5">{c.traps.map((s, i) => <li key={i}>{s}</li>)}</ul>
                  </div>
                )}
              </div>
              <button className="btn btn-sm mt-3" onClick={() => startDrill(c.id)}>🏈 DRILL THIS CONCEPT</button>
              {drill?.concept === c.id && drill.q && (
                <div className="mt-3">
                  <QuestionCard
                    key={drill.q.key}
                    q={drill.q}
                    onAnswer={(correct, picked) => { setSave((s) => campAnswer(s, drill.q, correct, Date.now(), { picked }).save); if (correct) sfx.playHit(); else sfx.playMiss() }}
                    onNext={() => setDrill({ concept: c.id, q: nextQuestion(unitId, { seen, concept: c.id }) })}
                  />
                </div>
              )}
            </div>
          )
        })}

        {ch?.strategy && (
          <Box tone="nes-green">
            <Title color="#69be28">GAME PLAN FOR THIS UNIT</Title>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="pixel text-[9px] text-violet">🧠 MEMORIZE</div>
                <ul className="prose-study mt-1 list-disc pl-5">{ch.strategy.memorize.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </div>
              <div>
                <div className="pixel text-[9px] text-gold">▶ APPLY</div>
                <ul className="prose-study mt-1 list-disc pl-5">{ch.strategy.apply.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </div>
            </div>
          </Box>
        )}
      </div>
    )
  }

  // ---- index ----
  return (
    <div className="grid gap-4">
      <Box>
        <Title>📖 THE PLAYBOOK</Title>
        <p className="prose-study mt-1">Each unit has its concepts, broken down three ways: plain explanation, a casino paytable reading, and Seahawks film. Every chapter also gives you a mnemonic, a memory-palace image, steps to run the play, and the traps to watch for.</p>
        <div className="mt-3 flex flex-wrap gap-1">
          <button className="btn btn-blue" onClick={() => setView('palace')}>🏟 WALK THE MEMORY PALACE</button>
          <button className="btn btn-dark" onClick={() => setView('methods')}>🧠 HOW TO STUDY (METHODS)</button>
        </div>
      </Box>
      {['stats', 'bio'].map((subj) => (
        <div key={subj}>
          <Title color={subj === 'stats' ? '#00a3e0' : '#69be28'} className="mb-2">{subj === 'stats' ? 'AP STATISTICS' : 'AP BIOLOGY'}</Title>
          <div className="grid gap-2 sm:grid-cols-2">
            {UNITS.filter((u) => u.subject === subj).map((u) => {
              const ch = chapters[u.id]
              const keys = Object.keys(save.concepts).filter((k) => k.startsWith(`${u.id}/`))
              const locked = keys.filter((k) => save.concepts[k].box >= 4).length
              return (
                <button key={u.id} className="nes flex items-center gap-3 p-3 text-left hover:brightness-125" onClick={() => { setUnitId(u.id); setView('unit'); setFocus(null) }}>
                  <BossSprite unitId={u.id} scale={2} />
                  <div className="min-w-0 flex-1">
                    <div className="pixel text-[9px] leading-snug" style={{ color: u.color }}>U{u.num}: {u.name}</div>
                    <div className="term text-lg text-white/60">{ch ? `${ch.concepts.length} concepts` : 'coming soon'} · mastered {locked}/{ch?.concepts.length || 0}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function Lens({ title, color, text, breaks }) {
  return (
    <div className="nes p-3">
      <div className="pixel text-[9px]" style={{ color }}>{title}</div>
      <p className="prose-study mt-1">{text}</p>
      {breaks && <p className="prose-study mt-2 text-sm text-white/60"><b className="text-blood">Where it breaks:</b> {breaks}</p>}
    </div>
  )
}

function Analogy({ icon, label, a, color }) {
  if (!a) return null
  return (
    <div className="bg-ink p-3" style={{ boxShadow: `0 0 0 2px ${color}` }}>
      <div className="pixel text-[9px]" style={{ color }}>{icon} {label}</div>
      <p className="prose-study mt-1">{a.analogy}</p>
      <p className="prose-study mt-2 text-sm text-white/60"><b className="text-blood">Where it breaks:</b> {a.breaks.replace(/^Breaks:\s*/i, '')}</p>
    </div>
  )
}

function PalaceWalk({ back, open }) {
  const [step, setStep] = useState(0)
  const [hide, setHide] = useState(false)
  const r = PALACE.route[step]
  const unit = UNIT_BY_ID[r.unitId]
  return (
    <div className="grid gap-4">
      <button className="btn btn-sm btn-dark w-fit" onClick={back}>◂ PLAYBOOK</button>
      <Box tone="nes-rarity-rare">
        <Title color="#00a3e0">🏟 MEMORY PALACE: {PALACE.venue.toUpperCase()}</Title>
        <p className="prose-study mt-2">{PALACE.intro}</p>
        <p className="term mt-2 text-lg text-white/60">How to use it: walk the 13 stops in order. At each stop, cover the image and try to recall it, and every unit idea it encodes, before revealing it. Recall first, then check. That retrieval is what makes it stick.</p>
      </Box>
      <Box>
        <div className="flex items-center gap-3">
          <BossSprite unitId={r.unitId} scale={4} />
          <div>
            <div className="pixel text-[9px] text-white/50">STOP {step + 1} / {PALACE.route.length}</div>
            <Title color={unit.color}>{r.locus.toUpperCase()}</Title>
            <div className="term text-lg text-white/60">{unit.subject === 'stats' ? 'Stats' : 'Bio'} U{unit.num}: {unit.name}</div>
          </div>
        </div>
        <p className="term mt-3 text-xl text-white/70">🚶 {r.walk}</p>
        {hide ? (
          <button className="btn btn-gold mt-3" onClick={() => setHide(false)}>👁 REVEAL THE IMAGE</button>
        ) : (
          <p className="prose-study mt-3 text-[17px]">{r.image}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-1">
          <button className="btn btn-sm btn-dark" disabled={step === 0} onClick={() => { setStep(step - 1); sfx.playClick() }}>◂ PREV STOP</button>
          <button className="btn btn-sm" disabled={step === PALACE.route.length - 1} onClick={() => { setStep(step + 1); sfx.playClick() }}>NEXT STOP ▸</button>
          <button className={`btn btn-sm ${hide ? 'btn-gold' : 'btn-dark'}`} onClick={() => setHide(!hide)}>🙈 RECALL MODE {hide ? 'ON' : 'OFF'}</button>
          <button className="btn btn-sm btn-blue" onClick={() => open(r.unitId)}>OPEN CHAPTER ▸</button>
        </div>
      </Box>
      <div className="flex flex-wrap gap-1">
        {PALACE.route.map((x, i) => (
          <button key={x.unitId} className={`btn btn-sm ${i === step ? 'btn-gold' : 'btn-dark'}`} onClick={() => setStep(i)}>{i + 1}</button>
        ))}
      </div>
    </div>
  )
}

function Methods({ back }) {
  const methods = [
    ['🏟 Method of Loci (Memory Palace)', 'Attach each idea to a place on a route you know cold. Here that route is Lumen Field, gate to roof. Make each image absurd, physical and loud: you remember a 12-foot foam finger made of p-hats better than a definition. Walk the route in order, recall first, then check.'],
    ['🔁 Spaced Repetition', 'Review just before you would forget. The app’s Leitner boxes do this for you: a miss resets a concept to box 1 (today), and each hit pushes it out to 1, 3, 7, then 16 days. Clear “Due reviews” in Training Camp daily.'],
    ['🧪 Retrieval Practice', 'Testing yourself beats rereading. Every rep in Camp is retrieval practice. When you miss, read the explanation, then hit “Study this play”, then drill that concept until you land 3 in a row.'],
    ['🔀 Interleaving', 'Mix units instead of blocking them. The exam does. Exam-weighted mode interleaves automatically, so you practice choosing the right tool, not just using it.'],
    ['🧠 Mnemonics & Chunking', 'Turn lists into acronyms or chants (each chapter has one), and chunk long processes into 3–5 stages. Say them out loud: speaking is an extra retrieval channel.'],
    ['✍ Elaboration (“Why?”)', 'For every fact ask “why is this true?” and “how is it different from its look-alike?” The “where it breaks” lines under each analogy exist for this: knowing where a model fails is a deeper understanding than the model itself.'],
    ['🏈 Application: run the play', 'On FRQs: identify the procedure, check its conditions, compute, then interpret in context. Each concept card has its own “Run the play” steps. Practice those steps until they’re automatic, like a two-minute drill.'],
  ]
  return (
    <div className="grid gap-4">
      <button className="btn btn-sm btn-dark w-fit" onClick={back}>◂ PLAYBOOK</button>
      {methods.map(([t, d]) => (
        <Box key={t}><Title color="#ffd23f">{t}</Title><p className="prose-study mt-2">{d}</p></Box>
      ))}
      <Box tone="nes-green">
        <Title color="#69be28">COACH’S TIPS</Title>
        <ul className="prose-study mt-2 list-disc pl-5">{VOICE.studyTips.map((s) => <li key={s}>{s}</li>)}</ul>
      </Box>
    </div>
  )
}
