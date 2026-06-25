// VisionFlow MCP Server - Main Entry Point

import Anthropic from '@anthropic-sdk/sdk';
import { Tool } from '@anthropic-sdk/sdk/resources';
import {
  authenticateApiKey,
  validateRequest,
  rateLimiter,
  auditLogger,
  AuthContext,
} from './auth/apiKeyAuth';
import {
  projectTools,
  handleCreateProject,
  handleListProjects,
  handleGetProject,
  handleDeleteProject,
} from './tools/projects';
import {
  generationTools,
  handleGenerateImage,
  handleGenerateVideo,
  handleGetGeneration,
  handleListGenerations,
  handleCancelGeneration,
} from './tools/generations';

/**
 * VisionFlow MCP Server
 * Allows Claude Code to fully control VisionFlow AI
 */
export class VisionFlowMCPServer {
  private client: Anthropic;
  private tools: Tool[] = [];

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
    this.initializeTools();
  }

  /**
   * Initialize all available tools
   */
  private initializeTools(): void {
    this.tools = [
      ...projectTools,
      ...generationTools,
      // Additional tools: workflows, assets, batch, teams, analytics
    ];
  }

  /**
   * Get all available tools
   */
  getTools(): Tool[] {
    return this.tools;
  }

  /**
   * Process tool call with authentication and validation
   */
  async processTool(
    toolName: string,
    toolInput: unknown,
    apiKey: string
  ): Promise<{ success: boolean; result?: unknown; error?: string }> {
    // Authenticate API key
    const auth = await authenticateApiKey(apiKey);
    if (!auth) {
      return { success: false, error: 'Invalid API key' };
    }

    // Check rate limiting
    if (!rateLimiter.isAllowed(auth.apiKeyId)) {
      return {
        success: false,
        error: 'Rate limit exceeded. Max 100 requests per minute.',
      };
    }

    // Validate request
    const validation = validateRequest(auth, {
      requireAuth: true,
      requireWorkspace: true,
    });

    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Route to appropriate handler
    try {
      const result = await this.routeTool(toolName, toolInput, auth);

      // Log successful action
      auditLogger.log(auth, toolName, 'tool_call', 'success', {
        tool: toolName,
      });

      return { success: true, result };
    } catch (error) {
      // Log failed action
      auditLogger.log(auth, toolName, 'tool_call', 'failure', {
        tool: toolName,
        error: error instanceof Error ? error.message : String(error),
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Tool execution failed',
      };
    }
  }

  /**
   * Route tool calls to handlers
   */
  private async routeTool(
    toolName: string,
    input: unknown,
    auth: AuthContext
  ): Promise<unknown> {
    // Projects
    if (toolName === 'create_project') {
      return await handleCreateProject(input, auth);
    }
    if (toolName === 'list_projects') {
      return await handleListProjects(input, auth);
    }
    if (toolName === 'get_project') {
      return await handleGetProject(input, auth);
    }
    if (toolName === 'delete_project') {
      return await handleDeleteProject(input, auth);
    }

    // Generations
    if (toolName === 'generate_image') {
      return await handleGenerateImage(input, auth);
    }
    if (toolName === 'generate_video') {
      return await handleGenerateVideo(input, auth);
    }
    if (toolName === 'get_generation') {
      return await handleGetGeneration(input, auth);
    }
    if (toolName === 'list_generations') {
      return await handleListGenerations(input, auth);
    }
    if (toolName === 'cancel_generation') {
      return await handleCancelGeneration(input, auth);
    }

    throw new Error(`Unknown tool: ${toolName}`);
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string; uptime: number; timestamp: string }> {
    return {
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get server info
   */
  getInfo(): {
    name: string;
    version: string;
    description: string;
    tools: number;
  } {
    return {
      name: 'VisionFlow',
      version: '1.0.0',
      description: 'AI SaaS platform for image/video generation with workflow automation',
      tools: this.tools.length,
    };
  }
}

/**
 * Export handler for serverless environments
 */
export async function handler(event: {
  tool: string;
  input: unknown;
  apiKey: string;
}): Promise<{ success: boolean; result?: unknown; error?: string }> {
  const server = new VisionFlowMCPServer(process.env.ANTHROPIC_API_KEY || '');
  return server.processTool(event.tool, event.input, event.apiKey);
}

/**
 * Export for HTTP server
 */
export function createMCPServer() {
  const server = new VisionFlowMCPServer(process.env.ANTHROPIC_API_KEY || '');
  return server;
}
