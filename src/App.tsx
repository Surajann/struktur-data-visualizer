import { useState } from 'react'
import type { ReactElement } from 'react'
import { Bst } from './engine/bst'
import { usePlayback } from './hooks/usePlayback'
import { TreeView } from './components/TreeView'
import { OperationForm } from './components/OperationForm'
import { PseudocodePanel } from './components/PseudocodePanel'
import { Controls } from './components/Controls'
import type { Operation } from './engine/types'

export default function App(): ReactElement {
  const [bst] = useState(() => new Bst())
  const playback = usePlayback()
  const [operation, setOperation] = useState<Operation>('insert')

  const handleSubmit = (op: Operation, value: number) => {
    const steps = bst[op](value)
    setOperation(op)
    playback.load(steps)
  }

  return (
    <div className="app">
      <header>
        <h1>Struktur Data Visualizer</h1>
        <p>Lihat langkah demi langkah cara insert, search, dan delete bekerja pada Binary Search Tree.</p>
      </header>
      <main>
        <section className="panel">
          <OperationForm onSubmit={handleSubmit} />
          <PseudocodePanel operation={operation} activeLine={playback.step?.activeLine ?? 0} />
        </section>
        <section className="panel">
          <TreeView
            state={playback.step?.state ?? bst.getState()}
            highlighted={playback.step?.highlighted ?? []}
          />
          <p className="message" aria-live="polite">
            {playback.step?.message ?? 'Pilih operasi untuk memulai.'}
          </p>
          <Controls
            index={playback.index}
            total={playback.total}
            isPlaying={playback.isPlaying}
            speed={playback.speed}
            onPrev={playback.prev}
            onPlay={playback.play}
            onPause={playback.pause}
            onNext={playback.next}
            onSpeedChange={playback.setSpeed}
          />
        </section>
      </main>
    </div>
  )
}
