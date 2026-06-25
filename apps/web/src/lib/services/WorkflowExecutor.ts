// Workflow execution engine for running workflows end-to-end

import { DAGValidator, WorkflowNode, WorkflowEdge, ValidationResult } from '../utils/DAGValidator';
import { generationService, creditService } from './index';

export interface WorkflowExecutionContext {
  workflowId: string;
  workspaceId: string;
  inputs: Record<string, unknown>;
  nodeOutputs: Map<string, unknown>;
  executionLog: ExecutionLogEntry[];
  status: 'running' | 'completed' | 'failed';
  startTime: number;
  endTime?: number;
  totalCreditsUsed: number;
}

export interface ExecutionLogEntry {
  nodeId: string;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  output?: unknown;
  error?: string;
  duration: number;
  timestamp: number;
}

export interface NodeExecutionInput {
  nodeId: string;
  nodeType: string;
  nodeData: Record<string, unknown>;
  inputs: Record<string, unknown>;
}

export interface NodeExecutionResult {
  success: boolean;
  output?: unknown;
  error?: string;
  creditsUsed?: number;
}

/**
 * Workflow execution engine
 * Handles DAG validation, execution ordering, and node execution
 */
export class WorkflowExecutor {
  /**
   * Execute a complete workflow
   */
  async executeWorkflow(
    workflowId: string,
    workspaceId: string,
    nodes: WorkflowNode[],
    edges: WorkflowEdge[],
    inputs: Record<string, unknown>
  ): Promise<WorkflowExecutionContext> {
    const context: WorkflowExecutionContext = {
      workflowId,
      workspaceId,
      inputs,
      nodeOutputs: new Map(),
      executionLog: [],
      status: 'running',
      startTime: Date.now(),
      totalCreditsUsed: 0,
    };

    try {
      // Validate DAG
      const validation = DAGValidator.validate(nodes, edges);
      if (!validation.valid) {
        context.status = 'failed';
        context.executionLog.push({
          nodeId: 'workflow',
          status: 'failed',
          error: validation.errors.join('; '),
          duration: 0,
          timestamp: Date.now(),
        });
        return context;
      }

      // Get execution order
      const executionOrder = DAGValidator.getExecutionOrder(nodes, edges);
      const nodeMap = new Map(nodes.map((n) => [n.id, n]));

      // Execute nodes in order
      for (const nodeId of executionOrder) {
        const node = nodeMap.get(nodeId);
        if (!node) continue;

        const startTime = Date.now();
        const logEntry: ExecutionLogEntry = {
          nodeId,
          status: 'executing',
          duration: 0,
          timestamp: startTime,
        };

        context.executionLog.push(logEntry);

        try {
          // Gather inputs from previous nodes
          const nodeInputs = this.gatherNodeInputs(nodeId, edges, context.nodeOutputs, context.inputs);

          // Execute node
          const result = await this.executeNode({
            nodeId,
            nodeType: node.type,
            nodeData: node.data,
            inputs: nodeInputs,
          });

          if (!result.success) {
            throw new Error(result.error || 'Node execution failed');
          }

          // Update context
          context.nodeOutputs.set(nodeId, result.output);
          if (result.creditsUsed) {
            context.totalCreditsUsed += result.creditsUsed;
          }

          // Update log entry
          logEntry.status = 'completed';
          logEntry.output = result.output;
          logEntry.duration = Date.now() - startTime;
        } catch (error) {
          // Node failed
          logEntry.status = 'failed';
          logEntry.error = error instanceof Error ? error.message : 'Unknown error';
          logEntry.duration = Date.now() - startTime;

          context.status = 'failed';
          break;
        }
      }

      if (context.status !== 'failed') {
        context.status = 'completed';
      }
    } catch (error) {
      context.status = 'failed';
      context.executionLog.push({
        nodeId: 'workflow',
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        duration: Date.now() - context.startTime,
        timestamp: Date.now(),
      });
    }

    context.endTime = Date.now();
    return context;
  }

  /**
   * Execute a single node
   */
  private async executeNode(input: NodeExecutionInput): Promise<NodeExecutionResult> {
    const { nodeType, nodeData, inputs } = input;

    switch (nodeType) {
      case 'input':
        return this.executeInputNode(nodeData, inputs);

      case 'image-gen':
        return this.executeImageGenNode(nodeData, inputs);

      case 'video-gen':
        return this.executeVideoGenNode(nodeData, inputs);

      case 'transform':
        return this.executeTransformNode(nodeData, inputs);

      case 'conditional':
        return this.executeConditionalNode(nodeData, inputs);

      case 'output':
        return this.executeOutputNode(nodeData, inputs);

      default:
        return {
          success: false,
          error: `Unknown node type: ${nodeType}`,
        };
    }
  }

