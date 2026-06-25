export type WorkflowStatus = 'draft' | 'published' | 'archived';
export type TriggerType = 'manual' | 'schedule' | 'webhook' | 'event';

export interface WorkflowNode {
  id: string;
  type: string; // 'input', 'image-gen', 'video-gen', etc.
  data: Record<string, unknown>;
  position: { x: number; y: number };
}

export interface WorkflowEdge {
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  data?: Record<string, unknown>;
}

export interface WorkflowTrigger {
  type: TriggerType;
  config: Record<string, unknown>;
}

export interface WorkflowMetadata {
  tags: string[];
}

export interface Workflow {
  id: string;
  workspaceId: string;
  projectId: string;
  name: string;
  description?: string;
  version: number;
  status: WorkflowStatus;
  trigger: WorkflowTrigger;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  metadata: WorkflowMetadata;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export const workflowsSchema = {
  name: 'workflows',
  properties: {
    id: { type: 'string', description: 'Workflow ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    projectId: { type: 'string', description: 'Project ID' },
    name: { type: 'string', description: 'Workflow name' },
    description: { type: 'string', description: 'Workflow description' },
    version: { type: 'number', description: 'Workflow version' },
    status: {
      type: 'string',
      enum: ['draft', 'published', 'archived'],
      description: 'Workflow status',
    },
    trigger: {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['manual', 'schedule', 'webhook', 'event'] },
        config: { type: 'object' },
      },
    },
    nodes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string' },
          data: { type: 'object' },
          position: {
            type: 'object',
            properties: {
              x: { type: 'number' },
              y: { type: 'number' },
            },
          },
        },
      },
    },
    edges: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          source: { type: 'string' },
          target: { type: 'string' },
          sourceHandle: { type: 'string' },
          targetHandle: { type: 'string' },
          data: { type: 'object' },
        },
      },
    },
    metadata: {
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' } },
      },
    },
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'projectId', 'name', 'status', 'nodes', 'edges'],
  indexes: [
    {
      name: 'idx_workflow_workspace_project',
      fields: ['workspaceId', 'projectId'],
    },
    { name: 'idx_workflow_status', fields: ['status'] },
  ],
};
