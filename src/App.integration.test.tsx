import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

describe('App', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const finishPlayback = () => {
    for (let i = 0; i < 10; i++) {
      act(() => vi.advanceTimersByTime(700))
    }
  }

  const insert = (value: string) => {
    fireEvent.change(screen.getByLabelText(/nilai/i), { target: { value } })
    fireEvent.click(screen.getByRole('button', { name: /terapkan/i }))
    finishPlayback()
  }

  it('menyisipkan tiga nilai dan menampilkannya di pohon', () => {
    const { container } = render(<App />)
    insert('50')
    insert('30')
    insert('70')
    expect(container.querySelectorAll('[data-node-id]')).toHaveLength(3)
    expect(screen.getByText('50')).toBeInTheDocument()
  })

  it('menampilkan pesan langkah terakhir setelah delete', () => {
    render(<App />)
    insert('50')
    insert('30')
    insert('70')
    fireEvent.change(screen.getByLabelText(/operasi/i), { target: { value: 'delete' } })
    fireEvent.change(screen.getByLabelText(/nilai/i), { target: { value: '30' } })
    fireEvent.click(screen.getByRole('button', { name: /terapkan/i }))
    finishPlayback()
    expect(screen.getByText('Nilai 30 dihapus.')).toBeInTheDocument()
  })
})
