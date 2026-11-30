import { describe, expect, it } from 'vitest'
import { Bst } from './bst'
import { layoutTree } from './layout'

describe('layoutTree', () => {
  it('mengembalikan layout kosong untuk tree kosong', () => {
    const layout = layoutTree({ nodes: {}, rootId: null })
    expect(layout).toEqual({ positions: {}, width: 0, height: 0 })
  })

  it('menangani satu node', () => {
    const bst = new Bst()
    bst.insert(7)
    const layout = layoutTree(bst.getState())
    expect(Object.values(layout.positions)).toEqual([{ x: 0, y: 0 }])
    expect(layout.width).toBe(0)
    expect(layout.height).toBe(0)
  })

  it('menempatkan root di tengah anak-anaknya', () => {
    const bst = new Bst()
    ;[50, 30, 70].forEach((v) => bst.insert(v))
    const state = bst.getState()
    const layout = layoutTree(state)
    const byValue = (value: number) =>
      layout.positions[Object.values(state.nodes).find((n) => n.value === value)!.id]
    expect(byValue(30)).toEqual({ x: 0, y: 90 })
    expect(byValue(50)).toEqual({ x: 60, y: 0 })
    expect(byValue(70)).toEqual({ x: 120, y: 90 })
    expect(layout.width).toBe(120)
    expect(layout.height).toBe(90)
  })

  it('menangani pohon miring ke kiri', () => {
    const bst = new Bst()
    ;[50, 40, 30].forEach((v) => bst.insert(v))
    const state = bst.getState()
    const layout = layoutTree(state)
    const node = (value: number) => Object.values(state.nodes).find((n) => n.value === value)!
    expect(layout.positions[node(30).id].x).toBeLessThan(layout.positions[node(40).id].x)
    expect(layout.positions[node(40).id].x).toBeLessThan(layout.positions[node(50).id].x)
    expect(layout.positions[node(50).id].y).toBe(0)
    expect(layout.positions[node(30).id].y).toBe(180)
  })
})
