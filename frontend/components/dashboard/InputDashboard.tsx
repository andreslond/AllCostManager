'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { CostChart } from './CostChart'
import { Modal } from '@/components/ui/Modal'
import { InputForm } from '@/components/forms/InputForm'
import { Input } from '@/types'

export function InputDashboard() {
  const [inputs, setInputs] = useState<Input[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingInput, setEditingInput] = useState<Input | null>(null)

  // Mock data - in real app, fetch from API
  const mockInputs: Input[] = [
    { id: '1', name: 'Steel', unit: 'kg', cost: 2.5, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    { id: '2', name: 'Plastic', unit: 'kg', cost: 1.8, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    { id: '3', name: 'Labor', unit: 'hour', cost: 25.0, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  ]

  const chartData = [
    { name: 'Steel', value: 40 },
    { name: 'Plastic', value: 30 },
    { name: 'Labor', value: 30 },
  ]

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setInputs(mockInputs)
      setLoading(false)
    }, 1000)
  }, [])

  const handleCreate = () => {
    setEditingInput(null)
    setShowForm(true)
  }

  const handleEdit = (input: Input) => {
    setEditingInput(input)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this input?')) {
      // In real app, call API
      setInputs(inputs.filter(i => i.id !== id))
    }
  }

  const handleFormSubmit = (input: Input) => {
    if (editingInput) {
      setInputs(inputs.map(i => i.id === input.id ? input : i))
    } else {
      setInputs([...inputs, { ...input, id: Date.now().toString() }])
    }
    setShowForm(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px] bg-radial-earth rounded-lg">
        <div className="text-black-forest text-lg font-medium">Loading inputs...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="bg-cornsilk p-6 rounded-lg shadow-lg border border-olive-leaf/20">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-black-forest">Inputs</h2>
          <Button
            onClick={handleCreate}
            className="bg-olive-leaf hover:bg-olive-leaf/80 text-cornsilk px-4 py-2 rounded-md transition-colors"
            aria-label="Add new input"
          >
            Add Input
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-olive-leaf/10">
                <TableHead className="text-black-forest font-semibold">Name</TableHead>
                <TableHead className="text-black-forest font-semibold">Unit</TableHead>
                <TableHead className="text-black-forest font-semibold">Cost</TableHead>
                <TableHead className="text-black-forest font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inputs.map((input) => (
                <TableRow key={input.id} className="hover:bg-sunlit-clay/20 transition-colors">
                  <TableCell className="font-medium text-black-forest">{input.name}</TableCell>
                  <TableCell className="text-black-forest/80">{input.unit}</TableCell>
                  <TableCell className="text-black-forest/80">${input.cost.toFixed(2)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(input)}
                        className="border-olive-leaf text-olive-leaf hover:bg-olive-leaf hover:text-cornsilk"
                        aria-label={`Edit ${input.name}`}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(input.id)}
                        className="bg-copperwood hover:bg-copperwood/80 text-cornsilk"
                        aria-label={`Delete ${input.name}`}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="bg-cornsilk p-6 rounded-lg shadow-lg border border-olive-leaf/20">
        <CostChart
          data={chartData}
          type="pie"
          title="Cost Breakdown by Input"
        />
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingInput ? 'Edit Input' : 'Create Input'}
      >
        <InputForm
          input={editingInput}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  )
}