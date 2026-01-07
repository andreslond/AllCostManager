import { createBrowserClient } from '@supabase/ssr'
import { createMockClient } from './mockSupabase'

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Use mock client if Supabase credentials are not configured
  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'your_supabase_url' || supabaseAnonKey === 'your_supabase_anon_key') {
    return createMockClient()
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}