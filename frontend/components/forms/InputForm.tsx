'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Input as InputType, Unit } from '@/types'

interface InputFormProps {
  input?: InputType | null
  onSubmit: (input: InputType) => void
  onCancel: () => void
}

export function InputForm({ input, onSubmit, onCancel }: InputFormProps) {
  const [normalized_name, setNormalizedName] = useState(input?.normalized_name || '')
  const [unit_id, setUnitId] = useState(input?.unit_id || '')
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch units
    fetch('/api/units')
      .then(res => res.json())
      .then(data => {
        setUnits(data)
        setLoading(false)
      })
      .catch(error => {
        console.error('Error fetching units:', error)
        setLoading(false)
      })
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const inputData: InputType = {
      id: input?.id || '',
      normalized_name,
      unit_id,
      unit_name: units.find(u => u.id === unit_id)?.name || '',
      unit_symbol: units.find(u => u.id === unit_id)?.symbol || '',
      createdAt: input?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    onSubmit(inputData)
  }

  if (loading) {
    return <div>Loading units...</div>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="normalized_name" className="block text-sm font-medium text-muted-foreground">
          Input Name
        </label>
        <Input
          id="normalized_name"
          type="text"
          value={normalized_name}
          onChange={(e) => setNormalizedName(e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="unit_id" className="block text-sm font-medium text-muted-foreground">
          Unit
        </label>
        <Select
          id="unit_id"
          value={unit_id}
          onChange={(e) => setUnitId(e.target.value)}
          required
        >
          <option value="">Select Unit</option>
          {units.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name} ({unit.symbol})
            </option>
          ))}
        </Select>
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