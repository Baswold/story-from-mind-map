import { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { COLORS, NODE_ICONS } from '../../constants';

export const StoryNode = memo(({ data }: NodeProps) => {
  const [collapsed, setCollapsed] = useState(data.collapsed || false);

  const getNodeColor = (type: string) => {
    return COLORS.NODES[type.toUpperCase() as keyof typeof COLORS.NODES] || COLORS.NODES.DEFAULT;
  };

  const getNodeIcon = (type: string) => {
    return NODE_ICONS[type.toUpperCase() as keyof typeof NODE_ICONS] || NODE_ICONS.DEFAULT;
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
