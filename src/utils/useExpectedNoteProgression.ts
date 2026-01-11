import { createEffect, onCleanup, onMount } from 'solid-js'
import { tmemo, tsignal } from 'tsolid'
import type { Key } from '../utils/note/data'
import type { Note } from '../utils/musics/types'

type Signal<T> = { v: T }

type AudioSignals = {
  maxKey: Signal<[Key, number]>
  isNoSound: Signal<boolean>
  pitchKey: Signal<Key | null>
}

type Options = {
  sampleMs?: number
  windowMs?: number
  bpm?: number
  continueRatio?: number
  /**
   * ピッチのブレを吸収するためのバッファサイズ（回数）。
   * デフォルト: 6 (50ms * 6 = 300ms の間の最頻値をとる)
   * 値を大きくすると安定するが、音の切り替わりの反応がわずかに遅れる。
   */
  smoothingBufferSize?: number
}

export const useExpectedNoteProgression = (
  notes: Note[],
  audio: AudioSignals,
  options: Options = {},
) => {
  const expectedNote = tsignal<Note | null>(null)
  const noteIndex = tsignal(0)
  const matchedWhileSound = tsignal(false)
  const noteStartedAt = tsignal<number | null>(null)

  // 判定履歴（進行判定用）
  const matchHistory: { t: number; isActual: boolean }[] = []

  // ★追加: 直近のピッチ検出結果を貯めるバッファ（ノイズ除去用）
  const pitchBuffer: (Key | null)[] = []

  let lastAdvanceAt = 0

  // 実際の生の検出キー（ノイズ含む）
  const rawActualKey = tmemo<Key | null>(() => {
    if (audio.isNoSound.v) return null
    return audio.maxKey.v[0] ?? audio.maxKey.v[0]
  })

  // ★追加: UI表示用などに、平滑化されたキーもSignalとして公開しておくと便利です
  // (内部ロジックだけで使うなら普通の変数でも可ですが、デバッグ用にtsignal推奨)
  const smoothedActualKey = tsignal<Key | null>(null)

  const isExpectedMatch = (
    expected: Key | undefined,
    actual: Key | null, // ここには平滑化されたキーが入る
    isNoSound: boolean,
  ) => {
    if (!expected) return false
    if (expected === 'rest') return isNoSound
    return !!actual && actual === expected
  }

  const getNoteDurationMs = (note: Note | null, bpm: number) => {
    if (!note) return 0
    const type = note[1]
    const quarterMs = 60000 / bpm
    const beats = type === 4.5 ? 1.5 : 4 / type
    return beats * quarterMs
  }

  // ★追加: バッファから最頻値（Majority Vote）を取得する関数
  const getMostFrequentKey = (buffer: (Key | null)[]): Key | null => {
    if (buffer.length === 0) return null

    const counts = new Map<Key | 'null', number>()
    let maxKey: Key | null = null
    let maxCount = 0

    for (const key of buffer) {
      // Mapのキーとして使えるようにnullを文字列化して扱う
      const k = key === null ? 'null' : key
      const currentCount = (counts.get(k) || 0) + 1
      counts.set(k, currentCount)

      if (currentCount > maxCount) {
        maxCount = currentCount
        maxKey = key
      }
    }
    return maxKey
  }

  // 音符が変わったときの初期化処理
  createEffect(() => {
    expectedNote.v = notes[noteIndex.v] ?? null
    matchedWhileSound.v = false
    matchHistory.length = 0

    // ★追加: 新しい音符になったらピッチバッファもリセット（前の音の余韻を切るため）
    pitchBuffer.length = 0

    if (expectedNote.v?.[0] === 'rest') {
      noteStartedAt.v = performance.now()
    } else {
      noteStartedAt.v = null
    }
  })

  // リアルタイムの判定（エフェクト内では平滑化済みの値を使うとより良いが、メインループで判定するのでここでは補助的な更新）
  createEffect(() => {
    const expected = expectedNote.v?.[0]
    // ここでは即時反応性を重視して rawActualKey を見るか、安定性を重視して smoothed を見るか選べますが、
    // 開始のトリガーは「一瞬でも合えばOK」とすることが多いので raw でも可。
    // 今回は誤検知対策が主眼なので、メインループ側の判定を重視します。
    // ここの createEffect は UI更新用に近い役割になります。
  })

  onMount(() => {
    const SAMPLE_MS = options.sampleMs ?? 50
    const WINDOW_MS = options.windowMs ?? 1000
    const BPM = options.bpm ?? 120
    const CONTINUE_RATIO = options.continueRatio ?? 0.4
    // ★追加: バッファサイズ (デフォルト6回 = 300ms程度の平均)
    const SMOOTHING_SIZE = options.smoothingBufferSize ?? 6

    const intervalId = window.setInterval(() => {
      const now = performance.now()
      const expected = expectedNote.v?.[0]

      // 1. 生のキーを取得
      const currentRawKey = rawActualKey.v

      // 2. バッファを更新
      pitchBuffer.push(currentRawKey)
      if (pitchBuffer.length > SMOOTHING_SIZE) {
        pitchBuffer.shift()
      }

      // 3. 最頻値（スムージングされたキー）を取得
      // バッファがまだ溜まっていない初期段階は、バッファ内の最頻値を使うか、そのまま生の値を使う
      const currentSmoothedKey = getMostFrequentKey(pitchBuffer)
      smoothedActualKey.v = currentSmoothedKey // 外部参照用に更新

      // 4. 判定 (平滑化されたキーを使用)
      // note: 休符('rest')判定の場合、isNoSoundフラグを見るが、
      // smoothedKeyがnullであることも「音が止まっている」証拠として使える
      const isActual = isExpectedMatch(
        expected,
        currentSmoothedKey,
        audio.isNoSound.v,
      )

      // 初回マッチ判定（開始時刻の記録）
      if (isActual && !matchedWhileSound.v) {
        if (expected !== 'rest') {
          noteStartedAt.v = now
        }
        matchedWhileSound.v = true
      }

      const noteDurationMs = getNoteDurationMs(expectedNote.v, BPM)
      const noteElapsedMs = noteStartedAt.v ? now - noteStartedAt.v : 0
      const canFinishNote =
        noteStartedAt.v !== null && noteElapsedMs >= noteDurationMs

      matchHistory.push({ t: now, isActual })
      while (matchHistory.length > 0 && now - matchHistory[0].t > WINDOW_MS) {
        matchHistory.shift()
      }

      const total = matchHistory.length
      if (total === 0) return
      const actualCount = matchHistory.filter((s) => s.isActual).length
      const actualRatio = actualCount / total

      const canAdvanceByTiming =
        matchedWhileSound.v &&
        canFinishNote &&
        now - lastAdvanceAt > WINDOW_MS / 2

      // 休符の処理
      if (expected === 'rest') {
        if (noteStartedAt.v === null) noteStartedAt.v = now
        const restElapsedMs = noteStartedAt.v ? now - noteStartedAt.v : 0
        const canFinishRest = restElapsedMs >= noteDurationMs

        if (canFinishRest && now - lastAdvanceAt > WINDOW_MS / 2) {
          noteIndex.v = (noteIndex.v + 1) % notes.length
          // リセット処理は createEffect 側で行われるが、ここでも明示的な変数は更新しておく
          lastAdvanceAt = now
        }
        return
      }

      // 音符の進行処理
      // A4 -> (誤検知F#4) -> A4 のような場合、getMostFrequentKeyにより
      // 誤検知の間も isActual は true (または維持) になりやすいため、actualRatio が下がりにくくなる
      // 音が切り替わらなくても、所定の音符時間が経過したら進行させる
      if (canAdvanceByTiming) {
        noteIndex.v = (noteIndex.v + 1) % notes.length
        lastAdvanceAt = now
      }
    }, SAMPLE_MS)

    onCleanup(() => window.clearInterval(intervalId))
  })

  // 外部でデバッグ表示したい場合のために smoothedActualKey も返すと便利です
  return { expectedNote, actualKey: smoothedActualKey, noteIndex }
}
