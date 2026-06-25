'use client';

import { useState } from 'react';
import { AssetLibraryFilter } from '@visionflow/shared-types/studio';

export default function AssetsPage() {
  const [filter, setFilter] = useState<AssetLibraryFilter>({
    sortBy: 'date',
    order: 'desc',
  });

  const [collections] = useState([
    { id: '1', name: 'Brand Assets', count: 24 },
    { id: '2', name: 'Summer Campaign', count: 18 },
    { id: '3', name: 'Social Media', count: 42 },
  ]);

  const [assets] = useState([
    {
      id: '1',
      name: 'Hero Image 1',
      type: 'image',
      size: 2.4,
      createdAt: new Date('2026-06-24'),
      collection: 'Brand Assets',
    },
    {
      id: '2',
      name: 'Product Demo Video',
      type: 'video',
      size: 156.8,
      createdAt: new Date('2026-06-23'),
      collection: 'Summer Campaign',
    },
    {
      id: '3',
      name: 'Social Graphic',
      type: 'image',
      size: 1.2,
      createdAt: new Date('2026-06-22'),
      collection: 'Social Media',
    },
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Asset Library</h1>
          <p className="mt-2 text-gray-600">
            Organize and manage all your generated and uploaded assets
          </p>
        </div>
        <button className="rounded-lg bg-blue-600 px-6 py-2 text-white font-semibold hover:bg-blue-700">
          Upload Asset
        </button>
      </div>

      {/* Collections */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Collections</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {collections.map((collection) => (
            <div
              key={collection.id}
              className="rounded-lg border border-gray-200 bg-white p-6 hover:shadow-lg cursor-pointer transition"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">{collection.name}</h3>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700 font-medium">
                  {collection.count}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="space-y-4">
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Search assets..."
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filter.type || ''}
            onChange={(e) =>
              setFilter({ ...filter, type: (e.target.value || undefined) as any })
            }
            className="rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="audio">Audio</option>
          </select>
          <select
            value={filter.sortBy || 'date'}
            onChange={(e) =>
              setFilter({
                ...filter,
                sortBy: (e.target.value || 'date') as any,
              })
            }
            className="rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="date">Sort by Date</option>
            <option value="name">Sort by Name</option>
            <option value="size">Sort by Size</option>
            <option value="usage">Sort by Usage</option>
          </select>
        </div>
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="rounded-lg border border-gray-200 bg-white overflow-hidden hover:shadow-lg transition"
          >
            {/* Placeholder for asset preview */}
            <div className="h-40 bg-gray-100 flex items-center justify-center">
              <div className="text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="mt-2 text-sm text-gray-500">
                  {asset.type.toUpperCase()}
                </p>
              </div>
            </div>

            {/* Asset Info */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 truncate">
                {asset.name}
              </h3>
              <p className="mt-1 text-sm text-gray-600">{asset.collection}</p>
              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <span>{asset.size} MB</span>
                <span>{asset.createdAt.toLocaleDateString()}</span>
              </div>

              {/* Actions */}
              <div className="mt-4 flex gap-2">
                <button className="flex-1 rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                  Download
                </button>
                <button className="rounded-lg border border-gray-300 p-2 text-gray-700 hover:bg-gray-50">
                  <svg
                    className="h-5 w-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10.5 1.5H5.75A2.75 2.75 0 003 4.25v11.5A2.75 2.75 0 005.75 18.5h8.5A2.75 2.75 0 0017 15.75V9.5M10.5 1.5v5h5M10.5 1.5L17 8" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
