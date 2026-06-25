// Project management tools

import { Tool } from '@anthropic-sdk/sdk/resources';
import {
  createProjectSchema,
  updateProjectSchema,
  listProjectsSchema,
  CreateProjectInput,
} from '../schemas';
import { AuthContext } from '../auth/apiKeyAuth';

export interface ProjectResponse {
  id: string;
  name: string;
  description?: string;
  visibility: 'private' | 'team' | 'public';
  workspace_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  generation_count: number;
  asset_count: number;
}

export const projectTools: Tool[] = [
  {
    name: 'create_project',
    description: 'Create a new project in the workspace',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Project name (1-100 characters)',
        },
        description: {
          type: 'string',
          description: 'Optional project description',
        },
        visibility: {
          type: 'string',
          enum: ['private', 'team', 'public'],
          description: 'Project visibility level',
        },
      },
      required: ['name'],
    },
  },
  {
    name: 'list_projects',
    description: 'List all projects in the workspace',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: 'Max results (1-100, default 20)',
        },
        offset: {
          type: 'number',
          description: 'Pagination offset',
        },
        sort: {
          type: 'string',
          enum: ['name', 'created', 'updated'],
          description: 'Sort by field',
        },
      },
    },
  },
  {
    name: 'get_project',
    description: 'Get project details by ID',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'string',
          description: 'Project ID (UUID)',
        },
      },
      required: ['project_id'],
    },
  },
  {
    name: 'update_project',
    description: 'Update project settings',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'string',
          description: 'Project ID',
        },
        name: {
          type: 'string',
          description: 'New project name',
        },
        description: {
          type: 'string',
          description: 'New description',
        },
        visibility: {
          type: 'string',
          enum: ['private', 'team', 'public'],
          description: 'New visibility level',
        },
      },
      required: ['project_id'],
    },
  },
  {
    name: 'delete_project',
    description: 'Delete a project permanently',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'string',
          description: 'Project ID to delete',
        },
        confirm: {
          type: 'boolean',
          description: 'Confirmation flag (must be true)',
        },
      },
      required: ['project_id', 'confirm'],
    },
  },
];

/**
 * Create project handler
 */
export async function handleCreateProject(
  input: unknown,
  auth: AuthContext
): Promise<{ success: boolean; project?: ProjectResponse; error?: string }> {
  try {
    const validated = createProjectSchema.parse(input);

    // In production, create in Subspace Collections
    const project: ProjectResponse = {
      id: 'proj_' + Math.random().toString(36).substr(2, 9),
      name: validated.name,
      description: validated.description,
      visibility: validated.visibility,
      workspace_id: auth.workspaceId,
      created_by: auth.userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      generation_count: 0,
      asset_count: 0,
    };

    return { success: true, project };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create project',
    };
  }
}

/**
 * List projects handler
 */
export async function handleListProjects(
  input: unknown,
  auth: AuthContext
): Promise<{ success: boolean; projects?: ProjectResponse[]; total?: number; error?: string }> {
  try {
    const validated = listProjectsSchema.parse(input);

    // In production, query from Subspace Collections
    const projects: ProjectResponse[] = [
      {
        id: 'proj_abc123',
        name: 'Summer Campaign',
        description: 'Social media content generation',
        visibility: 'team',
        workspace_id: auth.workspaceId,
        created_by: auth.userId,
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date().toISOString(),
        generation_count: 45,
        asset_count: 120,
      },
    ];

    return { success: true, projects, total: projects.length };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to list projects',
    };
  }
}

/**
 * Get project handler
 */
export async function handleGetProject(
  input: unknown,
  auth: AuthContext
): Promise<{ success: boolean; project?: ProjectResponse; error?: string }> {
  try {
    const { project_id } = input as { project_id: string };

    if (!project_id) {
      return { success: false, error: 'project_id is required' };
    }

    // In production, fetch from Subspace Collections
    const project: ProjectResponse = {
      id: project_id,
      name: 'Sample Project',
      visibility: 'private',
      workspace_id: auth.workspaceId,
      created_by: auth.userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      generation_count: 10,
      asset_count: 50,
    };

    return { success: true, project };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get project',
    };
  }
}

/**
 * Delete project handler
 */
export async function handleDeleteProject(
  input: unknown,
  auth: AuthContext
): Promise<{ success: boolean; error?: string }> {
  try {
    const { project_id, confirm } = input as { project_id: string; confirm: boolean };

    if (!project_id) {
      return { success: false, error: 'project_id is required' };
    }

    if (!confirm) {
      return {
        success: false,
        error: 'confirm flag must be true to delete project',
      };
    }

    // In production, delete from Subspace Collections
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete project',
    };
  }
}
