import { mergeProps, Show, type Component } from 'solid-js'
import type { Finger, FingerPosition } from '../utils/note/data'

const SingleHole: Component<{
  x: number
  y: number
  state: Finger
  r?: number
}> = (props) => {
  const r = props.r ?? 5
  return (
    <g transform={`translate(${props.x}, ${props.y})`}>
      {/* 枠線 (常に描画) */}
      <circle r={r} fill="none" />

      {/* 状態ごとの塗りつぶし */}
      <Show when={props.state === 'press'}>
        <circle r={r} fill="currentColor" stroke="none" />
      </Show>

      <Show when={props.state === 'half'}>
        {/* 左半分だけ塗りつぶすパス */}
        <path
          d={`M 0,-${r} A ${r},${r} 0 0,0 0,${r} Z`}
          fill="currentColor"
          stroke="none"
        />
        {/* 真ん中の線（視認性向上用） */}
        <line x1="0" y1={-r} x2="0" y2={r} />
      </Show>
    </g>
  )
}

/** 下部のダブルホール (6番, 7番用) */
const DoubleHole: Component<{ x: number; y: number; state: Finger }> = (
  props,
) => {
  const r = 4
  const offset = 5 // 中心からのズレ

  // ダブルホールの 'half' は、通常「片方（左）だけ塞ぐ」動作として表現します
  const leftState = () => (props.state === 'open' ? 'open' : 'press')
  const rightState = () => (props.state === 'press' ? 'press' : 'open')

  return (
    <g transform={`translate(${props.x}, ${props.y})`}>
      {/* 左の穴 */}
      <g transform={`translate(-${offset}, 0)`}>
        <circle
          r={r}
          fill={leftState() === 'press' ? 'currentColor' : 'none'}
        />
      </g>
      {/* 右の穴 */}
      <g transform={`translate(${offset}, 0)`}>
        <circle
          r={r}
          fill={rightState() === 'press' ? 'currentColor' : 'none'}
        />
      </g>
    </g>
  )
}

// --- メインコンポーネント ---

export interface RecorderProps {
  // 運指データ (必須ではない穴があっても良いように Partial にしつつ、デフォルト値を設定します)
  fingering?: Partial<Record<FingerPosition, Finger>>
  // SVGのサイズやクラス
  width?: number | string
  height?: number | string
  className?: string
}
export const RecorderIcon: Component<RecorderProps> = (props) => {
  // デフォルト値のマージ (全て 'open' で初期化)
  const merged = mergeProps(
    {
      fingering: {
        0: 'open',
        1: 'open',
        2: 'open',
        3: 'open',
        4: 'open',
        5: 'open',
        6: 'open',
        7: 'open',
      } as Record<FingerPosition, Finger>,
      width: 100,
      height: 400,
      className: '',
    },
    props,
  )

  // アクセスしやすいように変数化
  const f = () => merged.fingering

  return (
    <svg
      width={merged.width}
      height={merged.height}
      viewBox="0 0 100 400"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class={merged.className}
    >
      <title>Recorder</title>
      {/* --- 本体の外形 --- */}
      <path d="M35,20 Q50,5 65,20 L68,310 L32,310 Z" />
      {/* 区切り線 */}
      <line x1="33" y1="100" x2="67" y2="100" /> {/* 頭部/中部 */}
      <line x1="32" y1="310" x2="68" y2="310" /> {/* 中部/足部 */}
      {/* 足部管 */}
      <path d="M32,310 L30,370 Q50,385 70,370 L68,310" />
      {/* 吹き口 */}
      <path
        d="M42,20 L58,20 L58,45 L42,45 Z"
        fill="currentColor"
        stroke="none"
      />
      {/* --- 指穴の描画 --- */}
      {/* 0: 親指 (裏面・左外側) */}
      <SingleHole x={20} y={130} state={f()[0] ?? 'open'} />
      {/* 1-5: 通常の指穴 */}
      <SingleHole x={50} y={130} state={f()[1] ?? 'open'} />
      <SingleHole x={50} y={155} state={f()[2] ?? 'open'} />
      <SingleHole x={50} y={180} state={f()[3] ?? 'open'} />
      <SingleHole x={50} y={205} state={f()[4] ?? 'open'} />
      <SingleHole x={50} y={230} state={f()[5] ?? 'open'} />
      {/* 6-7: ダブルホール */}
      <DoubleHole x={50} y={255} state={f()[6] ?? 'open'} />
      <DoubleHole x={50} y={280} state={f()[7] ?? 'open'} />
      {/* 足部管の飾り穴 (常にOpen・ダブル) */}
      <g transform="translate(50, 340)">
        <circle cx="-5" r="4" />
        <circle cx="5" r="4" />
      </g>
    </svg>
  )
}
