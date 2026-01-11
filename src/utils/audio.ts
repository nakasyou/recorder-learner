import { onCleanup, onMount } from 'solid-js'
import { tmemo, tsignal } from 'tsolid'
import { type Key, KEY_FREQUENCIES } from './note/data'
import type { Note } from './musics/types'

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)

type KeyFrequencyEntry = [Exclude<Key, 'rest'>, number]

/** 周波数(Hz)を与えられたキー群の中で一番近い Key に丸める */
const nearestKeyFromHz = (hz: number, entries: KeyFrequencyEntry[]): Key => {
  let bestKey: Key = entries[0]?.[0] ?? 'C5'
  let bestDiff = Number.POSITIVE_INFINITY
  for (const [key, f] of entries) {
    const d = Math.abs(f - hz)
    if (d < bestDiff) {
      bestDiff = d
      bestKey = key
    }
  }
  return bestKey
}

const resolveFrequencyEntries = (notes?: Note[]) => {
  const allEntries = Object.entries(KEY_FREQUENCIES) as KeyFrequencyEntry[]
  if (!notes || notes.length === 0) return allEntries

  const allowed = new Set<Exclude<Key, 'rest'>>()
  for (const [key] of notes) {
    if (key !== 'rest') allowed.add(key)
  }
  if (allowed.size === 0) return allEntries
  return allEntries.filter(([key]) => allowed.has(key))
}

/**
 * 自己相関でピッチ推定（単音向き）
 * 返り値: 推定Hz / null(取れない)
 */
const autoCorrelatePitch = (
  time: Float32Array,
  sampleRate: number,
  minHz = 80,
  maxHz = 2000,
): number | null => {
  // DC除去 + エネルギー（RMS）を軽く見る（無音だと誤検出しやすい）
  let mean = 0
  for (let i = 0; i < time.length; i++) mean += time[i]
  mean /= time.length

  let rms = 0
  for (let i = 0; i < time.length; i++) {
    const x = time[i] - mean
    rms += x * x
  }
  rms = Math.sqrt(rms / time.length)
  if (rms < 0.01) return null

  const minLag = Math.floor(sampleRate / maxHz)
  const maxLag = Math.floor(sampleRate / minHz)

  let bestLag = -1
  let bestCorr = Number.NEGATIVE_INFINITY

  // 正規化相関っぽく（振幅変動に強く）
  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0
    let normA = 0
    let normB = 0

    for (let i = 0; i + lag < time.length; i++) {
      const a = time[i] - mean
      const b = time[i + lag] - mean
      corr += a * b
      normA += a * a
      normB += b * b
    }

    const denom = Math.sqrt(normA * normB) || 1
    const score = corr / denom

    if (score > bestCorr) {
      bestCorr = score
      bestLag = lag
    }
  }

  // 相関が弱いなら「取れない」
  if (bestLag <= 0 || bestCorr < 0.2) return null

  // 放物線補間でラグを少し滑らかに（精度アップ）
  const corrAt = (lag: number) => {
    let corr = 0
    let normA = 0
    let normB = 0
    for (let i = 0; i + lag < time.length; i++) {
      const a = time[i] - mean
      const b = time[i + lag] - mean
      corr += a * b
      normA += a * a
      normB += b * b
    }
    const denom = Math.sqrt(normA * normB) || 1
    return corr / denom
  }

  const x0 = bestLag - 1
  const x1 = bestLag
  const x2 = bestLag + 1
  const y0 = x0 >= minLag ? corrAt(x0) : bestCorr
  const y1 = bestCorr
  const y2 = x2 <= maxLag ? corrAt(x2) : bestCorr

  const denom = (y0 - 2 * y1 + y2)
  const shift = denom === 0 ? 0 : 0.5 * (y0 - y2) / denom
  const refinedLag = bestLag + shift

  const hz = sampleRate / refinedLag
  if (!Number.isFinite(hz)) return null
  return clamp(hz, minHz, maxHz)
}

export const useAudioData = (notes?: Note[]) => {
  const frequencyMap = tsignal<[Key, number][]>([])

  // 追加：無音判定
  const isNoSound = tsignal(true)

  // 追加：自己相関ピッチ
  const pitchHz = tsignal<number | null>(null)
  const pitchKey = tsignal<Key | null>(null)

  // 既存：FFTベースでの最大キー（表示用に残すなら残す）
  const maxKey = tmemo(() => {
    let max: [Key, number] = ['C5', 0]
    for (const entry of frequencyMap.v) {
      if (entry[1] > max[1]) max = entry
    }
    return max
  })

  const frequencyEntries = resolveFrequencyEntries(notes)

  onMount(async () => {
    const audioContext = new AudioContext()
    if (audioContext.state === 'suspended') {
      console.log('click to start audio')
      await new Promise<void>((r) => {
        window.addEventListener('click', () => r(), { once: true })
      })
      await audioContext.resume()
    }

    const analyser = audioContext.createAnalyser()
    analyser.fftSize = 2048

    const bufferLength = analyser.frequencyBinCount
    const freqData = new Uint8Array(bufferLength)

    // 時間領域データ（自己相関 + RMS）
    const timeData = new Float32Array(analyser.fftSize)

    const getFrequencyFromData = (data: Uint8Array, frequency: number) => {
      const nyquist = audioContext.sampleRate / 2
      const floatIndex = (frequency / nyquist) * bufferLength
      const indices = [floatIndex - 1, floatIndex, floatIndex + 1].map((i) =>
        Math.min(Math.max(Math.round(i), 0), data.length - 1),
      )
      const values = indices.map((i) => data[i])
      return values.reduce((a, b) => a + b, 0) / values.length
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const source = audioContext.createMediaStreamSource(stream)
    source.connect(analyser)

    let animationFrameId = 0

    // 無音判定のしきい値（環境で調整）
    const RMS_NO_SOUND = 0.015
    // 無音判定がフレームごとにパカパカしないように
    let noSoundStreak = 0
    let soundStreak = 0
    const STREAK = 4

    const analyze = () => {
      // --- 時間領域：無音判定 + 自己相関 ---
      analyser.getFloatTimeDomainData(timeData)

      let rms = 0
      for (let i = 0; i < timeData.length; i++) rms += timeData[i] * timeData[i]
      rms = Math.sqrt(rms / timeData.length)

      const noSoundNow = rms < RMS_NO_SOUND
      if (noSoundNow) {
        noSoundStreak++
        soundStreak = 0
      } else {
        soundStreak++
        noSoundStreak = 0
      }

      if (noSoundStreak >= STREAK) isNoSound.v = true
      if (soundStreak >= STREAK) isNoSound.v = false

      if (!isNoSound.v) {
        const hz = autoCorrelatePitch(timeData, audioContext.sampleRate, 80, 2000)
        pitchHz.v = hz
        pitchKey.v = hz ? nearestKeyFromHz(hz, frequencyEntries) : null
      } else {
        pitchHz.v = null
        pitchKey.v = null
      }

      // --- 周波数領域：既存の frequencyMap（必要なら継続） ---
      analyser.getByteFrequencyData(freqData)
      frequencyMap.v = frequencyEntries.map(([key, freq]) => [
        key,
        getFrequencyFromData(freqData, freq),
      ])

      animationFrameId = requestAnimationFrame(analyze)
    }

    analyze()

    onCleanup(() => {
      for (const track of stream.getTracks()) track.stop()
      cancelAnimationFrame(animationFrameId)
      audioContext.close()
    })
  })

  return { frequencyMap, maxKey, isNoSound, pitchHz, pitchKey }
}
