import { z } from 'zod';
import {
  ProjectStatus,
  ProjectVisibility,
  GenerationType,
  AssetType,
  WorkflowStatus,
  APIProvider,
} from '@visionflow/shared-types';

// Project Validators
export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(255),
  description: z.string().max(1000).optional(),
  visibility: z.enum(['private', 'shared', 'public']).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  status: z.enum(['draft', 'published', 'archived'] as const).optional(),
  visibility: z.enum(['private', 'shared', 'public'] as const).optional(),
});

// Generation Validators
export const imageGenerationSchema = z.object({
  projectId: z.string().uuid(),
  prompt: z.string().min(1, 'Prompt is required').max(2000),
  model: z.string().optional(),
  width: z.number().min(256).max(2048).optional(),
  height: z.number().min(256).max(2048).optional(),
  guidanceScale: z.number().min(0).max(20).optional(),
  steps: z.number().min(1).max(100).optional(),
});

export const videoGenerationSchema = z.object({
  projectId: z.string().uuid(),
  prompt: z.string().min(1, 'Prompt is required').max(2000),
  model: z.string().optional(),
  duration: z.number().min(1).max(120).optional(),
  aspectRatio: z.string().optional(),
});

// Workflow Validators
export const createWorkflowSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(255),
  nodes: z.array(
    z.object({
      id: z.string(),
      type: z.string(),
      data: z.record(z.unknown()),
      position: z.object({ x: z.number(), y: z.number() }),
    })
  ),
  edges: z.array(
    z.object({
      source: z.string(),
      target: z.string(),
      sourceHandle: z.string().optional(),
      targetHandle: z.string().optional(),
      data: z.record(z.unknown()).optional(),
    })
  ),
  trigger: z
    .object({
      type: z.enum(['manual', 'schedule', 'webhook', 'event']),
      config: z.record(z.unknown()).optional(),
    })
    .optional(),
});

// Pagination Validator
export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(20),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

// Utility validation functions
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type ImageGenerationInput = z.infer<typeof imageGenerationSchema>;
export type VideoGenerationInput = z.infer<typeof videoGenerationSchema>;
export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
