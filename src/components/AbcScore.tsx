import abcjs from 'abcjs'
import { createEffect, createMemo } from 'solid-js'
import type { Key } from '../utils/note/data'
import type { Note } from '../utils/musics/types'
import { AUTO_INSERTED_REST_TYPE } from '../utils/musics/insertRestBetweenSameNotes'

type AbcScoreProps = {
  notes: Note[]
  title?: string
  currentIndex?: number | null
}

const NOTE_UNITS: Record<Note[1], number> = {
  1: 16,
  2: 8,
  4: 4,
  4.5: 6,
  8: 2,
  16: 1,
}

function pitchToAbc(key: Key) {
  if (key === 'rest') return 'z'

  const match = /^([A-G])(#?)(\d)$/.exec(key)
  if (!match) return 'z'

  const [, letter, sharp, octaveString] = match
  const octave = Number(octaveString)
  const accidental = sharp ? '^' : ''

  if (octave === 4) return `${accidental}${letter}`
  if (octave === 5) return `${accidental}${letter.toLowerCase()}`
  if (octave > 5) {
    return `${accidental}${letter.toLowerCase()}${"'".repeat(octave - 5)}`
  }

  return `${accidental}${letter}${','.repeat(4 - octave)}`
}

function durationToAbc(value: Note[1]) {
  switch (value) {
    case 1:
      return '4'
    case 2:
      return '2'
    case 4:
      return ''
    case 4.5:
      return '3/2'
    case 8:
      return '/2'
    case 16:
      return '/4'
  }
}

function isAutoInsertedRest(note: Note) {
  return note[0] === 'rest' && note[1] === AUTO_INSERTED_REST_TYPE
}

function buildAbc(notes: Note[], title: string) {
  const beatsPerMeasure = 3
  const measureUnits = beatsPerMeasure * 4
  const measuresPerLine = 4
  let beatUnits = 0
  let measureCount = 0
  const parts: string[] = []

  for (const [key, length] of notes) {
    if (isAutoInsertedRest([key, length])) continue
    const abcNote = `${pitchToAbc(key)}${durationToAbc(length)}`
    parts.push(abcNote)
    beatUnits += NOTE_UNITS[length]
    if (beatUnits >= measureUnits) {
      parts.push('|')
      beatUnits = beatUnits % measureUnits
      measureCount += 1
      if (measureCount % measuresPerLine === 0) {
        parts.push('\n')
      }
    }
  }

  return [
    'X:1',
    `T:${title}`,
    'M:3/4',
    'L:1/4',
    'K:C',
    parts.join(' '),
  ].join('\n')
}

export function AbcScore(props: AbcScoreProps) {
  let container: HTMLDivElement | undefined
  const abcSource = createMemo(() => buildAbc(props.notes, props.title ?? 'Score'))

  const applyHighlight = () => {
    if (!container) return
    const noteNodes = Array.from(
      container.querySelectorAll<HTMLElement>('.abcjs-note, .abcjs-rest'),
    )
    for (const node of noteNodes) node.classList.remove('abcjs-current-note')
    if (props.currentIndex === null || props.currentIndex === undefined) return
    const current = noteNodes[props.currentIndex]
    if (current) current.classList.add('abcjs-current-note')
  }

  createEffect(() => {
    if (!container) return
    container.innerHTML = ''
    abcjs.renderAbc(container, abcSource(), {
      responsive: 'resize',
      add_classes: true,
    })
    applyHighlight()
  })

  createEffect(() => {
    props.currentIndex
    applyHighlight()
  })

  return <div class="w-full m-auto" ref={container} />
}
