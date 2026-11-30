import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Controls } from './Controls'

const base = {
  index: 1,
  total: 5,
  isPlaying: false,
  speed: 700,
  onPrev: vi.fn(),
  onPlay: vi.fn(),
  onPause: vi.fn(),
  onNext: vi.fn(),
  onSpeedChange: vi.fn(),
}

describe('Controls', () => {
  beforeEach(() => vi.clearAllMocks())

  it('menampilkan posisi langkah', () => {
    render(<Controls {...base} />)
    expect(screen.getByText(/langkah 2 \/ 5/i)).toBeInTheDocument()
  })

  it('menonaktifkan prev di awal dan next di akhir', () => {
    const { rerender } = render(<Controls {...base} index={0} />)
    expect(screen.getByRole('button', { name: /sebelumnya/i })).toBeDisabled()
    rerender(<Controls {...base} index={4} />)
    expect(screen.getByRole('button', { name: /berikutnya/i })).toBeDisabled()
  })

  it('memanggil handler tombol', async () => {
    const user = userEvent.setup()
    render(<Controls {...base} />)
    await user.click(screen.getByRole('button', { name: /sebelumnya/i }))
    await user.click(screen.getByRole('button', { name: /putar/i }))
    await user.click(screen.getByRole('button', { name: /berikutnya/i }))
    expect(base.onPrev).toHaveBeenCalledOnce()
    expect(base.onPlay).toHaveBeenCalledOnce()
    expect(base.onNext).toHaveBeenCalledOnce()
  })

  it('mengubah kecepatan', async () => {
    const user = userEvent.setup()
    render(<Controls {...base} />)
    await user.selectOptions(screen.getByLabelText(/kecepatan/i), '350')
    expect(base.onSpeedChange).toHaveBeenCalledWith(350)
  })
})
