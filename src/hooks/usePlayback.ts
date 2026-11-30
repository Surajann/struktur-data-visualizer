import { useEffect, useState } from 'react'
import type { Step } from '../engine/types'

export interface Playback {
  step: Step | null
  index: number
  total: number
  isPlaying: boolean
  speed: number
  load(steps: Step[]): void
  play(): void
  pause(): void
  next(): void
  prev(): void
  setSpeed(ms: number): void
}

export function usePlayback(): Playback {
  const [steps, setSteps] = useState<Step[]>([])
  const [index, setIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(700)

  const total = steps.length

  useEffect(() => {
    if (!isPlaying || total === 0) return
    if (index >= total - 1) {
      setIsPlaying(false)
      return
    }
    const timer = setTimeout(() => {
      setIndex((i) => Math.min(i + 1, total - 1))
    }, speed)
    return () => clearTimeout(timer)
  }, [isPlaying, index, speed, total])

  const load = (next: Step[]) => {
    setSteps(next)
    setIndex(0)
    setIsPlaying(true)
  }

  const play = () => {
    if (total === 0) return
    if (index >= total - 1) setIndex(0)
    setIsPlaying(true)
  }

  const pause = () => setIsPlaying(false)

  const next = () => {
    if (total === 0) return
    setIsPlaying(false)
    setIndex((i) => Math.min(i + 1, total - 1))
  }

  const prev = () => {
    if (total === 0) return
    setIsPlaying(false)
    setIndex((i) => Math.max(i - 1, 0))
  }

  return {
    step: steps[index] ?? null,
    index,
    total,
    isPlaying,
    speed,
    load,
    play,
    pause,
    next,
    prev,
    setSpeed,
  }
}
