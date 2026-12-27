import type { Card } from '@/data/decks'

// Spaced review. A right answer moves a card up a box; a wrong one sends it back.
// Kept in this browser, and copied to the visitor's profile when they're signed in.
const KEY = 'tibetan-progress-v1'
const SAVED = 'tibetan-saved-v1'
export const CHANGED = 'tibetan-changed'
const DAY = 86_400_000
const DAYS = [0, 1, 3, 7, 14, 30]

export type Progress = Record<string, { box: number; due: number; at?: number }>

function get<T>(key: string, fallback: T): T {
  try { return (JSON.parse(localStorage.getItem(key) || 'null') as T) ?? fallback } catch { return fallback }
}
function put(key: string, value: unknown, announce = true) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
  if (announce) window.dispatchEvent(new Event(CHANGED))
}

export const load = () => get<Progress>(KEY, {})
export function grade(id: string, right: boolean): Progress {
  const p = load()
  const box = right ? Math.min(DAYS.length - 1, (p[id]?.box ?? 0) + 1) : 0
  const next = { ...p, [id]: { box, due: Date.now() + DAYS[box] * DAY, at: Date.now() } }
  put(KEY, next)
  return next
}
export const isDue = (p: Progress, id: string) => !p[id] || p[id].due <= Date.now()
export const isKnown = (p: Progress, id: string) => (p[id]?.box ?? 0) >= 2

export const loadSaved = () => get<Card[]>(SAVED, [])
export function toggleSaved(card: Card): Card[] {
  const s = loadSaved()
  const next = s.some(c => c.id === card.id) ? s.filter(c => c.id !== card.id) : [...s, card]
  put(SAVED, next)
  return next
}

/** Combine this browser's progress with the profile's; the most recent answer for each card wins. */
export function mergeIn(progress: Progress, saved: Card[]) {
  const mine = load()
  const out = { ...progress }
  for (const [id, v] of Object.entries(mine)) if (!out[id] || (v.at ?? 0) >= (out[id].at ?? 0)) out[id] = v
  const local = loadSaved()
  put(KEY, out, false)
  put(SAVED, [...saved, ...local.filter(c => !saved.some(s => s.id === c.id))])
}
export function clearLocal() {
  try { localStorage.removeItem(KEY); localStorage.removeItem(SAVED) } catch {}
}
