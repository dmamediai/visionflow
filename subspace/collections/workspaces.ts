export type WorkspaceTier = 'free' | 'pro' | 'enterprise';
export type WorkspaceStatus = 'active' | 'suspended';
export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';

export interface WorkspaceMember {
  userId: string;
  role: MemberRole;
  joinedAt: number;
}

export interface WorkspaceSettings {
  apiRateLimit: number;
  storageQuotaGb: number;
  maxProjects: number;
}

export interface Workspace {
  id: string;
  clerkUserId: string; // workspace owner
  name: string;
  slug: string; // url-friendly
  logo?: string;
  tier: WorkspaceTier;
  status: WorkspaceStatus;
  members: WorkspaceMember[];
  settings: WorkspaceSettings;
  createdAt: number;
  updatedAt: number;
}

export const workspacesSchema = {
  name: 'workspaces',
  properties: {
    id: { type: 'string', description: 'Workspace ID (UUID)' },
    clerkUserId: { type: 'string', description: 'Clerk User ID of workspace owner' },
    name: { type: 'string', description: 'Workspace name' },
    slug: { type: 'string', description: 'URL-friendly slug' },
    logo: { type: 'string', description: 'Logo URL' },
    tier: {
      type: 'string',
      enum: ['free', 'pro', 'enterprise'],
      description: 'Workspace tier',
    },
    status: {
      type: 'string',
      enum: ['active', 'suspended'],
      description: 'Workspace status',
    },
    members: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          userId: { type: 'string' },
          role: { type: 'string', enum: ['owner', 'admin', 'editor', 'viewer'] },
          joinedAt: { type: 'number' },
        },
      },
      description: 'Workspace members',
    },
    settings: {
      type: 'object',
      properties: {
        apiRateLimit: { type: 'number' },
        storageQuotaGb: { type: 'number' },
        maxProjects: { type: 'number' },
      },
    },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
  },
  required: ['id', 'clerkUserId', 'name', 'slug', 'tier', 'status'],
  indexes: [
    { name: 'idx_workspace_clerk_user_id', fields: ['clerkUserId'] },
    { name: 'idx_workspace_slug', fields: ['slug'], unique: true },
    { name: 'idx_workspace_tier', fields: ['tier'] },
  ],
};
