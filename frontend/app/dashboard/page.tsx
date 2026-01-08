'use client'

import { ProductDashboard } from '@/components/dashboard/ProductDashboard'
import { InputDashboard } from '@/components/dashboard/InputDashboard'
import { MainDashboard } from '@/components/dashboard/MainDashboard'
import { VersionSelector } from '@/components/dashboard/VersionSelector'

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <VersionSelector />
      </div>

      <MainDashboard />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ProductDashboard />
        <InputDashboard />
      </div>
    </div>
  )
}