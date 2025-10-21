import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * GET /api/metrics
 *
 * Fetches all metrics for the authenticated user.
 * Returns metrics sorted by created_at descending (newest first).
 *
 * Authentication: Required (via Clerk)
 * Authorization: Users can only access their own metrics (enforced by RLS)
 *
 * @returns JSON array of user metrics or error
 */
export async function GET() {
  try {
    // CRITICAL: Get authenticated user from Clerk
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      )
    }

    // PATTERN: Use Supabase server client for Server Components/Route Handlers
    const supabase = await createClient()

    // CRITICAL: Filter by user's clerk_user_id via users table join
    // The RLS policies also enforce this, providing defense in depth
    const { data: metrics, error } = await supabase
      .from('user_metrics')
      .select(
        `
        id,
        metric_name,
        value,
        category,
        created_at,
        users!inner(clerk_user_id)
      `
      )
      .eq('users.clerk_user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching metrics from Supabase:', error)
      return NextResponse.json(
        { error: 'Failed to fetch metrics' },
        { status: 500 }
      )
    }

    // PATTERN: Return structured response with data wrapper
    return NextResponse.json(
      {
        data: metrics,
        count: metrics.length,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Unexpected error in metrics API route:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
