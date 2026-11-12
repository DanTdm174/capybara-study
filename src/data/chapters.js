// Study-guide chapters by unit id. Pure registry: the app fills it from
// src/data/playbook/*.js (see chapters.glob.js), tests fill it by hand, and the
// Course Workshop adds chapters for courses made on this device.
export const CHAPTERS = {}

export function addChapters(list) {
  for (const ch of list) if (ch?.unitId) CHAPTERS[ch.unitId] = ch
}
export function removeChapters(unitIds) {
  for (const id of unitIds) delete CHAPTERS[id]
}
export const conceptOf = (key) => {
  const [unitId, id] = String(key).split('/')
  return CHAPTERS[unitId]?.concepts?.find((c) => c.id === id) || null
}
export const conceptTitle = (unitId, id) => CHAPTERS[unitId]?.concepts?.find((c) => c.id === id)?.title || id
