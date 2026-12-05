import { useEffect, useState, useCallback, lazy, Suspense } from 'react'
import { loadSave, writeSave, rollDaily, heroStats, power, HERO_BY_ID, xpToNext } from './lib/engine.js'
import { WORLD, MODES, HIDDEN_MODES, MODE_BY_ID } from './data/theme.js'
import * as sfx from './lib/audio.js'
import { HeroSprite, Bar, Title } from './components/ui.jsx'
import { MusicBar } from './components/MusicBar.jsx'
import Lobby from './screens/Lobby.jsx'
import Machine from './screens/Machine.jsx'
import Camp from './screens/Camp.jsx'
import Arena from './screens/Arena.jsx'
// The Field Guide carries every chapter's text, so it loads on first visit instead of up front.
const Guide = lazy(() => import('./screens/Guide.jsx'))
const Binder = lazy(() => import('./screens/Binder.jsx'))
const Write = lazy(() => import('./screens/Write.jsx'))
const Journal = lazy(() => import('./screens/Journal.jsx'))
const Challenge = lazy(() => import('./screens/Challenge.jsx'))
const Workshop = lazy(() => import('./screens/Workshop.jsx'))
const Legal = lazy(() => import('./screens/Legal.jsx'))
import Lodge from './screens/Lodge.jsx'
import { challengeFromHash } from './lib/challenge.js'
import { useNative } from './lib/native.js'
import * as bank from './gen/index.js'
import { bootUserCourses, installStore, installedUserIds, reconcileSave, saveStore } from './lib/workshop.js'

// Courses made on this device join the registry now, before any save is loaded:
// loading a save drops ids it does not recognise.
const booted = bootUserCourses({ bank })

const TABS = MODES.map((m) => [m.id, m.icon, m.tab])
// Screens reachable by link or button but not shown in the tab bar.
const HIDDEN = HIDDEN_MODES.map((m) => m.id)
const Loading = ({ id }) => <div className="pixel p-6 text-center text-xs text-white/60">OPENING {MODE_BY_ID[id].name.toUpperCase()}…</div>

