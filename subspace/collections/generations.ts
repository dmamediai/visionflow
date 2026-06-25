export type GenerationType = 'image' | 'video';
export type GenerationStatus = 'queued' | 'processing' | 'completed' | 'failed';
export type AIProvider =
  | 'openai'
  | 'flux'
  | 'ideogram'
  | 'kling'
  | 'veo'
  | 'seedance';

export interface GenerationParameters {
  steps?: number;
  guidanceScale?: number;
  width?: number;
  height?: number;
  duration?: number;
  aspectRatio?: string;
  [key: string]: unknown;
}

export interface GenerationResult {
  assetId?: string; // reference to generated asset
  assets?: string[]; // for multi-result generations
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface GenerationCost {
  providerCost: number; // in USD or credits
  creditsUsed: number;
}

export interface Generation {
  id: string;
  workspaceId: string;
  projectId: string;
  type: GenerationType;
  provider: AIProvider;
  model: string;
  prompt: string;
  parameters: GenerationParameters;
  status: GenerationStatus;
  result: GenerationResult;
  cost: GenerationCost;
  latencyMs?: number;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}

export const generationsSchema = {
  name: 'generations',
  properties: {
    id: { type: 'string', description: 'Generation ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    projectId: { type: 'string', description: 'Project ID' },
    type: { type: 'string', enum: ['image', 'video'], description: 'Generation type' },
    provider: {
      type: 'string',
      enum: ['openai', 'flux', 'ideogram', 'kling', 'veo', 'seedance'],
      description: 'AI provider',
    },
    model: { type: 'string', description: 'Model name' },
    prompt: { type: 'string', description: 'Generation prompt' },
    parameters: {
      type: 'object',
      description: 'Generation parameters',
    },
    status: {
      type: 'string',
      enum: ['queued', 'processing', 'completed', 'failed'],
      description: 'Generation status',
    },
    result: {
      type: 'object',
      properties: {
        assetId: { type: 'string' },
        assets: { type: 'array', items: { type: 'string' } },
        error: { type: 'string' },
        metadata: { type: 'object' },
      },
    },
    cost: {
      type: 'object',
      properties: {
        providerCost: { type: 'number' },
        creditsUsed: { type: 'number' },
      },
    },
    latencyMs: { type: 'number' },
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
    completedAt: { type: 'number' },
  },
  required: [
    'id',
    'workspaceId',
    'projectId',
    'type',
    'provider',
    'model',
    'prompt',
    'status',
  ],
  indexes: [
    {
      name: 'idx_generation_workspace_project',
      fields: ['workspaceId', 'projectId'],
    },
    { name: 'idx_generation_status', fields: ['status'] },
    { name: 'idx_generation_created_at', fields: ['createdAt'] },
  ],
};
