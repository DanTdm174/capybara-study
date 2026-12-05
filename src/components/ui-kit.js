// Non-component UI helpers (kept out of ui.jsx so React fast refresh works).
import { useState } from 'react'

export const STAGE_COLOR = ['', '#b9b2a3', '#4cc9c0', '#f6c945'] // friendship stages: SHY, REGULAR, BEST FRIEND
export const RARITY_COLOR = { common: '#b9b2a3', rare: '#4cc9c0', epic: '#b79cf2', mythic: '#f6c945' }

export function useFloaters() {
  const [items, setItems] = useState([])
  const push = (text, color = '#f6c945', top) => {
    const id = Math.random()
    setItems((x) => [...x, { id, text, color, top }])
    setTimeout(() => setItems((x) => x.filter((f) => f.id !== id)), 1000)
  }
  return [items, push]
}
