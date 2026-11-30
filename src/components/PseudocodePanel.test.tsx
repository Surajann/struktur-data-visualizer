import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PseudocodePanel } from './PseudocodePanel'
import { PSEUDOCODE } from '../engine/pseudocode'

describe('PseudocodePanel', () => {
  it('menyorot baris aktif', () => {
    render(<PseudocodePanel operation="insert" activeLine={1} />)
    const lines = screen.getAllByRole('listitem')
    expect(lines).toHaveLength(PSEUDOCODE.insert.length)
    expect(lines[1]).toHaveAttribute('aria-current', 'step')
    expect(lines[0]).not.toHaveAttribute('aria-current')
  })
})
