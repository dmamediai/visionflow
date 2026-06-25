export type ProjectStatus = 'draft' | 'published' | 'archived';
export type ProjectVisibility = 'private' | 'shared' | 'public';

export interface ProjectMetadata {
  tags: string[];
  category: string;
  settings: Record<string, unknown>;
}

export interface Project {
  id: string;
  workspaceId: string; // Multi-tenant key
  name: string;
  description?: string;
  coverImage?: string;
  status: ProjectStatus;
  visibility: ProjectVisibility;
  metadata: ProjectMetadata;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export const projectsSchema = {
  name: 'projects',
  properties: {
    id: { type: 'string', description: 'Project ID' },
    workspaceId: { type: 'string', description: 'Workspace ID (multi-tenant key)' },
    name: { type: 'string', description: 'Project name' },
    description: { type: 'string', description: 'Project description' },
    coverImage: { type: 'string', description: 'Cover image URL' },
    status: {
      type: 'string',
      enum: ['draft', 'published', 'archived'],
      description: 'Project status',
    },
    visibility: {
      type: 'string',
      enum: ['private', 'shared', 'public'],
      description: 'Project visibility',
    },
    metadata: {
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' } },
        category: { type: 'string' },
        settings: { type: 'object' },
      },
    },
    createdBy: { type: 'string', description: 'User ID of creator' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'name', 'status', 'visibility'],
  indexes: [
    { name: 'idx_project_workspace_id', fields: ['workspaceId'] },
    { name: 'idx_project_status', fields: ['status'] },
    { name: 'idx_project_created_by', fields: ['createdBy'] },
  ],
};
