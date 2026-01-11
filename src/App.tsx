import './App.css'
import { RECORDER_FINGERS } from './utils/note/data'
import { useAudioData } from './utils/audio'
import { RecorderIcon } from './components/Recorder'
import { cn } from './utils/cn'
import { amazingGraceAlt } from './utils/musics/amazing_grase_alt'
import { KeyDisplay } from './components/KeyDisplay'
import { useExpectedNoteProgression } from './hooks/useExpectedNoteProgression'

function App() {
  const audio = useAudioData(amazingGraceAlt)
  const { expectedNote, actualKey } = useExpectedNoteProgression(
    amazingGraceAlt,
    audio,
  )

  return (
    <div class="h-dvh grid grid-cols-2 place-items-center">
      <div class="flex gap-7">
        <div class="flex flex-col items-center gap-5">
          <div class="text-xl font-bold">Expect</div>
          <RecorderIcon
            fingering={
              expectedNote.v?.[0] ? RECORDER_FINGERS[expectedNote.v[0]] : undefined
            }
          />
        </div>
        <div class="flex flex-col items-center gap-5">
          <div class="text-xl font-bold">Actual</div>
          <div
            class={cn(
              'transition-opacity',
              audio.isNoSound.v ? 'opacity-50' : 'opacity-100',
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
        <KeyDisplay key={expectedNote.v?.[0] ?? null} />
        <KeyDisplay key={actualKey.v ?? null} />
      </div>
    </div>
  )
}

export default App
