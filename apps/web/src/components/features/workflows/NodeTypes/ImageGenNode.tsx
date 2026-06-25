'use client';

import { Handle, Position } from 'reactflow';

interface ImageGenNodeData {
  label: string;
  provider?: string;
  model?: string;
  prompt?: string;
}

export function ImageGenNode({ data }: { data: ImageGenNodeData }) {
  const provider = data.provider || 'openai';
  const model = data.model || 'dall-e-3';

  return (
    <div className="rounded-lg border-2 border-purple-500 bg-purple-50 px-6 py-4 shadow-lg w-64">
      <div className="flex items-center gap-2">
        <span className="text-lg">🖼️</span>
        <div className="text-sm font-semibold text-gray-900">Image Generation</div>
      </div>

      <div className="mt-3 space-y-1 text-xs text-gray-600">
        <div>
          <span className="font-medium">Provider:</span> {provider}
        </div>
        <div>
          <span className="font-medium">Model:</span> {model}
        </div>
        {data.prompt && (
          <div className="mt-2 rounded bg-purple-100 p-2 text-gray-700">
            Prompt: {data.prompt.substring(0, 50)}
            {data.prompt.length > 50 ? '...' : ''}
          </div>
        )}
      </div>

      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
