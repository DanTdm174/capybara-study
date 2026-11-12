import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { UNIT_BY_ID } from '../data/units.js'
import { WORLD } from '../data/theme.js'
import { FRQ_TEMPLATES, makeFrq, gradeCheck, frqPossible } from '../gen/frq/index.js'
import { frqFinish, driveResult, FRQ_POINT_CHIPS, FRQ_BONUS, FRQ_CLOCK_BONUS } from '../lib/engine.js'
import { Box, Title } from '../components/ui.jsx'
import * as sfx from '../lib/audio.js'

const LETTERS = 'abcdefgh'
const fmtClock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function RedZone({ save, setSave, setLocked, openStudy }) {
  const [subject, setSubject] = useState(save.settings.subject === 'both' ? 'both' : save.settings.subject)
  const [drive, setDrive] = useState(null) // { q, start, answers, checks, submittedAt, marks, result }

  useEffect(() => { setLocked(!!drive && !drive.result); return () => setLocked(false) }, [drive, setLocked])

  const start = (templateId) => {
    sfx.unlockAudio()
    sfx.playClick()
    const pool = FRQ_TEMPLATES.filter((t) => subject === 'both' || t.subject === subject)
    const id = templateId || pool[Math.floor(Math.random() * pool.length)].id
    const q = makeFrq(id, (Math.random() * 2 ** 32) >>> 0)
    setDrive({ q, start: Date.now(), answers: q.parts.map(() => ''), checks: q.parts.map((p) => (p.checks || []).map(() => '')), submittedAt: null, marks: q.parts.map((p) => p.rubric.map(() => false)), result: null })
    window.scrollTo({ top: 0 })
  }

  if (!drive) return <Setup save={save} subject={subject} setSubject={setSubject} start={start} />
  return <Drive drive={drive} setDrive={setDrive} save={save} setSave={setSave} onNew={() => setDrive(null)} openStudy={openStudy} />
}

function Setup({ save, subject, setSubject, start }) {
  const list = FRQ_TEMPLATES.filter((t) => subject === 'both' || t.subject === subject)
  return (
    <div className="grid gap-4">
      <Box tone="nes-red">
        <Title color="#e63946">🚩 RED ZONE RUSH</Title>
        <p className="prose-study mt-2">Free response, on the clock. Each drive is one multi-part question like the ones on the AP exam: write your answers, then score them against the rubric. Every rubric point drives the ball toward the end zone. Earn 80% for a <b>touchdown</b>, 50% for a <b>field goal</b>.</p>
        <p className="term mt-2 text-lg text-white/60">
          {WORLD.currency.icon}{FRQ_POINT_CHIPS} per point · +{FRQ_BONUS.td} touchdown · +{FRQ_BONUS.fg} field goal · +{FRQ_CLOCK_BONUS} for beating the clock. You score your own writing, so be the strict grader: that's where the practice is.
        </p>
        <div className="mt-3 flex flex-wrap gap-1">
          {[['both', 'Stats+Bio'], ['stats', 'Stats'], ['bio', 'Bio']].map(([id, label]) => (
            <button key={id} className={`btn btn-sm ${subject === id ? 'btn-blue' : 'btn-dark'}`} onClick={() => setSubject(id)}>{label}</button>
          ))}
        </div>
        <button className="btn btn-lg btn-red mt-3 w-full" onClick={() => start()}>🏈 START A RANDOM DRIVE</button>
      </Box>
      <Box>
        <Title className="text-[11px]">OR PICK THE PLAY</Title>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {list.map((t) => {
            const u = UNIT_BY_ID[t.unitId]
            const best = save.frq.best[t.id]
            return (
              <button key={t.id} className="flex flex-col items-start gap-1 bg-ink p-3 text-left hover:brightness-125" style={{ boxShadow: `0 0 0 2px ${u.color}` }} onClick={() => start(t.id)}>
                <span className="pixel text-[8px]" style={{ color: u.color }}>{t.subject === 'stats' ? 'STATS' : 'BIO'} U{u.num} · {t.minutes} MIN</span>
                <span className="term text-xl leading-tight">{t.title}</span>
                <span className={`term text-base ${best >= 0.8 ? 'text-gold' : 'text-white/50'}`}>{best != null ? `Best: ${Math.round(best * 100)}%${best >= 0.8 ? ' · TD' : ''}` : 'Not run yet'}</span>
              </button>
            )
          })}
        </div>
        <p className="term mt-3 text-base text-white/50">Numbers are generated fresh each drive, so you can run the same play many times. Data are illustrative.</p>
      </Box>
    </div>
  )
}

