'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Asset {
  id: string;
  name: string;
  filename: string;
  type: string;
  size: number;
  url: string;
  source: 'upload' | 'generation';
  createdAt: string;
  duration?: number;
}

interface AssetGalleryProps {
  assets: Asset[];
  onAssetSelect?: (asset: Asset) => void;
  onAssetDelete?: (assetId: string) => void;
  isLoading?: boolean;
}

export function AssetGallery({
  assets,
  onAssetSelect,
  onAssetDelete,
  isLoading = false,
}: AssetGalleryProps) {
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const toggleAssetSelection = (assetId: string) => {
    const newSelected = new Set(selectedAssets);
    if (newSelected.has(assetId)) {
      newSelected.delete(assetId);
    } else {
      newSelected.add(assetId);
    }
    setSelectedAssets(newSelected);
  };

  const getAssetIcon = (type: string) => {
    switch (type) {
      case 'image':
        return '🖼️';
      case 'video':
        return '🎬';
      case 'audio':
        return '🎵';
      default:
        return '📄';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin">⏳</div>
        <span className="ml-2 text-gray-600">Loading assets...</span>
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
        <p className="text-lg text-gray-600">No assets yet</p>
        <p className="mt-1 text-sm text-gray-500">
          Upload files or generate content to see them here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {selectedAssets.size > 0 && (
            <span>
              {selectedAssets.size} selected{' '}
              <button
                onClick={() => setSelectedAssets(new Set())}
                className="text-blue-600 hover:text-blue-700 ml-2"
              >
                Clear
              </button>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setView('grid')}
            className={`rounded px-3 py-1 text-sm ${
              view === 'grid'
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            ⊞ Grid
          </button>
          <button
            onClick={() => setView('list')}
            className={`rounded px-3 py-1 text-sm ${
              view === 'list'
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            ☰ List
          </button>
        </div>
      </div>

      {/* Batch Actions */}
      {selectedAssets.size > 0 && (
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-200 p-3">
          <span className="text-sm font-medium text-blue-900">
            {selectedAssets.size} items selected
          </span>
          <div className="flex-1" />
          <button className="rounded px-3 py-1 text-sm text-blue-600 hover:bg-blue-100">
            📁 Move to Collection
          </button>
          <button className="rounded px-3 py-1 text-sm text-blue-600 hover:bg-blue-100">
            ⬇️ Download
          </button>
          <button
            onClick={() => {
              selectedAssets.forEach((id) => onAssetDelete?.(id));
              setSelectedAssets(new Set());
            }}
            className="rounded px-3 py-1 text-sm text-red-600 hover:bg-red-100"
          >
            🗑️ Delete
          </button>
        </div>
      )}

      {/* Grid View */}
      {view === 'grid' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className={`rounded-lg border-2 overflow-hidden transition ${
                selectedAssets.has(asset.id)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Checkbox */}
              <div className="absolute top-2 left-2 z-10">
                <input
                  type="checkbox"
                  checked={selectedAssets.has(asset.id)}
                  onChange={() => toggleAssetSelection(asset.id)}
                  className="w-5 h-5 cursor-pointer"
                />
              </div>

              {/* Preview */}
              <div
                onClick={() => onAssetSelect?.(asset)}
                className="h-40 bg-gray-100 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition relative"
              >
                {asset.type === 'image' ? (
                  <img
                    src={asset.url}
                    alt={asset.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-5xl">{getAssetIcon(asset.type)}</div>
                )}
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 truncate">
                  {asset.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {(asset.size / 1024 / 1024).toFixed(1)} MB
                  {asset.duration && ` • ${asset.duration}s`}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(asset.createdAt).toLocaleDateString()}
                </p>

                {/* Actions */}
                <div className="mt-3 flex gap-2 text-xs">
                  <button
                    onClick={() => window.open(asset.url)}
                    className="flex-1 rounded bg-gray-100 px-2 py-1 text-gray-700 hover:bg-gray-200"
                  >
                    👁️ View
                  </button>
                  <button
                    onClick={() => onAssetDelete?.(asset.id)}
                    className="rounded bg-red-100 px-2 py-1 text-red-700 hover:bg-red-200"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={selectedAssets.size === assets.length && assets.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedAssets(new Set(assets.map((a) => a.id)));
                      } else {
                        setSelectedAssets(new Set());
                      }
                    }}
                    className="w-5 h-5 cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Size
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Created
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedAssets.has(asset.id)}
                      onChange={() => toggleAssetSelection(asset.id)}
                      className="w-5 h-5 cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {getAssetIcon(asset.type)} {asset.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {asset.type.toUpperCase()}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {(asset.size / 1024 / 1024).toFixed(1)} MB
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {new Date(asset.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => window.open(asset.url)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        View
                      </button>
                      <button
                        onClick={() => onAssetDelete?.(asset.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
