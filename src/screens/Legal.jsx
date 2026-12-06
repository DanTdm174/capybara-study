import { useState } from 'react'
import { APP_NAME, MODE_BY_ID } from '../data/theme.js'
import { COURSES } from '../data/courses.js'
import { NOTICE } from '../lib/workshop.js'
import { Box, Title, CourseNotice } from '../components/ui.jsx'

// The self-hosted fonts. Each license file sits next to the font in public/fonts.
const FONTS = [
  { name: 'Press Start 2P', file: 'fonts/OFL-PressStart2P.txt', copyright: 'Copyright 2012 The Press Start 2P Project Authors (cody@zone38.net), with Reserved Font Name "Press Start 2P".' },
  { name: 'VT323', file: 'fonts/OFL-VT323.txt', copyright: 'Copyright 2011, The VT323 Project Authors (peter.hull@oikoi.com)' },
  { name: 'Inter', file: 'fonts/OFL-Inter.txt', copyright: 'Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)' },
]

export default function Legal({ go }) {
  const noticed = COURSES.filter((c) => c.disclaimer)
  return (
    <div className="grid gap-4">
      <div>
        <button className="btn btn-sm btn-dark" onClick={() => go('lobby')}>◂ BACK</button>
      </div>
      <Box>
        <Title color="#f6c945">📜 {MODE_BY_ID.legal.name.toUpperCase()}</Title>
        <p className="prose-study mt-2">{APP_NAME} is a study game.</p>
      </Box>
      <Box>
        <Title color="#8fd45a">YOUR DATA</Title>
        <p className="prose-study mt-2">All data stays on your device. Progress and the courses you make are kept in this app’s local storage. They leave it only if you export or share them yourself.</p>
      </Box>
      <Box>
        <Title color="#4cc9c0">COURSE NOTICES</Title>
        {noticed.map((c) => (
          <div key={c.id} className="mt-3">
            <div className="term text-xl">{c.name}</div>
            <p className="term text-base text-white/60">{[c.edition, c.level].filter(Boolean).join(' · ')}</p>
            <CourseNotice courseId={c.id} />
          </div>
        ))}
        {!noticed.length && <p className="prose-study mt-2">No course here carries a notice.</p>}
      </Box>
      <Box>
        <Title color="#b79cf2">COURSE WORKSHOP</Title>
        <p className="prose-study mt-2">{NOTICE}</p>
      </Box>
      <Box>
        <Title color="#f6c945">CREDITS</Title>
        <p className="prose-study mt-2">Some of the pictures and ideas here come from Mini Capybara Study, used with permission.</p>
        <ul className="term mt-2 text-xl leading-tight">
          <li>Design: Hemachakrin Nalam</li>
          <li>Screens (made with Magic Patterns): Xavier Du-Joubert</li>
        </ul>
      </Box>
      <Box>
        <Title color="#b9b2a3">FONT LICENSES</Title>
        <p className="prose-study mt-2">These fonts are licensed under the SIL Open Font License, Version 1.1.</p>
        {FONTS.map((f) => <Font key={f.name} font={f} />)}
      </Box>
    </div>
  )
}

/** The full license is read from the bundled file and shown in place: a plain link would leave the installed app with no way back. */
function Font({ font }) {
  const [text, setText] = useState(null)
  const load = async (e) => {
    if (!e.currentTarget.open || text) return
    try {
      const res = await fetch(font.file)
      if (!res.ok) throw new Error(String(res.status))
      setText(await res.text())
    } catch {
      setText(`The license file could not be read here. It ships with the app as ${font.file}.`)
    }
  }
  return (
    <div className="mt-3">
      <div className="term text-xl">{font.name}</div>
      <p className="term text-base leading-tight text-white/60">{font.copyright}</p>
      <details className="mt-1" onToggle={load}>
        <summary className="term cursor-pointer text-lg text-spring">Read the full license</summary>
        <pre className="term mt-1 max-h-64 overflow-auto whitespace-pre-wrap bg-ink p-2 text-base">{text ?? 'Opening…'}</pre>
      </details>
    </div>
  )
}
