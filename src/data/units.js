// Drop weights = midpoint of the published exam-weight range for each unit.
// Stats: 2026–27 revised course framework (5 units, May 2027 exam).
// Bio: 2025–27 CED multiple-choice weighting ranges.

export const UNITS = [
  // ---------- AP STATISTICS (2026–27, 5 units) ----------
  {
    id: 'stats-1', subject: 'stats', num: 1,
    name: 'Exploring One-Variable Data and Collecting Data',
    range: '20–30%', weight: 25,
    boss: 'The Investigative Question Chimera', emoji: '🐉',
    color: '#22d3ee',
  },
  {
    id: 'stats-2', subject: 'stats', num: 2,
    name: 'Probability, Random Variables, and Probability Distributions',
    range: '15–25%', weight: 20,
    boss: 'The Binomial Dice Hydra', emoji: '🎲',
    color: '#a78bfa',
  },
  {
    id: 'stats-3', subject: 'stats', num: 3,
    name: 'Inference for Categorical Data: Proportions',
    range: '15–25%', weight: 20,
    boss: 'The P-Hat Phantom', emoji: '👻',
    color: '#f472b6',
  },
  {
    id: 'stats-4', subject: 'stats', num: 4,
    name: 'Inference for Quantitative Data: Means',
    range: '10–20%', weight: 15,
    boss: 'The t-Distribution Titan', emoji: '🗿',
    color: '#fb923c',
  },
  {
    id: 'stats-5', subject: 'stats', num: 5,
    name: 'Regression Analysis',
    range: '10–20%', weight: 15,
    boss: 'The Least-Squares Wraith', emoji: '📈',
    color: '#4ade80',
  },

  // ---------- AP BIOLOGY (2025–27 CED, 8 units) ----------
  {
    id: 'bio-1', subject: 'bio', num: 1,
    name: 'Chemistry of Life',
    range: '8–11%', weight: 9.5,
    boss: 'The Hydrogen-Bond Golem', emoji: '💧',
    color: '#38bdf8',
  },
  {
    id: 'bio-2', subject: 'bio', num: 2,
    name: 'Cell Structure and Function',
    range: '10–13%', weight: 11.5,
    boss: 'The Membrane Mimic', emoji: '🫧',
    color: '#34d399',
  },
  {
    id: 'bio-3', subject: 'bio', num: 3,
    name: 'Cellular Energetics',
    range: '12–16%', weight: 14,
    boss: 'The ATP Synthase Juggernaut', emoji: '⚡',
    color: '#facc15',
  },
  {
    id: 'bio-4', subject: 'bio', num: 4,
    name: 'Cell Communication and Cell Cycle',
    range: '10–15%', weight: 12.5,
    boss: 'The Rogue Kinase Cascade', emoji: '📡',
    color: '#f87171',
  },
  {
    id: 'bio-5', subject: 'bio', num: 5,
    name: 'Heredity',
    range: '8–11%', weight: 9.5,
    boss: 'The Crossing-Over Kraken', emoji: '🧬',
    color: '#c084fc',
  },
  {
    id: 'bio-6', subject: 'bio', num: 6,
    name: 'Gene Expression and Regulation',
    range: '12–16%', weight: 14,
    boss: 'The Operon Overlord', emoji: '🧫',
    color: '#2dd4bf',
  },
  {
    id: 'bio-7', subject: 'bio', num: 7,
    name: 'Natural Selection',
    range: '13–20%', weight: 16.5,
    boss: 'The Hardy-Weinberg Basilisk', emoji: '🦎',
    color: '#a3e635',
  },
  {
    id: 'bio-8', subject: 'bio', num: 8,
    name: 'Ecology',
    range: '10–15%', weight: 12.5,
    boss: 'The Biogeochemical Leviathan', emoji: '🐋',
    color: '#60a5fa',
  },
]

export const UNIT_BY_ID = Object.fromEntries(UNITS.map((u) => [u.id, u]))

// LEGACY (v1), unused by the v2 game: boss/emoji/RARITIES/BUFFS are superseded by
// src/data/theme.js (bosses) and src/lib/engine.js (RARITY_ODDS). Kept so old imports don't break.
export const RARITIES = {
  common: { id: 'common', label: 'COMMON', mult: 1, odds: 60, text: 'text-slate-300', tier: 0 },
  rare: { id: 'rare', label: 'RARE', mult: 1.5, odds: 27, text: 'text-sky-300', tier: 1 },
  epic: { id: 'epic', label: 'EPIC', mult: 2, odds: 10, text: 'text-fuchsia-300', tier: 2 },
  mythic: { id: 'mythic', label: 'MYTHIC JACKPOT', mult: 3, odds: 3, text: 'text-yellow-300', tier: 3 },
}

export const BUFFS = {
  reroll: { id: 'reroll', name: 'Reroll Token', icon: '🔄', desc: 'Re-pull your chapter after the reel lands.' },
  shield: { id: 'shield', name: 'Streak Shield', icon: '🛡️', desc: 'Absorbs one wrong answer without breaking your combo.' },
  elixir: { id: 'elixir', name: '2x XP Elixir', icon: '🧪', desc: 'Doubles all XP from your next boss raid.' },
  fifty: { id: 'fifty', name: '50/50 Elimination', icon: '✂️', desc: 'Removes two wrong answers from one question.' },
}
