import React, { useCallback, useState } from 'react';
import ReactFlow, {
  type Node,
  type Edge,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  type Connection,
  addEdge,
  MiniMap,
  type NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useAppStore } from '../stores/appStore';
import { mindMapAgent } from '../agents/mindMapAgent';
import { Network, Loader2, Trash2, RotateCcw } from 'lucide-react';
import { StoryNode as CustomNode } from './nodes/StoryNode';

const nodeTypes: NodeTypes = {
  default: CustomNode,
};

export function FlowchartView() {
  const { flowchart, updateFlowchart, storyText, settings, addTask, updateTask } = useAppStore();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [selectedEdges, setSelectedEdges] = useState<string[]>([]);

  // Sync flowchart from store to React Flow
  React.useEffect(() => {
    const flowNodes: Node[] = flowchart.nodes.map((node) => ({
      id: node.id,
      type: 'default',
      position: node.position,
      data: {
        label: node.label,
        description: node.description,
        nodeType: node.type,
        collapsed: node.collapsed,
      },
    }));

    const flowEdges: Edge[] = flowchart.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: 'smoothstep',
      label: edge.label || edge.type,
      animated: ['love', 'causes'].includes(edge.type),
      style: {
        stroke: getEdgeColor(edge.type),
        strokeWidth: 2,
      },
      labelStyle: {
        fill: '#6b7280',
        fontSize: 12,
        fontWeight: 500,
      },
      labelBgStyle: {
        fill: 'white',
        fillOpacity: 0.9,
      },
    }));

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [flowchart, setNodes, setEdges]);

  const onConnect = useCallback(
    async (connection: Connection) => {
      if (!connection.source || !connection.target) return;

      // Add edge optimistically
      const newEdge: Edge = {
        id: `edge-${Date.now()}`,
        source: connection.source,
        target: connection.target,
        type: 'smoothstep',
        label: 'connects to',
        style: { stroke: '#9ca3af', strokeWidth: 2 },
      };

      setEdges((eds) => addEdge(newEdge, eds));

      // Request AI to update flowchart based on this connection
      if (settings.mindMapAgent.apiKey && storyText) {
        await handleFlowchartUpdate({
          type: 'edge-update',
          data: {
            id: newEdge.id,
            source: connection.source,
            target: connection.target,
            type: 'leads_to',
          },
        });
      }
    },
    [settings, storyText, setEdges]
  );

  const handleFlowchartUpdate = async (change: any) => {
    if (!settings.mindMapAgent.apiKey) {
      alert('Please configure Mind Map Agent API key in Settings to enable automatic updates');
      return;
    }

    setIsUpdating(true);

    const taskId = `update-${Date.now()}`;
    addTask({
      id: taskId,
      type: 'update-flowchart',
      status: 'running',
      input: { change, flowchart },
      progress: 0,
    });

    try {
      const updated = await mindMapAgent.updateFlowchart(
        flowchart,
        change,
        storyText,
        settings.mindMapAgent,
        (prog) => updateTask(taskId, { progress: prog })
      );

      updateFlowchart(updated);
      updateTask(taskId, { status: 'completed', output: updated, progress: 100 });
    } catch (error) {
      console.error('Failed to update flowchart:', error);
      updateTask(taskId, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedNodes.length === 0 && selectedEdges.length === 0) return;

    const confirmMsg = `Delete ${selectedNodes.length} node(s) and ${selectedEdges.length} edge(s)?`;
    if (!window.confirm(confirmMsg)) return;

    const newNodes = flowchart.nodes.filter((n) => !selectedNodes.includes(n.id));
    const newEdges = flowchart.edges.filter((e) => !selectedEdges.includes(e.id));

    updateFlowchart({ nodes: newNodes, edges: newEdges });
    setSelectedNodes([]);
    setSelectedEdges([]);
  };

  const handleAutoLayout = () => {
    // Simple force-directed layout
    const updatedNodes = flowchart.nodes.map((node, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      return {
        ...node,
        position: {
          x: col * 280 + 100,
          y: row * 220 + 100,
        },
      };
    });

    updateFlowchart({ nodes: updatedNodes, edges: flowchart.edges });
  };

  const getNodeColor = (type: string) => {
    const colors = {
      character: '#f3e5f5',
      moment: '#e3f2fd',
      relationship: '#fce4ec',
      backstory: '#ede7f6',
      conflict: '#ffebee',
      theme: '#e8f5e9',
    };
    return colors[type as keyof typeof colors] || '#f5f5f5';
  };

  const onSelectionChange = useCallback(({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) => {
    setSelectedNodes(nodes.map((n) => n.id));
    setSelectedEdges(edges.map((e) => e.id));
  }, []);

  return (
    <div className="h-full flex flex-col bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-purple-100/50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-purple-100/50 bg-gradient-to-r from-white to-purple-50/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-500 rounded-lg shadow-md">
            <Network className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Flowchart</h2>
            <p className="text-xs text-gray-500">
              {flowchart.nodes.length} nodes · {flowchart.edges.length} connections
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isUpdating && (
            <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 rounded-lg text-sm text-purple-700 font-medium">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating...</span>
            </div>
          )}
          {(selectedNodes.length > 0 || selectedEdges.length > 0) && (
            <button
              onClick={handleDeleteSelected}
              className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete ({selectedNodes.length + selectedEdges.length})</span>
            </button>
          )}
          <button
            onClick={handleAutoLayout}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-purple-200 text-gray-700 rounded-lg hover:bg-purple-50 transition-colors text-sm font-medium"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Auto Layout</span>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="px-6 py-3 bg-gradient-to-r from-purple-50/50 to-fuchsia-50/50 border-b border-purple-100/50 flex flex-wrap gap-3 text-xs">
        {[
          { type: 'character', label: 'Character', color: '#f3e5f5' },
          { type: 'moment', label: 'Moment', color: '#e3f2fd' },
          { type: 'relationship', label: 'Relationship', color: '#fce4ec' },
          { type: 'conflict', label: 'Conflict', color: '#ffebee' },
          { type: 'theme', label: 'Theme', color: '#e8f5e9' },
        ].map((item) => (
          <div key={item.type} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border border-purple-200" style={{ background: item.color }} />
            <span className="text-gray-600 font-medium">{item.label}</span>
          </div>
        ))}
      </div>

      {/* React Flow Canvas */}
      <div className="flex-1 relative">
        {flowchart.nodes.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="inline-flex p-4 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl mb-4">
                <Network className="w-12 h-12 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Flowchart Yet</h3>
              <p className="text-sm text-gray-600 mb-4">
                Generate a flowchart from your story to visualize characters, relationships, and plot points
              </p>
              <button
                onClick={() => useAppStore.getState().setActiveTab('story')}
                className="px-6 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg text-sm font-medium"
              >
                Go to Story
              </button>
            </div>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onSelectionChange={onSelectionChange}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.1}
            maxZoom={2}
            className="bg-gradient-to-br from-slate-50 to-purple-50/30"
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1.5}
              color="#e9d5ff"
            />
            <Controls className="bg-white/90 backdrop-blur-sm border border-purple-200 rounded-xl shadow-lg" />
            <MiniMap
              nodeColor={(node) => {
                const nodeData = node.data as any;
                return getNodeColor(nodeData.nodeType);
              }}
              maskColor="rgba(147, 51, 234, 0.1)"
              className="bg-white/90 backdrop-blur-sm border border-purple-200 rounded-xl shadow-lg"
            />
          </ReactFlow>
        )}
      </div>
    </div>
  );
}

function getEdgeColor(type: string): string {
  const colors = {
    love: '#ec4899',
    hate: '#ef4444',
    friendship: '#8b5cf6',
    rivalry: '#f97316',
    causes: '#a855f7',
    leads_to: '#9ca3af',
    part_of: '#6b7280',
  };
  return colors[type as keyof typeof colors] || '#9ca3af';
}
