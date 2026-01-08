'use client'

import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { Menu } from 'lucide-react'

export function Header({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const { user, signOut } = useAuth()

  return (
    <header className="bg-primary shadow-lg border-b border-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            {onToggleSidebar && (
              <Button
                onClick={onToggleSidebar}
                variant="ghost"
                size="sm"
                className="md:hidden text-primary-foreground"
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
            <h1 className="text-xl font-bold text-primary-foreground">
              AllCostManager
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-primary-foreground/90">
              Welcome, {user?.email}
            </span>
            <ThemeToggle />
            <Button
              onClick={signOut}
              variant="secondary"
              size="sm"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}