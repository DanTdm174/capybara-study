// Run: npm run validate
// Checks every built-in course's content (see validate-lib.mjs).
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { runValidation } from './validate-lib.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const { errors, lines } = await runValidation({ genDirs: [join(root, 'src/gen/units')], chapterDirs: [join(root, 'src/data/playbook')] })
for (const e of errors.slice(0, 200)) console.error('FAIL', e)
for (const l of lines) console.log(l)
process.exit(errors.length ? 1 : 0)
