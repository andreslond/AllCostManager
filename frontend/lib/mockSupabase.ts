import { User } from '@/types'

interface MockSession {
  user: User
  access_token: string
  refresh_token: string
}

interface MockAuthResponse {
  data: {
    session: MockSession | null
  }
  error: null
}

interface MockAuthStateChangeCallback {
  (event: string, session: MockSession | null): void
}

class MockSupabaseAuth {
  private session: MockSession | null = null
  private listeners: MockAuthStateChangeCallback[] = []

  async getSession(): Promise<MockAuthResponse> {
    return {
      data: {
        session: this.session
      },
      error: null
    }
  }

  onAuthStateChange(callback: MockAuthStateChangeCallback) {
    this.listeners.push(callback)
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const index = this.listeners.indexOf(callback)
            if (index > -1) {
              this.listeners.splice(index, 1)
            }
          }
        }
      }
    }
  }

  async signInWithPassword({ email, password }: { email: string; password: string }) {
    // Simple mock: accept any email/password combination
    if (email && password) {
      this.session = {
        user: {
          id: 'mock-user-id',
          email,
          role: 'admin'
        },
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token'
      }
      this.listeners.forEach(listener => listener('SIGNED_IN', this.session))
      return { data: { session: this.session, user: this.session.user }, error: null }
    }
    return { data: { session: null, user: null }, error: { message: 'Invalid credentials' } }
  }

  async signOut() {
    this.session = null
    this.listeners.forEach(listener => listener('SIGNED_OUT', null))
    return { error: null }
  }
}

class MockSupabaseClient {
  auth: MockSupabaseAuth

  constructor() {
    this.auth = new MockSupabaseAuth()
  }
}

export function createMockClient(): MockSupabaseClient {
  return new MockSupabaseClient()
}