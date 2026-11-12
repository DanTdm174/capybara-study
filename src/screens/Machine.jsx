import { useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { WORLD, VOICE, HEROES, GEAR } from '../data/theme.js'
import {
  resolvePull, bannerFor, effectiveRates, HERO_BY_ID, GEAR_BY_ID, RARITY_ODDS, HERO_SHARE, PITY_EPIC, PITY_MYTHIC,
  FEATURED_SHARE, PULL_COST, TEN_PULL_COST, DUPE_REFUND, RARITY_ORDER,
} from '../lib/engine.js'
import { Box, Title, HeroSprite, Icon, RarityTag } from '../components/ui.jsx'
import { RARITY_COLOR } from '../components/ui-kit.js'
import * as sfx from '../lib/audio.js'

const REEL_SYMBOLS = ['🏈', '🦅', '🪙', '⭐', '💎', '🎲', '7']
const TIER = { common: 0, rare: 1, epic: 2, mythic: 3 }

export default function Machine({ save, setSave }) {
  const banner = bannerFor(save.daily.date)
  const [spinning, setSpinning] = useState(false)
  const [results, setResults] = useState([])
  const [reels, setReels] = useState(['🦅', '🏈', '🦅'])
  const [hype, setHype] = useState(VOICE.pullHype[0])
  const timer = useRef(null)

  const pull = (n) => {
    const cost = n === 10 ? TEN_PULL_COST : PULL_COST
    if (spinning || save.chips < cost) return
    sfx.unlockAudio()
    // roll everything up front (handler-side randomness), then resolve sequentially
    const rollsList = Array.from({ length: n }, () => ({ rarity: Math.random(), kind: Math.random(), pick: Math.random(), featured: Math.random(), t: Date.now() }))
    let s = { ...save, chips: save.chips - cost }
    const out = []
    for (const rolls of rollsList) {
      const r = resolvePull(s, rolls, banner.id)
      s = r.save
      out.push(r.result)
    }
    const best = out.reduce((b, r) => (TIER[r.rarity] > TIER[b.rarity] ? r : b), out[0])
    setSave(s) // commit now so nothing earned during the 2s animation gets overwritten
    setSpinning(true)
    setResults([])
    setHype(VOICE.pullHype[Math.floor(Math.random() * VOICE.pullHype.length)])
    sfx.playReelTicks(2)
    let i = 0
    clearInterval(timer.current)
    timer.current = setInterval(() => {
      i++
      setReels([0, 1, 2].map(() => REEL_SYMBOLS[Math.floor(Math.random() * REEL_SYMBOLS.length)]))
      if (i >= 18) {
        clearInterval(timer.current)
        const sym = { common: '🏈', rare: '💎', epic: '⭐', mythic: '7' }[best.rarity]
        setReels([sym, sym, sym])
        setSpinning(false)
        setResults(out)
        const tier = TIER[best.rarity]
        sfx.playRarityChime(tier)
        confetti({ particleCount: [30, 80, 160, 300][tier], spread: [50, 70, 110, 160][tier], origin: { y: 0.4 }, colors: ['#69be28', '#00a3e0', '#ffd23f', '#eef3f7'], shapes: ['square'], zIndex: 9999 })
      }
    }, 110)
  }

  return (
    <div className="grid gap-4">
      <Box tone="nes-rarity-epic">
        <Title color="#b45cff">{WORLD.pullName.toUpperCase()}</Title>
        <div className="term text-xl text-white/70">{banner.name}: {banner.blurb}</div>
        <div className="mt-4 flex justify-center gap-3">
          {reels.map((s, i) => (
            <div key={i} className="nes nes-dark flex h-24 w-20 items-center justify-center text-5xl sm:w-24" style={{ fontFamily: s === '7' ? 'var(--font-pixel)' : undefined, color: '#e63946' }}>{s}</div>
          ))}
        </div>
        <div className={`pixel mt-4 text-center text-[10px] ${spinning ? 'blink text-gold' : 'text-white/60'}`}>{spinning ? hype : `${WORLD.currency.icon} ${save.chips.toLocaleString()} ${WORLD.currency.name}`}</div>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button className="btn btn-lg btn-gold" disabled={spinning || save.chips < PULL_COST} onClick={() => pull(1)}>PULL ×1 · {PULL_COST}{WORLD.currency.icon}</button>
          <button className="btn btn-lg btn-red" disabled={spinning || save.chips < TEN_PULL_COST} onClick={() => pull(10)}>PULL ×10 · {TEN_PULL_COST}{WORLD.currency.icon}</button>
        </div>
        <div className="term mt-3 text-center text-lg text-white/60">
          Pity: epic+ in <span className="text-violet">{PITY_EPIC - save.pity.sinceEpic}</span> · mythic in <span className="text-gold">{PITY_MYTHIC - save.pity.sinceMythic}</span> pulls · lifetime pulls {save.pity.total}
        </div>
        {save.chips < PULL_COST && <p className="term mt-1 text-center text-lg text-blood">Out of chips. Earn more in Training Camp ({WORLD.currency.icon}10 per correct answer, ×2 in fever) or by beating bosses.</p>}
      </Box>

      {results.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {results.map((r, i) => <ResultCard key={i} r={r} delay={i * 80} />)}
        </div>
      )}

      <Paytable />
      <CollectionLog save={save} />
    </div>
  )
}

