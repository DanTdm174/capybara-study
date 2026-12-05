// ART SLOTS: drop an image into src/art/ and it replaces the built-in pixel art.
// File names and sizes are listed in src/art/README.md. Nothing else to edit.
const files = import.meta.glob('../art/*.{png,webp,jpg,jpeg,svg}', { eager: true, query: '?url', import: 'default' })

const ART = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, '').toLowerCase(), url]))

/** URL of the player-supplied image for a slot, or null. */
export const artFor = (slot) => ART[slot] || null
