// Music client. Two sources:
//  1. 'apple': drives Music.app through the local Vite bridge (server/music-bridge.js)
//  2. 'local': plays audio files the user picks, entirely in the browser
// Both expose the same shape to the UI: { state, track, position, duration, shuffle }.
import { useCallback, useEffect, useRef, useState } from 'react'

async function call(action, { method = 'POST', query = '' } = {}) {
  const res = await fetch(`/api/music/${action}${query}`, { method })
  const body = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }))
  if (!body.ok) throw new Error(body.error || `HTTP ${res.status}`)
  return body
}

export function useAppleMusic(enabled, playlistId) {
  const [st, setSt] = useState({ status: 'connecting' }) // connecting | ready | offline
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)

  const refresh = useCallback(async () => {
    try {
      const s = await call('state', { method: 'GET' })
      if (alive.current) setSt({ status: 'ready', ...s })
    } catch (e) {
      if (alive.current) setSt({ status: 'offline', error: e.message })
    }
  }, [])

  useEffect(() => {
    alive.current = true
    if (!enabled) return undefined
    // polling an external system (Music.app); refresh only sets state after its await
    // oxlint-disable-next-line react/set-state-in-effect
    refresh()
    const id = setInterval(() => { if (document.visibilityState === 'visible') refresh() }, 2500)
    return () => { alive.current = false; clearInterval(id) }
  }, [enabled, refresh])

  const act = useCallback(async (action, query = '') => {
    setBusy(true)
    try {
      const s = await call(action, { query })
      setSt({ status: 'ready', ...s })
    } catch (e) {
      setSt((p) => ({ ...p, error: e.message }))
    } finally {
      setBusy(false)
    }
  }, [])

  // Nothing loaded in Music.app yet → start our playlist shuffled; otherwise plain play/pause.
  const playPause = useCallback(() => {
    // stopped, or paused on some other playlist → shuffle-start the chosen one
    if (st.state === 'stopped' || !st.track || (st.state !== 'playing' && st.playlistId && st.playlistId !== playlistId)) return act('start', `?id=${playlistId}`)
    return act('toggle')
  }, [act, st.state, st.track, st.playlistId, playlistId])

  return {
    ...st,
    busy,
    playPause,
    startPlaylist: () => act('start', `?id=${playlistId}`),
    next: () => act('next'),
    prev: () => act('prev'),
    setShuffle: (on) => act(on ? 'shuffle-on' : 'shuffle-off'),
    refresh,
  }
}

export async function fetchPlaylists() {
  return (await call('playlists', { method: 'GET' })).playlists
}

// ---------------------------------------------------------------------------
// Local files: an <audio> element plus a shuffled play order.
// ---------------------------------------------------------------------------
export function useLocalMusic() {
  const audio = useRef(null)
  const [files, setFiles] = useState([]) // [{ name, url }]
  const [order, setOrder] = useState([])
  const [pos, setPos] = useState(0)
  const [shuffle, setShuffleState] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState({ position: 0, duration: 0 })

  if (!audio.current && typeof Audio !== 'undefined') audio.current = new Audio()

  const makeOrder = (n, sh) => {
    const o = [...Array(n).keys()]
    if (sh) for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] }
    return o
  }

  const load = useCallback((fileList) => {
    const list = [...fileList].filter((f) => f.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(f.name))
      .map((f) => ({ name: f.name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(f) }))
    if (!list.length) return
    setFiles((old) => { old.forEach((f) => URL.revokeObjectURL(f.url)); return list })
    setOrder(makeOrder(list.length, shuffle))
    setPos(0)
  }, [shuffle])

  const current = files[order[pos]]

  useEffect(() => {
    const a = audio.current
    if (!a || !current) return
    a.src = current.url
    if (playing) a.play().catch(() => setPlaying(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.url])

  useEffect(() => {
    const a = audio.current
    if (!a) return undefined
    const onEnd = () => setPos((p) => (p + 1) % Math.max(1, order.length))
    const onTime = () => setTime({ position: a.currentTime || 0, duration: a.duration || 0 })
    a.addEventListener('ended', onEnd)
    a.addEventListener('timeupdate', onTime)
    return () => { a.removeEventListener('ended', onEnd); a.removeEventListener('timeupdate', onTime) }
  }, [order.length])

  useEffect(() => () => audio.current?.pause(), [])

  return {
    status: files.length ? 'ready' : 'empty',
    state: playing ? 'playing' : 'paused',
    track: current ? { name: current.name, artist: 'Local file', album: '' } : null,
    position: Math.round(time.position),
    duration: Math.round(time.duration),
    shuffle,
    count: files.length,
    load,
    playPause: () => {
      const a = audio.current
      if (!a || !current) return
      if (a.paused) { a.play().then(() => setPlaying(true)).catch(() => setPlaying(false)) } else { a.pause(); setPlaying(false) }
    },
    next: () => setPos((p) => (p + 1) % Math.max(1, order.length)),
    prev: () => {
      const a = audio.current
      if (a && a.currentTime > 3) a.currentTime = 0
      else setPos((p) => (p - 1 + order.length) % Math.max(1, order.length))
    },
    setShuffle: (on) => {
      setShuffleState(on)
      const cur = order[pos]
      const o = makeOrder(files.length, on).filter((i) => i !== cur)
      setOrder(cur == null ? o : [cur, ...o])
      setPos(0)
    },
  }
}
