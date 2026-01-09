import '@testing-library/jest-dom';

// Mock @supabase/ssr to prevent middleware errors in tests
jest.mock('@supabase/ssr', () => ({
  createServerClient: jest.fn(() => ({
    auth: {
      getSession: jest.fn(() => Promise.resolve({ data: { session: null }, error: null }))
    }
  }))
}));

// Mock @supabase/supabase-js for browser client
jest.mock('@supabase/supabase-js', () => ({
  createBrowserClient: jest.fn(() => ({
    auth: {
      getSession: jest.fn(() => Promise.resolve({ data: { session: null }, error: null })),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      })),
      signInWithPassword: jest.fn(() => Promise.resolve({ data: { session: null, user: null }, error: null })),
      signOut: jest.fn(() => Promise.resolve({ error: null }))
    }
  }))
}));

// Set environment variables for testing to enable real API calls
process.env.NEXT_PUBLIC_SUPABASE_URL = 'test-supabase-url'
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-supabase-anon-key'
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3001'