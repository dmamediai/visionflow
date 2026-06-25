export type AssetType = 'image' | 'video' | 'audio' | 'file';
export type AssetSource = 'upload' | 'generation' | 'external';

export interface AssetDimensions {
  width: number;
  height: number;
}

export interface AssetMetadata {
  tags: string[];
  description?: string;
  source: AssetSource;
}

export interface Asset {
  id: string;
  workspaceId: string;
  projectId: string;
  name: string;
  type: AssetType;
  mimetype: string;
  sizeBytes: number;
  durationSeconds?: number; // for video/audio
  dimensions?: AssetDimensions;
  storagePath: string; // s3://{workspace_id}/{project_id}/{file}
  metadata: AssetMetadata;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export const assetsSchema = {
  name: 'assets',
  properties: {
    id: { type: 'string', description: 'Asset ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    projectId: { type: 'string', description: 'Project ID' },
    name: { type: 'string', description: 'Asset name' },
    type: {
      type: 'string',
      enum: ['image', 'video', 'audio', 'file'],
      description: 'Asset type',
    },
    mimetype: { type: 'string', description: 'MIME type' },
    sizeBytes: { type: 'number', description: 'File size in bytes' },
    durationSeconds: { type: 'number', description: 'Duration for video/audio' },
    dimensions: {
      type: 'object',
      properties: {
        width: { type: 'number' },
        height: { type: 'number' },
      },
    },
    storagePath: { type: 'string', description: 'S3 storage path' },
    metadata: {
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' } },
        description: { type: 'string' },
        source: { type: 'string', enum: ['upload', 'generation', 'external'] },
      },
    },
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'projectId', 'name', 'type', 'mimetype', 'sizeBytes'],
  indexes: [
    {
      name: 'idx_asset_workspace_project',
      fields: ['workspaceId', 'projectId'],
    },
    { name: 'idx_asset_type', fields: ['type'] },
  ],
};
