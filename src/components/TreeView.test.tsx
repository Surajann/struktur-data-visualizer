import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TreeView } from './TreeView'
import type { TreeState } from '../engine/types'

const state: TreeState = {
  rootId: 1,
  nodes: {
    1: { id: 1, value: 50, left: 2, right: 3 },
    2: { id: 2, value: 30, left: null, right: null },
    3: { id: 3, value: 70, left: null, right: null },
  },
}

describe('TreeView', () => {
  it('merender semua nilai node', () => {
    render(<TreeView state={state} highlighted={[]} />)
    expect(screen.getByText('50')).toBeInTheDocument()
    expect(screen.getByText('30')).toBeInTheDocument()
    expect(screen.getByText('70')).toBeInTheDocument()
  })

  it('menandai node yang disorot', () => {
    const { container } = render(<TreeView state={state} highlighted={[2]} />)
    expect(container.querySelector('[data-node-id="2"]')).toHaveAttribute('data-highlighted', 'true')
    expect(container.querySelector('[data-node-id="1"]')).toHaveAttribute('data-highlighted', 'false')
  })

  it('menampilkan pesan saat tree kosong', () => {
    render(<TreeView state={{ nodes: {}, rootId: null }} highlighted={[]} />)
    expect(screen.getByText(/tree kosong/i)).toBeInTheDocument()
  })

  it('memiliki label aksesibilitas', () => {
    render(<TreeView state={state} highlighted={[]} />)
    expect(screen.getByRole('img', { name: /visualisasi binary search tree/i })).toBeInTheDocument()
  })
})
