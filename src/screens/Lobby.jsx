import { useState } from 'react'
import { WORLD, VOICE, PALACE } from '../data/theme.js'
import { bannerFor, questsForSave, claimQuest, dueConcepts, isValleyClosed, valleyShouldClose, todaySummary, isRestless, HERO_BY_ID, SAVE_KEY } from '../lib/engine.js'
import { enabledCourses, daysToExam } from '../data/courses.js'
import { WILDCARDS, WILDCARD_BY_KEY, WILDCARD_STAGES } from '../data/wildcards.js'
import { bankSize } from '../gen/index.js'
import { Box, Title, HeroSprite, CritterSprite, Scene } from '../components/ui.jsx'
import * as sfx from '../lib/audio.js'
import { exportSave, importSaveText, isNative } from '../lib/native.js'
import { useInstall } from '../lib/install.js'

export default function Lobby({ save, setSave, go }) {
  const banner = bannerFor(save.daily.date)
  const featured = HERO_BY_ID[banner.featuredHero]
  const quests = questsForSave(save)
  const exams = enabledCourses(save.settings).map((c) => ({ c, days: daysToExam(c) })).filter((x) => x.days != null)
  const due = dueConcepts(save).length
  const [tip] = useState(() => VOICE.studyTips[Math.floor(Math.random() * VOICE.studyTips.length)])
  const total = bankSize()

  return (
    <div className="grid gap-4">
      <Box>
        <Title color="#8fd45a">{WORLD.hubName.toUpperCase()}</Title>
        <Scene slot="scene-porch" alt={WORLD.valley} className="mt-3" />
        <p className="term mt-1 text-xl text-white/70">“{tip}”</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <button className="btn btn-lg btn-gold" onClick={() => go('camp')}>♨️ STUDY</button>
          <button className="btn btn-lg btn-red" onClick={() => go('arena')}>💬 DEBATE</button>
          <button className="btn btn-lg btn-blue" onClick={() => go('machine')}>🧺 GIFT POND</button>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <button className="btn btn-red" onClick={() => go('write')}>✍️ THE LONG SOAK</button>
          <button className="btn btn-violet" onClick={() => go('challenge')}>💌 SEND A POSTCARD</button>
          <button className="btn btn-dark" onClick={() => go('journal')}>📓 JOURNAL{save.mistakes.some((m) => !m.fixed) ? ` (${save.mistakes.filter((m) => !m.fixed).length})` : ''}</button>
        </div>
        <button className="btn btn-sm btn-dark mt-2" onClick={() => go('legal')}>📜 ABOUT &amp; LEGAL</button>
        {exams.length > 0 && (
          <p className="term mt-3 text-lg text-white/70">
            {exams.map(({ c, days }) => <span key={c.id} className="mr-4 inline-block">⏳ <span className="text-gold">{days}</span> day{days === 1 ? '' : 's'} to your {c.shortLabel} exam</span>)}
          </p>
        )}
        <p className="term mt-3 text-lg text-white/50">The question bank currently holds <span className="text-gold">{total.toLocaleString()}</span> distinct questions, generated on the fly. Memorizing it is not an option. Understanding it is.</p>
      </Box>

      <ClosingCard save={save} />
      <WildcardStrip save={save} go={go} />
      <InstallCard />

      <div className="grid gap-4 sm:grid-cols-2">
        <Box tone="nes-rarity-epic">
          <Title color="#b79cf2">TODAY’S VISITOR</Title>
          <div className="mt-2 flex items-center gap-3">
            {featured && <HeroSprite heroId={featured.id} scale={4} className="bob" />}
            <div>
              <div className="pixel text-[11px]">{banner.name}</div>
              <div className="term text-lg text-white/70">{banner.blurb}</div>
              {featured && <div className="term text-lg text-gold">Visiting: {featured.name}</div>}
            </div>
          </div>
        </Box>
        <Box tone="nes-green">
          <Title color="#8fd45a">SPACED REPS</Title>
          <p className="term mt-2 text-xl">{due ? <><span className="text-gold">{due}</span> concept{due > 1 ? 's' : ''} due for review today.</> : 'Nothing due. Study a little to fill your review boxes.'}</p>
          <p className="term text-lg text-white/50">Leitner boxes: a miss sends a concept to box 1 (review today); each hit pushes it out to 1, 3, 7, then 16 days.</p>
          <button className="btn btn-sm mt-2" onClick={() => go('camp')} disabled={!due}>REVIEW DUE ▸</button>
        </Box>
      </div>

      <Box>
        <Title>TODAY’S LITTLE GOALS</Title>
        <div className="mt-2 grid gap-2">
          {quests.map((q) => {
            const p = Math.min(q.goal, save.daily.progress[q.stat] || 0)
            const done = p >= q.goal
            const claimed = save.daily.claimed[q.id]
            return (
              <div key={q.id} className="flex items-center gap-3 bg-ink px-3 py-2" style={{ boxShadow: '0 0 0 2px rgba(243,234,215,.3)' }}>
                <div className="min-w-0 flex-1">
                  <div className="term text-xl">{q.text}</div>
                  <div className="bar mt-1" style={{ height: 8 }}><i style={{ width: `${(100 * p) / q.goal}%`, background: done ? '#8fd45a' : '#4cc9c0' }} /></div>
                </div>
                <span className="term text-lg text-white/60">{p}/{q.goal}</span>
                <button className="btn btn-sm btn-gold" disabled={!done || claimed} onClick={() => { sfx.playRarityChime(1); setSave((s) => claimQuest(s, q.id)) }}>
                  {claimed ? 'CLAIMED' : `+${q.reward} ${WORLD.currency.icon}`}
                </button>
              </div>
            )
          })}
        </div>
        <p className="term mt-2 text-lg text-white/50">New goals and a new visitor every day.</p>
      </Box>

      <Box>
        <Title color="#4cc9c0">MEMORY WALK: {PALACE.venue.toUpperCase()}</Title>
        <p className="prose-study mt-2">{PALACE.intro}</p>
        <button className="btn btn-sm btn-blue mt-3" onClick={() => go('guide')}>WALK THE VALLEY ▸</button>
      </Box>

      <Box>
        <Title color="#b9b2a3">YOUR NUMBERS</Title>
        <div className="term mt-2 grid grid-cols-2 gap-x-4 text-xl sm:grid-cols-4">
          <div>Answered <span className="text-gold">{save.totals.answered}</span></div>
          <div>Accuracy <span className="text-gold">{save.totals.answered ? Math.round((100 * save.totals.correct) / save.totals.answered) : 0}%</span></div>
          <div>Rivals convinced <span className="text-gold">{save.totals.bossesBeaten}</span></div>
          <div>Best streak <span className="text-gold">{save.combo.best}</span></div>
        </div>
        <SaveTools save={save} />
        <button className="btn btn-sm btn-red mt-3" onClick={() => { if (confirm('Erase ALL progress: companions, yuzu and mastery?')) { localStorage.removeItem(SAVE_KEY); location.reload() } }}>RESET SAVE</button>
      </Box>
    </div>
  )
}

