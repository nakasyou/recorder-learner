import { tmemo, tsignal } from 'tsolid'
import './App.css'
import { For, onCleanup, onMount } from 'solid-js'
import { KEY_FREQUENCIES, RECORDER_FINGERS, type Key } from './utils/note/data'
import { useAudioData } from './utils/audio'
import { RecorderIcon } from './components/Recorder'
import { NoteRenderer } from './components/NoteRenderer'
import { cn } from './utils/cn'

function App() {
  const { frequencyMap, maxKey, isNoSound } = useAudioData()

  return (
    <div class="h-dvh grid grid-cols-2 place-items-center">
      <div class="flex gap-7">
        <div class="flex flex-col items-center gap-5">
          <div class="text-xl font-bold">Expect</div>
          <RecorderIcon fingering={RECORDER_FINGERS[maxKey.v[0]]} />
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
    </div>
  )
}

export default App
