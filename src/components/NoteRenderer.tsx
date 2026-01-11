import { For } from "solid-js"

export function NoteRenderer(props: {
  frequencyMap: [string, number][]
  maxKey: [string, number]
  isNoSound: boolean
}) {
  return (
    <div class="flex flex-col items-start h-full">
      <For each={props.frequencyMap}>
        {([key, v]) => (
          <div class="flex-1 flex items-center gap-2">
            <div class="w-6">{key}</div>
            <div
              class="flex-1 h-4"
              style={{
                width: `${v}px`,
                background: props.isNoSound
                  ? 'gray'
                  : key === props.maxKey[0]
                    ? 'blue'
                    : 'red',
              }}
            ></div>
          </div>
        )}
      </For>
    </div>
  )
}
