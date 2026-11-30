import type { NodeId, TreeState } from './types'

export interface Point {
  x: number
  y: number
}

export interface Layout {
  positions: Record<NodeId, Point>
  width: number
  height: number
}

export interface LayoutOptions {
  levelHeight?: number
  nodeGap?: number
}

export function layoutTree(state: TreeState, options?: LayoutOptions): Layout {
  const levelHeight = options?.levelHeight ?? 90
  const nodeGap = options?.nodeGap ?? 60

  const positions: Record<NodeId, Point> = {}
  let maxDepth = 0
  let index = 0

  const walk = (id: NodeId | null, depth: number) => {
    if (id === null) return
    const node = state.nodes[id]
    walk(node.left, depth + 1)
    positions[id] = { x: index * nodeGap, y: depth * levelHeight }
    index += 1
    if (depth > maxDepth) maxDepth = depth
    walk(node.right, depth + 1)
  }

  if (state.rootId !== null) {
    walk(state.rootId, 0)
  }

  return {
    positions,
    width: index > 0 ? (index - 1) * nodeGap : 0,
    height: maxDepth * levelHeight,
  }
}
