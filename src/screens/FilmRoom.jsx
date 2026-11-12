import { useMemo, useState } from 'react'
import { UNIT_BY_ID } from '../data/units.js'
import { COURSES, COURSE_BY_ID } from '../data/courses.js'
import { conceptTitle } from '../data/chapters.glob.js'
import { WILDCARD_BY_KEY } from '../data/wildcards.js'
import { retryMistake, clearFixedMistakes, mistakePatterns, todayKey, MISTAKE_CAP } from '../lib/engine.js'
import { ALL_CONCEPTS } from '../gen/index.js'
import { frqTemplates } from '../gen/frq/index.js'
import { Box, Title, UnitTag } from '../components/ui.jsx'
import { QuestionCard } from '../components/QuestionCard.jsx'
import * as sfx from '../lib/audio.js'

// Chart colors, validated for the game's dark navy surface (#17302c):
// two categorical slots (correct / missed) and a 5-step single-hue ramp for review boxes.
const C = {
  correct: '#3987e5',
  missed: '#d95926',
  box: ['#184f95', '#256abf', '#3987e5', '#6da7ec', '#9ec5f4'], // box 1 → box 5
  grid: 'rgba(243,234,215,.12)',
  text: '#f3ead7',
  muted: 'rgba(243,234,215,.6)',
}
const DAY = 86400000


export default function FilmRoom({ save, setSave, openStudy, go }) {
  const [view, setView] = useState('progress')
  const open = save.mistakes.filter((m) => !m.fixed).length
  return (
    <div className="grid gap-4">
      <Box>
        <Title color="#4cc9c0">🎞 THE FILM ROOM</Title>
        <p className="term mt-1 text-xl text-white/70">Every team watches the tape. Your progress over time, and every play you got wrong, ready to re-run.</p>
        <div className="mt-3 flex flex-wrap gap-1">
          <button className={`btn btn-sm ${view === 'progress' ? 'btn-gold' : 'btn-dark'}`} onClick={() => setView('progress')}>📊 PROGRESS</button>
          <button className={`btn btn-sm ${view === 'tape' ? 'btn-gold' : 'btn-dark'}`} onClick={() => setView('tape')}>📼 MISTAKE TAPE ({open})</button>
        </div>
      </Box>
      {view === 'progress' ? <Progress save={save} go={go} /> : <Tape save={save} setSave={setSave} openStudy={openStudy} />}
    </div>
  )
}

// ---------------------------------------------------------------------------
// PROGRESS
// ---------------------------------------------------------------------------
function Progress({ save, go }) {
  const [range, setRange] = useState(30)
  const [table, setTable] = useState(false)
  const [now] = useState(() => Date.now())
  const days = useMemo(() => {
    const out = []
    for (let i = range - 1; i >= 0; i--) {
      const k = todayKey(now - i * DAY)
      const r = save.history[k] || { a: 0, c: 0, f: 0 }
      out.push({ k, a: r.a, c: r.c, m: r.a - r.c, f: r.f || 0 })
    }
    return out
  }, [save.history, range, now])
  const tot = days.reduce((s, d) => ({ a: s.a + d.a, c: s.c + d.c, f: s.f + d.f, active: s.active + (d.a || d.f ? 1 : 0) }), { a: 0, c: 0, f: 0, active: 0 })
  const historyStart = Object.keys(save.history).sort()[0]

  return (
    <>
      <div className="flex flex-wrap items-center gap-1">
        {[7, 30, 90].map((r) => <button key={r} className={`btn btn-sm ${range === r ? 'btn-blue' : 'btn-dark'}`} onClick={() => setRange(r)}>LAST {r} DAYS</button>)}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Questions" value={tot.a.toLocaleString()} />
        <Tile label="Accuracy" value={tot.a ? `${Math.round((100 * tot.c) / tot.a)}%` : '—'} />
        <Tile label="Days trained" value={`${tot.active}/${range}`} />
        <Tile label="Red Zone drives" value={tot.f} />
      </div>

      <Box>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Title className="text-[11px]">DAILY REPS</Title>
          <button className="btn btn-sm btn-dark" onClick={() => setTable((t) => !t)}>{table ? '📊 CHART' : '▦ TABLE'}</button>
        </div>
        <Legend items={[['Correct', C.correct], ['Missed', C.missed]]} />
        {table ? <DayTable days={days} /> : <DayBars days={days} />}
        <p className="term mt-2 text-base text-white/50">
          Counts every multiple-choice answer: Camp, bosses, Playbook drills, challenges.{' '}
          {historyStart ? `Tracking since ${historyStart}.` : 'Tracking starts with your next answer; earlier play was not recorded by day.'}
        </p>
      </Box>

      <UnitMastery save={save} />
      <RedZoneCard save={save} go={go} />
    </>
  )
}

