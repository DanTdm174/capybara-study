// Non-component UI helpers (kept out of ui.jsx so React fast refresh works).
import { useState } from 'react'

export const STAGE_COLOR = ['', '#a5acaf', '#00a3e0', '#ffd23f'] // Wildcard stages: ROOKIE, STARTER, ALL-PRO
export const RARITY_COLOR = { common: '#a5acaf', rare: '#00a3e0', epic: '#b45cff', mythic: '#ffd23f' }

export function useFloaters() {
  const [items, setItems] = useState([])
  const push = (text, color = '#ffd23f', top) => {
    const id = Math.random()
    setItems((x) => [...x, { id, text, color, top }])
    setTimeout(() => setItems((x) => x.filter((f) => f.id !== id)), 1000)
  }
  return [items, push]
}
