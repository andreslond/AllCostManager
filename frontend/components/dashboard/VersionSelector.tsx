'use client'

import { useState } from 'react'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function VersionSelector() {
  const [selectedVersion, setSelectedVersion] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Mock versions - in real app, fetch from API
  const versions = [
    { id: '1', name: 'Current (Latest)', effectiveDate: '2024-01-01' },
    { id: '2', name: 'Q4 2023', effectiveDate: '2023-10-01' },
    { id: '3', name: 'Q3 2023', effectiveDate: '2023-07-01' },
  ]

  return (
    <div className="flex items-center space-x-4">
      <div className="flex items-center space-x-2">
        <label htmlFor="version" className="text-sm font-medium">
          Version:
        </label>
        <Select
          id="version"
          value={selectedVersion}
          onChange={(e) => setSelectedVersion(e.target.value)}
        >
          <option value="">Select Version</option>
          {versions.map((version) => (
            <option key={version.id} value={version.id}>
              {version.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex items-center space-x-2">
        <label htmlFor="startDate" className="text-sm font-medium">
          From:
        </label>
        <Input
          id="startDate"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-32"
        />
      </div>

      <div className="flex items-center space-x-2">
        <label htmlFor="endDate" className="text-sm font-medium">
          To:
        </label>
        <Input
          id="endDate"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="w-32"
        />
      </div>

      <Button variant="secondary" size="sm">
        Apply Filter
      </Button>
    </div>
  )
}