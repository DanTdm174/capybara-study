// Bank index: wires every unit's generator file into the bank (Vite-only glob).
// The logic lives in ./bank.js so Node tests can build the same bank.
import { makeGenerators, makeBank, makeRng, hash } from './bank.js'

const modules = import.meta.glob('./units/*.js', { eager: true })
const bank = makeBank(makeGenerators(Object.values(modules).map((m) => m.default)))

export const { GENERATORS, ALL_CONCEPTS, bankSize, nextQuestion, fingerprint, setUnitGenerators, removeUnits } = bank
export { makeRng, hash }
