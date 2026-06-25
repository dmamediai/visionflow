export type BatchJobType = 'image' | 'video';
export type BatchJobStatus = 'draft' | 'queued' | 'processing' | 'completed' | 'failed';

export interface BatchJobItem {
  id: string;
  prompt: string;
  parameters?: Record<string, unknown>;
  status: 'pending' | 'completed' | 'failed';
  resultId?: string; // Generation ID
  error?: string;
}

export interface BatchJob {
  id: string;
  workspaceId: string;
  projectId: string;
  name: string;
  type: BatchJobType;
  provider: string;
  model: string;
  items: BatchJobItem[];
  status: BatchJobStatus;
  totalItems: number;
  completedItems: number;
  failedItems: number;
  totalCreditsUsed: number;
  estimatedCostCredits: number;
  scheduledFor?: number; // timestamp for scheduled execution
  metadata?: {
    tags?: string[];
    description?: string;
  };
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  startedAt?: number;
  completedAt?: number;
}

export const batchJobsSchema = {
  name: 'batch_jobs',
  properties: {
    id: { type: 'string', description: 'Batch Job ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    projectId: { type: 'string', description: 'Project ID' },
    name: { type: 'string', description: 'Batch job name' },
    type: { type: 'string', enum: ['image', 'video'], description: 'Generation type' },
    provider: { type: 'string', description: 'AI provider' },
    model: { type: 'string', description: 'Model to use' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          prompt: { type: 'string' },
          parameters: { type: 'object' },
          status: { type: 'string' },
          resultId: { type: 'string' },
          error: { type: 'string' },
        },
      },
    },
    status: {
      type: 'string',
      enum: ['draft', 'queued', 'processing', 'completed', 'failed'],
    },
    totalItems: { type: 'number' },
    completedItems: { type: 'number' },
    failedItems: { type: 'number' },
    totalCreditsUsed: { type: 'number' },
    estimatedCostCredits: { type: 'number' },
    scheduledFor: { type: 'number' },
    metadata: { type: 'object' },
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
    startedAt: { type: 'number' },
    completedAt: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'projectId', 'name', 'type', 'items', 'status'],
  indexes: [
    { name: 'idx_batch_job_workspace_project', fields: ['workspaceId', 'projectId'] },
    { name: 'idx_batch_job_status', fields: ['status'] },
    { name: 'idx_batch_job_created_by', fields: ['createdBy'] },
  ],
};
