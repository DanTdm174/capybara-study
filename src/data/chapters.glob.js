// Vite-only: loads every built-in chapter file into the chapter registry.
// Imported by the screens that show chapter text, so it stays out of the first bundle.
import { CHAPTERS, addChapters, conceptOf, conceptTitle } from './chapters.js'

addChapters(Object.values(import.meta.glob('./playbook/*.js', { eager: true })).map((m) => m.default))

export { CHAPTERS, conceptOf, conceptTitle }
