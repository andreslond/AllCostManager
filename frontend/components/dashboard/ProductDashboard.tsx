'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { CostChart } from './CostChart'
import { Modal } from '@/components/ui/Modal'
import { ProductForm } from '@/components/forms/ProductForm'
import { Product } from '@/types'

export function ProductDashboard() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  // Mock data - in real app, fetch from API
  const mockProducts: Product[] = [
    { id: '1', name: 'Widget A', description: 'Standard widget', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    { id: '2', name: 'Widget B', description: 'Premium widget', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  ]

  const chartData = [
    { name: 'Jan', value: 100 },
    { name: 'Feb', value: 120 },
    { name: 'Mar', value: 110 },
    { name: 'Apr', value: 130 },
  ]

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products')
      if (response.ok) {
        const data = await response.json()
        setProducts(data)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingProduct(null)
    setShowForm(true)
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await fetch(`/api/products/${id}`, { method: 'DELETE' })
        if (response.ok) {
          await fetchProducts()
        }
      } catch (error) {
        console.error('Error deleting product:', error)
      }
    }
  }

  const handleFormSubmit = async (product: Product) => {
    try {
      const method = editingProduct ? 'PUT' : 'POST'
      const url = editingProduct ? `/api/products/${product.id}` : '/api/products'
      const body = { name: product.name, category: product.description }
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      if (response.ok) {
        await fetchProducts()
        setShowForm(false)
      }
    } catch (error) {
      console.error('Error saving product:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px] bg-muted rounded-lg">
        <div className="text-foreground text-lg font-medium">Loading products...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col space-y-6 p-4 md:p-6">
      <div className="bg-card text-card-foreground border border-border rounded-xl p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-foreground">Products</h2>
          <Button
            onClick={handleCreate}
            variant="primary"
            aria-label="Add new product"
          >
            Add Product
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.description}</TableCell>
                  <TableCell>{new Date(product.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(product)}
                        aria-label={`Edit ${product.name}`}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(product.id)}
                        aria-label={`Delete ${product.name}`}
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
          type="line"
          title="Product Cost Evolution"
        />
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingProduct ? 'Edit Product' : 'Create Product'}
      >
        <ProductForm
          product={editingProduct}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  )
}