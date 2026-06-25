import { Server } from '@anthropic-sdk/sdk';
import { StdioServerTransport } from '@anthropic-sdk/sdk/lib/server';
import {
  Tool,
  CallToolRequest,
  CallToolResult,
  TextContent,
} from '@anthropic-sdk/sdk/resources/messages';

interface ToolResult {
  content: string;
  isError?: boolean;
}

// Tool implementations will be imported from ./tools
const tools: Record<string, (input: unknown) => Promise<ToolResult>> = {
  // Projects
  'projects:create': async (input) => {
    return { content: 'Project created successfully' };
  },
  'projects:list': async (input) => {
    return { content: JSON.stringify([]) };
  },
  'projects:get': async (input) => {
    return { content: 'Project retrieved' };
  },

  // Generations
  'generations:create-image': async (input) => {
    return { content: 'Image generation queued' };
  },
  'generations:create-video': async (input) => {
    return { content: 'Video generation queued' };
  },
  'generations:get': async (input) => {
    return { content: 'Generation retrieved' };
  },
  'generations:list': async (input) => {
    return { content: JSON.stringify([]) };
  },

  // Workflows
  'workflows:create': async (input) => {
    return { content: 'Workflow created successfully' };
  },
  'workflows:run': async (input) => {
    return { content: 'Workflow execution started' };
  },
  'workflows:get': async (input) => {
    return { content: 'Workflow retrieved' };
  },
  'workflows:list': async (input) => {
    return { content: JSON.stringify([]) };
  },

  // Assets
  'assets:upload': async (input) => {
    return { content: 'Asset uploaded successfully' };
  },
  'assets:list': async (input) => {
    return { content: JSON.stringify([]) };
  },

  // Models
  'models:list': async (input) => {
    return {
      content: JSON.stringify({
        images: ['openai', 'flux', 'ideogram'],
        videos: ['kling', 'veo', 'seedance'],
      }),
    };
  },

  // Health
  'health:check': async (input) => {
    return { content: JSON.stringify({ status: 'healthy' }) };
  },
};

const toolDefinitions: Tool[] = [
  {
    name: 'projects:create',
    description: 'Create a new project in VisionFlow AI',
    input_schema: {
      type: 'object' as const,
      properties: {
        name: { type: 'string', description: 'Project name' },
        description: { type: 'string', description: 'Project description' },
      },
      required: ['name'],
    },
  },
  {
    name: 'generations:create-image',
    description: 'Generate an image using AI',
    input_schema: {
      type: 'object' as const,
      properties: {
        prompt: { type: 'string', description: 'Image generation prompt' },
        model: { type: 'string', description: 'AI model to use' },
        width: { type: 'number', description: 'Image width in pixels' },
        height: { type: 'number', description: 'Image height in pixels' },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'generations:create-video',
    description: 'Generate a video using AI',
    input_schema: {
      type: 'object' as const,
      properties: {
        prompt: { type: 'string', description: 'Video generation prompt' },
        model: { type: 'string', description: 'AI model to use' },
        duration: { type: 'number', description: 'Video duration in seconds' },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'workflows:create',
    description: 'Create a new workflow',
    input_schema: {
      type: 'object' as const,
      properties: {
        name: { type: 'string', description: 'Workflow name' },
        nodes: { type: 'array', description: 'Workflow nodes' },
        edges: { type: 'array', description: 'Workflow connections' },
      },
      required: ['name', 'nodes', 'edges'],
    },
  },
  {
    name: 'workflows:run',
    description: 'Execute a workflow',
    input_schema: {
      type: 'object' as const,
      properties: {
        workflowId: { type: 'string', description: 'Workflow ID' },
        inputs: { type: 'object', description: 'Workflow inputs' },
      },
      required: ['workflowId'],
    },
  },
  {
    name: 'models:list',
    description: 'List available AI models',
    input_schema: {
      type: 'object' as const,
      properties: {},
    },
  },
  {
    name: 'health:check',
    description: 'Check MCP server health status',
    input_schema: {
      type: 'object' as const,
      properties: {},
    },
  },
];

async function main() {
  const server = new Server({
    name: 'visionflow-ai-mcp',
    version: '0.1.0',
  });

  // Register tools
  server.setRequestHandler(async (request) => {
    if (request.type === 'resources/list') {
      return { resources: [] };
    }

    if (request.type === 'tools/list') {
      return { tools: toolDefinitions };
    }

    if (request.type === 'tools/call') {
      const callRequest = request as CallToolRequest;
      const toolName = callRequest.name;
      const input = callRequest.input;

      const tool = tools[toolName];
      if (!tool) {
        return {
          type: 'tool_result' as const,
          content: [
            {
              type: 'text' as const,
              text: `Unknown tool: ${toolName}`,
            },
          ],
          isError: true,
        } as CallToolResult;
      }

      try {
        const result = await tool(input);
        return {
          type: 'tool_result' as const,
          content: [
            {
              type: 'text' as const,
              text: result.content,
            },
          ],
          isError: result.isError || false,
        } as CallToolResult;
      } catch (error) {
        return {
          type: 'tool_result' as const,
          content: [
            {
              type: 'text' as const,
              text: `Error executing tool: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        } as CallToolResult;
      }
    }

    return { error: 'Unknown request type' };
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('VisionFlow AI MCP Server started');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
