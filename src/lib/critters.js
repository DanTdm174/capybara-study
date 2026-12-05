// Procedural 8-bit Wildcard sprites. Every creature is drawn from a seeded
// "genome" (a half-grid of random values from its key), mirrored left-right so
// it reads as a creature. Later stages render the SAME genome at a larger size
// and add features, so an evolution still looks like the same animal.
// Output matches the Sprite component: { rows: string[], palette: string[] }.
import { makeRng, hash } from '../gen/core.js'
import { UNIT_BY_ID } from '../data/units.js'

export const CRITTER_SIZE = 20 // every sprite is 20x20, so cards line up
const G = 8 // genome half-grid resolution
// palette slots: 0 outline, 1 body, 2 shade, 3 highlight, 4 eye white, 5 gold (BEST FRIEND trim)
const BODY = { 1: { w: 10, h: 10 }, 2: { w: 14, h: 13 }, 3: { w: 16, h: 15 } }

const cache = new Map()

// ---------------------------------------------------------------------------
// Names for critters nobody hand-named (courses made on this device, new units).
// Built from the concept key, so the same concept always gets the same name.
// ---------------------------------------------------------------------------
const NAME_A = ['Moss', 'Pebble', 'Reed', 'Fern', 'Mist', 'Steam', 'Clover', 'Dew', 'Willow', 'Bamboo', 'Lotus', 'Plum', 'Maple', 'Cedar', 'Ember', 'Brook', 'Thistle', 'Acorn', 'Lichen', 'Sedge', 'Puddle', 'Drizzle', 'Petal', 'Bramble']
const NAME_B = ['newt', 'wren', 'vole', 'toad', 'finch', 'snail', 'loach', 'moth', 'shrew', 'crab', 'heron', 'koi', 'pika', 'gecko', 'bunting', 'minnow', 'beetle', 'lark', 'mole', 'skink', 'robin', 'otter', 'hare', 'duckling']
/** `taken`: names already in use; a clash gets the next free numeral. */
export function critterName(key, taken = new Set()) {
  const rng = makeRng(parseInt(hash(`name:${key}`), 36) >>> 0)
  const base = `${rng.pick(NAME_A)}${rng.pick(NAME_B)}`
  if (!taken.has(base)) return base
  for (let n = 2; ; n++) if (!taken.has(`${base} ${n}`)) return `${base} ${n}`
}

export function critterSprite(key, stage = 1) {
  const ck = `${key}#${stage}`
  if (cache.has(ck)) return cache.get(ck)
  const out = draw(key, stage)
  cache.set(ck, out)
  return out
}

/** All-dark version for Wildcards you have not met yet. */
export function silhouette(key) {
  const { rows } = critterSprite(key, 1)
  return { rows, palette: ['#17302c', '#254640', '#254640', '#254640', '#254640', '#254640'] }
}

