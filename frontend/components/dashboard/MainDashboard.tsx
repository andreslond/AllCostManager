'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'

interface DashboardProduct {
  product_id: string
  product_name: string
  version_id: string
  version: string
  sale_price: number
  total_cost: number
  margin_percentage: number
  version_created_at: string
  warnings: string[]
}

export function MainDashboard() {
  const [data, setData] = useState<DashboardProduct[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard/products')
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div>Loading dashboard...</div>
  }

  return (
    <div className="bg-card text-card-foreground border border-border rounded-xl p-6">
      <h2 className="text-2xl font-bold text-foreground mb-6">Product Cost Dashboard</h2>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Sale Price</TableHead>
              <TableHead>Total Cost</TableHead>
              <TableHead>Margin %</TableHead>
              <TableHead>Warnings</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={`${item.product_id}-${item.version_id}`}>
                <TableCell className="font-medium">{item.product_name}</TableCell>
                <TableCell>{item.version}</TableCell>
                <TableCell>${item.sale_price.toFixed(2)}</TableCell>
                <TableCell>${item.total_cost.toFixed(2)}</TableCell>
                <TableCell className={item.margin_percentage < 75 ? 'text-red-500' : 'text-green-500'}>
                  {item.margin_percentage.toFixed(2)}%
                </TableCell>
                <TableCell>
                  {item.warnings.length > 0 && (
                    <div className="text-red-500 text-sm">
                      {item.warnings.join(', ')}
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}