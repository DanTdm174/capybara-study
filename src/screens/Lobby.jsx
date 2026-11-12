import { useState } from 'react'
import { WORLD, VOICE, PALACE } from '../data/theme.js'
import { bannerFor, questsFor, claimQuest, dueConcepts, isRestless, HERO_BY_ID } from '../lib/engine.js'
import { WILDCARDS, WILDCARD_BY_KEY, WILDCARD_STAGES } from '../data/wildcards.js'
import { bankSize } from '../gen/index.js'
import { Box, Title, HeroSprite, CritterSprite } from '../components/ui.jsx'
import * as sfx from '../lib/audio.js'
import { exportSave, importSaveText, isNative } from '../lib/native.js'
import { useInstall } from '../lib/install.js'

export default function Lobby({ save, setSave, go }) {
  const banner = bannerFor(save.daily.date)
  const featured = HERO_BY_ID[banner.featuredHero]
  const quests = questsFor(save.daily.date)
  const due = dueConcepts(save).length
  const [tip] = useState(() => VOICE.studyTips[Math.floor(Math.random() * VOICE.studyTips.length)])
  const total = bankSize()

  return (
    <div className="grid gap-4">
      {save.migratedFromV1 && (
        <Box tone="nes-gold">
          <Title>SAVE UPGRADED</Title>
          <p className="prose-study mt-2">Your old {save.migratedFromV1.xp.toLocaleString()} XP and buffs were cashed in for <b>{save.migratedFromV1.chips.toLocaleString()} bonus {WORLD.currency.name}</b>. Your mastery stats carried over.</p>
          <button className="btn btn-sm mt-2" onClick={() => setSave((s) => { const { migratedFromV1: _drop, ...rest } = s; return rest })}>GOT IT</button>
        </Box>
      )}

      <Box>
        <Title color="#69be28">{WORLD.hubName.toUpperCase()}</Title>
        <p className="term mt-1 text-xl text-white/70">“{tip}”</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <button className="btn btn-lg btn-gold" onClick={() => go('camp')}>🏈 TRAIN</button>
          <button className="btn btn-lg btn-red" onClick={() => go('arena')}>⚔ FIGHT</button>
          <button className="btn btn-lg btn-blue" onClick={() => go('machine')}>🎰 PULL</button>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <button className="btn btn-red" onClick={() => go('redzone')}>🚩 RED ZONE RUSH</button>
          <button className="btn btn-violet" onClick={() => go('challenge')}>🤝 CHALLENGE A FRIEND</button>
          <button className="btn btn-dark" onClick={() => go('film')}>🎞 FILM ROOM{save.mistakes.some((m) => !m.fixed) ? ` (${save.mistakes.filter((m) => !m.fixed).length})` : ''}</button>
        </div>
        <p className="term mt-3 text-lg text-white/50">The question bank currently holds <span className="text-gold">{total.toLocaleString()}</span> distinct questions, generated on the fly. Memorizing it is not an option. Understanding it is.</p>
      </Box>

      <WildcardStrip save={save} go={go} />
      <InstallCard />

      <div className="grid gap-4 sm:grid-cols-2">
        <Box tone="nes-rarity-epic">
          <Title color="#b45cff">TODAY’S BANNER</Title>
          <div className="mt-2 flex items-center gap-3">
            {featured && <HeroSprite heroId={featured.id} scale={4} className="bob" />}
            <div>
              <div className="pixel text-[11px]">{banner.name}</div>
              <div className="term text-lg text-white/70">{banner.blurb}</div>
              {featured && <div className="term text-lg text-gold">Featured: {featured.name}</div>}
            </div>
          </div>
        </Box>
        <Box tone="nes-green">
          <Title color="#69be28">SPACED REPS</Title>
          <p className="term mt-2 text-xl">{due ? <><span className="text-gold">{due}</span> concept{due > 1 ? 's' : ''} due for review today.</> : 'Nothing due. Train to seed your review deck.'}</p>
          <p className="term text-lg text-white/50">Leitner boxes: a miss sends a concept to box 1 (review today); each hit pushes it out to 1, 3, 7, then 16 days.</p>
          <button className="btn btn-sm mt-2" onClick={() => go('camp')} disabled={!due}>REVIEW DUE ▸</button>
        </Box>
      </div>

      <Box>
        <Title>DAILY QUESTS</Title>
        <div className="mt-2 grid gap-2">
          {quests.map((q) => {
            const p = Math.min(q.goal, save.daily.progress[q.stat] || 0)
            const done = p >= q.goal
            const claimed = save.daily.claimed[q.id]
            return (
              <div key={q.id} className="flex items-center gap-3 bg-ink px-3 py-2" style={{ boxShadow: '0 0 0 2px rgba(238,243,247,.3)' }}>
                <div className="min-w-0 flex-1">
                  <div className="term text-xl">{q.text}</div>
                  <div className="bar mt-1" style={{ height: 8 }}><i style={{ width: `${(100 * p) / q.goal}%`, background: done ? '#69be28' : '#00a3e0' }} /></div>
                </div>
                <span className="term text-lg text-white/60">{p}/{q.goal}</span>
                <button className="btn btn-sm btn-gold" disabled={!done || claimed} onClick={() => { sfx.playRarityChime(1); setSave((s) => claimQuest(s, q.id)) }}>
                  {claimed ? 'CLAIMED' : `+${q.reward} ${WORLD.currency.icon}`}
                </button>
              </div>
            )
          })}
        </div>
        <p className="term mt-2 text-lg text-white/50">New quests and a new featured banner every day.</p>
      </Box>

      <Box>
        <Title color="#00a3e0">MEMORY PALACE: {PALACE.venue.toUpperCase()}</Title>
        <p className="prose-study mt-2">{PALACE.intro}</p>
        <button className="btn btn-sm btn-blue mt-3" onClick={() => go('playbook')}>WALK THE PALACE ▸</button>
      </Box>

      <Box>
        <Title color="#a5acaf">CAREER STATS</Title>
        <div className="term mt-2 grid grid-cols-2 gap-x-4 text-xl sm:grid-cols-4">
          <div>Answered <span className="text-gold">{save.totals.answered}</span></div>
          <div>Accuracy <span className="text-gold">{save.totals.answered ? Math.round((100 * save.totals.correct) / save.totals.answered) : 0}%</span></div>
          <div>Bosses <span className="text-gold">{save.totals.bossesBeaten}</span></div>
          <div>Best streak <span className="text-gold">{save.combo.best}</span></div>
        </div>
        <SaveTools save={save} />
        <button className="btn btn-sm btn-red mt-3" onClick={() => { if (confirm('Erase ALL progress: heroes, chips and mastery?')) { localStorage.removeItem('ap2027-dopamine-casino:v2'); localStorage.removeItem('ap2027-dopamine-casino:v1'); location.reload() } }}>RESET SAVE</button>
      </Box>
    </div>
  )
}