export default function App() {
  const [save, setSave] = useState(() => rollDaily(loadSave(), Date.now()))
  // a shared challenge link (#c=CODE&s=…&t=…) opens straight into the challenge screen
  const [incoming, setIncoming] = useState(() => challengeFromHash(window.location.hash))
  const [tab, setTab] = useState(() => {
    if (incoming) return 'challenge'
    const want = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('go') // app-icon shortcuts: #go=write
    return TABS.some(([id]) => id === want) || HIDDEN.includes(want) ? want : 'lobby'
  })
  const [study, setStudy] = useState(null) // { unitId, concept } deep-link into the Field Guide
  const [locked, setLocked] = useState(false) // true mid-fight: no tab switching
  const [seen] = useState(() => new Set()) // per-session question keys: no repeats

  const [workshop, setWorkshop] = useState(booted.store)
  /** Apply an edited set of courses. `error` is a message for the player if it could not be saved. */
  const changeWorkshop = useCallback((next) => {
    const written = saveStore(next)
    if (written.tooBig) return { applied: false, error: written.error }
    const before = installedUserIds()
    installStore(next, bank)
    const added = installedUserIds().filter((id) => !before.includes(id))
    setWorkshop(next)
    setSave((s) => reconcileSave(s, next, added)) // a new save object, so every screen re-reads the registry
    return { applied: true, error: written.error }
  }, [])

  useEffect(() => writeSave(save), [save])
  useEffect(() => sfx.setMuted(save.settings.muted), [save.settings.muted])
  // roll the daily quests/banner over at midnight
  useEffect(() => {
    const id = setInterval(() => setSave((s) => rollDaily(s, Date.now())), 60000)
    return () => clearInterval(id)
  }, [])

  const go = useCallback((t) => { sfx.unlockAudio(); sfx.playClick(); setTab(t); window.scrollTo(0, 0) }, [])
  // each deep-link gets a fresh key so the Guide mounts straight into that chapter
  const openStudy = useCallback((unitId, concept) => { setStudy((s) => ({ unitId, concept, n: (s?.n || 0) + 1 })); go('guide') }, [go])

  const clearIncoming = useCallback(() => {
    setIncoming(null)
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [])

  // Native app (macOS wrapper): menu shortcuts switch tabs; review counts feed the Dock badge.
  useNative({ save, setSave, go: (t) => { if (!locked && (TABS.some(([id]) => id === t) || HIDDEN.includes(t))) { setStudy(null); go(t) } } })

  const ctx = { save, setSave, go, seen, openStudy, setLocked }

  return (
    <div className="mx-auto max-w-4xl px-3 pb-36 pt-3 sm:px-4">
      <Header save={save} setSave={setSave} />
      <nav className="mb-4 mt-3 flex flex-wrap justify-center gap-1">
        {TABS.map(([id, icon, label]) => (
          <button key={id} disabled={locked && id !== tab} onClick={() => { setStudy(null); go(id) }} className={`btn btn-sm ${tab === id ? 'btn-gold' : 'btn-dark'}`}>
            {icon} {label}
          </button>
        ))}
      </nav>
      <main>
        {tab === 'lobby' && <Lobby {...ctx} />}
        {tab === 'machine' && <Machine {...ctx} />}
        {tab === 'camp' && <Camp {...ctx} />}
        {tab === 'arena' && <Arena {...ctx} />}
        {tab === 'guide' && (
          <Suspense fallback={<Loading id="guide" />}>
            <Guide key={study?.n || 0} {...ctx} study={study} />
          </Suspense>
        )}
        {tab === 'binder' && (
          <Suspense fallback={<Loading id="binder" />}>
            <Binder {...ctx} />
          </Suspense>
        )}
        {tab === 'write' && <Suspense fallback={<Loading id="write" />}><Write {...ctx} /></Suspense>}
        {tab === 'journal' && <Suspense fallback={<Loading id="journal" />}><Journal {...ctx} /></Suspense>}
        {tab === 'challenge' && <Suspense fallback={<Loading id="challenge" />}><Challenge {...ctx} incoming={incoming} clearIncoming={clearIncoming} /></Suspense>}
        {tab === 'lodge' && <Lodge {...ctx} />}
        {tab === 'legal' && <Suspense fallback={<Loading id="legal" />}><Legal {...ctx} /></Suspense>}
        {tab === 'workshop' && <Suspense fallback={<Loading id="workshop" />}><Workshop {...ctx} workshop={workshop} changeWorkshop={changeWorkshop} problem={booted.problem} /></Suspense>}
      </main>
      <MusicBar />
    </div>
  )
}

function Header({ save, setSave }) {
  const hero = HERO_BY_ID[save.activeHero]
  const h = save.heroes[save.activeHero]
  const st = heroStats(save)
  return (
    <header className="nes nes-dark p-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <Title className="text-[11px] sm:text-sm">{WORLD.title}</Title>
          <div className="term text-lg leading-tight text-white/60">{WORLD.tagline}</div>
        </div>
        <div className="pixel text-xs text-gold" title={WORLD.currency.name}>{WORLD.currency.icon} {save.chips.toLocaleString()}</div>
        <button className="btn btn-sm btn-dark" onClick={() => setSave((s) => ({ ...s, settings: { ...s.settings, muted: !s.settings.muted } }))} title="Sound effects (separate from music)">
          {save.settings.muted ? '🔇 SFX' : '🔊 SFX'}
        </button>
      </div>
      {hero && h && (
        <div className="mt-3 flex items-center gap-3">
          <HeroSprite heroId={hero.id} scale={3} className="bob" />
          <div className="min-w-0 flex-1">
            <div className="pixel truncate text-[10px]">{hero.name} <span className="text-gold">{'★'.repeat(h.stars)}</span> <span className="text-white/50">LV {h.level}</span></div>
            <Bar value={h.xp} max={xpToNext(h.level)} color="#4cc9c0" className="mt-1" />
          </div>
          <div className="term hidden text-lg leading-tight text-white/70 sm:block">ATK {st.atk} · DEF {st.def}<br />HP {st.hp} · PWR {power(save)}</div>
        </div>
      )}
    </header>
  )
}
