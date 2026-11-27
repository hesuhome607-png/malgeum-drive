import { createClient } from '@supabase/supabase-js'

// publishable key는 브라우저에 공개되어도 되는 키다. 데이터 보호는 RLS 정책이 맡는다.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY)
export const supabase = isSupabaseConfigured ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

export const BUCKET = 'drive'
