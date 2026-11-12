import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { builtinCourses } from '../data/courses.js'
import { WORLD } from '../data/theme.js'
import { nextQuestion, fingerprint } from '../gen/index.js'
import { encodeChallenge, decodeChallenge, challengeQuestions, scopeLabel, shareText, fmtSecs, COUNTS, ALL, CODE_LENGTH } from '../lib/challenge.js'
import { recordAnswer, challengeFinish, bestOnCode, CAMP_CHIPS } from '../lib/engine.js'
import { Box, Title, CoursePicker, UnitSelect } from '../components/ui.jsx'
import { QuestionCard } from '../components/QuestionCard.jsx'
import * as sfx from '../lib/audio.js'
import { copyText } from '../lib/native.js'

const shareableOrigin = () => (/^https:/.test(location.protocol) ? `${location.origin}${location.pathname}` : null)

export default function Challenge({ save, setSave, setLocked, incoming, clearIncoming }) {
  const [run, setRun] = useState(null) // { code, d, qs, i, score, start, answered, target }
  const [done, setDone] = useState(null) // { code, score, count, secs, target }
  useEffect(() => { setLocked(!!run); return () => setLocked(false) }, [run, setLocked])

  const begin = (code, target = null) => {
    const d = decodeChallenge(code)
    if (!d) return
    sfx.unlockAudio()
    sfx.playClick()
    setDone(null)
    setRun({ code, d, qs: challengeQuestions(d, nextQuestion), i: 0, score: 0, start: Date.now(), answered: false, target })
    clearIncoming?.()
    window.scrollTo({ top: 0 })
  }

  if (run) return <Run run={run} setRun={setRun} setSave={setSave} onDone={(r) => { setRun(null); setDone(r) }} save={save} />
  return (
    <div className="grid gap-4">
      {done && <Done done={done} save={save} />}
      <Lobby save={save} begin={begin} incoming={incoming} />
    </div>
  )
}

