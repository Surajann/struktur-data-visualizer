import { useState } from 'react'
import type { FormEvent, ReactElement } from 'react'
import type { Operation } from '../engine/types'

interface OperationFormProps {
  onSubmit: (operation: Operation, value: number) => void
}

export function OperationForm({ onSubmit }: OperationFormProps): ReactElement {
  const [operation, setOperation] = useState<Operation>('insert')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()

    if (trimmed === '') {
      setError('Masukkan nilai terlebih dahulu.')
      return
    }
    if (!/^-?\d+$/.test(trimmed)) {
      setError('Nilai harus bilangan bulat.')
      return
    }
    const num = Number(trimmed)
    if (num < -999 || num > 999) {
      setError('Nilai harus antara -999 dan 999.')
      return
    }

    setError(null)
    onSubmit(operation, num)
  }

  return (
    <form className="operation-form" onSubmit={handleSubmit}>
      <label>
        Operasi
        <select
          aria-label="Operasi"
          value={operation}
          onChange={(e) => setOperation(e.target.value as Operation)}
        >
          <option value="insert">Insert</option>
          <option value="search">Search</option>
          <option value="delete">Delete</option>
        </select>
      </label>
      <label>
        Nilai
        <input
          aria-label="Nilai"
          inputMode="numeric"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <button type="submit">Terapkan</button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
