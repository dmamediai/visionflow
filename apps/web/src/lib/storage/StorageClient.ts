// Subspace Storage client for S3-compatible uploads

export interface UploadOptions {
  filename: string;
  contentType: string;
  fileSize: number;
  workspaceId: string;
  projectId?: string;
}

export interface UploadResult {
  uploadUrl: string;
  assetId: string;
  storageKey: string;
  expiresIn: number; // seconds
}

export interface Asset {
  id: string;
  workspaceId: string;
  projectId?: string;
  name: string;
  filename: string;
  contentType: string;
  size: number;
  duration?: number; // for videos, in seconds
  dimensions?: {
    width: number;
    height: number;
  };
  storageKey: string;
  url: string;
  thumbnailUrl?: string;
  source: 'upload' | 'generation'; // upload or generated
  generationId?: string; // if generated
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, unknown>;
}

/**
 * Subspace Storage client for S3-compatible operations
 */
export class StorageClient {
  private baseUrl: string;
  private workspace_id: string;

  constructor(workspaceId: string) {
    this.baseUrl = process.env.NEXT_PUBLIC_STORAGE_URL || 'https://storage.subspace.dev';
    this.workspace_id = workspaceId;
  }

  /**
   * Request a presigned upload URL
   */
  async requestUploadUrl(options: UploadOptions): Promise<UploadResult> {
    const response = await fetch(`/api/assets/upload-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: options.filename,
        contentType: options.contentType,
        fileSize: options.fileSize,
        workspaceId: options.workspaceId,
        projectId: options.projectId,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to get upload URL: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Upload file to presigned URL
   */
  async uploadFile(
    file: File,
    uploadUrl: string,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    const xhr = new XMLHttpRequest();

    if (onProgress) {
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const percentComplete = (event.loaded / event.total) * 100;
          onProgress(percentComplete);
        }
      });
    }

    return new Promise((resolve, reject) => {
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });

      xhr.open('PUT', uploadUrl, true);
      xhr.setRequestHeader('Content-Type', file.type);
      xhr.send(file);
    });
  }

  /**
   * Complete upload and create asset record
   */
  async completeUpload(
    assetId: string,
    metadata?: {
      duration?: number;
      dimensions?: { width: number; height: number };
      tags?: string[];
    }
  ): Promise<Asset> {
    const response = await fetch(`/api/assets/${assetId}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metadata || {}),
    });

    if (!response.ok) {
      throw new Error(`Failed to complete upload: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get asset details
   */
  async getAsset(assetId: string): Promise<Asset> {
    const response = await fetch(`/api/assets/${assetId}`);

    if (!response.ok) {
      throw new Error(`Failed to get asset: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * List assets with filtering
   */
  async listAssets(options?: {
    type?: 'image' | 'video' | 'audio' | 'file';
    source?: 'upload' | 'generation';
    tags?: string[];
    limit?: number;
    offset?: number;
  }): Promise<{ assets: Asset[]; total: number }> {
    const params = new URLSearchParams();
    if (options?.type) params.append('type', options.type);
    if (options?.source) params.append('source', options.source);
    if (options?.tags) params.append('tags', options.tags.join(','));
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const response = await fetch(`/api/assets?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`Failed to list assets: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Delete asset
   */
  async deleteAsset(assetId: string): Promise<void> {
    const response = await fetch(`/api/assets/${assetId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete asset: ${response.statusText}`);
    }
  }

  /**
   * Move asset to collection
   */
  async moveToCollection(assetId: string, collectionId: string): Promise<void> {
    const response = await fetch(`/api/assets/${assetId}/collection`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collectionId }),
    });

    if (!response.ok) {
      throw new Error(`Failed to move asset: ${response.statusText}`);
    }
  }

  /**
   * Add tags to asset
   */
  async addTags(assetId: string, tags: string[]): Promise<void> {
    const response = await fetch(`/api/assets/${assetId}/tags`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tags }),
    });

    if (!response.ok) {
      throw new Error(`Failed to add tags: ${response.statusText}`);
    }
  }

  /**
   * Generate thumbnail for image/video
   */
  async generateThumbnail(assetId: string): Promise<string> {
    const response = await fetch(`/api/assets/${assetId}/thumbnail`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`Failed to generate thumbnail: ${response.statusText}`);
    }

    const data = await response.json();
    return data.thumbnailUrl;
  }
}

// Helper to create storage client with workspace context
export function createStorageClient(workspaceId: string): StorageClient {
  return new StorageClient(workspaceId);
}

// Get file type from content type
export function getFileType(
  contentType: string
): 'image' | 'video' | 'audio' | 'file' {
  if (contentType.startsWith('image/')) return 'image';
  if (contentType.startsWith('video/')) return 'video';
  if (contentType.startsWith('audio/')) return 'audio';
  return 'file';
}

// Format file size for display
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Validate file before upload
export function validateFile(file: File, maxSize: number = 1024 * 1024 * 500): string | null {
  // Max 500MB by default
  if (file.size > maxSize) {
    return `File too large. Maximum size is ${formatFileSize(maxSize)}`;
  }

  // Allowed types
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
  ];

  if (!allowedTypes.includes(file.type)) {
    return `File type ${file.type} not supported`;
  }

  return null;
}
