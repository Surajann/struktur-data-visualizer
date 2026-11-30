import type { ReactElement } from 'react'
import type { Operation } from '../engine/types'
import { PSEUDOCODE } from '../engine/pseudocode'

interface PseudocodePanelProps {
  operation: Operation
  activeLine: number
}

export function PseudocodePanel({ operation, activeLine }: PseudocodePanelProps): ReactElement {
  return (
    <ol className="pseudocode">
      {PSEUDOCODE[operation].map((line, i) => (
        <li
          key={i}
          className={i === activeLine ? 'pseudocode__line pseudocode__line--active' : 'pseudocode__line'}
          aria-current={i === activeLine ? 'step' : undefined}
        >
          {line}
        </li>
      ))}
    </ol>
  )
}
