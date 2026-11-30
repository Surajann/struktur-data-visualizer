export type NodeId = number

export interface TreeNode {
  id: NodeId
  value: number
  left: NodeId | null
  right: NodeId | null
}

export interface TreeState {
  nodes: Record<NodeId, TreeNode>
  rootId: NodeId | null
}

export interface Step {
  state: TreeState
  highlighted: NodeId[]
  activeLine: number
  message: string
}

export type Operation = 'insert' | 'search' | 'delete'
