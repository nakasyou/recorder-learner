import type { Note } from './types'

export const AUTO_INSERTED_REST_TYPE: Note[1] = 16

export const insertRestBetweenSameNotes = (
  notes: Note[],
  restType: Note[1] = AUTO_INSERTED_REST_TYPE,
): Note[] => {
  if (notes.length === 0) return []

  const result: Note[] = []
  for (let i = 0; i < notes.length; i++) {
    const current = notes[i]
    const next = notes[i + 1]
    result.push(current)

    if (!next) continue
    if (current[0] === 'rest') continue
    if (current[0] !== next[0]) continue

    result.push(['rest', restType])
  }

  return result
}
