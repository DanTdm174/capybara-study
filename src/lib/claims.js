// A rival's confident claim, made before you answer: they back one of the WRONG
// choices, in their own words. Pure: all randomness comes in as rolls (the screen
// rolls them when it draws the card), so a card and its claim are replayable.
import { UNIT_THEME, VOICE } from '../data/theme.js'

/** "Honk Loudwater the Goose" -> "Honk Loudwater"; "Dabble the Duck" -> "Dabble". */
export const rivalName = (unitId) => String(UNIT_THEME[unitId]?.boss || '').split(/\s+the\s+/i)[0].trim()

const at = (list, roll) => list[Math.min(list.length - 1, Math.max(0, Math.floor(roll * list.length)))]

/**
 * The claim for a question, or null when there is no rival to make it or no wrong choice to back.
 * rolls: { choice: [0,1), line: [0,1) }.
 * Returns { rival, choiceId, text, line, concede } where `line` is shown before the answer
 * and `concede` after a right one.
 */
export function rivalClaim(q, rolls) {
  const rival = rivalName(q?.unitId)
  const wrong = (q?.choices || []).filter((c) => c.id !== q.correctId && typeof c.text === 'string' && c.text.trim())
  if (!rival || !wrong.length) return null
  const pick = at(wrong, rolls.choice)
  return {
    rival,
    choiceId: pick.id,
    text: pick.text,
    line: at(VOICE.rivalClaims, rolls.line).replace('{a}', () => pick.text), // a function, so "$&" in typed text stays text
    concede: at(VOICE.rivalConcedes, rolls.line),
  }
}

/** What the rival says once you have answered. The correction always comes with the claim: "Not so:", then the right answer. */
export function claimAfter(claim, q) {
  const right = q.choices.find((c) => c.id === q.correctId)?.text
  return { concede: claim.concede, notSo: `Not so: “${claim.text}” is not the answer here. It is “${right}”.` }
}
