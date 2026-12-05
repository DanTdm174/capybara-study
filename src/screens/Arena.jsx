import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { UNIT_BY_ID } from '../data/units.js'
import { enabledCourses, unitTag } from '../data/courses.js'
import { UNIT_THEME, VOICE, WORLD } from '../data/theme.js'
import { nextQuestion, bankSize } from '../gen/index.js'
import {
  startFight, resolveRound, finishFight, recordAnswer, heroStats, power, fightRewards,
  HERO_BY_ID, GEAR_BY_ID, MAX_CHARGE, DRILL_SECONDS, movesFor, buddyAssist, elementBonus,
} from '../lib/engine.js'
import { WILDCARD_BY_KEY, WILDCARD_STAGES } from '../data/wildcards.js'
import { Box, Title, HeroSprite, BossSprite, Bar, RarityTag, CritterSprite } from '../components/ui.jsx'
import { QuestionCard } from '../components/QuestionCard.jsx'
import * as sfx from '../lib/audio.js'

const KIND_HINT = {
  heavy: 'A BIG claim is coming. BRACE or a guard move cuts it by 75%.',
  multi: 'Three quick claims. DEF matters; BRACE helps with each.',
  drain: 'Will take up to 3 of your charges and regain calm. Spend them now, or BRACE.',
  shield: 'About to dig in. Heavy and debuff moves wash the shield away next turn.',
  debuff: 'Will FLUSTER you (−25%). BRACE keeps you steady.',
}
const KIND_ICON = { heavy: '💥', multi: '⚡', drain: '🩸', shield: '🛡', debuff: '🚩' }

