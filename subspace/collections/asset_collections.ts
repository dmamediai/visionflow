export type CollectionVisibility = 'private' | 'team' | 'public';

export interface AssetCollection {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  visibility: CollectionVisibility;
  assetIds: string[]; // IDs of assets in this collection
  cover?: string; // Asset ID of cover image
  metadata?: {
    tags: string[];
    category?: string;
  };
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export const assetCollectionsSchema = {
  name: 'asset_collections',
  properties: {
    id: { type: 'string', description: 'Collection ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    name: { type: 'string', description: 'Collection name' },
    description: { type: 'string', description: 'Collection description' },
    visibility: {
      type: 'string',
      enum: ['private', 'team', 'public'],
      description: 'Collection visibility',
    },
    assetIds: {
      type: 'array',
      items: { type: 'string' },
      description: 'Asset IDs in collection',
    },
    cover: { type: 'string', description: 'Cover asset ID' },
    metadata: {
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' } },
        category: { type: 'string' },
      },
    },
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'name', 'visibility', 'assetIds'],
  indexes: [
    { name: 'idx_asset_collection_workspace_id', fields: ['workspaceId'] },
    { name: 'idx_asset_collection_visibility', fields: ['visibility'] },
    { name: 'idx_asset_collection_created_by', fields: ['createdBy'] },
  ],
};