function WildcardStrip({ save, go }) {
  const w = save.wildcards
  const signed = Object.keys(w.signed)
  const restless = signed.filter((k) => isRestless(save, k)).length
  const buddy = w.buddy && w.signed[w.buddy] ? w.buddy : null
  return (
    <button className="nes flex flex-wrap items-center gap-3 p-3 text-left hover:brightness-125" onClick={() => go('binder')}>
      {buddy ? <CritterSprite wkey={buddy} stage={w.signed[buddy].stage} scale={3} className="bob" /> : <span className="text-3xl">🃏</span>}
      <div className="min-w-0 flex-1">
        <div className="pixel text-[10px] text-violet">WILDCARDS {signed.length}/{WILDCARDS.length}</div>
        <div className="term text-lg leading-tight text-white/70">
          {buddy ? <>Buddy: {WILDCARD_BY_KEY[buddy].name} ({WILDCARD_STAGES[w.signed[buddy].stage].label}). </> : 'Get questions right in Camp to scout wild creatures, one for every concept. '}
          {restless > 0 && <span className="text-gold">💤 {restless} restless: they want a review rep.</span>}
        </div>
      </div>
    </button>
  )
}

/** Move progress between the browser, the installed app, and another computer. */
function SaveTools({ save }) {
  const [err, setErr] = useState(null)
  const onFile = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!confirm('Replace your current progress with this save file? (Your current save is backed up first.)')) return
    setErr(importSaveText(await f.text()))
  }
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-sm btn-dark" onClick={() => exportSave(save)}>⬇ EXPORT SAVE</button>
        <label className="btn btn-sm btn-dark">⬆ IMPORT SAVE<input type="file" accept="application/json,.json" className="hidden" onChange={onFile} /></label>
      </div>
      <p className="term mt-1 text-base text-white/50">{isNative() ? 'The Mac app keeps its own save, separate from your browser. Export in one, import in the other to carry progress over.' : 'Each browser and the Mac app keep separate saves. Export here and import there to move your progress.'}</p>
      {err && <p className="term text-lg text-blood">{err}</p>}
    </div>
  )
}

/** Offer to install the game as an app. Hidden once installed, and inside the Mac app. */
function InstallCard() {
  const inst = useInstall()
  if (isNative() || inst.installed) return null
  return (
    <Box>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-3xl">📲</span>
        <div className="min-w-0 flex-1">
          <div className="pixel text-[10px] text-sea">INSTALL AS AN APP</div>
          <div className="term text-lg leading-tight text-white/70">
            {inst.canPrompt
              ? 'Get its own icon and window, and keep playing offline.'
              : inst.platform === 'ios'
                ? 'On iPhone or iPad: tap Share, then “Add to Home Screen”. It opens full screen and works offline.'
                : inst.platform === 'safari-mac'
                  ? 'In Safari: File → Add to Dock. Or build the native Mac app with npm run mac.'
                  : 'In Chrome or Edge, use the install icon in the address bar. On a Mac you can also build the native app with npm run mac.'}
          </div>
        </div>
        {inst.canPrompt && <button className="btn btn-blue" onClick={() => inst.prompt()}>INSTALL</button>}
      </div>
    </Box>
  )
}
