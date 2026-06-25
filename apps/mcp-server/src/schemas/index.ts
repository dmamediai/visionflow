import { z } from 'zod';

// Project schemas
export const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  visibility: z.enum(['private', 'team', 'public']).default('private'),
  metadata: z.record(z.unknown()).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  visibility: z.enum(['private', 'team', 'public']).optional(),
});

export const listProjectsSchema = z.object({
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  sort: z.enum(['name', 'created', 'updated']).default('updated'),
});

// Generation schemas
export const generateImageSchema = z.object({
  projectId: z.string(),
  prompt: z.string().min(1),
  provider: z.enum(['openai', 'flux', 'ideogram']),
  model: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
  tags: z.array(z.string()).optional(),
});

export const generateVideoSchema = z.object({
  projectId: z.string(),
  prompt: z.string().min(1),
  provider: z.enum(['kling', 'veo', 'seedance']),
  model: z.string(),
  duration: z.number().min(1).max(60),
  aspectRatio: z.enum(['16:9', '9:16', '1:1']).optional(),
});

export const getGenerationSchema = z.object({
  generationId: z.string().uuid(),
});

export const listGenerationsSchema = z.object({
  projectId: z.string().optional(),
  status: z.enum(['queued', 'processing', 'completed', 'failed']).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Workflow schemas
export const createWorkflowSchema = z.object({
  projectId: z.string(),
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  nodes: z.array(z.record(z.unknown())),
  edges: z.array(
    z.object({
      source: z.string(),
      target: z.string(),
      sourceHandle: z.string().optional(),
      targetHandle: z.string().optional(),
    })
  ),
});

export const runWorkflowSchema = z.object({
  workflowId: z.string().uuid(),
  inputs: z.record(z.unknown()).optional(),
});

export const listWorkflowsSchema = z.object({
  projectId: z.string().optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Asset schemas
export const uploadAssetSchema = z.object({
  filename: z.string().min(1),
  contentType: z.string(),
  fileSize: z.number().min(1).max(500 * 1024 * 1024), // 500MB max
  projectId: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const searchAssetsSchema = z.object({
  query: z.string().min(1),
  type: z.enum(['image', 'video', 'audio', 'file']).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Batch job schemas
export const createBatchJobSchema = z.object({
  projectId: z.string(),
  name: z.string().min(1),
  type: z.enum(['image', 'video']),
  provider: z.string(),
  model: z.string(),
  prompts: z.array(z.string()).min(1),
  parameters: z.record(z.unknown()).optional(),
});

export const listBatchJobsSchema = z.object({
  projectId: z.string().optional(),
  status: z.enum(['draft', 'queued', 'processing', 'completed', 'failed']).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Team schemas
export const inviteTeamMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(['viewer', 'editor', 'admin']),
});

export const listTeamMembersSchema = z.object({
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Analytics schemas
export const getAnalyticsSchema = z.object({
  timeRange: z.enum(['day', 'week', 'month', 'all']).default('month'),
  breakdown: z.enum(['provider', 'model', 'type']).optional(),
});

// Models list schema
export const listModelsSchema = z.object({
  type: z.enum(['image', 'video']).optional(),
});

// Type exports
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type GenerateImageInput = z.infer<typeof generateImageSchema>;
export type GenerateVideoInput = z.infer<typeof generateVideoSchema>;
export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
export type RunWorkflowInput = z.infer<typeof runWorkflowSchema>;
export type UploadAssetInput = z.infer<typeof uploadAssetSchema>;
export type CreateBatchJobInput = z.infer<typeof createBatchJobSchema>;
export type InviteTeamMemberInput = z.infer<typeof inviteTeamMemberSchema>;
export type GetAnalyticsInput = z.infer<typeof getAnalyticsSchema>;
