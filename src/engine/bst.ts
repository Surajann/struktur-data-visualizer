import type { NodeId, Step, TreeState, TreeNode } from './types'

export class Bst {
  private nodes: Record<NodeId, TreeNode> = {}
  private rootId: NodeId | null = null
  private nextId = 1

  getState(): TreeState {
    return { nodes: structuredClone(this.nodes), rootId: this.rootId }
  }

  insert(value: number): Step[] {
    const steps: Step[] = []

    if (this.rootId === null) {
      const id = this.createNode(value)
      this.rootId = id
      steps.push(this.snapshot([id], 0, `Tree kosong: nilai ${value} menjadi root.`))
      return steps
    }

    let current: NodeId = this.rootId
    while (true) {
      const node = this.nodes[current]
      if (node.value === value) {
        steps.push(this.snapshot([current], 1, `Nilai ${value} sudah ada di tree, diabaikan.`))
        return steps
      }

      steps.push(this.snapshot([current], 1, `Bandingkan ${value} dengan ${node.value}.`))

      const goLeft = value < node.value
      const child = goLeft ? node.left : node.right

      if (child === null) {
        steps.push(
          this.snapshot(
            [current],
            goLeft ? 2 : 3,
            `${value} lebih ${goLeft ? 'kecil' : 'besar'} dari ${node.value}: posisi anak ${goLeft ? 'kiri' : 'kanan'} kosong.`,
          ),
        )
        const id = this.createNode(value)
        if (goLeft) node.left = id
        else node.right = id
        steps.push(this.snapshot([id], 4, `Sisipkan ${value} sebagai anak ${goLeft ? 'kiri' : 'kanan'} dari ${node.value}.`))
        return steps
      }

      steps.push(
        this.snapshot(
          [child],
          goLeft ? 2 : 3,
          `${value} lebih ${goLeft ? 'kecil' : 'besar'} dari ${node.value}: lanjut ke anak ${goLeft ? 'kiri' : 'kanan'}.`,
        ),
      )
      current = child
    }
  }

  search(value: number): Step[] {
    const steps: Step[] = []

    if (this.rootId === null) {
      steps.push(this.snapshot([], 0, 'Tree masih kosong.'))
      return steps
    }

    let current: NodeId | null = this.rootId
    while (current !== null) {
      const node = this.nodes[current]
      if (node.value === value) {
        steps.push(this.snapshot([current], 2, `Nilai ${value} ditemukan.`))
        return steps
      }

      steps.push(this.snapshot([current], 1, `Bandingkan ${value} dengan ${node.value}.`))

      const goLeft = value < node.value
      steps.push(
        this.snapshot(
          [current],
          goLeft ? 3 : 4,
          `${value} lebih ${goLeft ? 'kecil' : 'besar'} dari ${node.value}: cari di ${goLeft ? 'kiri' : 'kanan'}.`,
        ),
      )
      current = goLeft ? node.left : node.right
    }

    steps.push(this.snapshot([], 5, `Nilai ${value} tidak ditemukan.`))
    return steps
  }

  delete(value: number): Step[] {
    const steps: Step[] = []

    if (this.rootId === null) {
      steps.push(this.snapshot([], 0, 'Tree masih kosong.'))
      return steps
    }

    let target: NodeId | null = this.rootId
    let parent: NodeId | null = null
    let dir: 'left' | 'right' | null = null

    while (target !== null && this.nodes[target].value !== value) {
      steps.push(this.snapshot([target], 0, `Bandingkan ${value} dengan ${this.nodes[target].value}.`))
      const goLeft = value < this.nodes[target].value
      parent = target
      dir = goLeft ? 'left' : 'right'
      target = goLeft ? this.nodes[target].left : this.nodes[target].right
    }

    if (target === null) {
      steps.push(this.snapshot([], 0, `Nilai ${value} tidak ditemukan.`))
      return steps
    }

    const node = this.nodes[target]
    const removedValue = node.value

    const detach = (replacement: NodeId | null) => {
      if (parent === null) this.rootId = replacement
      else if (dir === 'left') this.nodes[parent].left = replacement
      else this.nodes[parent].right = replacement
    }

    if (node.left === null && node.right === null) {
      detach(null)
      delete this.nodes[target]
      steps.push(this.snapshot([], 1, `Nilai ${removedValue} adalah node daun: hapus langsung.`))
      return steps
    }

    if (node.left === null || node.right === null) {
      const child = (node.left ?? node.right) as NodeId
      detach(child)
      delete this.nodes[target]
      steps.push(this.snapshot([child], 2, `Nilai ${removedValue} punya satu anak: sambungkan anak ke parent.`))
      return steps
    }

    steps.push(this.snapshot([target], 3, `Node ${removedValue} punya dua anak: cari minimum di subtree kanan.`))
    let succ: NodeId = node.right as NodeId
    let succParent: NodeId = target
    while (this.nodes[succ].left !== null) {
      steps.push(this.snapshot([succ], 3, `Geser ke kiri melewati ${this.nodes[succ].value}.`))
      succParent = succ
      succ = this.nodes[succ].left as NodeId
    }
    const succValue = this.nodes[succ].value
    this.nodes[target].value = succValue
    steps.push(this.snapshot([target], 4, `Ganti nilai ${removedValue} dengan ${succValue}.`))

    const succRight = this.nodes[succ].right
    if (succParent === target) {
      this.nodes[target].right = succRight
    } else {
      this.nodes[succParent].left = succRight
    }
    delete this.nodes[succ]
    steps.push(this.snapshot([], 5, `Nilai ${removedValue} dihapus.`))
    return steps
  }

  private createNode(value: number): NodeId {
    const id = this.nextId++
    this.nodes[id] = { id, value, left: null, right: null }
    return id
  }

  private snapshot(highlighted: NodeId[], activeLine: number, message: string): Step {
    return {
      state: this.getState(),
      highlighted,
      activeLine,
      message,
    }
  }
}

export function inorder(state: TreeState): number[] {
  const out: number[] = []

  const walk = (id: NodeId | null) => {
    if (id === null) return
    const node = state.nodes[id]
    walk(node.left)
    out.push(node.value)
    walk(node.right)
  }

  walk(state.rootId)
  return out
}
