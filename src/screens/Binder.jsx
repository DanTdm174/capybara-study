import { useState } from 'react'
import { UNITS, UNIT_BY_ID } from '../data/units.js'
import { WILDCARDS, WILDCARD_BY_KEY, WILDCARD_STAGES } from '../data/wildcards.js'
import { setBuddy, isRestless, buddyAssist, SIGN_STREAK, HOME_FIELD, RESTLESS_MULT } from '../lib/engine.js'
import { Box, Title, CritterSprite } from '../components/ui.jsx'
import { STAGE_COLOR } from '../components/ui-kit.js'
import * as sfx from '../lib/audio.js'

const chapters = Object.fromEntries(Object.values(import.meta.glob('../data/playbook/*.js', { eager: true })).map((m) => [m.default.unitId, m.default]))
const conceptOf = (key) => {
  const [unitId, id] = key.split('/')
  return chapters[unitId]?.concepts.find((c) => c.id === id)
}
const BY_UNIT = UNITS.map((u) => ({ unit: u, cards: WILDCARDS.filter((w) => w.key.startsWith(`${u.id}/`)) }))

export default function Binder({ save, setSave, openStudy, go }) {
  const [filter, setFilter] = useState(save.settings.subject === 'both' ? 'all' : save.settings.subject)
  const [pick, setPick] = useState(save.wildcards.buddy)
  const [now] = useState(() => Date.now()) // one clock per visit keeps render pure
  const w = save.wildcards
  const signedN = Object.keys(w.signed).length
  const seenN = Object.keys(w.seen).length
  const restless = Object.keys(w.signed).filter((k) => isRestless(save, k, now))

  return (
    <div className="grid gap-4">
      <Box>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Title color="#b45cff">🃏 THE WILDCARD BINDER</Title>
          <div className="pixel text-[10px] text-gold">{signedN}/{WILDCARDS.length} SIGNED · {seenN} SCOUTED</div>
        </div>
        <p className="prose-study mt-2">Every concept in the course has a Wildcard roaming Lumen Field. <b>Scout</b> one by getting its questions right in Training Camp. When it wanders on, <b>sign</b> it by answering {SIGN_STREAK} of its questions in a row. Knowing the concept signs it; luck doesn’t. It <b>evolves</b> as that concept climbs your review boxes. When the concept is due for review it gets <b>restless</b>, and one good rep settles it.</p>
        {restless.length > 0 && (
          <div className="term mt-2 text-lg text-gold">💤 {restless.length} restless: {restless.slice(0, 4).map((k) => WILDCARD_BY_KEY[k].name).join(', ')}{restless.length > 4 ? '…' : ''}. Run <button className="underline" onClick={() => go('camp')}>Due reviews in Camp</button> to settle them.</div>
        )}
        <div className="mt-3 flex flex-wrap gap-1">
          {[['all', 'All'], ['stats', 'Stats'], ['bio', 'Bio']].map(([id, label]) => (
            <button key={id} className={`btn btn-sm ${filter === id ? 'btn-blue' : 'btn-dark'}`} onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
      </Box>

      {pick && <Detail key={pick} save={save} setSave={setSave} wkey={pick} now={now} openStudy={openStudy} onClose={() => setPick(null)} />}

      {BY_UNIT.filter(({ unit }) => filter === 'all' || unit.subject === filter).map(({ unit, cards }) => {
        const got = cards.filter((c) => w.signed[c.key]).length
        return (
          <Box key={unit.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="pixel text-[10px]" style={{ color: unit.color }}>{unit.subject === 'stats' ? 'STATS' : 'BIO'} U{unit.num} · {unit.name.toUpperCase()}</div>
              <div className={`pixel text-[9px] ${got === cards.length ? 'text-gold' : 'text-white/50'}`}>{got === cards.length ? '★ COMPLETE ' : ''}{got}/{cards.length}</div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {cards.map((c) => {
                const mine = w.signed[c.key]
                const seen = w.seen[c.key]
                const rest = mine && isRestless(save, c.key, now)
                return (
                  <button key={c.key} onClick={() => { sfx.playClick(); setPick(c.key); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                    className={`relative flex flex-col items-center gap-1 bg-ink p-2 text-center hover:brightness-125 ${pick === c.key ? 'outline-2 outline-gold' : ''}`}
                    style={{ boxShadow: `0 0 0 2px ${mine ? STAGE_COLOR[mine.stage] : 'rgba(238,243,247,.2)'}` }}>
                    {w.buddy === c.key && <span className="pixel absolute left-1 top-1 text-[7px] text-hawk">BUDDY</span>}
                    {rest && <span className="absolute right-1 top-0.5 text-sm" title="Restless: concept due for review">💤</span>}
                    <CritterSprite wkey={c.key} stage={mine?.stage || 1} hidden={!mine} scale={3} className={mine ? 'bob' : ''} />
                    <div className="pixel text-[7px] leading-tight">{mine || seen ? c.name : '???'}</div>
                    {mine ? <div className="pixel text-[7px]" style={{ color: STAGE_COLOR[mine.stage] }}>{WILDCARD_STAGES[mine.stage].label}</div> : <div className="pixel text-[7px] text-white/30">{seen ? 'SCOUTED' : 'UNSEEN'}</div>}
                  </button>
                )
              })}
            </div>
          </Box>
        )
      })}
    </div>
  )
}

function Detail({ save, setSave, wkey, now, openStudy, onClose }) {
  const card = WILDCARD_BY_KEY[wkey]
  const mine = save.wildcards.signed[wkey]
  const seen = save.wildcards.seen[wkey]
  const concept = conceptOf(wkey)
  const unitId = wkey.split('/')[0]
  const unit = UNIT_BY_ID[unitId]
  const box = save.concepts[wkey]?.box || 0
  const rest = mine && isRestless(save, wkey, now)
  const isBuddy = save.wildcards.buddy === wkey
  const assist = mine ? buddyAssist({ key: wkey, stage: mine.stage, restless: false }, '') : 0

  return (
    <Box tone={mine ? `nes-rarity-${['', 'common', 'rare', 'mythic'][mine.stage]}` : ''} className="pop">
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex flex-col items-center gap-1">
          <CritterSprite wkey={wkey} stage={mine?.stage || 1} hidden={!mine} scale={6} className={mine ? 'bob' : ''} />
          {mine && <div className="pixel text-[9px]" style={{ color: STAGE_COLOR[mine.stage] }}>{WILDCARD_STAGES[mine.stage].label}</div>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Title color={unit.color}>{mine || seen ? card.name.toUpperCase() : '???'}</Title>
            <button className="btn btn-sm btn-dark" onClick={onClose} aria-label="Close">✕</button>
          </div>
          <div className="term text-lg text-white/60">{unit.subject === 'stats' ? 'Stats' : 'Bio'} U{unit.num} · {concept?.title || wkey.split('/')[1]}</div>
          {mine || seen ? <p className="prose-study mt-2">{card.blurb}</p> : <p className="prose-study mt-2 text-white/60">Not scouted yet. Get questions on <b>{concept?.title || 'this concept'}</b> right in Training Camp and it may wander onto the field.</p>}
          {mine && concept?.mnemonic && <p className="term mt-2 text-lg text-gold">🧠 {concept.mnemonic}</p>}

          {/* evolution track */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {[1, 2, 3].map((st) => (
              <div key={st} className="flex items-center gap-2">
                <div className={`flex flex-col items-center bg-ink p-1 ${mine && mine.stage >= st ? '' : 'opacity-40'}`} style={{ boxShadow: `0 0 0 2px ${STAGE_COLOR[st]}` }}>
                  <CritterSprite wkey={wkey} stage={st} hidden={!mine || mine.stage < st} scale={2} />
                  <div className="pixel text-[7px]" style={{ color: STAGE_COLOR[st] }}>{WILDCARD_STAGES[st].label}</div>
                  <div className="term text-sm text-white/50">box {WILDCARD_STAGES[st].box}</div>
                </div>
                {st < 3 && <span className="pixel text-[10px] text-white/40">▸</span>}
              </div>
            ))}
            <div className="term ml-1 text-lg text-white/70">This concept is in review box <b className="text-white">{box || '—'}</b>/5.</div>
          </div>

          {mine && (
            <p className="term mt-2 text-lg text-white/70">
              Sideline assist: <span className="text-gold">+{assist}</span> damage per landed move, ×{HOME_FIELD} HOME FIELD against the {unit.subject === 'stats' ? 'Stats' : 'Bio'} U{unit.num} boss, ×{RESTLESS_MULT} while restless.
            </p>
          )}
          {rest && <p className="term mt-1 text-lg text-gold">💤 Restless: this concept is due for review. One rep in Camp or a Playbook drill settles it.</p>}

          <div className="mt-3 flex flex-wrap gap-2">
            {mine && (
              <button className={`btn btn-sm ${isBuddy ? 'btn-dark' : 'btn-gold'}`} disabled={isBuddy} onClick={() => { sfx.playClick(); setSave((s) => setBuddy(s, wkey)) }}>
                {isBuddy ? '✓ SIDELINE BUDDY' : '📣 MAKE SIDELINE BUDDY'}
              </button>
            )}
            <button className="btn btn-sm btn-blue" onClick={() => openStudy(unitId, wkey.split('/')[1])}>📖 STUDY THIS CONCEPT</button>
          </div>
        </div>
      </div>
    </Box>
  )
}
