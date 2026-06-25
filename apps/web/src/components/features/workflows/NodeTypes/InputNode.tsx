'use client';

import { Handle, Position } from 'reactflow';

interface InputNodeData {
  label: string;
}

export function InputNode({ data }: { data: InputNodeData }) {
  return (
    <div className="rounded-lg border-2 border-blue-500 bg-blue-50 px-6 py-4 shadow-lg">
      <div className="text-sm font-semibold text-gray-900">{data.label}</div>
      <div className="mt-1 text-xs text-gray-600">Start workflow here</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
