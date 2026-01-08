'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Products', href: '/dashboard/products' },
  { name: 'Inputs', href: '/dashboard/inputs' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="top-0 left-0 z-50 w-64 bg-muted p-4 transform transition-transform duration-300 ease-in-out shadow border-r border-border h-screen -translate-x-full md:translate-x-0">
      <nav className="mt-8">
        <div className="space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'block px-4 py-2 text-sm font-medium rounded-md transition-colors',
                pathname === item.href
                  ? 'bg-accent/20 text-foreground'
                  : 'text-muted-foreground'
              )}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  )
}