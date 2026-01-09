import { Product, Input } from '@/types'

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Chocolate Chip Cookies',
    description: 'Classic chocolate chip cookies',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Blueberry Muffins',
    description: 'Fresh blueberry muffins',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z'
  },
  {
    id: '3',
    name: 'Vanilla Cupcakes',
    description: 'Delicious vanilla cupcakes',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z'
  }
]

export const mockInputs: Input[] = [
  {
    id: '1',
    normalized_name: 'Flour',
    unit: 'kg',
    cost: 2.50,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    normalized_name: 'Sugar',
    unit: 'kg',
    cost: 1.80,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    normalized_name: 'Butter',
    unit: 'kg',
    cost: 8.00,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    normalized_name: 'Chocolate Chips',
    unit: 'kg',
    cost: 12.00,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '5',
    normalized_name: 'Blueberries',
    unit: 'kg',
    cost: 6.50,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z'
  }
]

export function isMockMode(): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  return !supabaseUrl || !supabaseAnonKey || supabaseUrl === 'your_supabase_url' || supabaseAnonKey === 'your_supabase_anon_key'
}