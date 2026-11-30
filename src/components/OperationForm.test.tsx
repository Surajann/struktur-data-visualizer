import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { OperationForm } from './OperationForm'

describe('OperationForm', () => {
  it('mengirim operasi dan nilai valid', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<OperationForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText(/nilai/i), '42')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(onSubmit).toHaveBeenCalledWith('insert', 42)
  })

  it('menolak input kosong', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<OperationForm onSubmit={onSubmit} />)
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(/masukkan/i)
  })

  it('menolak desimal dan di luar rentang', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<OperationForm onSubmit={onSubmit} />)
    const input = screen.getByLabelText(/nilai/i)
    await user.type(input, '4.5')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/bilangan bulat/i)
    await user.clear(input)
    await user.type(input, '1000')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/-999/)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('meneruskan operasi delete', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<OperationForm onSubmit={onSubmit} />)
    await user.selectOptions(screen.getByLabelText(/operasi/i), 'delete')
    await user.type(screen.getByLabelText(/nilai/i), '7')
    await user.click(screen.getByRole('button', { name: /terapkan/i }))
    expect(onSubmit).toHaveBeenCalledWith('delete', 7)
  })
})