/** Once reviews are clear and a real session is done, the valley says goodnight. No "one more" hook. */
function ClosingCard({ save }) {
  const { answered } = todaySummary(save)
  if (!isValleyClosed(save) && !valleyShouldClose(save)) return null
  return (
    <Box tone="nes-gold">
      <Title color="#f6c945">🌙 THE VALLEY CLOSES FOR TODAY</Title>
      <Scene slot="scene-closing" alt="Capybaras settling in for the night" className="mt-3" />
      <p className="prose-study mt-2">You answered {answered} questions and nothing is waiting for review. The capybaras are settling in. Go rest: sleep is when this gets saved.</p>
      <p className="term mt-1 text-lg text-white/60">Missing a day costs nothing. The water will still be warm.</p>
    </Box>
  )
}

function WildcardStrip({ save, go }) {
  const w = save.wildcards
  const signed = Object.keys(w.signed)
  const restless = signed.filter((k) => isRestless(save, k)).length
  const buddy = w.buddy && w.signed[w.buddy] ? w.buddy : null
  return (
    <button className="nes flex flex-wrap items-center gap-3 p-3 text-left hover:brightness-125" onClick={() => go('binder')}>
      {buddy ? <CritterSprite wkey={buddy} stage={w.signed[buddy].stage} scale={3} className="bob" /> : <span className="text-3xl">🐾</span>}
      <div className="min-w-0 flex-1">
        <div className="pixel text-[10px] text-violet">FRIENDS {signed.length}/{WILDCARDS.length}</div>
        <div className="term text-lg leading-tight text-white/70">
          {buddy ? <>Buddy: {WILDCARD_BY_KEY[buddy].name} ({WILDCARD_STAGES[w.signed[buddy].stage].label}). </> : 'Get questions right in the Study Springs and little critters drop by, one for every concept. '}
          {restless > 0 && <span className="text-gold">💤 {restless} miss you: one review each.</span>}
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
      <p className="term text-base text-white/50">Courses you made are not in this file. They are exported separately from the Workshop: import them there before importing a save.</p>
      {err && <p className="term text-lg text-rust">{err}</p>}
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
          <div className="pixel text-[10px] text-spring">INSTALL AS AN APP</div>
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
