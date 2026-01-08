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

  const fetchInputs = async () => {
    try {
      const response = await fetch('/api/inputs')
      if (response.ok) {
        const data = await response.json()
        setInputs(data)
      }
    } catch (error) {
      console.error('Error fetching inputs:', error)
    } finally {
      setLoading(false)
    }
  }

  const chartData = inputs.map(input => ({
    name: input.normalized_name,
    value: 1 // Placeholder, could be based on usage
  }))

  useEffect(() => {
    fetchInputs()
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
      try {
        const response = await fetch(`/api/inputs/${id}`, { method: 'DELETE' })
        if (response.ok) {
          await fetchInputs()
        }
      } catch (error) {
        console.error('Error deleting input:', error)
      }
    }
  }

  const handleFormSubmit = async (input: Input) => {
    try {
      const method = editingInput ? 'PUT' : 'POST'
      const url = editingInput ? `/api/inputs/${input.id}` : '/api/inputs'
      const body = {
        normalized_name: input.normalized_name,
        unit_id: input.unit_id
      }
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      if (response.ok) {
        await fetchInputs()
        setShowForm(false)
      }
    } catch (error) {
      console.error('Error saving input:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px] bg-muted rounded-lg">
        <div className="text-foreground text-lg font-medium">Loading inputs...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col space-y-6 p-4 md:p-6">
      <div className="bg-card text-card-foreground border border-border rounded-xl p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-foreground">Inputs</h2>
          <Button
            onClick={handleCreate}
            variant="primary"
            aria-label="Add new input"
          >
            Add Input
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inputs.map((input) => (
                <TableRow key={input.id}>
                  <TableCell className="font-medium">{input.normalized_name}</TableCell>
                  <TableCell>{input.unit_symbol}</TableCell>
                  <TableCell>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(input)}
                        aria-label={`Edit ${input.normalized_name}`}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(input.id)}
                        aria-label={`Delete ${input.normalized_name}`}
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

      <div className="bg-card text-card-foreground border border-border rounded-xl p-6">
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