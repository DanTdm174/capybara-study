import { useEffect, useRef } from 'react'
import { BOSS_SPRITES, HERO_TEMPLATE, HERO_ATTACK, ITEM_ICONS, ITEM_PALETTES } from '../lib/sprites.js'
import { HERO_BY_ID } from '../lib/engine.js'
import { UNIT_THEME, WORLD } from '../data/theme.js'
import { RARITY_COLOR } from './ui-kit.js'
import { artFor } from '../data/art.js'
import { critterSprite, silhouette } from '../lib/critters.js'
import { WILDCARD_BY_KEY } from '../data/wildcards.js'
import { COURSES, COURSE_BY_ID, UNIT_BY_ID, unitTag, unitLabel } from '../data/courses.js'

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

/** Player-supplied art (src/art/) in a box the size the pixel sprite would take. */
function ArtImage({ src, size, className = '', flip = false, title }) {
  return <img src={src} alt={title || ''} title={title} className={className} style={{ width: size, height: size, objectFit: 'contain', transform: flip ? 'scaleX(-1)' : undefined }} />
}

/** A wide picture slot. Renders nothing until its file exists. */
export function Scene({ slot, alt = '', className = '' }) {
  const src = artFor(slot)
  return src ? <img src={src} alt={alt} className={`w-full ${className}`} style={{ maxHeight: 260, objectFit: 'cover', boxShadow: '0 0 0 3px #f3ead7' }} /> : null
}

export function BossSprite({ unitId, scale = 6, className = '' }) {
  const t = UNIT_THEME[unitId]
  const art = artFor(`rival-${t?.sprite}`)
  if (art) return <ArtImage src={art} size={24 * scale} className={className} title={t?.boss} />
  // courses without a hand-drawn rival borrow one of the animals, picked by unit id
  const all = Object.values(BOSS_SPRITES)
  const s = BOSS_SPRITES[t?.sprite] || all[[...String(unitId)].reduce((n, c) => n + c.charCodeAt(0), 0) % all.length]
  if (!s) return null
  return <Sprite rows={s.rows} palette={s.palette} scale={scale} className={className} title={t?.boss} />
}

export function HeroSprite({ heroId, scale = 5, attacking = false, className = '' }) {
  const hero = HERO_BY_ID[heroId]
  if (!hero) return null
  const art = (attacking && artFor(`companion-${heroId}-cheer`)) || artFor(`companion-${heroId}`)
  if (art) return <ArtImage src={art} size={16 * scale} className={className} title={hero.name} />
  const [fur, accessory, muzzle] = hero.palette
  const pal = ['#1b130f', fur, accessory, muzzle, '#ffffff', '#b9b2a3']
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
export function Bar({ value, max, color = '#8fd45a', label, className = '' }) {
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

export function Title({ children, className = '', color = '#f6c945' }) {
  return <div className={`pixel text-sm sm:text-base ${className}`} style={{ color, textShadow: '3px 3px 0 #0e1a18' }}>{children}</div>
}


export function RarityTag({ rarity }) {
  return <span className="pixel px-1.5 py-0.5 text-[8px]" style={{ background: RARITY_COLOR[rarity], color: '#0e1a18' }}>{WORLD.rarity[rarity]}</span>
}

/** Floating "+10" style numbers. */
export function Floaters({ items }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-start justify-center">
      {items.map((f) => (
        <div key={f.id} className="pixel float-up absolute text-sm" style={{ color: f.color, textShadow: '2px 2px 0 #0e1a18', top: f.top ?? '30%' }}>{f.text}</div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Course-aware pieces. Screens never name a course themselves: they render
// whatever the registry holds, grouped by course, however many there are.
// ---------------------------------------------------------------------------
/** 'STATS U3' in the unit's color. */
export function UnitTag({ unitId, className = 'pixel text-[9px]', suffix = '' }) {
  const u = UNIT_BY_ID[unitId]
  if (!u) return null
  return <span className={className} style={{ color: u.color }}>{unitTag(u).toUpperCase()}{suffix}</span>
}

/** One choice out of "all" plus the given courses. `value` is 'all' or a course id. */
export function CoursePicker({ value, onChange, courses = COURSES, allLabel = 'All courses', showAll = true }) {
  if (courses.length < 2 && showAll) return null
  return (
    <div className="flex flex-wrap gap-1">
      {showAll && <button className={`btn btn-sm ${value === 'all' ? 'btn-blue' : 'btn-dark'}`} onClick={() => onChange('all')}>{allLabel}</button>}
      {courses.map((c) => (
        <button key={c.id} className={`btn btn-sm ${value === c.id ? 'btn-blue' : 'btn-dark'}`} onClick={() => onChange(c.id)}>{c.shortLabel}</button>
      ))}
    </div>
  )
}

/** Switch courses on and off (the player's enabled list). At least one stays on. */
export function CourseToggles({ enabledIds, onChange }) {
  if (COURSES.length < 2) return null
  const on = new Set(enabledIds)
  const toggle = (id) => {
    const next = new Set(on)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    if (next.size) onChange(COURSES.filter((c) => next.has(c.id)).map((c) => c.id))
  }
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="pixel mr-1 text-[9px] text-white/60">COURSES</span>
      {COURSES.map((c) => (
        <button key={c.id} className={`btn btn-sm ${on.has(c.id) ? 'btn-blue' : 'btn-dark'}`} aria-pressed={on.has(c.id)} onClick={() => toggle(c.id)}>{on.has(c.id) ? '✓ ' : ''}{c.shortLabel}</button>
      ))}
    </div>
  )
}

/** A <select> of units, grouped by course. */
export function UnitSelect({ value, onChange, units, placeholder = 'Pick one unit…', className = '' }) {
  const groups = COURSES.map((c) => ({ c, list: units.filter((u) => u.courseId === c.id) })).filter((g) => g.list.length)
  return (
    <select className={`term bg-ink px-2 py-1 text-lg ${className}`} style={{ boxShadow: '0 0 0 3px #f3ead7' }} value={value || ''} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {groups.map(({ c, list }) => (
        <optgroup key={c.id} label={c.name}>
          {list.map((u) => <option key={u.id} value={u.id}>{unitLabel(u)}</option>)}
        </optgroup>
      ))}
    </select>
  )
}

/** A course's trademark notice. Renders nothing for a course without one. */
export function CourseNotice({ courseId, className = '' }) {
  const c = COURSE_BY_ID[courseId]
  if (!c?.disclaimer) return null
  return <p className={`term text-base leading-tight text-white/45 ${className}`}>{c.disclaimer}</p>
}
