'use client';

import Link from 'next/link';
import { StudioDashboard } from '@visionflow/shared-types/studio';

// Mock data - replace with real API calls
const mockDashboard: StudioDashboard = {
  workspace: {
    id: '1',
    name: 'My Workspace',
    tier: 'pro',
    creditsRemaining: 4500,
  },
  recentProjects: [
    {
      id: '1',
      name: 'Summer Campaign',
      lastModified: new Date('2026-06-24'),
      generationCount: 12,
    },
    {
      id: '2',
      name: 'Product Showcase',
      lastModified: new Date('2026-06-23'),
      generationCount: 8,
    },
  ],
  currentBatchJobs: [
    {
      jobId: 'batch-1',
      totalItems: 50,
      completedItems: 32,
      failedItems: 0,
      percentage: 64,
      estimatedTimeRemaining: 180,
      status: 'processing',
    },
  ],
  teamStats: {
    totalMembers: 4,
    activeMembers: 3,
    generationsThisMonth: 340,
    creditsUsedThisMonth: 1200,
  },
  analyticsSnapshot: {
    totalGenerations: 156,
    successfulGenerations: 152,
    failedGenerations: 4,
    averageProcessingTime: 4.2,
    totalCreditsUsed: 2340,
    costUSD: 47.89,
  },
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back to Studio
        </h1>
        <p className="mt-2 text-gray-600">
          {mockDashboard.workspace.name} • {mockDashboard.workspace.tier.toUpperCase()} Plan
        </p>
      </div>

      {/* Credits Card */}
      <div className="rounded-lg border border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Credits Available</p>
            <p className="mt-2 text-4xl font-bold text-gray-900">
              {mockDashboard.workspace.creditsRemaining}
            </p>
          </div>
          <Link
            href="/studio/projects"
            className="rounded-lg bg-blue-600 px-6 py-3 text-white font-semibold hover:bg-blue-700"
          >
            Start Generating
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Generations This Month */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-600">Generations (This Month)</p>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {mockDashboard.teamStats.generationsThisMonth}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            {mockDashboard.teamStats.creditsUsedThisMonth} credits used
          </p>
        </div>

        {/* Success Rate */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-600">Success Rate</p>
          <p className="mt-4 text-3xl font-bold text-green-600">
            {Math.round(
              (mockDashboard.analyticsSnapshot.successfulGenerations /
                mockDashboard.analyticsSnapshot.totalGenerations) *
                100
            )}
            %
          </p>
          <p className="mt-2 text-sm text-gray-500">
            {mockDashboard.analyticsSnapshot.failedGenerations} failed generations
          </p>
        </div>

        {/* Team Members */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-600">Team Members</p>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {mockDashboard.teamStats.totalMembers}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            {mockDashboard.teamStats.activeMembers} online
          </p>
        </div>

        {/* Avg Processing Time */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-600">Avg Processing Time</p>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {mockDashboard.analyticsSnapshot.averageProcessingTime}s
          </p>
          <p className="mt-2 text-sm text-gray-500">per generation</p>
        </div>
      </div>

      {/* Recent Projects & Batch Jobs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Projects */}
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Projects</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {mockDashboard.recentProjects.map((project) => (
              <Link
                key={project.id}
                href={`/studio/projects/${project.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium text-gray-900">{project.name}</p>
                  <p className="text-sm text-gray-500">
                    {project.generationCount} generations
                  </p>
                </div>
                <p className="text-sm text-gray-500">
                  {project.lastModified.toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
          <div className="border-t border-gray-200 px-6 py-4">
            <Link
              href="/studio/projects"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all projects →
            </Link>
          </div>
        </div>

        {/* Active Batch Jobs */}
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">Batch Jobs</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {mockDashboard.currentBatchJobs.length > 0 ? (
              mockDashboard.currentBatchJobs.map((job) => (
                <Link
                  key={job.jobId}
                  href={`/studio/batch/${job.jobId}`}
                  className="block px-6 py-4 hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {job.completedItems} / {job.totalItems} completed
                      </p>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                        <div
                          className="h-full bg-blue-600"
                          style={{ width: `${job.percentage}%` }}
                        />
                      </div>
                    </div>
                    <p className="ml-4 text-sm text-gray-500">
                      {job.percentage}%
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="px-6 py-8 text-center">
                <p className="text-gray-500">No active batch jobs</p>
              </div>
            )}
          </div>
          <div className="border-t border-gray-200 px-6 py-4">
            <Link
              href="/studio/batch"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Create new batch job →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
