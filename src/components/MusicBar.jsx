import { useEffect, useRef, useState } from 'react'
import { useAppleMusic, useLocalMusic, fetchPlaylists } from '../lib/music.js'

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export function MusicBar({ save, setSave }) {
  const source = save.settings.musicSource
  const apple = useAppleMusic(source === 'apple', save.settings.playlistId)
  const local = useLocalMusic()
  const m = source === 'apple' ? apple : local
  const [open, setOpen] = useState(false)
  const [playlists, setPlaylists] = useState(null)
  const fileRef = useRef(null)
  const set = (k, v) => setSave((s) => ({ ...s, settings: { ...s.settings, [k]: v } }))

  useEffect(() => {
    if (open && source === 'apple' && !playlists) fetchPlaylists().then(setPlaylists).catch(() => setPlaylists([]))
  }, [open, source, playlists])

  const offline = source === 'apple' && apple.status === 'offline'
  const empty = source === 'local' && local.status === 'empty'
  const playing = m.state === 'playing'
  const current = playlists?.find((p) => p.id === save.settings.playlistId)

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-2 pb-2">
      <div className="nes nes-green mx-auto max-w-4xl p-2">
        <div className="flex items-center gap-2">
          <div className="pixel hidden text-[9px] text-hawk sm:block">♪ JUKEBOX</div>
          <div className="min-w-0 flex-1">
            {offline ? (
              <div className="term truncate text-lg text-blood">Music.app bridge offline. Run <b>npm run dev</b>, or switch to LOCAL files ▸</div>
            ) : empty ? (
              <div className="term truncate text-lg text-white/60">Pick audio files to build a local playlist ▸</div>
            ) : m.track ? (
              <div className="term truncate text-lg leading-tight"><span className="text-gold">{m.track.name}</span> <span className="text-white/60">· {m.track.artist}</span></div>
            ) : (
              <div className="term truncate text-lg text-white/60">{source === 'apple' ? 'Press ▶ to shuffle-start your playlist' : 'Ready'}</div>
            )}
            {m.track && m.duration > 0 && (
              <div className="mt-0.5 flex items-center gap-2">
                <div className="bar h-1.5 flex-1" style={{ height: 6, boxShadow: '0 0 0 2px #eef3f7' }}><i style={{ width: `${(100 * m.position) / m.duration}%`, background: '#69be28' }} /></div>
                <span className="term text-sm text-white/50">{mmss(m.position)}/{mmss(m.duration)}</span>
              </div>
            )}
          </div>
          <button className="btn btn-sm btn-dark" disabled={offline || empty || m.busy} onClick={m.prev} aria-label="Previous">⏮</button>
          <button className="btn btn-sm" disabled={offline || empty || m.busy} onClick={m.playPause} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '⏸' : '▶'}</button>
          <button className="btn btn-sm btn-dark" disabled={offline || empty || m.busy} onClick={m.next} aria-label="Skip">⏭</button>
          <button className={`btn btn-sm ${m.shuffle ? 'btn-gold' : 'btn-dark'}`} disabled={offline || empty || m.busy} onClick={() => m.setShuffle(!m.shuffle)} aria-label="Shuffle" title={m.shuffle ? 'Shuffle ON' : 'Shuffle OFF'}>🔀</button>
          <button className="btn btn-sm btn-dark" onClick={() => setOpen((v) => !v)} aria-label="Music settings">{open ? '▾' : '▴'}</button>
        </div>
        {open && (
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-white/20 pt-2">
            <span className="pixel text-[9px] text-white/60">SOURCE</span>
            <button className={`btn btn-sm ${source === 'apple' ? 'btn-gold' : 'btn-dark'}`} onClick={() => set('musicSource', 'apple')}>Apple Music</button>
            <button className={`btn btn-sm ${source === 'local' ? 'btn-gold' : 'btn-dark'}`} onClick={() => set('musicSource', 'local')}>Local files</button>
            {source === 'apple' && (
              <>
                <select
                  className="term bg-ink px-2 py-1 text-lg"
                  style={{ boxShadow: '0 0 0 3px #eef3f7' }}
                  value={save.settings.playlistId}
                  onChange={(e) => set('playlistId', e.target.value)}
                >
                  {!playlists && <option value={save.settings.playlistId}>Miggy’s Playlist</option>}
                  {playlists?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <button className="btn btn-sm btn-blue" disabled={offline || apple.busy} onClick={apple.startPlaylist}>🔀 Shuffle-play {current?.name || 'playlist'}</button>
              </>
            )}
            {source === 'local' && (
              <>
                <input ref={fileRef} type="file" accept="audio/*" multiple className="hidden" onChange={(e) => local.load(e.target.files)} />
                <button className="btn btn-sm btn-blue" onClick={() => fileRef.current?.click()}>📂 Choose songs</button>
                {local.count > 0 && <span className="term text-lg text-white/60">{local.count} tracks loaded</span>}
              </>
            )}
            {apple.error && source === 'apple' && <span className="term text-base text-blood">{apple.error}</span>}
          </div>
        )}
      </div>
    </div>
  )
}
