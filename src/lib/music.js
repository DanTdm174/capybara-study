// Music client: plays audio files the player picks, entirely on this device.
// (There is deliberately no bridge to any music app or streaming service.)
// Shape for the UI: { status, state, track, position, duration, shuffle }.
import { useCallback, useEffect, useRef, useState } from 'react'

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