function Tile({ label, value }) {
  return (
    <div className="nes p-3">
      <div className="term text-base text-white/60">{label}</div>
      <div className="pixel mt-1 text-sm text-white">{value}</div>
    </div>
  )
}

function Legend({ items, kind = 'rect' }) {
  return (
    <div className="term mt-2 flex flex-wrap gap-x-4 gap-y-1 text-base text-white/70">
      {items.map(([label, color]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <i className="inline-block" style={{ width: kind === 'rect' ? 10 : 14, height: kind === 'rect' ? 10 : 2, background: color, borderRadius: 2 }} />
          {label}
        </span>
      ))}
    </div>
  )
}

const shortDate = (k) => {
  const [, m, d] = k.split('-')
  return `${Number(m)}/${Number(d)}`
}

function DayBars({ days }) {
  const [tip, setTip] = useState(null)
  const max = Math.max(5, ...days.map((d) => d.a))
  const step = max <= 10 ? 5 : max <= 40 ? 10 : max <= 100 ? 25 : 50
  const top = Math.ceil(max / step) * step
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step)
  const H = 150
  const labelEvery = days.length <= 7 ? 1 : days.length <= 30 ? 5 : 15
  return (
    <div className="relative mt-3" onPointerLeave={() => setTip(null)}>
      <div className="relative flex" style={{ height: H }}>
        {/* y axis */}
        <div className="term relative w-8 shrink-0 text-sm text-white/50">
          {ticks.map((t) => <span key={t} className="absolute right-1.5" style={{ bottom: (t / top) * H - 8 }}>{t}</span>)}
        </div>
        <div className="relative flex-1">
          {ticks.map((t) => <div key={t} className="absolute inset-x-0" style={{ bottom: (t / top) * H, height: 1, background: t === 0 ? 'rgba(243,234,215,.35)' : C.grid }} />)}
          <div className="absolute inset-0 flex items-end" style={{ gap: days.length > 40 ? 1 : 2 }}>
            {days.map((d) => {
              const hc = (d.c / top) * H
              const hm = (d.m / top) * H
              const active = tip?.k === d.k
              return (
                <button key={d.k} type="button" className="relative flex h-full min-w-0 flex-1 flex-col justify-end outline-none" aria-label={`${d.k}: ${d.c} correct, ${d.m} missed`}
                  onPointerEnter={() => setTip(d)} onFocus={() => setTip(d)} onBlur={() => setTip(null)}
                  style={{ background: active ? 'rgba(243,234,215,.06)' : 'transparent' }}>
                  {d.m > 0 && <i className="block w-full" style={{ height: Math.max(2, hm), background: C.missed, borderRadius: '4px 4px 0 0', marginBottom: d.c > 0 ? 2 : 0, filter: active ? 'brightness(1.2)' : '' }} />}
                  {d.c > 0 && <i className="block w-full" style={{ height: Math.max(2, hc - (d.m > 0 ? 2 : 0)), background: C.correct, borderRadius: d.m > 0 ? 0 : '4px 4px 0 0', filter: active ? 'brightness(1.2)' : '' }} />}
                </button>
              )
            })}
          </div>
          {tip && (
            <div className="term pointer-events-none absolute z-10 bg-ink px-2 py-1 text-base leading-tight" style={{ boxShadow: '0 0 0 2px #f3ead7', left: `${Math.min(70, Math.max(0, (100 * days.findIndex((d) => d.k === tip.k)) / days.length - 10))}%`, top: 0 }}>
              <div className="text-white/60">{tip.k}</div>
              <div><b className="text-white">{tip.c}</b> <span className="text-white/60"><i className="mr-1 inline-block align-middle" style={{ width: 12, height: 2, background: C.correct }} />correct</span></div>
              <div><b className="text-white">{tip.m}</b> <span className="text-white/60"><i className="mr-1 inline-block align-middle" style={{ width: 12, height: 2, background: C.missed }} />missed</span></div>
              {tip.a > 0 && <div className="text-white/60">{Math.round((100 * tip.c) / tip.a)}% accuracy</div>}
              {tip.f > 0 && <div className="text-white/60">{tip.f} Red Zone drive{tip.f > 1 ? 's' : ''}</div>}
            </div>
          )}
        </div>
      </div>
      {/* x axis */}
      <div className="term ml-8 flex text-sm text-white/50" style={{ gap: days.length > 40 ? 1 : 2 }}>
        {days.map((d, i) => <span key={d.k} className="min-w-0 flex-1 overflow-visible whitespace-nowrap">{(days.length - 1 - i) % labelEvery === 0 ? shortDate(d.k) : ''}</span>)}
      </div>
    </div>
  )
}

