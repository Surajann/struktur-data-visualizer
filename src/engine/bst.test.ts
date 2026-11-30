import { describe, expect, it } from 'vitest'
import { Bst, inorder } from './bst'
import { PSEUDOCODE } from './pseudocode'

describe('Bst.insert', () => {
  it('menjadikan nilai pertama sebagai root', () => {
    const bst = new Bst()
    const steps = bst.insert(50)
    expect(steps).toHaveLength(1)
    expect(inorder(bst.getState())).toEqual([50])
    expect(steps.at(-1)!.message).toMatch(/root/i)
    expect(steps.at(-1)!.activeLine).toBeLessThan(PSEUDOCODE.insert.length)
  })

  it('menjaga urutan in-order untuk 50, 30, 70', () => {
    const bst = new Bst()
    bst.insert(50)
    bst.insert(30)
    const steps = bst.insert(70)
    expect(inorder(bst.getState())).toEqual([30, 50, 70])
    expect(steps.at(-1)!.highlighted).toHaveLength(1)
  })

  it('mengabaikan nilai duplikat dengan pesan', () => {
    const bst = new Bst()
    bst.insert(50)
    const steps = bst.insert(50)
    expect(inorder(bst.getState())).toEqual([50])
    expect(steps.at(-1)!.message).toMatch(/sudah ada/i)
  })

  it('tidak mengubah snapshot operasi sebelumnya', () => {
    const bst = new Bst()
    const first = bst.insert(30)
    bst.insert(70)
    expect(inorder(first.at(-1)!.state)).toEqual([30])
  })
})
