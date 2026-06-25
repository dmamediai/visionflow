'use client';

import { Handle, Position } from 'reactflow';

interface VideoGenNodeData {
  label: string;
  provider?: string;
  model?: string;
  duration?: number;
}

export function VideoGenNode({ data }: { data: VideoGenNodeData }) {
  const provider = data.provider || 'kling';
  const model = data.model || 'kling-v1';
  const duration = data.duration || 5;

  return (
    <div className="rounded-lg border-2 border-orange-500 bg-orange-50 px-6 py-4 shadow-lg w-64">
      <div className="flex items-center gap-2">
        <span className="text-lg">🎬</span>
        <div className="text-sm font-semibold text-gray-900">Video Generation</div>
      </div>

      <div className="mt-3 space-y-1 text-xs text-gray-600">
        <div>
          <span className="font-medium">Provider:</span> {provider}
        </div>
        <div>
          <span className="font-medium">Model:</span> {model}
        </div>
        <div>
          <span className="font-medium">Duration:</span> {duration}s
        </div>
      </div>

      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
