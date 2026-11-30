import type { ReactElement } from 'react'

export interface ControlsProps {
  index: number
  total: number
  isPlaying: boolean
  speed: number
  onPrev(): void
  onPlay(): void
  onPause(): void
  onNext(): void
  onSpeedChange(ms: number): void
}

export function Controls(props: ControlsProps): ReactElement {
  const { index, total, isPlaying, speed, onPrev, onPlay, onPause, onNext, onSpeedChange } = props

  const counter = total === 0 ? 'Langkah 0 / 0' : `Langkah ${index + 1} / ${total}`

  return (
    <div className="controls">
      <button
        type="button"
        aria-label="Langkah sebelumnya"
        onClick={onPrev}
        disabled={index === 0 || total === 0}
      >
        ⏮
      </button>
      {isPlaying ? (
        <button type="button" aria-label="Jeda" onClick={onPause}>
          ⏸
        </button>
      ) : (
        <button type="button" aria-label="Putar" onClick={onPlay} disabled={total === 0}>
          ▶
        </button>
      )}
      <button
        type="button"
        aria-label="Langkah berikutnya"
        onClick={onNext}
        disabled={index >= total - 1 || total === 0}
      >
        ⏭
      </button>
      <span className="controls__counter">{counter}</span>
      <label>
        Kecepatan
        <select
          aria-label="Kecepatan"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
        >
          <option value={1200}>Lambat</option>
          <option value={700}>Normal</option>
          <option value={350}>Cepat</option>
        </select>
      </label>
    </div>
  )
}
