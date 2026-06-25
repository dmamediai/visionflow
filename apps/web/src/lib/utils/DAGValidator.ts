// DAG (Directed Acyclic Graph) validator for workflows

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
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validates workflow DAG for cycles and connectivity
 */
export class DAGValidator {
  /**
   * Validate entire workflow
   */
  static validate(nodes: WorkflowNode[], edges: WorkflowEdge[]): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check empty workflow
    if (nodes.length === 0) {
      errors.push('Workflow must contain at least one node');
      return { valid: false, errors, warnings };
    }

    // Check for node IDs
    const nodeIds = new Set(nodes.map((n) => n.id));
    for (const edge of edges) {
      if (!nodeIds.has(edge.source)) {
        errors.push(`Edge references non-existent source node: ${edge.source}`);
      }
      if (!nodeIds.has(edge.target)) {
        errors.push(`Edge references non-existent target node: ${edge.target}`);
      }
    }

    if (errors.length > 0) {
      return { valid: false, errors, warnings };
    }

    // Check for cycles (DFS)
    const hasCycle = this.hasCycle(nodes, edges);
    if (hasCycle) {
      errors.push('Workflow contains a cycle - must be acyclic');
      return { valid: false, errors, warnings };
    }

    // Check connectivity
    const hasUnconnectedNodes = this.hasUnconnectedNodes(nodes, edges);
    if (hasUnconnectedNodes) {
      warnings.push('Some nodes are not connected to the workflow');
    }

    // Check for input and output nodes
    const hasInput = nodes.some((n) => n.type === 'input');
    const hasOutput = nodes.some((n) => n.type === 'output');

    if (!hasInput) {
      warnings.push('Workflow should start with an input node');
    }
    if (!hasOutput) {
      warnings.push('Workflow should end with an output node');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Detect cycles using DFS
   */
  private static hasCycle(
    nodes: WorkflowNode[],
    edges: WorkflowEdge[]
  ): boolean {
    const graph = this.buildAdjacencyList(nodes, edges);
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    for (const node of nodes) {
      if (!visited.has(node.id)) {
        if (this.hasCycleDFS(node.id, graph, visited, recursionStack)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * DFS to detect cycles
   */
  private static hasCycleDFS(
    nodeId: string,
    graph: Map<string, string[]>,
    visited: Set<string>,
    recursionStack: Set<string>
  ): boolean {
    visited.add(nodeId);
    recursionStack.add(nodeId);

    const neighbors = graph.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (
          this.hasCycleDFS(
            neighbor,
            graph,
            visited,
            recursionStack
          )
        ) {
          return true;
        }
      } else if (recursionStack.has(neighbor)) {
        return true;
      }
    }

    recursionStack.delete(nodeId);
    return false;
  }

  /**
   * Build adjacency list from edges
   */
  private static buildAdjacencyList(
    nodes: WorkflowNode[],
    edges: WorkflowEdge[]
  ): Map<string, string[]> {
    const graph = new Map<string, string[]>();

    for (const node of nodes) {
      graph.set(node.id, []);
    }

    for (const edge of edges) {
      const neighbors = graph.get(edge.source) || [];
      neighbors.push(edge.target);
      graph.set(edge.source, neighbors);
    }

    return graph;
  }

  /**
   * Check if all nodes are connected
   */
  private static hasUnconnectedNodes(
    nodes: WorkflowNode[],
    edges: WorkflowEdge[]
  ): boolean {
    if (nodes.length === 0) return false;

    const graph = this.buildUndirectedGraph(nodes, edges);
    const visited = new Set<string>();
    const startNode = nodes[0].id;

    this.dfs(startNode, graph, visited);

    return visited.size < nodes.length;
  }

  /**
   * Build undirected graph for connectivity check
   */
  private static buildUndirectedGraph(
    nodes: WorkflowNode[],
    edges: WorkflowEdge[]
  ): Map<string, string[]> {
    const graph = new Map<string, string[]>();

    for (const node of nodes) {
      graph.set(node.id, []);
    }

    for (const edge of edges) {
      const sourceNeighbors = graph.get(edge.source) || [];
      const targetNeighbors = graph.get(edge.target) || [];

      sourceNeighbors.push(edge.target);
      targetNeighbors.push(edge.source);

      graph.set(edge.source, sourceNeighbors);
      graph.set(edge.target, targetNeighbors);
    }

    return graph;
  }

  /**
   * Simple DFS traversal
   */
  private static dfs(
    nodeId: string,
    graph: Map<string, string[]>,
    visited: Set<string>
  ): void {
    visited.add(nodeId);
    const neighbors = graph.get(nodeId) || [];

    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        this.dfs(neighbor, graph, visited);
      }
    }
  }

  /**
   * Get execution order (topological sort)
   */
  static getExecutionOrder(
    nodes: WorkflowNode[],
    edges: WorkflowEdge[]
  ): string[] {
    const graph = this.buildAdjacencyList(nodes, edges);
    const inDegree = new Map<string, number>();
    const queue: string[] = [];
    const result: string[] = [];

    // Calculate in-degrees
    for (const node of nodes) {
      inDegree.set(node.id, 0);
    }

    for (const edge of edges) {
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
    }

    // Find all nodes with no incoming edges
    for (const node of nodes) {
      if (inDegree.get(node.id) === 0) {
        queue.push(node.id);
      }
    }

    // Topological sort
    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      result.push(nodeId);

      const neighbors = graph.get(nodeId) || [];
      for (const neighbor of neighbors) {
        inDegree.set(neighbor, (inDegree.get(neighbor) || 0) - 1);
        if (inDegree.get(neighbor) === 0) {
          queue.push(neighbor);
        }
      }
    }

    return result;
  }
}