  /**
   * Input node: pass through inputs
   */
  private executeInputNode(
    nodeData: Record<string, unknown>,
    inputs: Record<string, unknown>
  ): NodeExecutionResult {
    return {
      success: true,
      output: inputs,
    };
  }

  /**
   * Image generation node
   */
  private async executeImageGenNode(
    nodeData: Record<string, unknown>,
    inputs: Record<string, unknown>
  ): Promise<NodeExecutionResult> {
    try {
      const prompt = (inputs.prompt as string) || (nodeData.prompt as string) || '';
      const provider = (nodeData.provider as string) || 'openai';
      const model = (nodeData.model as string) || 'dall-e-3';

      // Calculate credits
      const creditsNeeded = creditService.calculateImageGenerationCost(provider, model);

      // Queue generation (in real implementation)
      // const result = await generationService.queueImageGeneration(...)

      return {
        success: true,
        output: {
          type: 'generation',
          prompt,
          provider,
          model,
          status: 'queued',
        },
        creditsUsed: creditsNeeded,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Image generation failed',
      };
    }
  }

  /**
   * Video generation node
   */
  private async executeVideoGenNode(
    nodeData: Record<string, unknown>,
    inputs: Record<string, unknown>
  ): Promise<NodeExecutionResult> {
    try {
      const prompt = (inputs.prompt as string) || (nodeData.prompt as string) || '';
      const provider = (nodeData.provider as string) || 'kling';
      const model = (nodeData.model as string) || 'kling-v1';
      const duration = (inputs.duration as number) || (nodeData.duration as number) || 5;

      // Calculate credits
      const creditsNeeded = creditService.calculateVideoGenerationCost(provider, model, duration);

      return {
        success: true,
        output: {
          type: 'generation',
          prompt,
          provider,
          model,
          duration,
          status: 'queued',
        },
        creditsUsed: creditsNeeded,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Video generation failed',
      };
    }
  }

  /**
   * Transform node: modify data
   */
  private executeTransformNode(
    nodeData: Record<string, unknown>,
    inputs: Record<string, unknown>
  ): NodeExecutionResult {
    try {
      const operation = nodeData.operation as string;

      switch (operation) {
        case 'duplicate':
          return {
            success: true,
            output: { ...inputs },
          };

        case 'merge':
          return {
            success: true,
            output: { ...inputs, ...(nodeData.data as object) },
          };

        case 'extract':
          const key = nodeData.key as string;
          return {
            success: true,
            output: inputs[key],
          };

        default:
          return {
            success: false,
            error: `Unknown transform: ${operation}`,
          };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Transform failed',
      };
    }
  }

  /**
   * Conditional node: branch logic
   */
  private executeConditionalNode(
    nodeData: Record<string, unknown>,
    inputs: Record<string, unknown>
  ): NodeExecutionResult {
    try {
      const condition = nodeData.condition as string;
      const value = inputs[condition as string];
      const trueValue = nodeData.trueValue || true;
      const falseValue = nodeData.falseValue || false;

      return {
        success: true,
        output: value ? trueValue : falseValue,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Conditional failed',
      };
    }
  }

  /**
   * Output node: finalize workflow
   */
  private executeOutputNode(
    nodeData: Record<string, unknown>,
    inputs: Record<string, unknown>
  ): NodeExecutionResult {
    return {
      success: true,
      output: {
        type: 'output',
        data: inputs,
        exportFormat: nodeData.format || 'json',
      },
    };
  }

  /**
   * Gather inputs for a node from previous outputs
   */
  private gatherNodeInputs(
    nodeId: string,
    edges: WorkflowEdge[],
    nodeOutputs: Map<string, unknown>,
    workflowInputs: Record<string, unknown>
  ): Record<string, unknown> {
    const inputs: Record<string, unknown> = {};

    // Find all edges pointing to this node
    for (const edge of edges) {
      if (edge.target === nodeId) {
        const handle = edge.targetHandle || 'default';
        const output = nodeOutputs.get(edge.source);
        inputs[handle] = output;
      }
    }

    // If no inputs from edges, use workflow inputs
    if (Object.keys(inputs).length === 0) {
      return workflowInputs;
    }

    return inputs;
  }
}

// Singleton instance
export const workflowExecutor = new WorkflowExecutor();
