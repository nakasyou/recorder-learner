import type { Key } from '../note/data'

export type Note = [
  key: Key,
  type:
    | 1 // 全音符
    | 2 // 2分音符
    | 4 // 4分音符
    | 4.5 // 付点4分音符
    | 8 // 8分音符
    | 16, // 16分音符
]
