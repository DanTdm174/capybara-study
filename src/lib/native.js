// Bridge to the native macOS app (native/macos). In a normal browser every call
// here is a no-op, so the web build behaves exactly as before.
//
// Swift → JS: window events 'native:tab' (detail: tab id) and 'native:export'.
// JS → Swift: window.webkit.messageHandlers.capybara.postMessage({ type, ... })
//   { type: 'reviews', due, nextDue }  → Dock badge + a notification when the next concept comes due
//   { type: 'exportSave', json, name } → native Save panel
//   { type: 'copy', text }             → system clipboard
import { useEffect, useRef } from 'react'
import { dueConcepts, SAVE_KEY } from './engine.js'

const handler = () => (typeof window !== 'undefined' ? window.webkit?.messageHandlers?.capybara : null)
export const isNative = () => !!handler()
const post = (msg) => { try { handler()?.postMessage(msg) } catch { /* bridge gone */ } }

/** Copy text to the clipboard: natively in the Mac app, with the browser API elsewhere. Resolves true on success. */
export async function copyText(text) {
  if (isNative()) { post({ type: 'copy', text }); return true }
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}

export const saveFileName = () => `capybara-study-save-${new Date().toLocaleDateString('en-CA')}.json`

/** Hand the save to the user as a file: native Save panel in the app, a download in the browser. */
export const exportSave = (save) => exportJson(JSON.stringify(save, null, 1), saveFileName())

/** Hand any JSON text to the user as a file (the save, or one course). */
export function exportJson(json, name) {
  if (isNative()) return post({ type: 'exportSave', json, name })
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Replace the current save with one from a file. The current save is backed up
 * first, and the incoming one is sanitized by loadSave on the reload.
 * Returns an error string, or null on success (the page reloads).
 */
export function importSaveText(text) {
  let data
  try { data = JSON.parse(text) } catch { return 'That file is not a save (not JSON).' }
  if (!data || typeof data !== 'object' || !data.heroes || typeof data.chips !== 'number') return 'That file is not a save from this game.'
  try {
    const cur = localStorage.getItem(SAVE_KEY)
    if (cur) localStorage.setItem(`${SAVE_KEY}:backup-${Date.now()}`, cur)
    localStorage.setItem(SAVE_KEY, JSON.stringify(data))
  } catch {
    return 'Could not write the save (storage is blocked).'
  }
  window.location.reload()
  return null
}

export function useNative({ save, go }) {
  const saveRef = useRef(save)
  const goRef = useRef(go)
  useEffect(() => { saveRef.current = save; goRef.current = go })

  useEffect(() => {
    if (!isNative()) return undefined
    const onTab = (e) => goRef.current?.(e.detail)
    const onExport = () => exportSave(saveRef.current)
    window.addEventListener('native:tab', onTab)
    window.addEventListener('native:export', onExport)
    post({ type: 'ready' })
    return () => { window.removeEventListener('native:tab', onTab); window.removeEventListener('native:export', onExport) }
  }, [])

  // Review state for the Dock badge and the due-review notification.
  const concepts = save.concepts
  useEffect(() => {
    if (!isNative()) return
    const now = Date.now()
    const due = dueConcepts({ concepts }, now).length
    const upcoming = Object.values(concepts).map((c) => c.due).filter((d) => d > now)
    post({ type: 'reviews', due, nextDue: upcoming.length ? Math.min(...upcoming) : null })
  }, [concepts])
}
