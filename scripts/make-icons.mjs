// Draws the app icons (PWA + macOS + favicon) as pixel art from the game's own
// capybara icon sprite (APP_ICON in src/lib/sprites.js). No image tools needed:
// writes PNGs with node:zlib.
// Run: node scripts/make-icons.mjs
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { APP_ICON } from '../src/lib/sprites.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const { rows, palette } = APP_ICON
const SPRITE = rows.length // 20x20

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const PINE = hex('#17302c')
const INK = hex('#0e1a18')
const GOLD = hex('#f6c945')
const STEAM = hex('#254640')

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body))
  return Buffer.concat([len, body, sum])
}
function png(size, pixel) {
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const [r, g, b, a = 255] = pixel(x, y)
      raw.set([r, g, b, a], y * (size * 4 + 1) + 1 + x * 4)
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr.set([8, 6, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

/**
 * pad: fraction of the canvas kept clear around the sprite (maskable icons need ~20%).
 * round: corner radius as a fraction (macOS-style squircle-ish); 0 = full-bleed square.
 */
function icon(size, { pad = 0.14, round = 0, border = true } = {}) {
  const grid = 26 // art grid: 20px sprite + 3px margin each side
  const inner = size * (1 - 2 * pad)
  const cell = inner / grid
  const off = size * pad
  const rad = round * size
  const inside = (x, y) => {
    if (!rad) return true
    const cx = Math.min(Math.max(x, rad), size - rad)
    const cy = Math.min(Math.max(y, rad), size - rad)
    return (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad
  }
  return png(size, (x, y) => {
    if (!inside(x + 0.5, y + 0.5)) return [0, 0, 0, 0]
    const gx = Math.floor((x - off) / cell)
    const gy = Math.floor((y - off) / cell)
    if (gx < 0 || gy < 0 || gx >= grid || gy >= grid) return PINE
    if (border && (gx === 0 || gy === 0 || gx === grid - 1 || gy === grid - 1)) return GOLD
    if (border && (gx === 1 || gy === 1 || gx === grid - 2 || gy === grid - 2)) return INK
    const sx = gx - 3
    const sy = gy - 3
    if (sx >= 0 && sy >= 0 && sx < SPRITE && sy < SPRITE) {
      const ch = rows[sy][sx]
      if (ch !== '.') return hex(palette[Number(ch)])
    }
    if ((gx * 7 + gy * 3) % 11 === 0 && gy < 9) return STEAM // a little steam in the night air
    return PINE
  })
}

const out = join(root, 'public/icons')
mkdirSync(out, { recursive: true })
const files = {
  'icon-192.png': icon(192, { pad: 0.04 }),
  'icon-512.png': icon(512, { pad: 0.04 }),
  'maskable-512.png': icon(512, { pad: 0.16, border: false }),
  'apple-touch-icon.png': icon(180, { pad: 0.06, border: false }),
}
for (const [name, buf] of Object.entries(files)) writeFileSync(join(out, name), buf)

// macOS iconset (the build script turns this into AppIcon.icns with iconutil)
const iconset = join(root, 'native/macos/AppIcon.iconset')
mkdirSync(iconset, { recursive: true })
for (const s of [16, 32, 128, 256, 512]) {
  writeFileSync(join(iconset, `icon_${s}x${s}.png`), icon(s, { pad: 0.1, round: 0.2 }))
  writeFileSync(join(iconset, `icon_${s}x${s}@2x.png`), icon(s * 2, { pad: 0.1, round: 0.2 }))
}

// favicon: the same sprite as crisp SVG rects
const cells = rows.flatMap((r, y) => [...r].map((ch, x) => (ch === '.' ? '' : `<rect x="${x + 2}" y="${y + 2}" width="1.02" height="1.02" fill="${palette[Number(ch)]}"/>`))).join('')
writeFileSync(join(root, 'public/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" shape-rendering="crispEdges"><rect width="24" height="24" rx="5" fill="#17302c"/>${cells}</svg>\n`)
console.log(`wrote ${Object.keys(files).length} web icons to public/icons and a macOS iconset`)
