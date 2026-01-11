import { tmemo, tsignal } from 'tsolid'
import './App.css'
import { For, onCleanup, onMount } from 'solid-js'
import {
  KEY_FREQUENCIES,
  KEY_JANAMES,
  RECORDER_FINGERS,
  type Key,
} from './utils/note/data'
import { useAudioData } from './utils/audio'
import { RecorderIcon } from './components/Recorder'
import { NoteRenderer } from './components/NoteRenderer'
import { cn } from './utils/cn'
import { amazingGraceAlt } from './utils/musics/amazing_grase_alt'
import { KeyDisplay } from './components/KeyDisplay'

function App() {
  const { frequencyMap, maxKey, isNoSound } = useAudioData()

  const expectedNote = tsignal<Key | null>(null)
  onMount(async () => {
    let i = -1
    while (true) {
      i = (i + 1) % amazingGraceAlt.length
      expectedNote.v = amazingGraceAlt[i]
      await new Promise((r) => setTimeout(r, 1500))
    }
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
                isNoSound.v ? undefined : RECORDER_FINGERS[maxKey.v[0]]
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
