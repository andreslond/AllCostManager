'use client'

import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'

export function Header() {
  const { user, signOut } = useAuth()

  return (
    <header className="bg-primary shadow-lg border-b border-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-cornsilk">
              AllCostManager
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-cornsilk/90">
              Welcome, {user?.email}
            </span>
            <Button
              onClick={signOut}
              variant="outline"
              size="sm"
              className="border-cornsilk text-cornsilk bg-secondary hover:bg-cornsilk hover:text-olive-leaf"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}