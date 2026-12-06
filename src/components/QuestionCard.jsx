import { useEffect, useState } from 'react'
import { UnitTag, BossSprite } from './ui.jsx'
import { claimAfter } from '../lib/claims.js'
import { WORLD } from '../data/theme.js'

const LETTERS = ['A', 'B', 'C', 'D']

/**
 * Shows one question. Calls onAnswer(correct, choiceId, ms) once.
 * After answering, shows the explanation and a NEXT button (onNext).
 */
export function QuestionCard({ q, onAnswer, onNext, nextLabel = 'NEXT ▸', golden = false, onStudy, timerSeconds, claim = null }) {
  const [picked, setPicked] = useState(null)
  const [start] = useState(() => performance.now())
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!timerSeconds || picked) return undefined
    const id = setInterval(() => setElapsed((performance.now() - start) / 1000), 250)
    return () => clearInterval(id)
  }, [timerSeconds, picked, start])

  const choose = (id) => {
    if (picked) return
    setPicked(id)
    onAnswer(id === q.correctId, id, performance.now() - start)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return
      const k = e.key.toUpperCase()
      const idx = LETTERS.indexOf(k) >= 0 ? LETTERS.indexOf(k) : ['1', '2', '3', '4'].indexOf(k)
      if (!picked && idx >= 0 && idx < q.choices.length) choose(q.choices[idx].id)
      else if (picked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onNext?.() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const correct = picked && picked === q.correctId
  const left = timerSeconds ? Math.max(0, timerSeconds - elapsed) : null

  return (
    <div className={`nes p-4 ${golden ? 'nes-gold' : ''}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <UnitTag unitId={q.unitId} />
        {golden && <span className="pixel blink text-[9px] text-gold">★ GOLDEN YUZU QUESTION ×5 ★</span>}
        {q.kind && <span className="term ml-auto text-base text-white/40">{q.kind === 'calc' ? 'CALC' : q.kind === 'classic' ? 'CLASSIC' : q.kind.toUpperCase()}</span>}
        {left != null && !picked && <span className={`pixel text-[9px] ${left > 0 ? 'text-moss' : 'text-white/40'}`}>⏱ {left > 0 ? `${Math.ceil(left)}s BONUS` : 'NO BONUS'}</span>}
      </div>
      <p className="prose-study whitespace-pre-line text-base sm:text-[17px]">{q.prompt}</p>
      {claim && <RivalClaim claim={claim} q={q} picked={picked} />}
      <div className="mt-4 grid gap-3">
        {q.choices.map((c, i) => {
          const isKey = c.id === q.correctId
          let style = 'bg-ink hover:bg-[#1f3d38]'
          if (picked) style = isKey ? 'bg-[#27521f]' : picked === c.id ? 'bg-[#5e241c]' : 'bg-ink opacity-50'
          return (
            <button key={c.id} disabled={!!picked} onClick={() => choose(c.id)} className={`flex items-start gap-3 px-3 py-2.5 text-left ${style}`} style={{ boxShadow: '0 0 0 3px #f3ead7' }}>
              <span className="pixel mt-0.5 text-[11px] text-gold">{LETTERS[i]}</span>
              <span className="prose-study min-w-0">{c.text}</span>
            </button>
          )
        })}
      </div>
      {picked && (
        <div className="pop mt-4">
          <div className={`pixel text-sm ${correct ? 'text-moss' : 'text-rust'}`}>{correct ? WORLD.answer.right : WORLD.answer.wrong}</div>
          <p className="prose-study mt-2"><b>Why:</b> {q.explanation}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {onNext && <button className="btn btn-blue" onClick={onNext}>{nextLabel}</button>}
            {!correct && onStudy && q.concept && <button className="btn btn-dark" onClick={() => onStudy(q.unitId, q.concept)}>📖 Read about this</button>}
          </div>
        </div>
      )}
    </div>
  )
}

/** The rival leans in with a claim before you answer; afterwards they own up, and the correction is shown with the claim. */
function RivalClaim({ claim, q, picked }) {
  const after = picked ? claimAfter(claim, q) : null
  return (
    <div className="mt-3 flex items-center gap-3 bg-ink px-3 py-2" style={{ boxShadow: '0 0 0 2px rgba(243,234,215,.3)' }} aria-live="polite">
      <BossSprite unitId={q.unitId} scale={3} />
      <div className="min-w-0">
        <div className="pixel text-[9px] text-white/50">{claim.rival.toUpperCase()}</div>
        <p className="prose-study">{picked ? after.concede : claim.line}</p>
        {after && <p className="term text-lg leading-tight text-gold">{after.notSo}</p>}
      </div>
    </div>
  )
}
