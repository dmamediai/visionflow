export type APIKeyStatus = 'active' | 'revoked';

export interface APIKeyRateLimit {
  requestsPerMinute: number;
  requestsPerDay: number;
}

export interface APIKey {
  id: string;
  workspaceId: string;
  name: string;
  keyHash: string; // bcrypt hash
  keyPreview: string; // last 4 chars: "sk_*****abcd"
  permissions: string[]; // 'read', 'write', 'admin'
  rateLimit?: APIKeyRateLimit;
  status: APIKeyStatus;
  lastUsedAt?: number;
  createdBy: string;
  createdAt: number;
}

export const apiKeysSchema = {
  name: 'api_keys',
  properties: {
    id: { type: 'string', description: 'API Key ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    name: { type: 'string', description: 'API Key name' },
    keyHash: { type: 'string', description: 'Bcrypt hash of key' },
    keyPreview: { type: 'string', description: 'Key preview (last 4 chars)' },
    permissions: {
      type: 'array',
      items: { type: 'string' },
      description: 'API permissions',
    },
    rateLimit: {
      type: 'object',
      properties: {
        requestsPerMinute: { type: 'number' },
        requestsPerDay: { type: 'number' },
      },
    },
    status: {
      type: 'string',
      enum: ['active', 'revoked'],
      description: 'API Key status',
    },
    lastUsedAt: { type: 'number' },
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'name', 'keyHash', 'keyPreview', 'status'],
  indexes: [
    { name: 'idx_api_key_workspace_id', fields: ['workspaceId'] },
    { name: 'idx_api_key_hash', fields: ['keyHash'], unique: true },
  ],
};