function draw(key, stage) {
  const seed = parseInt(hash(key), 36) >>> 0
  const rng = makeRng(seed)
  const genome = Array.from({ length: G }, () => Array.from({ length: G / 2 }, () => rng.next()))
  const density = 0.38 + rng.next() * 0.2
  const eyeRow = 0.25 + rng.next() * 0.15
  const eyeCol = 1 + Math.floor(rng.next() * 2) // 1..2 cells from the midline
  const hasEars = rng.next() < 0.6
  const legs = rng.next() < 0.7

  const N = CRITTER_SIZE
  const grid = Array.from({ length: N }, () => Array(N).fill(0)) // 0 empty, else palette index
  const { w, h } = BODY[stage] || BODY[1]
  const top = N - h - 1
  const left = (N - w) / 2
  const half = w / 2

  // body: ellipse mask x genome, mirrored
  for (let y = 0; y < h; y++) {
    const v = y / h
    const dy = (v - 0.55) / 0.55
    for (let x = 0; x < half; x++) {
      const u = (half - 1 - x) / half // 0 at the midline, ~1 at the edge
      const r = u * u + dy * dy
      if (r > 1) continue
      const gene = genome[Math.min(G - 1, Math.floor(v * G))][Math.min(G / 2 - 1, Math.floor(u * (G / 2)))]
      const solid = r < 0.45 || gene > 1 - density - (1 - r) * 0.35
      if (!solid) continue
      const col = v > 0.68 ? 2 : v < 0.22 && gene > 0.5 ? 3 : gene > 0.86 ? 3 : 1
      grid[top + y][left + x] = col
      grid[top + y][left + w - 1 - x] = col
    }
  }
  // make sure the midline column is solid enough to read as one body
  for (let y = Math.floor(h * 0.15); y < Math.floor(h * 0.9); y++) {
    for (const x of [left + half - 1, left + half]) if (!grid[top + y][x]) grid[top + y][x] = 1
  }
  // ears / horns
  if (hasEars || stage === 3) {
    const ex = left + Math.max(1, Math.floor(half * 0.35))
    for (let k = 1; k <= (stage === 1 ? 1 : 2); k++) {
      const c = stage === 3 ? 5 : 1
      grid[top - k + 1][ex] ||= c
      grid[top - k + 1][N - 1 - ex] ||= c
    }
  }
  // legs
  if (legs) {
    const ly = top + h
    const lx = left + Math.max(1, Math.floor(half * 0.4))
    if (ly < N) { grid[ly][lx] = 2; grid[ly][N - 1 - lx] = 2 }
  }
  // eyes: always on the body, mirrored
  const ey = top + Math.max(1, Math.round(h * eyeRow))
  const exL = left + half - 1 - eyeCol
  const exR = left + half + eyeCol
  for (const x of [exL, exR]) { grid[ey][x] = 4; grid[ey + 1][x] = stage >= 2 ? 0 : 4 }
  // BEST FRIEND: a gold crest down the middle of the head
  if (stage === 3) {
    grid[top][left + half - 1] = 5
    grid[top][left + half] = 5
    if (top - 1 >= 0) { grid[top - 1][left + half - 1] = 5; grid[top - 1][left + half] = 5 }
  }
  // outline: any empty cell touching a filled one
  const filled = grid.map((r) => r.map((c) => c !== 0))
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (filled[y][x]) continue
      const near = (yy, xx) => yy >= 0 && yy < N && xx >= 0 && xx < N && filled[yy][xx]
      if (near(y - 1, x) || near(y + 1, x) || near(y, x - 1) || near(y, x + 1)) grid[y][x] = 9 // temp marker
    }
  }
  const rows = grid.map((r) => r.map((c) => (c === 9 ? '0' : c === 0 ? '.' : String(c))).join(''))
  return { rows, palette: paletteFor(key, seed, stage) }
}

// ---------------------------------------------------------------------------
// color: the unit's color, hue-shifted per creature so a unit's Wildcards differ
// ---------------------------------------------------------------------------
function paletteFor(key, seed, stage) {
  const unitId = key.split('/')[0]
  const base = UNIT_BY_ID[unitId]?.color || '#8fd45a'
  const [hh, s, l] = hexToHsl(base)
  const shift = ((seed % 61) - 30) // ±30 degrees
  const hue = (hh + shift + 360) % 360
  const sat = Math.min(0.95, s + (stage === 3 ? 0.08 : 0))
  return [
    '#1b130f',
    hslToHex(hue, sat, Math.max(0.35, Math.min(0.62, l))),
    hslToHex(hue, sat, Math.max(0.18, l - 0.22)),
    hslToHex(hue, Math.max(0.2, sat - 0.25), Math.min(0.9, l + 0.22)),
    '#ffffff',
    '#f6c945',
  ]
}

function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  const l = (mx + mn) / 2
  if (mx === mn) return [0, 0, l]
  const d = mx - mn
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}

function hslToHex(h, s, l) {
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))))
  return `#${[f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, '0')).join('')}`
}
