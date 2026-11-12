// "Install as an app" support: registers the offline service worker in
// production builds and exposes the browser's install prompt to the UI.
import { useEffect, useState } from 'react'

let deferred = null // the saved beforeinstallprompt event (Chrome, Edge, Android)
const listeners = new Set()
const notify = () => listeners.forEach((f) => f())

export function registerServiceWorker() {
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; notify() })
  window.addEventListener('appinstalled', () => { deferred = null; notify() })
  // Only real builds on http(s): never in dev (stale caches) and never inside the Mac app (app:// scheme).
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !/^https?:$/.test(window.location.protocol)) return
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is optional */ }) })
}

const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

/** { installed, canPrompt, prompt(), platform: 'ios' | 'safari-mac' | 'other' } */
export function useInstall() {
  const [, tick] = useState(0)
  useEffect(() => {
    const f = () => tick((n) => n + 1)
    listeners.add(f)
    return () => listeners.delete(f)
  }, [])
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)
  const safariMac = !ios && /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)
  return {
    installed: typeof window !== 'undefined' && standalone(),
    canPrompt: !!deferred,
    platform: ios ? 'ios' : safariMac ? 'safari-mac' : 'other',
    prompt: async () => {
      if (!deferred) return false
      deferred.prompt()
      const { outcome } = await deferred.userChoice
      deferred = null
      notify()
      return outcome === 'accepted'
    },
  }
}
