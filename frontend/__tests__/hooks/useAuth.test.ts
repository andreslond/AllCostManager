import { renderHook, waitFor } from '@testing-library/react'
import { useAuth } from '@/hooks/useAuth'

// Mock supabase
jest.mock('@/lib/supabase', () => ({
  createClient: () => ({
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn()
    }
  })
}))

import { createClient } from '@/lib/supabase/client'

const mockSupabase = createClient()

describe('useAuth', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('initializes with loading true and no user', () => {
    ;(mockSupabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } })

    const { result } = renderHook(() => useAuth())

    expect(result.current.loading).toBe(true)
    expect(result.current.user).toBe(null)
  })

  it('sets user when session exists', async () => {
    const mockSession = {
      user: {
        id: '123',
        email: 'test@example.com',
        user_metadata: { role: 'admin' }
      }
    }
    ;(mockSupabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: mockSession } })

    const { result } = renderHook(() => useAuth())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
      expect(result.current.user).toEqual({
        id: '123',
        email: 'test@example.com',
        role: 'admin'
      })
    })
  })

  it('calls signInWithPassword correctly', async () => {
    ;(mockSupabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } })
    ;(mockSupabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({ error: null })

    const { result } = renderHook(() => useAuth())

    await result.current.signIn('test@example.com', 'password')

    expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password'
    })
  })

  it('throws error on signIn failure', async () => {
    ;(mockSupabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } })
    ;(mockSupabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({ error: new Error('Invalid credentials') })

    const { result } = renderHook(() => useAuth())

    await expect(result.current.signIn('test@example.com', 'wrong')).rejects.toThrow('Invalid credentials')
  })

  it('calls signOut correctly', async () => {
    ;(mockSupabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } })
    ;(mockSupabase.auth.signOut as jest.Mock).mockResolvedValue({ error: null })

    const { result } = renderHook(() => useAuth())

    await result.current.signOut()

    expect(mockSupabase.auth.signOut).toHaveBeenCalled()
  })

  it('throws error on signOut failure', async () => {
    ;(mockSupabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } })
    ;(mockSupabase.auth.signOut as jest.Mock).mockResolvedValue({ error: new Error('Sign out failed') })

    const { result } = renderHook(() => useAuth())

    await expect(result.current.signOut()).rejects.toThrow('Sign out failed')
  })

  it('updates user on auth state change', async () => {
    const mockSession = {
      user: {
        id: '123',
        email: 'test@example.com',
        user_metadata: { role: 'user' }
      }
    }

    ;(mockSupabase.auth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } })
    const mockOnAuthStateChange = jest.fn((callback) => {
      // Simulate auth state change
      setTimeout(() => callback('SIGNED_IN', mockSession), 0)
      return { data: { subscription: { unsubscribe: jest.fn() } } }
    })
    mockSupabase.auth.onAuthStateChange = mockOnAuthStateChange

    const { result } = renderHook(() => useAuth())

    await waitFor(() => {
      expect(result.current.user).toEqual({
        id: '123',
        email: 'test@example.com',
        role: 'user'
      })
    })
  })
})