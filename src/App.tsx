import { tmemo, tsignal } from 'tsolid'
import './App.css'
import { For, onCleanup, onMount } from 'solid-js'
import { KEY_FREQUENCIES, type Key } from './utils/note/data'
import { useAudioData } from './utils/audio'

function App() {
  const { frequencyMap, maxKey, isNoSound } = useAudioData()

  return (
    <div class="h-full">
      <div class="flex flex-col items-start h-full">
        <For each={frequencyMap.v}>
          {([key, v]) => (
            <div class="flex-1 flex items-center gap-2">
              <div class="w-6">{key}</div>
              <div
                class="flex-1 h-4"
                style={{
                  width: `${v}px`,
                  background: isNoSound.v ? 'gray' : key === maxKey.v[0] ? 'blue' : 'red',
                }}
              ></div>
            </div>
          )}
        </For>
      </div>
    </div>
  )
}

export default App
