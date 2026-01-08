import { ProductDashboard } from '@/components/dashboard/ProductDashboard'

export default function ProductsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Product Management</h1>
      <ProductDashboard />
    </div>
  )
}