import { tmemo, tsignal } from 'tsolid'
import './App.css'
import { createEffect, onCleanup, onMount } from 'solid-js'
import {
  RECORDER_FINGERS,
  type Key,
} from './utils/note/data'
import { useAudioData } from './utils/audio'
import { RecorderIcon } from './components/Recorder'
import { cn } from './utils/cn'
import { amazingGraceAlt } from './utils/musics/amazing_grase_alt'
import { KeyDisplay } from './components/KeyDisplay'

function App() {
  const { maxKey, isNoSound, pitchKey } = useAudioData()

  const expectedNote = tsignal<Key | null>(null)
  const noteIndex = tsignal(0)
  const matchedWhileSound = tsignal(false)
  const matchHistory: { t: number; isActual: boolean }[] = []
  let lastAdvanceAt = 0

  const actualKey = tmemo<Key | null>(() => {
    if (isNoSound.v) return null
    return pitchKey.v ?? maxKey.v[0]
  })

  createEffect(() => {
    expectedNote.v = amazingGraceAlt[noteIndex.v]
  })

  createEffect(() => {
    const expected = expectedNote.v
    const actual = actualKey.v
    if (actual && expected && actual === expected) {
      matchedWhileSound.v = true
    }
  })

  onMount(() => {
    const SAMPLE_MS = 50
    const WINDOW_MS = 1000
    const OFF_RATIO = 0.4

    const intervalId = window.setInterval(() => {
      const now = performance.now()
      const expected = expectedNote.v
      const actual = actualKey.v
      const isActual = !!expected && !!actual && actual === expected

      matchHistory.push({ t: now, isActual })
      while (matchHistory.length > 0 && now - matchHistory[0].t > WINDOW_MS) {
        matchHistory.shift()
      }

      const total = matchHistory.length
      if (total === 0) return
      const notActualCount = matchHistory.filter((s) => !s.isActual).length
      const notActualRatio = notActualCount / total

      if (
        matchedWhileSound.v &&
        notActualRatio >= OFF_RATIO &&
        now - lastAdvanceAt > WINDOW_MS / 2
      ) {
        noteIndex.v = (noteIndex.v + 1) % amazingGraceAlt.length
        matchedWhileSound.v = false
        matchHistory.length = 0
        lastAdvanceAt = now
      }
    }, SAMPLE_MS)

    onCleanup(() => window.clearInterval(intervalId))
  })

  return (
    <div class="h-dvh grid grid-cols-2 place-items-center">
      <div class="flex gap-7">
        <div class="flex flex-col items-center gap-5">
          <div class="text-xl font-bold">Expect</div>
          <RecorderIcon
            fingering={
              expectedNote.v ? RECORDER_FINGERS[expectedNote.v] : undefined
            }
          />
        </div>
        <div class="flex flex-col items-center gap-5">
          <div class="text-xl font-bold">Actual</div>
          <div
            class={cn(
              'transition-opacity',
              isNoSound.v ? 'opacity-50' : 'opacity-100',
            )}
          >
            <RecorderIcon
              fingering={
                actualKey.v ? RECORDER_FINGERS[actualKey.v] : undefined
              }
            />
          </div>
        </div>
      </div>
      <div class="flex">
        <KeyDisplay key={expectedNote.v} />
      </div>
    </div>
  )
}

export default App
