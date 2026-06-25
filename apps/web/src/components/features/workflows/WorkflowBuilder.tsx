'use client';

import { useCallback, useState, useRef, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Background,
  Controls,
  MiniMap,
  NodeTypes,
  Viewport,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { InputNode } from './NodeTypes/InputNode';
import { ImageGenNode } from './NodeTypes/ImageGenNode';
import { VideoGenNode } from './NodeTypes/VideoGenNode';
import { ConditionalNode } from './NodeTypes/ConditionalNode';
import { OutputNode } from './NodeTypes/OutputNode';

interface WorkflowBuilderProps {
  workflowId?: string;
  onSave?: (nodes: Node[], edges: Edge[]) => Promise<void>;
  readOnly?: boolean;
}

const nodeTypes: NodeTypes = {
  input: InputNode,
  'image-gen': ImageGenNode,
  'video-gen': VideoGenNode,
  conditional: ConditionalNode,
  output: OutputNode,
};

const initialNodes: Node[] = [
  {
    id: 'input-1',
    data: { label: 'Start' },
    position: { x: 250, y: 5 },
    type: 'input',
  },
  {
    id: 'output-1',
    data: { label: 'Output' },
    position: { x: 250, y: 250 },
    type: 'output',
  },
];

const initialEdges: Edge[] = [];

export function WorkflowBuilder({
  workflowId,
  onSave,
  readOnly = false,
}: WorkflowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showNodePanel, setShowNodePanel] = useState(false);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge(connection, eds));
    },
    [setEdges]
  );

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      setSelectedNode(node);
    },
    []
  );

  const addNode = useCallback(
    (type: string) => {
      const nodeId = `${type}-${Date.now()}`;
      const newNode: Node = {
        id: nodeId,
        data: { label: type.replace('-', ' ') },
        position: { x: Math.random() * 250, y: Math.random() * 250 },
        type,
      };
      setNodes((nds) => [...nds, newNode]);
      setShowNodePanel(false);
    },
    [setNodes]
  );

  const deleteNode = useCallback(() => {
    if (selectedNode) {
      setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
      setEdges((eds) =>
        eds.filter(
          (e) => e.source !== selectedNode.id && e.target !== selectedNode.id
        )
      );
      setSelectedNode(null);
    }
  }, [selectedNode, setNodes, setEdges]);

  const handleSave = useCallback(async () => {
    if (!onSave) return;

    setIsSaving(true);
    try {
      await onSave(nodes, edges);
    } finally {
      setIsSaving(false);
    }
  }, [nodes, edges, onSave]);

  const updateNodeData = useCallback(
    (key: string, value: unknown) => {
      if (!selectedNode) return;

      setNodes((nds) =>
        nds.map((n) =>
          n.id === selectedNode.id
            ? { ...n, data: { ...n.data, [key]: value } }
            : n
        )
      );

      setSelectedNode({
        ...selectedNode,
        data: { ...selectedNode.data, [key]: value },
      });
    },
    [selectedNode, setNodes]
  );

  return (
    <div className="flex h-full w-full gap-4 bg-gray-50">
      {/* Canvas */}
      <div className="flex-1 rounded-lg border border-gray-200 bg-white overflow-hidden">
        <div ref={reactFlowWrapper} className="h-full w-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={handleNodeClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background color="#aaa" gap={16} />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </div>
      </div>

      {/* Side Panel */}
      <div className="w-80 space-y-4 overflow-y-auto">
        {/* Add Node Button */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <button
            onClick={() => setShowNodePanel(!showNodePanel)}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white font-semibold hover:bg-blue-700"
          >
            + Add Node
          </button>

          {showNodePanel && (
            <div className="mt-4 space-y-2">
              <button
                onClick={() => addNode('input')}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                📥 Input
              </button>
              <button
                onClick={() => addNode('image-gen')}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                🖼️ Image Generation
              </button>
              <button
                onClick={() => addNode('video-gen')}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                🎬 Video Generation
              </button>
              <button
                onClick={() => addNode('conditional')}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                🔀 Conditional
              </button>
              <button
                onClick={() => addNode('output')}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                📤 Output
              </button>
            </div>
          )}
        </div>

        {/* Node Configuration */}
        {selectedNode && (
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">
                {selectedNode.data.label}
              </h3>
              <button
                onClick={deleteNode}
                className="text-red-600 hover:text-red-700"
              >
                🗑️
              </button>
            </div>

            <NodeConfigPanel node={selectedNode} onUpdate={updateNodeData} />
          </div>
        )}

        {/* Save Button */}
        {onSave && (
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full rounded-lg bg-green-600 px-4 py-2 text-white font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : '💾 Save Workflow'}
          </button>
        )}
      </div>
    </div>
  );
}

interface NodeConfigPanelProps {
  node: Node;
  onUpdate: (key: string, value: unknown) => void;
}

function NodeConfigPanel({ node, onUpdate }: NodeConfigPanelProps) {
  switch (node.type) {
    case 'image-gen':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Provider
            </label>
            <select
              value={node.data.provider || 'openai'}
              onChange={(e) => onUpdate('provider', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="openai">OpenAI</option>
              <option value="flux">Flux</option>
              <option value="ideogram">Ideogram</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Model
            </label>
            <select
              value={node.data.model || 'dall-e-3'}
              onChange={(e) => onUpdate('model', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="dall-e-3">DALL-E 3</option>
              <option value="dall-e-2">DALL-E 2</option>
              <option value="flux-pro-1.0">Flux Pro 1.0</option>
              <option value="V_2_TURBO">Ideogram V2 Turbo</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Prompt (optional)
            </label>
            <textarea
              value={node.data.prompt || ''}
              onChange={(e) => onUpdate('prompt', e.target.value)}
              placeholder="Leave blank to use input from previous node"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>
        </div>
      );

    case 'video-gen':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Provider
            </label>
            <select
              value={node.data.provider || 'kling'}
              onChange={(e) => onUpdate('provider', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="kling">Kling</option>
              <option value="veo">Veo</option>
              <option value="seedance">Seedance</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Model
            </label>
            <select
              value={node.data.model || 'kling-v1'}
              onChange={(e) => onUpdate('model', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="kling-v1">Kling 1.0</option>
              <option value="kling-v1-5">Kling 1.5</option>
              <option value="veo-2.0">Veo 2.0</option>
              <option value="seedance-v2">Seedance 2.0</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Duration (seconds)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={node.data.duration || 5}
              onChange={(e) => onUpdate('duration', parseInt(e.target.value))}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      );

    case 'conditional':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Condition Field
            </label>
            <input
              type="text"
              value={node.data.condition || ''}
              onChange={(e) => onUpdate('condition', e.target.value)}
              placeholder="Field to check"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              True Value
            </label>
            <input
              type="text"
              value={node.data.trueValue || ''}
              onChange={(e) => onUpdate('trueValue', e.target.value)}
              placeholder="Return if true"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              False Value
            </label>
            <input
              type="text"
              value={node.data.falseValue || ''}
              onChange={(e) => onUpdate('falseValue', e.target.value)}
              placeholder="Return if false"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      );

    default:
      return (
        <div className="text-sm text-gray-600">
          <p>No configuration available</p>
        </div>
      );
  }
}