function Lobby({ save, begin, incoming }) {
  const courses = builtinCourses() // only courses both players have can be shared
  const units = courses.flatMap((c) => c.units)
  const [scope, setScope] = useState(ALL)
  const [count, setCount] = useState(10)
  const [made, setMade] = useState(null)
  const [typed, setTyped] = useState(incoming?.code || '')
  const decoded = decodeChallenge(typed)
  const mismatch = decoded && decoded.fingerprint !== fingerprint
  const target = incoming && decoded && incoming.code === typed ? incoming.target : null

  const make = () => {
    sfx.playClick()
    setMade(encodeChallenge({ scope, count, seed: (Math.random() * 2 ** 32) >>> 0, fingerprint }))
  }

  return (
    <>
      <Box tone="nes-rarity-epic">
        <Title color="#b79cf2">🤝 HEAD-TO-HEAD CHALLENGES</Title>
        <p className="prose-study mt-2">A challenge code rebuilds the exact same questions on any device, with no account and no server. Make one, send it to a friend, and race the same set. Most correct wins; time breaks ties.</p>
      </Box>

      <Box>
        <Title className="text-[11px]">PLAY A CODE</Title>
        {target && <p className="term mt-2 text-xl text-gold">Score to beat: {target.score} correct{target.secs != null ? ` in ${fmtSecs(target.secs)}` : ''}.</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <input value={typed} onChange={(e) => setTyped(e.target.value.toUpperCase())} placeholder="XXXX-XXXXX-XXXX" spellCheck={false} autoComplete="off" maxLength={CODE_LENGTH + 6}
            className="pixel min-w-0 flex-1 bg-ink px-3 py-2 text-sm tracking-widest" style={{ boxShadow: `0 0 0 3px ${typed && !decoded ? '#e8604c' : '#f3ead7'}` }} />
          <button className="btn btn-gold" disabled={!decoded} onClick={() => begin(encodeChallenge(decoded), target)}>▶ PLAY</button>
        </div>
        <p className="term mt-2 text-lg text-white/60">
          {!typed ? `Paste or type the ${CODE_LENGTH}-character code. Dashes and lowercase are fine.` : !decoded ? 'That code does not check out. Look for a typo.' : `${decoded.count} questions · ${scopeLabel(decoded.scope)}`}
        </p>
        {mismatch && <p className="term text-lg text-gold">⚠ This code was made on a different version of the question bank, so your questions may not match your friend’s. Both of you updating fixes it.</p>}
        {decoded && bestOnCode(save, encodeChallenge(decoded)) && <p className="term text-lg text-white/60">Your best on this code: {bestOnCode(save, encodeChallenge(decoded)).score}/{decoded.count} in {fmtSecs(bestOnCode(save, encodeChallenge(decoded)).secs)}.</p>}
      </Box>

      <Box>
        <Title className="text-[11px]">MAKE A CODE</Title>
        <div className="mt-3 flex flex-wrap gap-1">
          <CoursePicker value={scope} onChange={(id) => { setScope(id); setMade(null) }} courses={courses} allLabel={courses.length > 1 ? scopeLabel(ALL) : 'Whole course'} showAll={courses.length > 1} />
          <UnitSelect units={units} value={units.some((u) => u.id === scope) ? scope : ''} placeholder="One unit…" onChange={(v) => { setScope(v || (courses.length > 1 ? ALL : courses[0].id)); setMade(null) }} />
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {COUNTS.map((n) => <button key={n} className={`btn btn-sm ${count === n ? 'btn-blue' : 'btn-dark'}`} onClick={() => { setCount(n); setMade(null) }}>{n} Qs</button>)}
        </div>
        <button className="btn btn-gold mt-3" onClick={make}>🎲 GENERATE CODE</button>
        <p className="term mt-2 text-base text-white/50">Codes cover the built-in courses. A course you made yourself lives only on this device, so a friend’s copy could not rebuild its questions.</p>
        {made && (
          <div className="pop mt-3 bg-ink p-3 text-center" style={{ boxShadow: '0 0 0 3px #b79cf2' }}>
            <div className="pixel text-lg tracking-widest text-gold">{made}</div>
            <div className="term text-lg text-white/60">{count} questions · {scopeLabel(scope)}</div>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <CopyButton text={made} label="📋 COPY CODE" />
              <button className="btn btn-sm btn-gold" onClick={() => begin(made)}>▶ PLAY IT FIRST</button>
            </div>
          </div>
        )}
      </Box>

      {save.challenges.length > 0 && (
        <Box>
          <Title className="text-[11px]">RECENT RUNS</Title>
          <div className="mt-2 grid gap-1">
            {save.challenges.slice(0, 8).map((c) => (
              <div key={`${c.code}-${c.at}`} className="term flex flex-wrap items-center gap-3 text-lg">
                <button className="pixel text-[10px] tracking-widest text-gold underline-offset-4 hover:underline" onClick={() => setTyped(c.code)}>{c.code}</button>
                <span>{c.score}/{c.n}</span>
                <span className="text-white/60">{fmtSecs(c.secs)}</span>
                <span className="ml-auto text-white/40">{new Date(c.at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </Box>
      )}
    </>
  )
}

function Run({ run, setRun, setSave, onDone }) {
  const q = run.qs[run.i]
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(id) }, [])
  const last = run.i === run.qs.length - 1

  const onAnswer = (correct, picked) => {
    setSave((s) => recordAnswer(s, q, correct, Date.now(), { picked }))
    if (correct) sfx.playHit()
    else sfx.playMiss()
    setRun((r) => ({ ...r, score: r.score + (correct ? 1 : 0), answered: true }))
  }
  const next = () => {
    if (!last) { setRun((r) => ({ ...r, i: r.i + 1, answered: false })); window.scrollTo({ top: 0 }); return }
    const secs = (Date.now() - run.start) / 1000
    setSave((s) => challengeFinish(s, { code: run.code, score: run.score, count: run.qs.length, secs }, Date.now()).save)
    if (run.score >= run.qs.length * 0.8) { sfx.playVictory(); confetti({ particleCount: 120, spread: 100, colors: ['#b79cf2', '#f6c945', '#fff'], shapes: ['square'], zIndex: 9999 }) }
    onDone({ code: run.code, score: run.score, count: run.qs.length, secs, target: run.target })
  }

  return (
    <div className="grid gap-4">
      <Box tone="nes-rarity-epic">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="pixel text-[10px] tracking-widest text-gold">{run.code}</div>
            <div className="term text-lg text-white/60">{scopeLabel(run.d.scope)}{run.target ? ` · to beat: ${run.target.score}${run.target.secs != null ? ` in ${fmtSecs(run.target.secs)}` : ''}` : ''}</div>
          </div>
          <div className="pixel text-sm">Q {run.i + 1}/{run.qs.length}</div>
          <div className="pixel text-sm text-moss">✓ {run.score}</div>
          <div className="pixel text-sm text-white/70">⏱ {fmtSecs((now - run.start) / 1000)}</div>
        </div>
        <div className="mt-2 flex gap-1">{run.qs.map((_, i) => <i key={i} className="h-2 flex-1" style={{ background: i < run.i || (i === run.i && run.answered) ? '#b79cf2' : 'rgba(243,234,215,.15)' }} />)}</div>
      </Box>
      <QuestionCard key={`${run.code}-${run.i}`} q={q} onAnswer={onAnswer} onNext={next} nextLabel={last ? '🏁 FINISH' : 'NEXT ▸'} />
    </div>
  )
}

function Done({ done, save }) {
  const link = shareableOrigin()
  const url = link ? `${link}#c=${done.code}&s=${done.score}&t=${Math.round(done.secs)}` : null
  const text = shareText({ code: done.code, score: done.score, count: done.count, secs: done.secs, link: url })
  const best = bestOnCode(save, done.code)
  const beat = done.target && (done.score > done.target.score || (done.score === done.target.score && done.target.secs != null && done.secs < done.target.secs))
  return (
    <Box tone="nes-gold" className="pop text-center">
      <div className="pixel text-lg text-gold">{done.target ? (beat ? '🏆 YOU BEAT IT!' : done.score === done.target.score ? 'TIED ON SCORE' : 'NOT THIS TIME') : 'CHALLENGE COMPLETE'}</div>
      <div className="pixel mt-2 text-2xl">{done.score}/{done.count}</div>
      <p className="term text-xl text-white/70">in {fmtSecs(done.secs)} · +{done.score * CAMP_CHIPS} {WORLD.currency.icon}{best ? ` · your best on this code: ${best.score}/${best.n} in ${fmtSecs(best.secs)}` : ''}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <CopyButton text={text} label="📋 COPY RESULT TO SEND" />
        {typeof navigator !== 'undefined' && navigator.share && <button className="btn btn-sm btn-blue" onClick={() => navigator.share({ text }).catch(() => {})}>📤 SHARE</button>}
      </div>
      <p className="term mt-2 text-base text-white/50">{url ? 'The copied text includes a link that opens this challenge with your score to beat.' : 'Your friend types the code in their copy of the game. (Links work once the game is hosted on the web.)'}</p>
    </Box>
  )
}

function CopyButton({ text, label }) {
  const [ok, setOk] = useState(false)
  const copy = async () => {
    if (await copyText(text)) { setOk(true); setTimeout(() => setOk(false), 1500) } else window.prompt('Copy this:', text)
  }
  return <button className="btn btn-sm btn-dark" onClick={copy}>{ok ? '✓ COPIED' : label}</button>
}
