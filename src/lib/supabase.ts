import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey)

// Función createClient que funciona sin parámetros
export const createClient = () => {
  if (!supabaseUrl) {
    throw new Error('supabaseUrl is required')
  }
  if (!supabaseAnonKey) {
    throw new Error('supabaseAnonKey is required')
  }
  return createSupabaseClient(supabaseUrl, supabaseAnonKey)
}

