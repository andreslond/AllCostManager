'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'
import { Moon, Sun } from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Products', href: '/dashboard/products' },
  { name: 'Inputs', href: '/dashboard/inputs' },
]

export function Sidebar({ open = false }: { open?: boolean }) {
  const pathname = usePathname()

  return (
    <aside className={cn("fixed lg:static inset-y-0 left-0 z-50 w-64 bg-secondary text-cornsilk p-4 transform transition-transform duration-300 ease-in-out shadow border-r border-olive-leaf/20 ", open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}>
      <nav className="mt-8">
        <div className="space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'block px-4 py-2 text-sm font-medium rounded-md transition-colors',
                pathname === item.href
                  ? 'bg-primary text-black-forest border-r-2 border-sunlit-clay'
                  : 'text-cornsilk hover:bg-sunlit-clay hover:text-black-forest'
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