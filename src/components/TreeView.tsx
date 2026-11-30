import type { ReactElement } from 'react'
import type { NodeId, TreeState } from '../engine/types'
import { layoutTree } from '../engine/layout'

interface TreeViewProps {
  state: TreeState
  highlighted: NodeId[]
}

const PADDING = 40
const RADIUS = 22

export function TreeView({ state, highlighted }: TreeViewProps): ReactElement {
  if (state.rootId === null) {
    return <p className="tree-empty">Tree kosong — masukkan angka untuk memulai.</p>
  }

  const layout = layoutTree(state)
  const nodes = Object.values(state.nodes)

  return (
    <svg
      role="img"
      aria-label="Visualisasi binary search tree"
      className="tree-svg"
      viewBox={`${-PADDING} ${-PADDING} ${layout.width + 2 * PADDING} ${layout.height + 2 * PADDING}`}
    >
      {nodes.flatMap((node) => {
        const p = layout.positions[node.id]
        const children = [node.left, node.right].filter((c): c is NodeId => c !== null)
        return children.map((childId) => {
          const c = layout.positions[childId]
          return (
            <line
              key={`${node.id}-${childId}`}
              className="edge"
              x1={p.x}
              y1={p.y}
              x2={c.x}
              y2={c.y}
            />
          )
        })
      })}
      {nodes.map((node) => {
        const p = layout.positions[node.id]
        const isHighlighted = highlighted.includes(node.id)
        return (
          <g
            key={node.id}
            data-node-id={node.id}
            data-highlighted={isHighlighted}
            className={isHighlighted ? 'node node--highlighted' : 'node'}
            transform={`translate(${p.x}, ${p.y})`}
          >
            <circle r={RADIUS} />
            <text textAnchor="middle" dominantBaseline="central">
              {node.value}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
