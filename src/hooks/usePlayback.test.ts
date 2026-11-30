import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePlayback } from './usePlayback'
import type { Step } from '../engine/types'

const step = (message: string): Step => ({
  state: { nodes: {}, rootId: null },
  highlighted: [],
  activeLine: 0,
  message,
})

describe('usePlayback', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('memuat step dan langsung memutar', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b'), step('c')]))
    expect(result.current.index).toBe(0)
    expect(result.current.total).toBe(3)
    expect(result.current.isPlaying).toBe(true)
    expect(result.current.step!.message).toBe('a')
  })

  it('maju sesuai kecepatan lalu berhenti di akhir', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b'), step('c')]))
    act(() => vi.advanceTimersByTime(700))
    expect(result.current.index).toBe(1)
    act(() => vi.advanceTimersByTime(1400))
    expect(result.current.index).toBe(2)
    expect(result.current.isPlaying).toBe(false)
  })

  it('next dan prev tidak melewati batas dan menjeda', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b')]))
    act(() => result.current.prev())
    expect(result.current.index).toBe(0)
    expect(result.current.isPlaying).toBe(false)
    act(() => result.current.next())
    act(() => result.current.next())
    expect(result.current.index).toBe(1)
  })

  it('play di langkah terakhir mengulang dari awal', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b')]))
    act(() => vi.advanceTimersByTime(700))
    act(() => result.current.play())
    expect(result.current.index).toBe(0)
    expect(result.current.isPlaying).toBe(true)
  })

  it('next dan prev aman saat tidak ada step', () => {
    const { result } = renderHook(() => usePlayback())
    act(() => result.current.next())
    act(() => result.current.prev())
    expect(result.current.index).toBe(0)
    expect(result.current.total).toBe(0)
  })

  it('membersihkan timer saat unmount', () => {
    const { result, unmount } = renderHook(() => usePlayback())
    act(() => result.current.load([step('a'), step('b')]))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
