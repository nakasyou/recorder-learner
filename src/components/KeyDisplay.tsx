import { KEY_JANAMES, type Key } from '../utils/note/data'

export function KeyDisplay(props: { key: Key | null }) {
  return (
    <div class="flex gap-2 items-end">
      <div class="text-2xl">{props.key}</div>
      <div class="text-slate-600">
        {props.key ? KEY_JANAMES[props.key] : ''}
      </div>
    </div>
  )
}
