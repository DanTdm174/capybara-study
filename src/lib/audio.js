// Tiny Web Audio synth. One lazily-created AudioContext, everything routed through a master gain.
let ctx = null
let master = null
let muted = false

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 0.35
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function unlockAudio() {
  ensure()
}

export function setMuted(m) {
  muted = m
  if (master && ctx) master.gain.setTargetAtTime(m ? 0 : 0.35, ctx.currentTime, 0.02)
}

function tone(freq, start, dur, { type = 'sine', vol = 0.3, slideTo } = {}) {
  const c = ensure()
  if (!c) return
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(vol, start + 0.01)
  g.gain.exponentialRampToValueAtTime(0.001, start + dur)
  osc.connect(g).connect(master)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

// Slot-machine ticks: start fast, then the intervals stretch out over `duration` seconds.
export function playReelTicks(duration = 2.5) {
  const c = ensure()
  if (!c) return
  const t0 = c.currentTime + 0.02
  let t = 0
  let i = 0
  while (t < duration) {
    const progress = t / duration
    tone(1400 + (i % 2) * 300, t0 + t, 0.035, { type: 'square', vol: 0.12 })
    t += 0.04 + progress * progress * 0.22
    i++
  }
  // the final "clunk" when the reel lands
  tone(180, t0 + duration, 0.18, { type: 'triangle', vol: 0.4, slideTo: 90 })
}

// A rising arpeggio that gets longer and higher with each rarity tier (0 = common ... 3 = mythic).
export function playRarityChime(tier) {
  const c = ensure()
  if (!c) return
  const base = [523.25, 587.33, 659.25, 783.99][tier] // C5 D5 E5 G5
  const ratios = [1, 1.25, 1.5, 2, 2.5, 3, 4]
  const count = 3 + tier
  const step = 0.09 - tier * 0.01
  const t0 = c.currentTime + 0.05
  for (let i = 0; i < count; i++) {
    tone(base * ratios[i], t0 + i * step, 0.35 + tier * 0.1, { type: tier >= 2 ? 'sawtooth' : 'triangle', vol: 0.18 })
  }
  if (tier === 3) {
    // jackpot shimmer
    for (let i = 0; i < 10; i++) tone(2000 + Math.random() * 2000, t0 + 0.5 + i * 0.06, 0.12, { vol: 0.08 })
  }
}

export function playHit(crit = false) {
  const c = ensure()
  if (!c) return
  const t = c.currentTime + 0.01
  tone(crit ? 880 : 660, t, 0.12, { type: 'square', vol: 0.2, slideTo: crit ? 1760 : 990 })
  if (crit) tone(1320, t + 0.08, 0.2, { type: 'triangle', vol: 0.18 })
}

export function playMiss() {
  const c = ensure()
  if (!c) return
  tone(220, c.currentTime + 0.01, 0.35, { type: 'sawtooth', vol: 0.2, slideTo: 80 })
}

export function playFever() {
  const c = ensure()
  if (!c) return
  const t0 = c.currentTime + 0.02
  ;[440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => tone(f, t0 + i * 0.05, 0.3, { type: 'sawtooth', vol: 0.15 }))
}

export function playVictory() {
  const c = ensure()
  if (!c) return
  const t0 = c.currentTime + 0.02
  ;[523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
    tone(f, t0 + i * 0.12, i === 5 ? 0.6 : 0.18, { type: 'square', vol: 0.16 }),
  )
}

export function playClick() {
  const c = ensure()
  if (!c) return
  tone(900, c.currentTime + 0.005, 0.05, { type: 'triangle', vol: 0.12 })
}
