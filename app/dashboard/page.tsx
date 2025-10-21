import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import MetricsTable from './components/MetricsTable'
import MetricsSummary from './components/MetricsSummary'
import { UserButton } from '@clerk/nextjs'

/**
 * Dashboard page - Server Component
 * Fetches user metrics server-side and calculates summary statistics.
 *
 * This is a Server Component (no 'use client' directive), which means:
 * - Renders on the server
 * - Can directly access databases and APIs
 * - Doesn't ship JavaScript for this component to the client
 * - Cannot use React hooks or browser APIs
 */
export default async function DashboardPage() {
  // CRITICAL: Server Component - use auth() to get userId
  const { userId } = await auth()
  const user = await currentUser()

  // Redirect to sign-in if not authenticated
  if (!userId) {
    redirect('/sign-in')
  }

  const supabase = await createClient()

  // PATTERN: Fetch data server-side using Supabase server client
  // The RLS policies ensure users only see their own data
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

  // Handle error state
  if (error) {
    console.error('Error fetching metrics:', error)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">
            Error Loading Metrics
          </h2>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    )
  }

  // PATTERN: Calculate summary statistics server-side
  const total = metrics?.length || 0
  const average =
    metrics && metrics.length > 0
      ? metrics.reduce((sum, m) => sum + m.value, 0) / metrics.length
      : 0

  const categoryBreakdown =
    metrics?.reduce(
      (acc, m) => {
        const cat = m.category || 'Uncategorized'
        acc[cat] = (acc[cat] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    ) || {}

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Metrics Dashboard
            </h1>
            <p className="text-sm text-gray-600">
              Welcome back, {user?.firstName || 'User'}!
            </p>
          </div>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <MetricsSummary
          total={total}
          average={average}
          categoryBreakdown={categoryBreakdown}
        />

        <div className="mt-8">
          <MetricsTable metrics={metrics || []} />
        </div>
      </main>
    </div>
  )
}