export default function Arena({ save, setSave, seen, setLocked }) {
  const [fight, setFight] = useState(null)
  const [end, setEnd] = useState(null)

  useEffect(() => { setLocked(!!fight && !end); return () => setLocked(false) }, [fight, end, setLocked])

  if (end) return <FightEnd end={end} onDone={() => { setEnd(null); setFight(null) }} />
  if (fight) return <Fight save={save} setSave={setSave} seen={seen} fight={fight} setFight={setFight} onEnd={setEnd} />

  const hp = power(save)
  return (
    <div className="grid gap-4">
      <Box>
        <Title color="#e8604c">{WORLD.fightName.toUpperCase()}</Title>
        <p className="prose-study mt-1">Each rival is confidently wrong about one unit, and comes back better prepared every time you convince them. Each turn, pick a move, then answer a question to land your point. Watch the rival’s <b>tell</b>: brace for the big ones, spend charge before a drain, and wash away shields with heavy moves.</p>
        <p className="term mt-1 text-lg text-white/60">Your confidence: <span className="text-gold">{hp}</span>. Companions grow in the Study Springs; items are at the Gift Pond.</p>
        {save.wildcards.buddy && save.wildcards.signed[save.wildcards.buddy] ? (
          <div className="term mt-1 flex items-center gap-2 text-lg text-white/70">
            <CritterSprite wkey={save.wildcards.buddy} stage={save.wildcards.signed[save.wildcards.buddy].stage} scale={2} />
            Soak buddy: <span className="text-violet">{WILDCARD_BY_KEY[save.wildcards.buddy].name}</span> ({WILDCARD_STAGES[save.wildcards.signed[save.wildcards.buddy].stage].label}). Home spring ×1.5 against its own unit’s rival.
          </div>
        ) : (
          <div className="term mt-1 text-lg text-white/50">No soak buddy yet. Befriend a critter in the Study Springs and it adds to every point you land.</div>
        )}
      </Box>
      {enabledCourses(save.settings).map((course) => (
      <div key={course.id}>
      <Title color={course.color} className="mb-2 text-[11px]">{course.name.toUpperCase()}</Title>
      <div className="grid gap-3 sm:grid-cols-2">
        {course.units.map((u) => {
          const t = UNIT_THEME[u.id]
          const b = save.bosses[u.id] || { level: 1, wins: 0 }
          const rec = Math.max(1, 2 * b.level - 1) // from fight simulations: ~85% win rate at 75% accuracy
          const myLv = save.heroes[save.activeHero].level
          const empty = !bankSize(u.id) // a unit still being written in the Workshop: nothing to debate yet
          return (
            <button key={u.id} disabled={empty} className="nes flex items-center gap-3 p-3 text-left hover:brightness-125 disabled:opacity-50" onClick={() => { sfx.unlockAudio(); sfx.playFever(); setFight(startFight(save, u.id, Math.random())) }}>
              <BossSprite unitId={u.id} scale={3} />
              <div className="min-w-0 flex-1">
                <div className="pixel text-[9px] leading-snug" style={{ color: t.bossColor }}>{t.boss}</div>
                <div className="term text-lg leading-tight text-white/60">{unitTag(u)} · {t.arena}{empty ? ' · no questions yet' : ''}</div>
                <div className="term text-lg leading-tight">LV {b.level} · wins {b.wins} · <span className={myLv >= rec ? 'text-moss' : 'text-rust'}>suggested LV {rec}</span></div>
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

export function Fight({ save, setSave, seen, fight: f, setFight, onEnd }) {
  const unit = UNIT_BY_ID[f.unitId]
  const t = UNIT_THEME[f.unitId]
  const hero = HERO_BY_ID[f.heroId]
  const stats = heroStats(save, f.heroId)
  const tele = t.telegraphs[f.telegraph]
  const [anim, setAnim] = useState(null) // 'hit' | 'hurt'
  const [taunt] = useState(() => { const x = t.taunt[Math.floor(Math.random() * t.taunt.length)]; return typeof x === 'string' ? { wrong: x, right: null } : x })
  const [fast, setFast] = useState(false)

  const chooseMove = (move) => {
    if (f.hero.charge < move.cost) return
    sfx.playClick()
    setFight({ ...f, move, question: nextQuestion(f.unitId, { seen }), phase: 'question' })
  }

  const onAnswer = (correct, picked, ms) => {
    const isFast = correct && ms / 1000 <= DRILL_SECONDS
    setFast(isFast)
    setSave((s) => recordAnswer(s, f.question, correct, Date.now(), { picked }))
    const next = resolveRound(save, f, { correct, fast: isFast, rolls: { crit: Math.random(), telegraph: Math.random() } })
    const ev = next.lastEvent
    if (correct) { sfx.playHit(ev.crit); setAnim('hit') } else sfx.playMiss()
    if (ev.dmgTaken) setTimeout(() => { setAnim('hurt'); sfx.playMiss() }, 450)
    setTimeout(() => setAnim(null), 900)
    setFight({ ...next, phase: next.phase === 'result' ? 'answered' : next.phase === 'won' ? 'answered-won' : 'answered-lost', pending: next.phase })
  }

  const continueRound = () => {
    const outcome = f.pending
    if (outcome === 'won' || outcome === 'lost') {
      const done = { ...f, phase: outcome }
      const r = finishFight(save, done, Math.random(), Math.random())
      setSave(r.save)
      if (outcome === 'won') { sfx.playVictory(); confetti({ particleCount: 300, spread: 160, shapes: ['square'], colors: ['#8fd45a', '#4cc9c0', '#f6c945'], zIndex: 9999 }) }
      onEnd({ fight: done, drop: r.drop, levelUps: r.levelUps, rewards: outcome === 'won' ? fightRewards(done) : null, heroLevel: r.save.heroes[f.heroId].level })
      return
    }
    setFight({ ...f, phase: 'choose', question: null, move: null, pending: null })
  }

  const answered = f.phase.startsWith('answered')

  return (
    <div className="grid gap-4">
      {/* ===== the deck ===== */}
      <div className={`nes nes-dark p-3 ${anim === 'hurt' ? 'shake' : ''}`} style={{ background: `linear-gradient(#0e1a18 0 60%, #1f3d38 60% 100%)` }}>
        <div className="flex items-start justify-between gap-3">
          {/* rival */}
          <div className="min-w-0 flex-1">
            <div className="pixel text-[10px]" style={{ color: t.bossColor }}>{t.boss} <span className="text-white/50">LV{f.bossLevel}</span></div>
            <div className="term text-base text-white/50">{t.bossTitle}</div>
            <Bar value={f.boss.hp} max={f.boss.maxHp} color={f.boss.hp / f.boss.maxHp < 0.3 ? '#e8604c' : '#f6c945'} label="RIVAL’S CERTAINTY" className="mt-1" />
            {f.boss.shield > 0 && <div className="term mt-1 text-lg text-spring">🛡 Shield {f.boss.shield}</div>}
            {f.boss.weakened > 0 && <div className="term text-lg text-moss">↓ Weakened ({f.boss.weakened})</div>}
            {f.boss.hp / f.boss.maxHp < 0.3 && <div className="pixel blink mt-1 text-[9px] text-rust">DIGGING IN</div>}
          </div>
          <div className={`${anim === 'hit' ? 'shake flash-red' : 'bob'}`}><BossSprite unitId={f.unitId} scale={5} /></div>
        </div>

        <div className="mt-2 flex items-end justify-between gap-3">
          <div className="flex items-end gap-1">
            <div className={anim === 'hit' ? '' : 'bob'}><HeroSprite heroId={hero.id} scale={5} attacking={anim === 'hit'} /></div>
            {f.buddy && (
              <div className="flex flex-col items-center" title={`${WILDCARD_BY_KEY[f.buddy.key].name}: +${buddyAssist(f.buddy, f.unitId)} per point you land`}>
                <CritterSprite wkey={f.buddy.key} stage={f.buddy.stage} scale={2} className={anim === 'hit' ? 'shake' : 'bob'} />
                <span className="pixel text-[7px] text-violet">+{buddyAssist(f.buddy, f.unitId)}{f.buddy.key.startsWith(`${f.unitId}/`) ? ' HOME' : ''}{f.buddy.restless ? ' 💤' : ''}</span>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="pixel text-right text-[10px]">{hero.name} <span className="text-white/50">LV{save.heroes[hero.id].level}</span></div>
            <Bar value={f.hero.hp} max={f.hero.maxHp} color={f.hero.hp / f.hero.maxHp < 0.3 ? '#e8604c' : '#8fd45a'} label="YOUR CALM" className="mt-1" />
            <div className="mt-2 flex items-center justify-end gap-1">
              <span className="term mr-1 text-lg text-white/60">CHARGE</span>
              {Array.from({ length: MAX_CHARGE }, (_, i) => (
                <span key={i} className="inline-block h-4 w-4" style={{ background: i < f.hero.charge ? '#4cc9c0' : '#254640', boxShadow: '0 0 0 2px #f3ead7' }} />
              ))}
            </div>
            <div className="term mt-1 text-right text-base text-white/60">
              {f.hero.guard && '🛡 GUARDING · '}{f.hero.atkBuff > 0 && `⬆ ATK BUFF (${f.hero.atkBuff}) · `}{f.hero.flagged > 0 && `💫 FLUSTERED (${f.hero.flagged}) · `}🔥 streak {f.streak}
            </div>
          </div>
        </div>
      </div>

      {/* ===== telegraph ===== */}
      {!answered && (
        <div className="nes nes-red p-3">
          <div className="pixel text-[10px] text-rust">RIVAL’S NEXT MOVE {KIND_ICON[tele.kind]} {tele.name.toUpperCase()}</div>
          <div className="prose-study mt-1 italic">{tele.tell}</div>
          <div className="term mt-1 text-lg text-gold">▶ {KIND_HINT[tele.kind]}</div>
          {f.turn === 1 && <div className="term mt-2 text-lg text-white/70">🗯 <b>RIVAL’S CLAIM:</b> “{taunt.wrong}” <span className="text-white/50">{taunt.right ? `Not so. ${taunt.right}` : '(This is a misconception. Spot why it’s wrong.)'}</span></div>}
        </div>
      )}

      {/* ===== choose a move ===== */}
      {f.phase === 'choose' && (
        <Box>
          <Title>TURN {f.turn}: PICK YOUR POINT</Title>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {movesFor(hero.id).map((m) => (
              <button key={m.id} className={`btn text-left ${m.cost === 3 ? 'btn-gold' : m.cost ? 'btn-blue' : ''}`} disabled={f.hero.charge < m.cost} onClick={() => chooseMove(m)}>
                <div>{m.name}</div>
                <div className="term mt-1 text-base normal-case leading-tight" style={{ fontFamily: 'var(--font-term)' }}>{m.cost ? `${'◆'.repeat(m.cost)} · ` : 'FREE · '}{m.desc}</div>
              </button>
            ))}
          </div>
          <p className="term mt-2 text-lg text-white/50">A correct answer lands the move and gives +1 charge, or +2 if you answer within {DRILL_SECONDS}s. A wrong answer makes it fizzle. ATK {stats.atk} · DEF {stats.def} · CRIT {Math.round(stats.crit * 100)}%{elementBonus(hero, unit) > 1 ? ` · HOME TURF ×${elementBonus(hero, unit)}` : ''}</p>
        </Box>
      )}

      {/* ===== the question ===== */}
      {(f.phase === 'question' || answered) && f.question && (
        <>
          <div className="pixel text-center text-[10px] text-gold">⚔ {f.move.name.toUpperCase()}: ANSWER TO LAND IT</div>
          <QuestionCard key={f.question.key} q={f.question} onAnswer={onAnswer} onNext={answered ? continueRound : undefined} nextLabel={f.pending === 'won' ? '✨ FINAL POINT' : f.pending === 'lost' ? 'CONTINUE…' : 'RIVAL’S TURN ▸'} timerSeconds={DRILL_SECONDS} />
          {answered && f.lastEvent && (
            <Box tone={f.lastEvent.correct ? 'nes-green' : 'nes-red'}>
              <div className="pixel text-[10px]">{f.lastEvent.crit ? '💥 SHARP! ' : ''}{f.lastEvent.fever ? '♨️ WARMED UP ' : ''}{fast ? '⏱ FAST +1 CHARGE ' : ''}</div>
              {f.log.filter((l) => l.turn === f.turn - 1).reverse().map((l, i) => <div key={i} className="term text-xl">{l.text}</div>)}
            </Box>
          )}
        </>
      )}
    </div>
  )
}

export function FightEnd({ end, onDone }) {
  const won = end.fight.phase === 'won'
  const t = UNIT_THEME[end.fight.unitId]
  const g = end.drop && GEAR_BY_ID[end.drop]
  const [line] = useState(() => (won ? VOICE.win : VOICE.lose)[Math.floor(Math.random() * (won ? VOICE.win.length : VOICE.lose.length))])
  return (
    <Box tone={won ? 'nes-gold' : 'nes-red'} className="pop text-center">
      <div className="flex justify-center">{won ? <HeroSprite heroId={end.fight.heroId} scale={7} attacking /> : <BossSprite unitId={end.fight.unitId} scale={6} />}</div>
      <Title className="mt-3 !text-lg" color={won ? '#f6c945' : '#e8604c'}>{won ? 'RIVAL CONVINCED' : 'NOT YET'}</Title>
      <div className="term text-xl text-white/70">{t.boss} · {end.fight.correct}/{end.fight.answered} correct · {end.fight.turn - 1} turns</div>
      <p className="prose-study mt-2">{line}</p>
      {won && end.rewards && <div className="pixel mt-3 text-xs text-gold">+{end.rewards.chips} {WORLD.currency.icon} · +{end.rewards.xp} XP</div>}
      {!won && <div className="pixel mt-3 text-xs text-spring">+{end.fight.correct * 10} XP for the answers you got right</div>}
      {end.levelUps > 0 && <div className="pixel blink mt-2 text-xs text-moss">LEVEL UP → LV {end.heroLevel}</div>}
      {g && <div className="mt-3 flex items-center justify-center gap-2"><span className="pixel text-[10px]">GIFT:</span><RarityTag rarity={g.rarity} /><span className="pixel text-[10px]">{g.name}</span></div>}
      {won && <div className="term mt-2 text-lg text-white/60">Your rival is now LV {end.fight.bossLevel + 1} and has been reading up.</div>}
      <button className="btn btn-lg btn-gold mt-4" onClick={onDone}>BACK TO THE DECK</button>
    </Box>
  )
}
