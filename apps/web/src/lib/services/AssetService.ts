// Asset management service

import { Asset } from '../storage/StorageClient';

export interface AssetFilter {
  type?: 'image' | 'video' | 'audio' | 'file';
  source?: 'upload' | 'generation';
  collectionId?: string;
  tags?: string[];
  search?: string;
  sortBy?: 'date' | 'name' | 'size' | 'usage';
  order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface AssetStats {
  totalAssets: number;
  totalSizeGB: number;
  assetsByType: Record<string, number>;
  recentAssets: Asset[];
  mostUsedAssets: Asset[];
}

/**
 * Asset management service
 * Handles asset operations like upload, deletion, organization
 */
export class AssetService {
  private workspaceId: string;

  constructor(workspaceId: string) {
    this.workspaceId = workspaceId;
  }

  /**
   * Get asset statistics
   */
  async getAssetStats(): Promise<AssetStats> {
    const response = await fetch(`/api/assets/stats`, {
      headers: { 'X-Workspace-Id': this.workspaceId },
    });

    if (!response.ok) {
      throw new Error(`Failed to get asset stats: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Search assets
   */
  async searchAssets(query: string, filter?: Partial<AssetFilter>) {
    const params = new URLSearchParams();
    params.append('q', query);

    if (filter?.type) params.append('type', filter.type);
    if (filter?.source) params.append('source', filter.source);
    if (filter?.collectionId) params.append('collectionId', filter.collectionId);
    if (filter?.tags) params.append('tags', filter.tags.join(','));
    if (filter?.sortBy) params.append('sortBy', filter.sortBy);
    if (filter?.order) params.append('order', filter.order);
    if (filter?.limit) params.append('limit', filter.limit.toString());
    if (filter?.offset) params.append('offset', filter.offset.toString());

    const response = await fetch(`/api/assets/search?${params.toString()}`, {
      headers: { 'X-Workspace-Id': this.workspaceId },
    });

    if (!response.ok) {
      throw new Error(`Failed to search assets: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get assets by collection
   */
  async getCollectionAssets(collectionId: string): Promise<Asset[]> {
    const response = await fetch(
      `/api/collections/${collectionId}/assets`,
      {
        headers: { 'X-Workspace-Id': this.workspaceId },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to get collection assets: ${response.statusText}`);
    }

    const data = await response.json();
    return data.assets;
  }

  /**
   * Create new collection
   */
  async createCollection(
    name: string,
    options?: {
      description?: string;
      visibility?: 'private' | 'team' | 'public';
      tags?: string[];
    }
  ) {
    const response = await fetch(`/api/collections`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Workspace-Id': this.workspaceId,
      },
      body: JSON.stringify({
        name,
        description: options?.description,
        visibility: options?.visibility || 'private',
        tags: options?.tags || [],
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to create collection: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Batch operations on assets
   */
  async batchDelete(assetIds: string[]): Promise<{ deleted: number; failed: number }> {
    const response = await fetch(`/api/assets/batch/delete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Workspace-Id': this.workspaceId,
      },
      body: JSON.stringify({ assetIds }),
    });

    if (!response.ok) {
      throw new Error(`Batch delete failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Batch move assets to collection
   */
  async batchMoveToCollection(
    assetIds: string[],
    collectionId: string
  ): Promise<{ moved: number; failed: number }> {
    const response = await fetch(`/api/assets/batch/move`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Workspace-Id': this.workspaceId,
      },
      body: JSON.stringify({ assetIds, collectionId }),
    });

    if (!response.ok) {
      throw new Error(`Batch move failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Batch export assets
   */
  async batchExport(
    assetIds: string[],
    format: 'zip' | 'json'
  ): Promise<{ downloadUrl: string; expiresIn: number }> {
    const response = await fetch(`/api/assets/batch/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Workspace-Id': this.workspaceId,
      },
      body: JSON.stringify({ assetIds, format }),
    });

    if (!response.ok) {
      throw new Error(`Batch export failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get storage usage
   */
  async getStorageUsage(): Promise<{
    used: number;
    total: number;
    usedPercent: number;
    byType: Record<string, number>;
  }> {
    const response = await fetch(`/api/workspace/storage-usage`, {
      headers: { 'X-Workspace-Id': this.workspaceId },
    });

    if (!response.ok) {
      throw new Error(`Failed to get storage usage: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Cleanup old assets
   */
  async cleanupOldAssets(daysOld: number = 30): Promise<{
    deleted: number;
    freedSpace: number;
  }> {
    const response = await fetch(`/api/assets/cleanup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Workspace-Id': this.workspaceId,
      },
      body: JSON.stringify({ daysOld }),
    });

    if (!response.ok) {
      throw new Error(`Cleanup failed: ${response.statusText}`);
    }

    return response.json();
  }
}

// Singleton instance per workspace
const assetServiceCache = new Map<string, AssetService>();

export function getAssetService(workspaceId: string): AssetService {
  if (!assetServiceCache.has(workspaceId)) {
    assetServiceCache.set(workspaceId, new AssetService(workspaceId));
  }
  return assetServiceCache.get(workspaceId)!;
}
