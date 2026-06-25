'use client';

import { Handle, Position } from 'reactflow';

interface ConditionalNodeData {
  label: string;
  condition?: string;
  trueValue?: string;
  falseValue?: string;
}

export function ConditionalNode({ data }: { data: ConditionalNodeData }) {
  return (
    <div className="rounded-lg border-2 border-green-500 bg-green-50 px-6 py-4 shadow-lg w-64">
      <div className="flex items-center gap-2">
        <span className="text-lg">🔀</span>
        <div className="text-sm font-semibold text-gray-900">Conditional</div>
      </div>

      <div className="mt-3 space-y-1 text-xs text-gray-600">
        {data.condition && (
          <div>
            <span className="font-medium">If:</span> {data.condition}
          </div>
        )}
        {data.trueValue && (
          <div>
            <span className="font-medium">Then:</span> {data.trueValue}
          </div>
        )}
        {data.falseValue && (
          <div>
            <span className="font-medium">Else:</span> {data.falseValue}
          </div>
        )}
      </div>

      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