function ResultCard({ r, delay }) {
  const isHero = r.type === 'hero'
  const item = isHero ? HERO_BY_ID[r.id] : GEAR_BY_ID[r.id]
  return (
    <div className={`nes pop nes-rarity-${r.rarity} flex flex-col items-center p-3 text-center`} style={{ animationDelay: `${delay}ms` }}>
      <RarityTag rarity={r.rarity} />
      <div className="my-2">{isHero ? <HeroSprite heroId={r.id} scale={4} /> : <Icon name={item.slot} rarity={r.rarity} scale={4} />}</div>
      <div className="pixel text-[9px] leading-snug">{item.name}</div>
      <div className="term mt-1 text-base text-gold">
        {r.isNew && 'NEW!'}{r.starUp && `★ STAR ${r.starUp}`}{r.refund && `+${r.refund} chips`}{!isHero && !r.isNew && 'DUPE'}{r.featured && ' · FEATURED'}{r.pity && ' · PITY'}
      </div>
    </div>
  )
}

/** The RTP / paytable screen: every number here is computed from the live engine constants. */
function Paytable() {
  const eff = useMemo(() => effectiveRates(), [])
  const [open, setOpen] = useState(false)
  const expMythicPulls = 1 / eff.mythic
  return (
    <Box tone="nes-gold">
      <button className="flex w-full items-center justify-between" onClick={() => setOpen((v) => !v)}>
        <Title>📜 PAYTABLE & RTP (READ ME LIKE AN AP STATS PROBLEM)</Title>
        <span className="pixel text-gold">{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <div className="mt-3">
          <table className="paytable">
            <thead><tr><th>Tier</th><th>Base P(X)</th><th>Effective P(X) with pity</th><th>Hero share</th></tr></thead>
            <tbody>
              {RARITY_ORDER.map((k) => (
                <tr key={k}>
                  <td style={{ color: RARITY_COLOR[k] }}>{k.toUpperCase()}</td>
                  <td>{(RARITY_ODDS[k] * 100).toFixed(1)}%</td>
                  <td>{(eff[k] * 100).toFixed(2)}%</td>
                  <td>{HEROES.filter((h) => h.rarity === k).length ? `${HERO_SHARE * 100}% · ${HEROES.filter((h) => h.rarity === k).length} heroes` : 'gear only'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="prose-study mt-3 grid gap-2">
            <p><b>How to read this, stats-style:</b> each pull is a random variable X. The <i>base</i> column is the advertised distribution: the four probabilities sum to 1. The <i>effective</i> column is the long-run relative frequency once pity kicks in. It's computed exactly with a Markov chain over your pity counters. That's the same idea as a casino's RTP (return to player): a long-run average, not a promise about your next spin.</p>
            <p><b>Expected pulls per mythic</b> ≈ 1 / {eff.mythic.toFixed(4)} ≈ <b>{expMythicPulls.toFixed(1)}</b>. Pity caps the worst case at {PITY_MYTHIC}. Featured hero: when a hero drops at the featured hero’s rarity, P(featured) = {FEATURED_SHARE * 100}%.</p>
            <p><b>Independence check:</b> outside the pity counters, every pull is independent. A drought does <i>not</i> make the next pull “due”. That's the gambler's fallacy, and it's also why a Binomial setting needs independent trials. Only the hard-coded pity rule changes the odds.</p>
            <p><b>Max-star dupes</b> refund {Object.entries(DUPE_REFUND).map(([k, v]) => `${k} ${v}`).join(' · ')} chips. There are {GEAR.length} gear pieces and {HEROES.length} heroes to collect.</p>
            <p className="text-white/60"><b>House edge, honestly:</b> the only thing this machine takes is your time, and you earn every chip by answering questions. So the real RTP is how much you learned per chip.</p>
          </div>
        </div>
      )}
    </Box>
  )
}

function CollectionLog({ save }) {
  if (!save.collectionLog.length) return null
  return (
    <Box>
      <Title color="#a5acaf">RECENT DROPS</Title>
      <div className="term mt-2 flex flex-wrap gap-x-4 text-lg">
        {save.collectionLog.slice(0, 15).map((r, i) => (
          <span key={i} style={{ color: RARITY_COLOR[r.rarity] }}>{(r.type === 'hero' ? HERO_BY_ID[r.id] : GEAR_BY_ID[r.id])?.name}</span>
        ))}
      </div>
    </Box>
  )
}
