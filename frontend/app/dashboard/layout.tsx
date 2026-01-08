'use client'

import { useState } from 'react'
import { AuthGuard } from '@/components/auth/AuthGuard'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  
  return (
    <AuthGuard>
      <div className="h-screen bg-background flex flex-col">
        <Header/>
        <div className="flex flex-1">
          <Sidebar />
          <div className="inset-0 bg-black bg-opacity-50 z-40" />
            <main className="flex-1 p-6 overflow-x-auto">
              {children}
            </main>
        </div>
      </div>
    </AuthGuard>
  )
}