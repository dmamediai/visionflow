// Domain Types
export type WorkspaceTier = 'free' | 'pro' | 'enterprise';
export type WorkspaceStatus = 'active' | 'suspended';
export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type ProjectStatus = 'draft' | 'published' | 'archived';
export type ProjectVisibility = 'private' | 'shared' | 'public';
export type GenerationType = 'image' | 'video';
export type GenerationStatus = 'queued' | 'processing' | 'completed' | 'failed';
export type AssetType = 'image' | 'video' | 'audio' | 'file';
export type AssetSource = 'upload' | 'generation' | 'external';
export type WorkflowStatus = 'draft' | 'published' | 'archived';
export type APIProvider =
  | 'openai'
  | 'flux'
  | 'ideogram'
  | 'kling'
  | 'veo'
  | 'seedance';

// User & Auth
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Workspace
export interface Workspace {
  id: string;
  clerkUserId: string;
  name: string;
  slug: string;
  logo?: string;
  tier: WorkspaceTier;
  status: WorkspaceStatus;
  settings: {
    apiRateLimit: number;
    storageQuotaGb: number;
    maxProjects: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Project
export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  coverImage?: string;
  status: ProjectStatus;
  visibility: ProjectVisibility;
  metadata?: {
    tags?: string[];
    category?: string;
  };
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Asset
export interface Asset {
  id: string;
  workspaceId: string;
  projectId: string;
  name: string;
  type: AssetType;
  mimetype: string;
  sizeBytes: number;
  durationSeconds?: number;
  dimensions?: {
    width: number;
    height: number;
  };
  storagePath: string;
  metadata?: {
    tags?: string[];
    description?: string;
    source?: AssetSource;
  };
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Generation
export interface Generation {
  id: string;
  workspaceId: string;
  projectId: string;
  type: GenerationType;
  provider: APIProvider;
  model: string;
  prompt: string;
  parameters?: Record<string, unknown>;
  status: GenerationStatus;
  result?: {
    assetId?: string;
    assets?: string[];
    error?: string;
  };
  cost?: {
    providerCost: number;
    creditsUsed: number;
  };
  latencyMs?: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

// Workflow
export interface WorkflowNode {
  id: string;
  type: string;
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

export interface Workflow {
  id: string;
  workspaceId: string;
  projectId: string;
  name: string;
  description?: string;
  version: number;
  status: WorkflowStatus;
  trigger?: {
    type: string;
    config?: Record<string, unknown>;
  };
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  metadata?: {
    tags?: string[];
  };
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Error Types
export class VisionFlowError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'VisionFlowError';
  }
}

export class ValidationError extends VisionFlowError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('VALIDATION_ERROR', message, 400, details);
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends VisionFlowError {
  constructor(message: string = 'Unauthorized') {
    super('UNAUTHORIZED', message, 401);
    this.name = 'UnauthorizedError';
  }
}

export class NotFoundError extends VisionFlowError {
  constructor(resource: string) {
    super('NOT_FOUND', `${resource} not found`, 404);
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends VisionFlowError {
  constructor(message: string = 'Rate limit exceeded') {
    super('RATE_LIMIT_EXCEEDED', message, 429);
    this.name = 'RateLimitError';
  }
}

// Request Input Types
export interface CreateProjectInput {
  name: string;
  description?: string;
  visibility?: ProjectVisibility;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  visibility?: ProjectVisibility;
}

export interface ImageGenerationInput {
  projectId: string;
  prompt: string;
  model?: string;
  width?: number;
  height?: number;
  guidanceScale?: number;
  steps?: number;
}

export interface VideoGenerationInput {
  projectId: string;
  prompt: string;
  model?: string;
  duration?: number;
  aspectRatio?: string;
}

export interface CreateWorkflowInput {
  projectId: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  trigger?: { type: string };
}

export interface RunWorkflowInput {
  workflowId: string;
  inputs?: Record<string, unknown>;
}

// Pagination
export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

// Filter Types
export interface ListProjectsParams extends PaginationParams {
  workspaceId: string;
  status?: ProjectStatus;
  visibility?: ProjectVisibility;
  search?: string;
}

export interface ListGenerationsParams extends PaginationParams {
  projectId: string;
  type?: GenerationType;
  status?: GenerationStatus;
  provider?: APIProvider;
}

export interface ListWorkflowsParams extends PaginationParams {
  projectId: string;
  status?: WorkflowStatus;
}
