import { useRef, useState } from 'react'
import { useLocalMusic } from '../lib/music.js'

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** Background music from audio files the player picks. Nothing is uploaded; nothing else on the device is controlled. */
export function MusicBar() {
  const m = useLocalMusic()
  const [open, setOpen] = useState(false)
  const fileRef = useRef(null)
  const empty = m.status === 'empty'
  const playing = m.state === 'playing'

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-2 pb-2">
      <div className="nes nes-green mx-auto max-w-4xl p-2">
        <input ref={fileRef} type="file" accept="audio/*" multiple className="hidden" onChange={(e) => m.load(e.target.files)} />
        <div className="flex items-center gap-2">
          <div className="pixel hidden text-[9px] text-moss sm:block">♪ MUSIC</div>
          <div className="min-w-0 flex-1">
            {empty ? (
              <button className="term block w-full truncate text-left text-lg text-white/60" onClick={() => fileRef.current?.click()}>Pick your own audio files to study to ▸</button>
            ) : m.track ? (
              <div className="term truncate text-lg leading-tight"><span className="text-gold">{m.track.name}</span></div>
            ) : (
              <div className="term truncate text-lg text-white/60">Ready</div>
            )}
            {m.track && m.duration > 0 && (
              <div className="mt-0.5 flex items-center gap-2">
                <div className="bar h-1.5 flex-1" style={{ height: 6, boxShadow: '0 0 0 2px #f3ead7' }}><i style={{ width: `${(100 * m.position) / m.duration}%`, background: '#8fd45a' }} /></div>
                <span className="term text-sm text-white/50">{mmss(m.position)}/{mmss(m.duration)}</span>
              </div>
            )}
          </div>
          <button className="btn btn-sm btn-dark" disabled={empty} onClick={m.prev} aria-label="Previous">⏮</button>
          <button className="btn btn-sm" disabled={empty} onClick={m.playPause} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '⏸' : '▶'}</button>
          <button className="btn btn-sm btn-dark" disabled={empty} onClick={m.next} aria-label="Skip">⏭</button>
          <button className={`btn btn-sm ${m.shuffle ? 'btn-gold' : 'btn-dark'}`} disabled={empty} onClick={() => m.setShuffle(!m.shuffle)} aria-label="Shuffle" title={m.shuffle ? 'Shuffle ON' : 'Shuffle OFF'}>🔀</button>
          <button className="btn btn-sm btn-dark" onClick={() => setOpen((v) => !v)} aria-label="Music settings">{open ? '▾' : '▴'}</button>
        </div>
        {open && (
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-white/20 pt-2">
            <button className="btn btn-sm btn-blue" onClick={() => fileRef.current?.click()}>📂 Choose songs</button>
            {m.count > 0 && <span className="term text-lg text-white/60">{m.count} tracks loaded</span>}
            <span className="term text-base text-white/45">Files play from this device and are never uploaded.</span>
          </div>
        )}
      </div>
    </div>
  )
}
