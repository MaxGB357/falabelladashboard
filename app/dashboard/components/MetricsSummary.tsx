'use client'

import { cn } from '@/lib/utils'

interface MetricsSummaryProps {
  total: number
  average: number
  categoryBreakdown: Record<string, number>
}

/**
 * MetricsSummary Component - Client Component
 *
 * Displays summary statistics for user metrics:
 * - Total number of metrics
 * - Average value across all metrics
 * - Breakdown by category
 *
 * This is a Client Component to enable potential future interactivity
 * (e.g., tooltips, animations, click handlers).
 */
export default function MetricsSummary({
  total,
  average,
  categoryBreakdown,
}: MetricsSummaryProps) {
  // Get top categories (sorted by count, descending)
  const topCategories = Object.entries(categoryBreakdown)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Total Metrics Card */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Metrics</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{total}</p>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg
              className="w-6 h-6 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Average Value Card */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Average Score</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {average > 0 ? average.toFixed(1) : '0'}
              <span className="text-lg text-gray-500 ml-1">/ 5</span>
            </p>
          </div>
          <div
            className={cn(
              'w-12 h-12 rounded-lg flex items-center justify-center',
              average >= 4
                ? 'bg-green-100'
                : average >= 3
                  ? 'bg-yellow-100'
                  : 'bg-red-100'
            )}
          >
            <svg
              className={cn(
                'w-6 h-6',
                average >= 4
                  ? 'text-green-600'
                  : average >= 3
                    ? 'text-yellow-600'
                    : 'text-red-600'
              )}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Category Breakdown Card */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-gray-600">Top Categories</p>
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <svg
              className="w-6 h-6 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
              />
            </svg>
          </div>
        </div>
        <div className="space-y-2">
          {topCategories.length > 0 ? (
            topCategories.map(([category, count]) => (
              <div key={category} className="flex justify-between items-center">
                <span className="text-sm text-gray-700">{category}</span>
                <span className="text-sm font-semibold text-gray-900">
                  {count}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500 italic">No categories yet</p>
          )}
        </div>
      </div>
    </div>
  )
}
