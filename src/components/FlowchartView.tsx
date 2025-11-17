import React, { useCallback, useState, useRef } from 'react';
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
import { useToast } from '../stores/toastStore';
import { mindMapAgent } from '../agents/mindMapAgent';
import { exportService } from '../services/exportService';
import { Network, Loader2, Save, Download, ChevronDown, Upload } from 'lucide-react';
import { StoryNode as CustomNode } from './nodes/StoryNode';

const nodeTypes: NodeTypes = {
  default: CustomNode,
};

export function FlowchartView() {
  const { flowchart, updateFlowchart, storyText, settings, addTask, updateTask, setFlowchart } = useAppStore();
  const toast = useToast();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const flowchartRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      toast.warning('Configuration Required', 'Please configure Mind Map Agent API key in Settings to enable automatic updates');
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
      toast.success('Flowchart Updated!', 'AI has processed your changes and updated the flowchart');
    } catch (error) {
      console.error('Failed to update flowchart:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      updateTask(taskId, {
        status: 'failed',
        error: errorMessage,
      });
      toast.error('Failed to Update Flowchart', errorMessage);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveLayout = () => {
    const updatedNodes = nodes.map((node) => {
      const originalNode = flowchart.nodes.find((n) => n.id === node.id);
      if (originalNode) {
        return {
          ...originalNode,
          position: node.position,
        };
      }
      return originalNode!;
    });

    updateFlowchart({ nodes: updatedNodes, edges: flowchart.edges });
    toast.success('Layout Saved!', 'Your flowchart layout has been saved');
  };

  const handleExportJSON = () => {
    exportService.exportFlowchartAsJSON(flowchart);
    toast.success('Flowchart Exported!', 'Downloaded as JSON file');
    setShowExportMenu(false);
  };

  const handleExportMermaid = () => {
    exportService.exportFlowchartAsMermaid(flowchart);
    toast.success('Flowchart Exported!', 'Downloaded as Mermaid diagram');
    setShowExportMenu(false);
  };

  const handleExportImage = async () => {
    const element = flowchartRef.current?.querySelector('.react-flow') as HTMLElement;
    if (!element) {
      toast.error('Export Failed', 'Flowchart element not found');
      return;
    }

    setIsExporting(true);
    try {
      await exportService.exportFlowchartAsImage(element);
      toast.success('Flowchart Exported!', 'Downloaded as PNG image');
      setShowExportMenu(false);
    } catch (error) {
      toast.error('Export Failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSVG = async () => {
    const element = flowchartRef.current?.querySelector('.react-flow') as HTMLElement;
    if (!element) {
      toast.error('Export Failed', 'Flowchart element not found');
      return;
    }

    setIsExporting(true);
    try {
      await exportService.exportFlowchartAsSVG(element);
      toast.success('Flowchart Exported!', 'Downloaded as SVG image');
      setShowExportMenu(false);
    } catch (error) {
      toast.error('Export Failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportJSON = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await exportService.importFlowchartFromJSON(file);
      setFlowchart(data);
      toast.success('Flowchart Imported!', `Loaded ${data.nodes.length} nodes and ${data.edges.length} connections`);
    } catch (error) {
      toast.error('Import Failed', error instanceof Error ? error.message : 'Invalid flowchart file');
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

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

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Network className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-800">Flowchart</h2>
          <span className="text-sm text-gray-500">
            {flowchart.nodes.length} nodes · {flowchart.edges.length} connections
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isUpdating && (
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating...</span>
            </div>
          )}

          {/* Import Button */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportJSON}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            title="Import flowchart from JSON"
          >
            <Upload className="w-4 h-4" />
          </button>

          {/* Export Button */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={flowchart.nodes.length === 0 || isExporting}
              className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Export flowchart"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <ChevronDown className="w-3 h-3" />
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                <button
                  onClick={handleExportJSON}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm rounded-t-lg"
                >
                  Export as JSON
                </button>
                <button
                  onClick={handleExportMermaid}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm"
                >
                  Export as Mermaid
                </button>
                <button
                  onClick={handleExportImage}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm"
                >
                  Export as PNG
                </button>
                <button
                  onClick={handleExportSVG}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm rounded-b-lg"
                >
                  Export as SVG
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleSaveLayout}
            disabled={flowchart.nodes.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Layout
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ background: getNodeColor('character') }} />
          <span className="text-gray-600">Character</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ background: getNodeColor('moment') }} />
          <span className="text-gray-600">Moment</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ background: getNodeColor('relationship') }} />
          <span className="text-gray-600">Relationship</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ background: getNodeColor('conflict') }} />
          <span className="text-gray-600">Conflict</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded" style={{ background: getNodeColor('theme') }} />
          <span className="text-gray-600">Theme</span>
        </div>
      </div>

      {/* React Flow Canvas */}
      <div ref={flowchartRef} className="flex-1">
        {flowchart.nodes.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <Network className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No flowchart yet</p>
              <p className="text-sm mt-1">Generate one from your story</p>
            </div>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.1}
            maxZoom={2}
          >
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#e5e7eb" />
            <Controls className="bg-white border border-gray-200 rounded-lg" />
            <MiniMap
              nodeColor={(node) => {
                const nodeData = node.data as any;
                return getNodeColor(nodeData.nodeType);
              }}
              maskColor="rgba(0, 0, 0, 0.1)"
              className="bg-white border border-gray-200 rounded-lg"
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
    friendship: '#3b82f6',
    rivalry: '#f97316',
    causes: '#8b5cf6',
    leads_to: '#9ca3af',
    part_of: '#6b7280',
  };
  return colors[type as keyof typeof colors] || '#9ca3af';
}
