export type TemplateVisibility = 'private' | 'team' | 'workspace' | 'public';

export interface TemplateMetadata {
  category: string;
  tags: string[];
  description: string;
  thumbnail?: string;
  downloads: number;
  rating: number; // 0-5
  reviews: number;
}

export interface WorkflowTemplate {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  visibility: TemplateVisibility;
  workflow: {
    nodes: Array<Record<string, unknown>>;
    edges: Array<Record<string, unknown>>;
    trigger?: Record<string, unknown>;
  };
  metadata: TemplateMetadata;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  usedCount: number;
}

export const workflowTemplatesSchema = {
  name: 'workflow_templates',
  properties: {
    id: { type: 'string', description: 'Template ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    name: { type: 'string', description: 'Template name' },
    description: { type: 'string', description: 'Template description' },
    visibility: {
      type: 'string',
      enum: ['private', 'team', 'workspace', 'public'],
      description: 'Template visibility',
    },
    workflow: {
      type: 'object',
      properties: {
        nodes: { type: 'array' },
        edges: { type: 'array' },
        trigger: { type: 'object' },
      },
    },
    metadata: {
      type: 'object',
      properties: {
        category: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        description: { type: 'string' },
        thumbnail: { type: 'string' },
        downloads: { type: 'number' },
        rating: { type: 'number' },
        reviews: { type: 'number' },
      },
    },
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
    usedCount: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'name', 'visibility', 'workflow'],
  indexes: [
    { name: 'idx_workflow_template_workspace_id', fields: ['workspaceId'] },
    { name: 'idx_workflow_template_visibility', fields: ['visibility'] },
    { name: 'idx_workflow_template_created_by', fields: ['createdBy'] },
  ],
};
