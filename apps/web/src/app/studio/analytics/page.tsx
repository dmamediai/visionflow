'use client';

import { AnalyticsDashboard } from '@visionflow/shared-types/studio';

// Mock analytics data
const mockAnalytics: AnalyticsDashboard = {
  dateRange: {
    startDate: new Date('2026-06-01'),
    endDate: new Date('2026-06-30'),
  },
  generationMetrics: {
    totalGenerations: 340,
    successfulGenerations: 332,
    failedGenerations: 8,
    averageProcessingTime: 4.2,
    totalCreditsUsed: 1200,
    costUSD: 24.50,
  },
  teamMetrics: {
    totalMembers: 4,
    activeMembers: 3,
    generationsThisMonth: 340,
    creditsUsedThisMonth: 1200,
  },
  topProviders: [
    { provider: 'openai', count: 156, percentage: 45.9 },
    { provider: 'flux', count: 98, percentage: 28.8 },
    { provider: 'ideogram', count: 86, percentage: 25.3 },
  ],
  topModels: [
    { model: 'dall-e-3', count: 156, creditsUsed: 480 },
    { model: 'flux-pro-1.0', count: 98, creditsUsed: 294 },
    { model: 'V_2_TURBO', count: 86, creditsUsed: 172 },
  ],
  dailyGenerations: [
    { date: '2026-06-24', count: 45, credits: 180 },
    { date: '2026-06-23', count: 38, credits: 152 },
    { date: '2026-06-22', count: 42, credits: 168 },
    { date: '2026-06-21', count: 35, credits: 140 },
  ],
};

export default function AnalyticsPage() {
  const metrics = mockAnalytics.generationMetrics;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-2 text-gray-600">
          Track your generation activity and usage patterns
        </p>
      </div>

      {/* Date Range */}
      <div className="flex gap-4">
        <input
          type="date"
          defaultValue={mockAnalytics.dateRange.startDate.toISOString().split('T')[0]}
          className="rounded-lg border border-gray-300 px-4 py-2"
        />
        <span className="flex items-center text-gray-500">to</span>
        <input
          type="date"
          defaultValue={mockAnalytics.dateRange.endDate.toISOString().split('T')[0]}
          className="rounded-lg border border-gray-300 px-4 py-2"
        />
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-600">Total Generations</p>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {metrics.totalGenerations}
          </p>
          <p className="mt-2 text-sm text-green-600">
            ↑ +12% from last month
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-600">Success Rate</p>
          <p className="mt-4 text-3xl font-bold text-green-600">
            {Math.round(
              (metrics.successfulGenerations / metrics.totalGenerations) * 100
            )}
            %
          </p>
          <p className="mt-2 text-sm text-gray-600">
            {metrics.failedGenerations} failed
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-600">Credits Used</p>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {metrics.totalCreditsUsed.toLocaleString()}
          </p>
          <p className="mt-2 text-sm text-gray-600">
            ${metrics.costUSD} USD
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-600">Avg Processing Time</p>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {metrics.averageProcessingTime}s
          </p>
          <p className="mt-2 text-sm text-blue-600">
            ↓ 0.3s faster than last month
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Providers */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900">Top Providers</h3>
          <div className="mt-6 space-y-4">
            {mockAnalytics.topProviders.map((provider) => (
              <div key={provider.provider}>
                <div className="flex items-center justify-between">
                  <p className="font-medium text-gray-900">
                    {provider.provider.charAt(0).toUpperCase() +
                      provider.provider.slice(1)}
                  </p>
                  <p className="text-sm text-gray-600">
                    {provider.count} ({provider.percentage}%)
                  </p>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full bg-blue-600"
                    style={{ width: `${provider.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Models */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900">Top Models</h3>
          <div className="mt-6 space-y-4">
            {mockAnalytics.topModels.map((model) => (
              <div
                key={model.model}
                className="flex items-center justify-between border-b border-gray-200 pb-4 last:border-b-0"
              >
                <div>
                  <p className="font-medium text-gray-900">{model.model}</p>
                  <p className="text-sm text-gray-600">{model.count} generations</p>
                </div>
                <p className="text-sm font-medium text-gray-900">
                  {model.creditsUsed} credits
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Activity */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900">Daily Activity</h3>
        <div className="mt-6 space-y-4">
          {mockAnalytics.dailyGenerations.map((day) => (
            <div key={day.date} className="flex items-end gap-4">
              <div className="flex-1">
                <p className="text-sm text-gray-600">{day.date}</p>
                <div className="mt-2 flex items-end gap-2">
                  <div
                    className="rounded-t-lg bg-blue-600"
                    style={{
                      height: `${(day.count / 50) * 100}px`,
                      minHeight: '24px',
                    }}
                  />
                  <div className="text-sm">
                    <p className="font-medium text-gray-900">{day.count}</p>
                    <p className="text-gray-600">{day.credits} credits</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
