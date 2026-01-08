'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Input as InputType } from '@/types'

interface InputFormProps {
  input?: InputType | null
  onSubmit: (input: InputType) => void
  onCancel: () => void
}

export function InputForm({ input, onSubmit, onCancel }: InputFormProps) {
  const [name, setName] = useState(input?.name || '')
  const [unit, setUnit] = useState(input?.unit || '')
  const [cost, setCost] = useState(input?.cost?.toString() || '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const inputData: InputType = {
      id: input?.id || '',
      name,
      unit,
      cost: parseFloat(cost),
      createdAt: input?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    onSubmit(inputData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-muted-foreground">
          Input Name
        </label>
        <Input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="unit" className="block text-sm font-medium text-muted-foreground">
          Unit
        </label>
        <Select
          id="unit"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          required
        >
          <option value="">Select Unit</option>
          <option value="kg">Kilogram (kg)</option>
          <option value="lb">Pound (lb)</option>
          <option value="liter">Liter</option>
          <option value="gallon">Gallon</option>
          <option value="hour">Hour</option>
          <option value="piece">Piece</option>
        </Select>
      </div>

      <div>
        <label htmlFor="cost" className="block text-sm font-medium text-muted-foreground">
          Cost per Unit ($)
        </label>
        <Input
          id="cost"
          type="number"
          step="0.01"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
          required
        />
      </div>

      <div className="flex justify-end space-x-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {input ? 'Update' : 'Create'} Input
        </Button>
      </div>
    </form>
  )
}