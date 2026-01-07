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
    // Simulate API call
    setTimeout(() => {
      setProducts(mockProducts)
      setLoading(false)
    }, 1000)
  }, [])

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
      // In real app, call API
      setProducts(products.filter(p => p.id !== id))
    }
  }

  const handleFormSubmit = (product: Product) => {
    if (editingProduct) {
      setProducts(products.map(p => p.id === product.id ? product : p))
    } else {
      setProducts([...products, { ...product, id: Date.now().toString() }])
    }
    setShowForm(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px] bg-radial-earth rounded-lg">
        <div className="text-black-forest text-lg font-medium">Loading products...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="bg-cornsilk p-6 rounded-lg shadow-lg border border-olive-leaf/20">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-black-forest">Products</h2>
          <Button
            onClick={handleCreate}
            className="bg-olive-leaf hover:bg-olive-leaf/80 text-cornsilk px-4 py-2 rounded-md transition-colors"
            aria-label="Add new product"
          >
            Add Product
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-olive-leaf/10">
                <TableHead className="text-black-forest font-semibold">Name</TableHead>
                <TableHead className="text-black-forest font-semibold">Description</TableHead>
                <TableHead className="text-black-forest font-semibold">Created</TableHead>
                <TableHead className="text-black-forest font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id} className="hover:bg-sunlit-clay/20 transition-colors">
                  <TableCell className="font-medium text-black-forest">{product.name}</TableCell>
                  <TableCell className="text-black-forest/80">{product.description}</TableCell>
                  <TableCell className="text-black-forest/80">{new Date(product.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(product)}
                        className="border-olive-leaf text-olive-leaf hover:bg-olive-leaf hover:text-cornsilk"
                        aria-label={`Edit ${product.name}`}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(product.id)}
                        className="bg-copperwood hover:bg-copperwood/80 text-cornsilk"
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

      <div className="bg-cornsilk p-6 rounded-lg shadow-lg border border-olive-leaf/20">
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