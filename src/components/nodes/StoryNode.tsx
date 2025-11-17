import { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { ChevronDown, ChevronRight } from 'lucide-react';

export const StoryNode = memo(({ data, selected }: NodeProps) => {
  const [collapsed, setCollapsed] = useState(data.collapsed || false);

  const getNodeColor = (type: string) => {
    const colors = {
      character: { bg: '#f3e5f5', border: '#9c27b0', glow: '#ab47bc' },
      moment: { bg: '#e3f2fd', border: '#1976d2', glow: '#42a5f5' },
      relationship: { bg: '#fce4ec', border: '#c2185b', glow: '#ec407a' },
      backstory: { bg: '#ede7f6', border: '#512da8', glow: '#7e57c2' },
      conflict: { bg: '#ffebee', border: '#d32f2f', glow: '#ef5350' },
      theme: { bg: '#e8f5e9', border: '#388e3c', glow: '#66bb6a' },
    };
    return colors[type as keyof typeof colors] || { bg: '#f5f5f5', border: '#9e9e9e', glow: '#bdbdbd' };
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

  const colors = getNodeColor(data.nodeType);

  return (
    <div
      className={`relative px-4 py-3 rounded-xl min-w-[180px] max-w-[280px] transition-all duration-200 ${
        selected ? 'ring-2 ring-offset-2' : ''
      }`}
      style={{
        backgroundColor: colors.bg,
        borderWidth: '2px',
        borderStyle: 'solid',
        borderColor: selected ? colors.glow : colors.border,
        boxShadow: selected
          ? `0 10px 25px -5px ${colors.glow}40, 0 10px 10px -5px ${colors.glow}20`
          : '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !border-2"
        style={{ backgroundColor: colors.border }}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-xl flex-shrink-0">{getNodeIcon(data.nodeType)}</span>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm text-gray-900 truncate" title={data.label}>
              {data.label}
            </div>
            {data.description && !collapsed && (
              <div className="text-xs text-gray-700 mt-1.5 line-clamp-4 leading-relaxed">
                {data.description}
              </div>
            )}
          </div>
        </div>
        {data.description && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex-shrink-0 p-1 hover:bg-black/5 rounded transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            )}
          </button>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !border-2"
        style={{ backgroundColor: colors.border }}
      />
    </div>
  );
});

StoryNode.displayName = 'StoryNode';
