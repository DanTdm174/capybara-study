// Vite plugin: a tiny local bridge from the browser to Music.app (macOS).
// Only FIXED AppleScripts run, chosen from an allowlist. The one dynamic input
// (a playlist persistent ID) must match /^[0-9A-F]{16}$/ and is passed as argv,
// never interpolated into script text.
import { execFile } from 'node:child_process'

export const DEFAULT_PLAYLIST_ID = '0011C454DC5B4A85' // "Miggy's Playlist"

const STATE = `
tell application "Music"
  set sh to shuffle enabled as string
  set ps to player state as string
  set pl to ""
  set pid to ""
  try
    set pl to name of current playlist
    set pid to persistent ID of current playlist
  end try
  if ps is "stopped" then return ps & "\t" & sh & "\t\t\t\t0\t0\t" & pl & "\t" & pid
  set t to current track
  return ps & "\t" & sh & "\t" & (name of t) & "\t" & (artist of t) & "\t" & (album of t) & "\t" & ((player position) as integer) & "\t" & ((duration of t) as integer) & "\t" & pl & "\t" & pid
end tell`

const SCRIPTS = {
  state: STATE,
  start: `on run argv
  tell application "Music"
    set p to (first playlist whose persistent ID is (item 1 of argv))
    set shuffle enabled to true
    play p
  end tell
end run`,
  toggle: 'tell application "Music" to playpause',
  pause: 'tell application "Music" to pause',
  next: 'tell application "Music" to next track',
  prev: 'tell application "Music" to back track',
  'shuffle-on': 'tell application "Music" to set shuffle enabled to true',
  'shuffle-off': 'tell application "Music" to set shuffle enabled to false',
  playlists: `
tell application "Music"
  set out to ""
  repeat with p in (user playlists whose special kind is none and smart is false)
    set out to out & (persistent ID of p) & "\t" & (name of p) & "\n"
  end repeat
  return out
end tell`,
}

function run(name, args = []) {
  return new Promise((resolve, reject) => {
    execFile('osascript', ['-e', SCRIPTS[name], ...args], { timeout: 8000 }, (err, stdout) => {
      if (err) reject(err)
      else resolve(stdout.replace(/\n$/, ''))
    })
  })
}

async function readState() {
  const [state, shuffle, name, artist, album, pos, dur, playlist, playlistId] = (await run('state')).split('\t')
  return { ok: true, state, shuffle: shuffle === 'true', track: name ? { name, artist, album } : null, position: Number(pos) || 0, duration: Number(dur) || 0, playlist, playlistId }
}

const settle = (ms) => new Promise((r) => setTimeout(r, ms))

// Only this machine's own page may drive Music.app. Without these checks any
// website open in the browser could POST here (a "simple" cross-site request
// needs no CORS preflight), and a DNS-rebinding page could even read state.
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
const hostnameOf = (host) => {
  try { return new URL(`http://${host}`).hostname } catch { return '' }
}
export function isSameOriginLocal(headers) {
  if (!LOOPBACK.has(hostnameOf(headers.host || ''))) return false // blocks DNS rebinding
  const site = headers['sec-fetch-site']
  if (site && site !== 'same-origin' && site !== 'none') return false // modern browsers label cross-site requests
  const origin = headers.origin
  if (origin && origin !== 'null') {
    try {
      if (new URL(origin).host !== headers.host) return false
    } catch {
      return false
    }
  } else if (origin === 'null') return false // sandboxed iframes / file:// pages
  return true
}

function middleware() {
  return async (req, res, next) => {
    if (!req.url?.startsWith('/api/music')) return next()
    const url = new URL(req.url, 'http://x')
    const action = url.pathname.replace('/api/music/', '').replace('/api/music', 'state') || 'state'
    const send = (code, body) => {
      res.statusCode = code
      res.setHeader('content-type', 'application/json')
      res.setHeader('cache-control', 'no-store')
      res.end(JSON.stringify(body))
    }
    if (!isSameOriginLocal(req.headers)) return send(403, { ok: false, error: 'music bridge only answers this app on localhost' })
    if (process.platform !== 'darwin') return send(501, { ok: false, error: 'Music bridge needs macOS' })
    if (action !== 'state' && action !== 'playlists' && req.method !== 'POST') return send(405, { ok: false, error: 'POST required' })
    try {
      if (action === 'state') return send(200, await readState())
      if (action === 'playlists') {
        const out = await run('playlists')
        const list = out.split('\n').filter(Boolean).map((l) => { const [id, name] = l.split('\t'); return { id, name } })
        return send(200, { ok: true, playlists: list, defaultId: DEFAULT_PLAYLIST_ID })
      }
      if (action === 'start') {
        const id = url.searchParams.get('id') || DEFAULT_PLAYLIST_ID
        if (!/^[0-9A-F]{16}$/.test(id)) return send(400, { ok: false, error: 'bad playlist id' })
        await run('start', [id])
      } else if (Object.hasOwn(SCRIPTS, action) && action !== 'state' && action !== 'playlists') {
        await run(action)
      } else {
        return send(404, { ok: false, error: 'unknown action' })
      }
      await settle(action === 'next' || action === 'prev' || action === 'start' ? 900 : 150) // Music.app needs a beat before it reports the new track
      return send(200, await readState())
    } catch (e) {
      return send(502, { ok: false, error: String(e.message || e).slice(0, 200) })
    }
  }
}

export default function musicBridge() {
  return {
    name: 'music-bridge',
    configureServer(server) { server.middlewares.use(middleware()) },
    configurePreviewServer(server) { server.middlewares.use(middleware()) },
  }
}
