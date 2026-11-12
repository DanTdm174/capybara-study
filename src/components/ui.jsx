import { useEffect, useRef } from 'react'
import { BOSS_SPRITES, HERO_TEMPLATE, HERO_ATTACK, ITEM_ICONS, ITEM_PALETTES } from '../lib/sprites.js'
import { HERO_BY_ID } from '../lib/engine.js'
import { UNIT_THEME } from '../data/theme.js'
import { RARITY_COLOR } from './ui-kit.js'
import { critterSprite, silhouette } from '../lib/critters.js'
import { WILDCARD_BY_KEY } from '../data/wildcards.js'

// ---------------------------------------------------------------------------
// Sprite: draws a string-map sprite to a canvas, crisp at any integer scale.
// ---------------------------------------------------------------------------
export function Sprite({ rows, palette, scale = 4, className = '', flip = false, title }) {
  const ref = useRef(null)
  const h = rows?.length || 0
  const w = rows?.[0]?.length || 0
  useEffect(() => {
    const c = ref.current
    if (!c || !rows) return
    const ctx = c.getContext('2d')
    ctx.clearRect(0, 0, w, h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x]
        if (ch === '.' || ch === ' ') continue
        const col = palette[Number(ch)]
        if (!col) continue
        ctx.fillStyle = col
        ctx.fillRect(flip ? w - 1 - x : x, y, 1, 1)
      }
    }
  }, [rows, palette, w, h, flip])
  if (!rows) return null
  return <canvas ref={ref} width={w} height={h} title={title} className={`sprite ${className}`} style={{ width: w * scale, height: h * scale }} />
}

export function BossSprite({ unitId, scale = 6, className = '' }) {
  const t = UNIT_THEME[unitId]
  const s = BOSS_SPRITES[t?.sprite] || Object.values(BOSS_SPRITES)[0]
  if (!s) return null
  return <Sprite rows={s.rows} palette={s.palette} scale={scale} className={className} title={t?.boss} />
}

export function HeroSprite({ heroId, scale = 5, attacking = false, className = '' }) {
  const hero = HERO_BY_ID[heroId]
  if (!hero) return null
  const [jersey, trim, skin] = hero.palette
  const pal = ['#0b0b14', jersey, trim, skin, '#ffffff', '#a5acaf']
  return <Sprite rows={attacking ? HERO_ATTACK : HERO_TEMPLATE} palette={pal} scale={scale} className={className} title={hero.name} />
}

/** A Wildcard creature. `hidden` draws a silhouette for ones you have not met. */
export function CritterSprite({ wkey, stage = 1, hidden = false, scale = 3, className = '', flip = false }) {
  const s = hidden ? silhouette(wkey) : critterSprite(wkey, stage)
  return <Sprite rows={s.rows} palette={s.palette} scale={scale} className={className} flip={flip} title={hidden ? '???' : WILDCARD_BY_KEY[wkey]?.name} />
}

export function Icon({ name, rarity = 'common', scale = 3, className = '' }) {
  const rows = ITEM_ICONS?.[name]
  if (!rows) return null
  return <Sprite rows={rows} palette={ITEM_PALETTES[rarity] || ITEM_PALETTES.common} scale={scale} className={`inline-block align-middle ${className}`} />
}

// ---------------------------------------------------------------------------
export function Bar({ value, max, color = '#69be28', label, className = '' }) {
  const pct = Math.max(0, Math.min(100, (100 * value) / Math.max(1, max)))
  return (
    <div className={className}>
      {label && <div className="term mb-1 flex justify-between text-lg leading-none text-white/80"><span>{label}</span><span>{Math.round(value)}/{Math.round(max)}</span></div>}
      <div className="bar"><i style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  )
}

export function Box({ children, className = '', tone = '' }) {
  return <div className={`nes ${tone} p-4 ${className}`}>{children}</div>
}

export function Title({ children, className = '', color = '#ffd23f' }) {
  return <div className={`pixel text-sm sm:text-base ${className}`} style={{ color, textShadow: '3px 3px 0 #05070f' }}>{children}</div>
}


export function RarityTag({ rarity }) {
  return <span className="pixel px-1.5 py-0.5 text-[8px]" style={{ background: RARITY_COLOR[rarity], color: '#05070f' }}>{rarity.toUpperCase()}</span>
}

/** Floating "+10" style numbers. */
export function Floaters({ items }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-start justify-center">
      {items.map((f) => (
        <div key={f.id} className="pixel float-up absolute text-sm" style={{ color: f.color, textShadow: '2px 2px 0 #05070f', top: f.top ?? '30%' }}>{f.text}</div>
      ))}
    </div>
  )
}