function Drive({ drive, setDrive, save, setSave, onNew, openStudy }) {
  const { q } = drive
  const [now, setNow] = useState(() => Date.now())
  const submitted = drive.submittedAt != null
  useEffect(() => {
    if (submitted) return undefined
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [submitted])

  const limit = q.minutes * 60000
  const used = (drive.submittedAt ?? now) - drive.start
  const left = limit - used
  const possible = frqPossible(q)
  const autoPts = q.parts.reduce((s, p, i) => s + (p.checks || []).filter((c, j) => gradeCheck(c, drive.checks[i][j])).length, 0)
  // a part earns self-scored points only if something was written or entered for it
  const attempted = q.parts.map((_, i) => drive.answers[i].trim().length >= 8 || drive.checks[i].some((v) => v.trim()))
  const selfPts = drive.marks.reduce((s, row, i) => s + (attempted[i] ? row.filter(Boolean).length : 0), 0)
  const earned = submitted ? autoPts + selfPts : 0
  const frac = earned / possible
  const unit = UNIT_BY_ID[q.unitId]

  const upd = (fn) => setDrive((d) => fn(structuredClone(d)))
  const submit = () => { sfx.playClick(); setDrive((d) => ({ ...d, submittedAt: Date.now() })); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const finish = () => {
    const onTime = drive.submittedAt - drive.start <= limit
    const { save: s, reward } = frqFinish(save, { templateId: q.id, earned, possible, onTime }, Date.now())
    setSave(s)
    setDrive((d) => ({ ...d, result: { ...reward, onTime } }))
    if (reward.drive.kind === 'td') {
      sfx.playVictory()
      confetti({ particleCount: 160, spread: 110, colors: ['#69be28', '#00a3e0', '#ffd23f'], shapes: ['square'], zIndex: 9999 })
    } else if (reward.drive.kind === 'fg') sfx.playHit()
    else sfx.playMiss()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="grid gap-4">
      <Box tone="nes-red">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="pixel text-[9px]" style={{ color: unit.color }}>{unit.subject === 'stats' ? 'AP STATS' : 'AP BIO'} · U{unit.num} · FREE RESPONSE</div>
            <Title color="#e63946" className="mt-1">{q.title.toUpperCase()}</Title>
          </div>
          <div className="text-right">
            <div className={`pixel text-lg ${left < 0 ? 'text-blood' : left < 120000 && !submitted ? 'blink text-gold' : 'text-white'}`}>⏱ {left >= 0 ? fmtClock(left) : `+${fmtClock(-left)}`}</div>
            <div className="term text-base text-white/50">{submitted ? (left >= 0 ? 'beat the clock' : 'over time') : `${q.minutes}:00 drive clock`}</div>
          </div>
        </div>
        <Field frac={submitted ? frac : 0} result={drive.result} />
        {submitted && !drive.result && <div className="term mt-2 text-xl">Score each rubric line honestly: <span className="text-gold">{earned}/{possible}</span> points → {driveResult(frac).label}</div>}
      </Box>

      {drive.result && <Result drive={drive} possible={possible} onNew={onNew} openStudy={openStudy} q={q} />}

      <Box>
        <p className="prose-study whitespace-pre-line">{q.stem}</p>
        {q.table && (
          <div className="mt-3 overflow-x-auto">
            <table className="term w-full text-left text-lg">
              <thead><tr>{q.table.head.map((h) => <th key={h} className="border-b border-white/30 px-2 font-normal text-white/70">{h}</th>)}</tr></thead>
              <tbody>{q.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={`border-b border-white/10 px-2 ${i ? 'text-right' : ''}`}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
      </Box>

      {q.parts.map((p, i) => (
        <Box key={i}>
          <div className="flex gap-2">
            <span className="pixel text-[11px] text-gold">({LETTERS[i]})</span>
            <p className="prose-study flex-1">{p.prompt}</p>
          </div>
          {(p.checks || []).length > 0 && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {p.checks.map((c, j) => {
                const ok = submitted && gradeCheck(c, drive.checks[i][j])
                return (
                  <label key={j} className="term flex flex-col gap-1 text-lg">
                    <span className="text-white/70">{c.label}</span>
                    <input value={drive.checks[i][j]} disabled={submitted} inputMode={c.text != null ? 'text' : 'decimal'} autoComplete="off" spellCheck={false}
                      onChange={(e) => { const v = e.target.value; upd((d) => { d.checks[i][j] = v; return d }) }}
                      className="bg-ink px-2 py-1 text-xl" style={{ boxShadow: `0 0 0 2px ${!submitted ? '#eef3f7' : ok ? '#69be28' : '#e63946'}` }} />
                    {submitted && <span className={ok ? 'text-hawk' : 'text-blood'}>{ok ? '✓ +1 auto-scored' : `✖ key: ${c.text ?? c.value.toFixed(c.dp)}`}</span>}
                  </label>
                )
              })}
            </div>
          )}
          <textarea value={drive.answers[i]} disabled={submitted} rows={submitted ? Math.max(2, Math.ceil(drive.answers[i].length / 70)) : 4} placeholder={submitted ? '(no written answer)' : 'Write your answer like you would on the exam: full sentences, in context, show your work.'}
            onChange={(e) => { const v = e.target.value; upd((d) => { d.answers[i] = v; return d }) }}
            className="prose-study mt-3 w-full resize-y bg-ink px-3 py-2" style={{ boxShadow: '0 0 0 2px rgba(238,243,247,.5)' }} />
          {submitted && (
            <div className="pop mt-3 grid gap-2">
              <div className="pixel text-[9px] text-gold">{attempted[i] ? 'RUBRIC · TICK EACH POINT YOUR ANSWER EARNS' : 'RUBRIC · NOTHING WRITTEN FOR THIS PART, SO NO POINTS HERE. READ IT FOR NEXT TIME.'}</div>
              {p.rubric.map((r, j) => (
                <label key={j} className={`flex cursor-pointer items-start gap-3 bg-ink px-3 py-2 ${drive.result ? 'cursor-default' : ''}`} style={{ boxShadow: `0 0 0 2px ${drive.marks[i][j] ? '#69be28' : 'rgba(238,243,247,.2)'}` }}>
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-[#69be28]" disabled={!!drive.result || !attempted[i]} checked={attempted[i] && drive.marks[i][j]} onChange={(e) => { const v = e.target.checked; upd((d) => { d.marks[i][j] = v; return d }) }} />
                  <span className="prose-study">{r}</span>
                </label>
              ))}
              <details className="bg-ink px-3 py-2" style={{ boxShadow: '0 0 0 2px rgba(0,163,224,.5)' }} open>
                <summary className="pixel cursor-pointer text-[9px] text-sea">MODEL ANSWER</summary>
                <p className="prose-study mt-2 text-white/90">{p.model}</p>
              </details>
            </div>
          )}
        </Box>
      ))}

      {!submitted && (
        <Box className="text-center">
          <button className="btn btn-lg btn-red" onClick={submit}>🏁 SUBMIT THE DRIVE</button>
          <p className="term mt-2 text-lg text-white/50">The rubric and model answers appear after you submit. Stuck? Submit anyway: reading the rubric is how you learn the scoring.</p>
        </Box>
      )}
      {submitted && !drive.result && (
        <Box className="text-center">
          <div className="term text-2xl"><span className="text-gold">{earned}/{possible}</span> points ({autoPts} auto-scored, {selfPts} self-scored)</div>
          <button className="btn btn-lg btn-gold mt-2" onClick={finish}>✅ LOCK IN THE SCORE</button>
        </Box>
      )}
    </div>
  )
}

/** The last 20 yards: the ball moves toward the goal line as points come in. */
function Field({ frac, result }) {
  const yards = Math.round(20 * (1 - Math.min(1, frac / 0.8))) // 80% of the points = goal line
  const pos = Math.min(100, (frac / 0.8) * 100)
  return (
    <div className="mt-3">
      <div className="relative h-10 overflow-hidden" style={{ background: 'repeating-linear-gradient(90deg, #1d4d12 0 10%, #235a16 10% 20%)', boxShadow: '0 0 0 3px #eef3f7' }}>
        <div className="absolute inset-y-0 right-0 flex w-[14%] items-center justify-center bg-[#0b1a33]" style={{ boxShadow: 'inset 3px 0 0 #eef3f7' }}>
          <span className="pixel text-[7px] text-gold">END ZONE</span>
        </div>
        {[0, 25, 50, 75].map((x) => <span key={x} className="pixel absolute top-1 text-[7px] text-white/50" style={{ left: `${x * 0.86}%` }}>{20 - x / 5}</span>)}
        <span className="absolute top-3 text-xl transition-[left] duration-700" style={{ left: `calc(${pos * 0.86}% - 4px)` }}>🏈</span>
      </div>
      <div className="term mt-1 flex justify-between text-base text-white/60">
        <span>{result ? result.drive.label : yards > 0 ? `Ball on the ${yards}` : 'Goal line!'}</span>
        <span>80% = touchdown · 50% = field goal</span>
      </div>
    </div>
  )
}

function Result({ drive, possible, onNew, openStudy, q }) {
  const r = drive.result
  return (
    <Box tone={r.drive.kind === 'td' ? 'nes-gold' : r.drive.kind === 'fg' ? 'nes-green' : 'nes-red'} className="pop text-center">
      <div className={`pixel text-xl ${r.drive.kind === 'downs' ? 'text-blood' : 'text-gold'}`}>{r.drive.kind === 'td' ? '🏈 TOUCHDOWN!' : r.drive.kind === 'fg' ? '🥅 FIELD GOAL' : 'TURNOVER ON DOWNS'}</div>
      <p className="term mt-2 text-xl">{r.earned}/{possible} rubric points · +{r.chips} {WORLD.currency.icon}{r.onTime ? ' (includes the beat-the-clock bonus)' : ''}</p>
      <p className="term text-lg text-white/60">{r.drive.kind === 'downs' ? 'Read the model answers below, then run this play again: the numbers will change, the scoring will not.' : 'Rubric language is the exam’s language. The phrases you ticked are the ones graders look for.'}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button className="btn btn-red" onClick={onNew}>🚩 NEXT DRIVE</button>
        <button className="btn btn-dark" onClick={() => openStudy(q.unitId, q.concept)}>📖 STUDY {q.title.split(' (')[0].toUpperCase()}</button>
      </div>
    </Box>
  )
}
