'use client';

import { useState, useEffect } from 'react';
import { AssetUpload } from '@/components/features/assets/AssetUpload';
import { AssetGallery } from '@/components/features/assets/AssetGallery';
import { getAssetService } from '@/lib/services/AssetService';

export default function EnhancedAssetsPage() {
  const [activeTab, setActiveTab] = useState<'upload' | 'gallery' | 'collections'>('gallery');
  const [assets, setAssets] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [storageUsage, setStorageUsage] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  // Mock workspace ID - in production, get from context
  const workspaceId = 'workspace-1';
  const assetService = getAssetService(workspaceId);

  useEffect(() => {
    loadAssets();
    loadStorageUsage();
  }, []);

  const loadAssets = async () => {
    setIsLoading(true);
    try {
      // Mock asset loading
      const response = await fetch('/api/assets/list?limit=50');
      const data = await response.json();
      setAssets(data.assets || []);
    } catch (error) {
      console.error('Failed to load assets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStorageUsage = async () => {
    try {
      const response = await fetch('/api/workspace/storage-usage');
      const data = await response.json();
      setStorageUsage(data);
    } catch (error) {
      console.error('Failed to load storage usage:', error);
    }
  };

  const handleUploadComplete = (assetId: string) => {
    // Reload assets after upload
    loadAssets();
  };

  const handleAssetDelete = async (assetId: string) => {
    if (confirm('Are you sure you want to delete this asset?')) {
      try {
        await fetch(`/api/assets/${assetId}`, { method: 'DELETE' });
        loadAssets();
      } catch (error) {
        console.error('Failed to delete asset:', error);
      }
    }
  };

  const handleAssetSelect = (asset: any) => {
    // In production, open asset detail modal or navigate
    console.log('Selected asset:', asset);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Asset Library</h1>
          <p className="mt-2 text-gray-600">
            Manage your generated and uploaded assets in one place
          </p>
        </div>
      </div>

      {/* Storage Usage */}
      {storageUsage && (
        <div className="rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Storage Used</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {(storageUsage.used / 1024 / 1024 / 1024).toFixed(2)} GB /{' '}
                {(storageUsage.total / 1024 / 1024 / 1024).toFixed(0)} GB
              </p>
              <div className="mt-3 h-2 w-64 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full bg-blue-600"
                  style={{ width: `${storageUsage.usedPercent}%` }}
                />
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl text-blue-600 font-bold">
                {storageUsage.usedPercent}%
              </div>
              <p className="mt-2 text-xs text-gray-600">
                {100 - storageUsage.usedPercent}% remaining
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200">
        {(['gallery', 'upload', 'collections'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-4 px-4 font-medium text-sm transition ${
              activeTab === tab
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab === 'gallery' && '📁 Gallery'}
            {tab === 'upload' && '⬆️ Upload'}
            {tab === 'collections' && '📚 Collections'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div>
        {/* Gallery Tab */}
        {activeTab === 'gallery' && (
          <div className="space-y-4">
            {/* Search & Filter */}
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Search assets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="image">Images</option>
                <option value="video">Videos</option>
                <option value="audio">Audio</option>
              </select>
            </div>

            {/* Gallery Grid */}
            <AssetGallery
              assets={assets}
              onAssetSelect={handleAssetSelect}
              onAssetDelete={handleAssetDelete}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Upload New Assets
              </h2>
              <AssetUpload
                workspaceId={workspaceId}
                onUploadComplete={handleUploadComplete}
              />
            </div>

            <div className="rounded-lg bg-blue-50 border border-blue-200 p-6">
              <h3 className="font-semibold text-blue-900">Supported Formats</h3>
              <div className="mt-3 grid grid-cols-2 gap-4 text-sm text-blue-800">
                <div>
                  <p className="font-medium">Images</p>
                  <p>JPG, PNG, WebP, GIF</p>
                </div>
                <div>
                  <p className="font-medium">Videos</p>
                  <p>MP4, WebM, MOV</p>
                </div>
                <div>
                  <p className="font-medium">Audio</p>
                  <p>MP3, WAV, OGG</p>
                </div>
                <div>
                  <p className="font-medium">Size Limit</p>
                  <p>Up to 500MB per file</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Collections Tab */}
        {activeTab === 'collections' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Collections</h2>
              <button className="rounded-lg bg-blue-600 px-4 py-2 text-white text-sm font-semibold hover:bg-blue-700">
                + New Collection
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {collections.length === 0 ? (
                <div className="col-span-3 rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
                  <p className="text-gray-600">No collections yet</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Create a collection to organize your assets
                  </p>
                </div>
              ) : (
                collections.map((collection) => (
                  <div key={collection.id} className="rounded-lg border border-gray-200 p-4 hover:shadow-lg transition">
                    <h3 className="font-semibold text-gray-900">{collection.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{collection.assetCount || 0} assets</p>
                    <button className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium">
                      View →
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
