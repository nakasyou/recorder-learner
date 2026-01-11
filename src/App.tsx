import './App.css'
import { RECORDER_FINGERS } from './utils/note/data'
import { useAudioData } from './utils/audio'
import { RecorderIcon } from './components/Recorder'
import { cn } from './utils/cn'
import { amazingGraceAlt } from './utils/musics/amazing_grase_alt'
import { KeyDisplay } from './components/KeyDisplay'
import { useExpectedNoteProgression } from './utils/useExpectedNoteProgression'
import {
  AUTO_INSERTED_REST_TYPE,
  insertRestBetweenSameNotes,
} from './utils/musics/insertRestBetweenSameNotes'
import { AbcScore } from './components/AbcScore'

function App() {
  const notesWithRests = insertRestBetweenSameNotes(amazingGraceAlt)
  const audio = useAudioData(notesWithRests)
  const { expectedNote, actualKey, noteIndex } = useExpectedNoteProgression(
    notesWithRests,
    audio,
  )
  const getDisplayIndex = () => {
    const current = notesWithRests[noteIndex.v]
    if (!current) return null
    if (current[0] === 'rest' && current[1] === AUTO_INSERTED_REST_TYPE) {
      return null
    }

    let displayIndex = 0
    for (let i = 0; i < noteIndex.v; i++) {
      const note = notesWithRests[i]
      if (note[0] === 'rest' && note[1] === AUTO_INSERTED_REST_TYPE) continue
      displayIndex += 1
    }
    return displayIndex
  }

  return (
    <div class="h-dvh flex items-center justify-around">
      <div class="flex gap-7">
        <div class="flex flex-col items-center gap-5">
          <div class="text-xl font-bold">Expect</div>
          <RecorderIcon
            fingering={
              expectedNote.v?.[0]
                ? RECORDER_FINGERS[expectedNote.v[0]]
                : undefined
            }
          />
          <KeyDisplay key={expectedNote.v?.[0] ?? null} />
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
          <KeyDisplay key={actualKey.v ?? null} />
        </div>
      </div>
      <div class="flex w-2xl h-full px-10">
        <AbcScore
          notes={notesWithRests}
          title="Amazing Grace"
          currentIndex={getDisplayIndex()}
        />
      </div>
    </div>
  )
}

export default App
