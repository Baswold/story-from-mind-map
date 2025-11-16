import { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { ChevronDown, ChevronRight } from 'lucide-react';

export const StoryNode = memo(({ data }: NodeProps) => {
  const [collapsed, setCollapsed] = useState(data.collapsed || false);

  const getNodeColor = (type: string) => {
    const colors = {
      character: '#fef3c7',
      moment: '#dbeafe',
      relationship: '#fce7f3',
      backstory: '#e0e7ff',
      conflict: '#fee2e2',
      theme: '#d1fae5',
    };
    return colors[type as keyof typeof colors] || '#f3f4f6';
  };

  const getNodeIcon = (type: string) => {
    const icons = {
      character: '👤',
      moment: '⭐',
      relationship: '💫',
      backstory: '📖',
      conflict: '⚔️',
      theme: '💡',
    };
    return icons[type as keyof typeof icons] || '📍';
  };

  return (
    <div
      className="px-4 py-3 rounded-lg border-2 shadow-sm min-w-[180px] max-w-[250px]"
      style={{
        backgroundColor: getNodeColor(data.nodeType),
        borderColor: '#d1d5db',
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-1">
          <span className="text-lg">{getNodeIcon(data.nodeType)}</span>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm text-gray-800 truncate">
              {data.label}
            </div>
            {data.description && !collapsed && (
              <div className="text-xs text-gray-600 mt-1 line-clamp-3">
                {data.description}
              </div>
            )}
          </div>
        </div>
        {data.description && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-gray-500 hover:text-gray-700 flex-shrink-0"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-gray-400"
      />
    </div>
  );
});

StoryNode.displayName = 'StoryNode';
