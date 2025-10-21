import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Database } from '@/types/database'

/**
 * Creates a Supabase client for Server Components, Server Actions, and Route Handlers.
 * Uses Next.js cookies for authentication state management.
 *
 * @returns Promise<SupabaseClient> - Configured Supabase client
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // GOTCHA: Cookie setting can fail in Server Components during rendering
            // This is expected behavior - cookies can only be set in Server Actions or Route Handlers
            // We safely ignore the error here as the session will still work
          }
        },
      },
    }
  )
}
