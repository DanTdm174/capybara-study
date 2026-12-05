// Trademark scan: fails when a term from trademark-denylist.txt appears in
// anything the app ships. Run: node scripts/trademark-scan.mjs (part of `npm run validate`).
//
// Two things are let through, and nothing else:
//   1. the `name` and `disclaimer` fields of a course entry in src/data/courses.js
//   2. the ALLOW list below, each entry limited to named terms in named files, with a reason
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
export const DENYLIST = join(here, 'trademark-denylist.txt')
export const TARGETS = ['src', 'public', 'native', 'index.html', 'README.md']
export const COURSES_FILE = 'src/data/courses.js'
const BINARY = /\.(png|jpe?g|webp|gif|ico|icns|woff2?|ttf|otf|mp3|ogg|wav)$/i

export const ALLOW = [
  {
    terms: ['iPhone', 'iPad', 'Safari', 'Chrome', 'Edge', 'Mac'],
    files: ['src/screens/Lobby.jsx'],
    reason: 'Install instructions must name the device and browser they apply to (nominative use).',
  },
  {
    terms: ['iPhone', 'iPad', 'iOS', 'Safari', 'Chrome', 'Edge', 'Android', 'Mac', 'macOS'],
    files: ['src/lib/install.js'],
    reason: 'Detects which platform the install instructions are for.',
  },
  {
    terms: ['Mac', 'macOS'],
    files: ['README.md', 'src/App.jsx', 'src/lib/native.js'],
    reason: 'Says which platform the native build and its bridge run on.',
  },
  {
    terms: ['Mac', 'macOS', 'Apple', 'Cocoa', 'WebKit', 'AppKit', 'UserNotifications', 'Xcode', 'App Store'],
    files: ['native/macos/App.swift', 'native/macos/main.swift'],
    reason: 'Apple framework, tool and platform names the Swift shell has to use to build and describe itself.',
  },
]

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const EDGE_BEFORE = '(?<![\\p{L}\\p{N}_])'
const EDGE_AFTER = '(?![\\p{L}\\p{N}_])'

/** Parse "mode: term" lines. A malformed line is an error, so an entry can never be skipped silently. */
export function parseDenylist(text) {
  const rules = []
  for (const [i, raw] of text.split('\n').entries()) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const m = /^(any|word|exact):\s*(.+)$/.exec(line)
    if (!m) throw new Error(`denylist line ${i + 1} is not "mode: term": ${line}`)
    const [, mode, term] = m
    const body = mode === 'any' ? escape(term) : `${EDGE_BEFORE}${escape(term)}${EDGE_AFTER}`
    rules.push({ mode, term, re: new RegExp(body, mode === 'exact' ? 'u' : 'iu') })
  }
  return rules
}
export const loadDenylist = (path = DENYLIST) => parseDenylist(readFileSync(path, 'utf8'))

/** Blank the `name` and `disclaimer` values of the built-in course entries. Unit names and comments are still scanned. */
function maskCourseFields(lines) {
  let inside = false
  return lines.map((line) => {
    if (line.startsWith('const BUILTIN = [')) inside = true
    else if (line.startsWith(']')) inside = false
    return inside ? line.replace(/^( {4}(?:name|disclaimer): )'(?:[^'\\]|\\.)*',$/, "$1'',") : line
  })
}

/** Hits in one file's text. `file` is the path from the repo root, with forward slashes. */
export function scanText(text, file, rules, allow = ALLOW) {
  const allowed = new Set(allow.filter((a) => a.files.includes(file)).flatMap((a) => a.terms))
  const active = rules.filter((r) => !allowed.has(r.term))
  let lines = text.split('\n')
  if (file === COURSES_FILE) lines = maskCourseFields(lines)
  const hits = []
  for (const [i, line] of lines.entries()) {
    for (const r of active) if (r.re.test(line)) hits.push({ file, line: i + 1, term: r.term, text: line.trim().slice(0, 120) })
  }
  return hits
}

function walk(root, rel) {
  const path = join(root, rel)
  if (!existsSync(path)) return []
  if (!statSync(path).isDirectory()) return [rel]
  return readdirSync(path).filter((f) => !f.startsWith('.')).sort().flatMap((f) => walk(root, `${rel}/${f}`))
}

/** Scan the shipped files under `root`: their paths, and the contents of the text ones. */
export function scanRepo(root = join(here, '..'), { rules = loadDenylist(), allow = ALLOW } = {}) {
  const files = TARGETS.flatMap((t) => walk(root, t))
  const hits = []
  for (const file of files) {
    for (const r of rules) if (r.mode === 'any' && r.re.test(file)) hits.push({ file, line: 0, term: r.term, text: 'in the file name' })
    if (!BINARY.test(file)) hits.push(...scanText(readFileSync(join(root, file), 'utf8'), file, rules, allow))
  }
  return { files, hits }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { files, hits } = scanRepo()
  for (const h of hits.slice(0, 200)) console.error(`FAIL ${h.file}:${h.line} "${h.term}": ${h.text}`)
  console.log(`trademark scan: ${files.length} files · ${hits.length} hits`)
  process.exit(hits.length || !files.length ? 1 : 0)
}
