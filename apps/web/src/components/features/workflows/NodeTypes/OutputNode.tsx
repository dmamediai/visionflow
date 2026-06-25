'use client';

import { Handle, Position } from 'reactflow';

interface OutputNodeData {
  label: string;
  format?: string;
}

export function OutputNode({ data }: { data: OutputNodeData }) {
  const format = data.format || 'json';

  return (
    <div className="rounded-lg border-2 border-red-500 bg-red-50 px-6 py-4 shadow-lg">
      <div className="flex items-center gap-2">
        <span className="text-lg">📤</span>
        <div className="text-sm font-semibold text-gray-900">{data.label}</div>
      </div>

      <div className="mt-2 text-xs text-gray-600">
        Export as <span className="font-medium">{format.toUpperCase()}</span>
      </div>

      <Handle type="target" position={Position.Top} />
    </div>
  );
}