function DayTable({ days }) {
  const rows = days.filter((d) => d.a || d.f).reverse()
  if (!rows.length) return <p className="term mt-3 text-lg text-white/50">No answers in this range yet.</p>
  return (
    <div className="mt-3 max-h-72 overflow-y-auto">
      <table className="term w-full text-left text-lg">
        <thead className="text-white/60"><tr><th className="pr-3 font-normal">Date</th><th className="pr-3 text-right font-normal">Correct</th><th className="pr-3 text-right font-normal">Missed</th><th className="pr-3 text-right font-normal">Accuracy</th><th className="text-right font-normal">Red Zone</th></tr></thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.k} className="border-t border-white/10">
              <td className="pr-3">{d.k}</td><td className="pr-3 text-right">{d.c}</td><td className="pr-3 text-right">{d.m}</td>
              <td className="pr-3 text-right">{d.a ? `${Math.round((100 * d.c) / d.a)}%` : '—'}</td><td className="text-right">{d.f || ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function UnitMastery({ save }) {
  const [tip, setTip] = useState(null)
  const row = (u) => {
    const st = save.unitStats[u.id] || { correct: 0, attempts: 0 }
    const keys = ALL_CONCEPTS.filter((k) => k.startsWith(`${u.id}/`))
    const boxes = [0, 0, 0, 0, 0]
    for (const k of keys) { const b = save.concepts[k]?.box; if (b) boxes[b - 1]++ }
    const started = boxes.reduce((s, x) => s + x, 0)
    return { u, acc: st.attempts ? st.correct / st.attempts : null, attempts: st.attempts, boxes, total: keys.length, unstarted: keys.length - started }
  }
  return (
    <Box>
      <Title className="text-[11px]">UNIT BY UNIT</Title>
      <p className="term mt-1 text-lg text-white/60">Left: accuracy on every answer in the unit. Right: where each of the unit’s concepts sits in your review boxes (box 5 = held for 16 days).</p>
      <Legend items={[...C.box.map((c, i) => [`Box ${i + 1}`, c]), ['Not started', 'rgba(243,234,215,.15)']]} />
      {COURSES.map((course) => (
      <div key={course.id} className="mt-3 grid gap-2" onPointerLeave={() => setTip(null)}>
        {COURSES.length > 1 && <div className="pixel text-[9px]" style={{ color: course.color }}>{course.name.toUpperCase()}</div>}
        {course.units.map(row).map(({ u, acc, attempts, boxes, total, unstarted }) => (
          <div key={u.id} className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 gap-y-1 sm:grid-cols-[5.5rem_1fr_1fr]">
            <div className="truncate leading-tight" title={u.name}><UnitTag unitId={u.id} className="pixel text-[8px]" /></div>
            <div className="flex items-center gap-2" title={`${u.name}: ${attempts} answered`}>
              <div className="relative h-3 flex-1" style={{ background: C.grid }}>
                {acc != null && <i className="absolute inset-y-0 left-0 block" style={{ width: `${acc * 100}%`, background: C.correct, borderRadius: '0 4px 4px 0' }} />}
              </div>
              <span className="term w-12 text-right text-lg text-white">{acc == null ? '—' : `${Math.round(acc * 100)}%`}</span>
            </div>
            <div className="col-span-2 flex h-3 sm:col-span-1" style={{ gap: 2 }}>
              {boxes.map((n, i) => n > 0 && (
                <button key={i} type="button" className="h-full outline-none" style={{ flexGrow: n, background: C.box[i], borderRadius: 2, outline: tip === `${u.id}${i}` ? '2px solid #f3ead7' : 'none' }}
                  onPointerEnter={() => setTip(`${u.id}${i}`)} onFocus={() => setTip(`${u.id}${i}`)} title={`Box ${i + 1}: ${n} concept${n > 1 ? 's' : ''}`} aria-label={`${u.name}, box ${i + 1}: ${n} concepts`} />
              ))}
              {unstarted > 0 && <i className="block h-full" style={{ flexGrow: unstarted, background: 'rgba(243,234,215,.15)', borderRadius: 2 }} title={`${unstarted} of ${total} not started`} />}
            </div>
          </div>
        ))}
      </div>
      ))}
    </Box>
  )
}

function RedZoneCard({ save, go }) {
  const f = save.frq
  const templates = frqTemplates()
  if (!templates.length) return null // no registered course has written-answer questions
  return (
    <Box>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Title color="#e8604c" className="text-[11px]">🚩 RED ZONE RUSH</Title>
        <button className="btn btn-sm btn-red" onClick={() => go('redzone')}>RUN A DRIVE ▸</button>
      </div>
      {f.runs ? (
        <>
          <p className="term mt-2 text-xl">{f.runs} drive{f.runs > 1 ? 's' : ''} · {Math.round((100 * f.earned) / Math.max(1, f.possible))}% of rubric points earned (self-scored)</p>
          <div className="mt-2 grid gap-1">
            {templates.map((t) => (
              <div key={t.id} className="term flex items-center gap-2 text-lg">
                <span className="w-16 shrink-0 truncate text-white/50">{COURSE_BY_ID[t.courseId]?.shortLabel.toUpperCase()}</span>
                <span className="min-w-0 flex-1 truncate">{t.title}</span>
                <span className={f.best[t.id] >= 0.8 ? 'text-gold' : 'text-white/60'}>{f.best[t.id] != null ? `best ${Math.round(f.best[t.id] * 100)}%` : 'not run'}</span>
              </div>
            ))}
          </div>
        </>
      ) : <p className="term mt-2 text-xl text-white/60">No free-response drives yet. Each one is a multi-part question scored against a rubric.</p>}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// MISTAKE TAPE
// ---------------------------------------------------------------------------
function Tape({ save, setSave, openStudy }) {
  const [filter, setFilter] = useState('open')
  const [replay, setReplay] = useState(null) // { id, n }: the taped play being re-run (n remounts the card per attempt)
  const list = save.mistakes.filter((m) => (filter === 'all' ? true : filter === 'open' ? !m.fixed : m.fixed))
  const patterns = mistakePatterns(save.mistakes).slice(0, 5)
  const fixedN = save.mistakes.filter((m) => m.fixed).length
  const current = replay && save.mistakes.find((m) => m.id === replay.id)

  if (!save.mistakes.length) {
    return <Box><p className="term text-xl text-white/70">The tape is empty. Every multiple-choice question you miss lands here (the last {MISTAKE_CAP}), with the answer you picked, so you can re-run it later.</p></Box>
  }

  return (
    <>
      {patterns.length > 0 && (
        <Box tone="nes-red">
          <Title color="#e8604c" className="text-[11px]">YOUR MOST-MISSED CONCEPTS</Title>
          <div className="mt-2 grid gap-2">
            {patterns.map((p) => {
              const [unitId, concept] = p.key.split('/')
              const u = UNIT_BY_ID[unitId]
              return (
                <div key={p.key} className="flex flex-wrap items-center gap-2 bg-ink px-3 py-2" style={{ boxShadow: '0 0 0 2px rgba(243,234,215,.2)' }}>
                  <UnitTag unitId={u.id} className="pixel text-[8px]" />
                  <span className="term min-w-0 flex-1 text-xl">{conceptTitle(unitId, concept)}{WILDCARD_BY_KEY[p.key] && <span className="text-white/40"> · {WILDCARD_BY_KEY[p.key].name}</span>}</span>
                  <span className="term text-lg text-white/60">{p.misses} miss{p.misses > 1 ? 'es' : ''}{p.open ? ` · ${p.open} open` : ''}</span>
                  <button className="btn btn-sm btn-blue" onClick={() => openStudy(unitId, concept)}>📖 STUDY</button>
                </div>
              )
            })}
          </div>
        </Box>
      )}

      {current && (
        <div>
          <QuestionCard key={`${current.id}-${replay.n}`} q={current}
            onAnswer={(correct, picked) => { if (correct) sfx.playHit(); else sfx.playMiss(); setSave((s) => retryMistake(s, current.id, correct, picked, Date.now())) }}
            onNext={() => setReplay(null)} nextLabel="BACK TO THE TAPE" onStudy={openStudy} />
        </div>
      )}

      <Box>
        <div className="flex flex-wrap items-center gap-1">
          {[['open', `Open (${save.mistakes.length - fixedN})`], ['fixed', `Fixed (${fixedN})`], ['all', 'All']].map(([id, label]) => (
            <button key={id} className={`btn btn-sm ${filter === id ? 'btn-blue' : 'btn-dark'}`} onClick={() => setFilter(id)}>{label}</button>
          ))}
          {fixedN > 0 && <button className="btn btn-sm btn-dark ml-auto" onClick={() => setSave(clearFixedMistakes)}>CLEAR FIXED</button>}
        </div>
        <div className="mt-3 grid gap-2">
          {list.length === 0 && <p className="term text-lg text-white/50">{filter === 'open' ? 'Nothing open. Every taped play has been re-run correctly.' : 'Nothing here yet.'}</p>}
          {list.map((m) => {
            const u = UNIT_BY_ID[m.unitId]
            const picked = m.choices.find((c) => c.id === m.picked)
            return (
              <div key={m.id} className="bg-ink px-3 py-2" style={{ boxShadow: `0 0 0 2px ${m.fixed ? '#8fd45a' : 'rgba(243,234,215,.25)'}` }}>
                <div className="flex flex-wrap items-center gap-2">
                  <UnitTag unitId={u.id} className="pixel text-[8px]" />
                  {m.concept && <span className="term text-base text-white/50">{conceptTitle(m.unitId, m.concept)}</span>}
                  <span className="term ml-auto text-base text-white/40">{new Date(m.at).toLocaleDateString()} · {m.misses > 1 ? `missed ${m.misses}×` : 'missed once'}</span>
                </div>
                <p className="prose-study mt-1 line-clamp-2 text-white/90">{m.prompt}</p>
                {picked && <p className="term mt-1 text-lg text-white/60">You picked: <span className="text-rust">{picked.text}</span></p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.fixed ? <span className="pixel text-[9px] text-moss">✓ FIXED</span> : null}
                  <button className="btn btn-sm btn-gold" onClick={() => { sfx.playClick(); setReplay((r) => ({ id: m.id, n: (r?.n || 0) + 1 })); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>▶ RE-RUN THE PLAY</button>
                  {m.concept && <button className="btn btn-sm btn-dark" onClick={() => openStudy(m.unitId, m.concept)}>📖 STUDY</button>}
                </div>
              </div>
            )
          })}
        </div>
      </Box>
      <p className="term text-center text-base text-white/40">Re-running a play does not move its review box; Camp reps do.</p>
    </>
  )
}
