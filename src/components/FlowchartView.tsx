import React, { useCallback, useState, useMemo } from 'react';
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
import {
  Network,
  Loader2,
  Save,
  Download,
  Upload,
  Undo2,
  Redo2,
  Search,
  X,
} from 'lucide-react';
import { StoryNode as CustomNode } from './nodes/StoryNode';
import { useToast } from '../contexts/ToastContext';
import { useConfirmDialog, ConfirmDialog } from './ConfirmDialog';
import { useUndo } from '../hooks/useUndo';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcut';
import { validateJson } from '../utils/validation';
import { logger } from '../services/logger';
import {
  COLORS,
  SHORTCUTS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  REACT_FLOW,
} from '../constants';
import type { FlowchartData } from '../types';

const nodeTypes: NodeTypes = {
  default: CustomNode,
};

/**
 * Enhanced Flowchart View component with all improvements
 * - Export/Import flowchart
 * - Undo/Redo functionality
 * - Search/Filter nodes
 * - Keyboard shortcuts
 * - Toast notifications
 * - Confirmation dialogs
 */
export function FlowchartView() {
  const { flowchart, updateFlowchart, storyText, settings, addTask, updateTask } =
    useAppStore();
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Undo/Redo for flowchart
  const {
    state: flowchartState,
    setState: setFlowchartState,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useUndo<FlowchartData>(flowchart);

  // Sync flowchart from store to React Flow
  React.useEffect(() => {
    const currentFlowchart = flowchartState;

    const flowNodes: Node[] = currentFlowchart.nodes.map((node) => ({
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

    const flowEdges: Edge[] = currentFlowchart.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: REACT_FLOW.DEFAULT_EDGE_TYPE,
      label: edge.label || edge.type,
      animated: ['love', 'causes'].includes(edge.type),
      style: {
        stroke: getEdgeColor(edge.type),
        strokeWidth: REACT_FLOW.EDGE_STROKE_WIDTH,
      },
      labelStyle: {
        fill: '#6b7280',
        fontSize: 12,
      },
    }));

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [flowchartState, setNodes, setEdges]);

  // Filtered nodes based on search
  const filteredNodes = useMemo(() => {
    if (!searchQuery.trim()) return nodes;

    const query = searchQuery.toLowerCase();
    return nodes.filter((node) => {
      const data = node.data as any;
      return (
        data.label?.toLowerCase().includes(query) ||
        data.description?.toLowerCase().includes(query) ||
        data.nodeType?.toLowerCase().includes(query)
      );
    });
  }, [nodes, searchQuery]);

  const onConnect = useCallback(
    async (connection: Connection) => {
      if (!connection.source || !connection.target) return;

      logger.debug('New edge connection', 'FlowchartView', connection);

      // Add edge optimistically
      const newEdge: Edge = {
        id: `edge-${Date.now()}`,
        source: connection.source,
        target: connection.target,
        type: REACT_FLOW.DEFAULT_EDGE_TYPE,
        label: 'connects to',
        style: {
          stroke: COLORS.EDGES.DEFAULT,
          strokeWidth: REACT_FLOW.EDGE_STROKE_WIDTH,
        },
      };

      setEdges((eds) => addEdge(newEdge, eds));

      // Update flowchart state in store
      const updatedFlowchart = {
        ...flowchartState,
        edges: [
          ...flowchartState.edges,
          {
            id: newEdge.id,
            source: connection.source,
            target: connection.target,
            type: 'leads_to',
          },
        ],
      };

      setFlowchartState(updatedFlowchart);
      updateFlowchart(updatedFlowchart);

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
    [flowchartState, settings, storyText, setEdges, setFlowchartState, updateFlowchart]
  );

  const handleFlowchartUpdate = async (change: any) => {
    if (!settings.mindMapAgent.apiKey) {
      toast.warning(ERROR_MESSAGES.NO_API_KEY_MINDMAP);
      logger.warn('No API key for automatic flowchart updates', 'FlowchartView');
      return;
    }

    setIsUpdating(true);

    const taskId = `update-${Date.now()}`;
    addTask({
      id: taskId,
      type: 'update-flowchart',
      status: 'running',
      input: { change, flowchart: flowchartState },
      progress: 0,
    });

    try {
      logger.info('Updating flowchart', 'FlowchartView', { change });

      const updated = await mindMapAgent.updateFlowchart(
        flowchartState,
        change,
        storyText,
        settings.mindMapAgent,
        (prog) => updateTask(taskId, { progress: prog })
      );

      setFlowchartState(updated);
      updateFlowchart(updated);
      updateTask(taskId, { status: 'completed', output: updated, progress: 100 });

      logger.info('Flowchart updated', 'FlowchartView', {
        nodes: updated.nodes.length,
        edges: updated.edges.length,
      });

      toast.success('Flowchart updated successfully');
    } catch (error) {
      logger.error('Failed to update flowchart', 'FlowchartView', error);
      updateTask(taskId, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      toast.error(ERROR_MESSAGES.UPDATE_FAILED);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveLayout = useCallback(() => {
    const updatedNodes = nodes.map((node) => {
      const originalNode = flowchartState.nodes.find((n) => n.id === node.id);
      if (originalNode) {
        return {
          ...originalNode,
          position: node.position,
        };
      }
      return originalNode!;
    });

    const updatedFlowchart = { nodes: updatedNodes, edges: flowchartState.edges };
    setFlowchartState(updatedFlowchart);
    updateFlowchart(updatedFlowchart);

    logger.info('Flowchart layout saved', 'FlowchartView');
    toast.success(SUCCESS_MESSAGES.LAYOUT_SAVED);
  }, [nodes, flowchartState, setFlowchartState, updateFlowchart, toast]);

  const handleExport = useCallback(() => {
    try {
      const dataStr = JSON.stringify(flowchartState, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `flowchart-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      logger.info('Flowchart exported', 'FlowchartView');
      toast.success(SUCCESS_MESSAGES.EXPORT_SUCCESS);
    } catch (error) {
      logger.error('Failed to export flowchart', 'FlowchartView', error);
      toast.error('Failed to export flowchart');
    }
  }, [flowchartState, toast]);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const validation = validateJson(text);

        if (!validation.valid) {
          toast.error(validation.error || 'Invalid JSON file');
          logger.warn('Invalid JSON import', 'FlowchartView', { error: validation.error });
          return;
        }

        const imported = validation.data as FlowchartData;

        // Validate structure
        if (!imported.nodes || !imported.edges) {
          toast.error('Invalid flowchart format');
          logger.warn('Invalid flowchart structure', 'FlowchartView');
          return;
        }

        confirmDialog.show({
          title: 'Import Flowchart',
          message: `This will replace your current flowchart with ${imported.nodes.length} nodes and ${imported.edges.length} edges. Are you sure?`,
          confirmText: 'Import',
          cancelText: 'Cancel',
          variant: 'warning',
          onConfirm: () => {
            setFlowchartState(imported);
            updateFlowchart(imported);
            logger.info('Flowchart imported', 'FlowchartView', {
              nodes: imported.nodes.length,
              edges: imported.edges.length,
            });
            toast.success(SUCCESS_MESSAGES.IMPORT_SUCCESS);
          },
        });
      } catch (error) {
        logger.error('Failed to import flowchart', 'FlowchartView', error);
        toast.error('Failed to import flowchart');
      }
    };

    input.click();
  }, [setFlowchartState, updateFlowchart, toast, confirmDialog]);

  const handleUndo = useCallback(() => {
    if (canUndo) {
      undo();
      logger.debug('Undo flowchart change', 'FlowchartView');
    }
  }, [canUndo, undo]);

  const handleRedo = useCallback(() => {
    if (canRedo) {
      redo();
      logger.debug('Redo flowchart change', 'FlowchartView');
    }
  }, [canRedo, redo]);

  // Keyboard shortcuts
  useKeyboardShortcuts(
    {
      [SHORTCUTS.UNDO]: handleUndo,
      [SHORTCUTS.REDO]: handleRedo,
      [SHORTCUTS.EXPORT]: handleExport,
      [SHORTCUTS.IMPORT]: handleImport,
      [SHORTCUTS.SEARCH]: () => setShowSearch((prev) => !prev),
      [SHORTCUTS.SAVE]: handleSaveLayout,
    },
    { enabled: true, preventDefault: true }
  );

  const getNodeColor = (type: string) => {
    return COLORS.NODES[type.toUpperCase() as keyof typeof COLORS.NODES] || COLORS.NODES.DEFAULT;
  };

  return (
    <>
      <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Network className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-800">Flowchart</h2>
            <span className="text-sm text-gray-500">
              {flowchartState.nodes.length} nodes · {flowchartState.edges.length} connections
              {searchQuery && ` · ${filteredNodes.length} filtered`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isUpdating && (
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating...</span>
              </div>
            )}

            <button
              onClick={() => setShowSearch(!showSearch)}
              className={`p-2 rounded-lg transition-colors ${
                showSearch ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-600'
              }`}
              title={`Search (${SHORTCUTS.SEARCH.replace('mod', '⌘/Ctrl')})`}
              aria-label="Toggle search"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={handleUndo}
              disabled={!canUndo}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-40"
              title={`Undo (${SHORTCUTS.UNDO.replace('mod', '⌘/Ctrl')})`}
              aria-label="Undo last change"
            >
              <Undo2 className="w-5 h-5 text-gray-600" />
            </button>

            <button
              onClick={handleRedo}
              disabled={!canRedo}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-40"
              title={`Redo (${SHORTCUTS.REDO.replace('mod', '⌘/Ctrl')})`}
              aria-label="Redo last change"
            >
              <Redo2 className="w-5 h-5 text-gray-600" />
            </button>

            <div className="h-6 w-px bg-gray-300" />

            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors"
              title={`Export (${SHORTCUTS.EXPORT.replace('mod', '⌘/Ctrl')})`}
              aria-label="Export flowchart"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm">Export</span>
            </button>

            <button
              onClick={handleImport}
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors"
              title={`Import (${SHORTCUTS.IMPORT.replace('mod', '⌘/Ctrl')})`}
              aria-label="Import flowchart"
            >
              <Upload className="w-4 h-4" />
              <span className="text-sm">Import</span>
            </button>

            <button
              onClick={handleSaveLayout}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              title={`Save Layout (${SHORTCUTS.SAVE.replace('mod', '⌘/Ctrl')})`}
              aria-label="Save current layout"
            >
              <Save className="w-4 h-4" />
              Save Layout
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {showSearch && (
          <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search nodes by label, description, or type..."
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
                aria-label="Search flowchart nodes"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded"
              style={{ background: getNodeColor('character') }}
            />
            <span className="text-gray-600">Character</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded" style={{ background: getNodeColor('moment') }} />
            <span className="text-gray-600">Moment</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded"
              style={{ background: getNodeColor('relationship') }}
            />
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
        <div className="flex-1">
          {flowchartState.nodes.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-400">
              <div className="text-center">
                <Network className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No flowchart yet</p>
                <p className="text-sm mt-1">Generate one from your story</p>
              </div>
            </div>
          ) : (
            <ReactFlow
              nodes={searchQuery ? filteredNodes : nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              minZoom={REACT_FLOW.MIN_ZOOM}
              maxZoom={REACT_FLOW.MAX_ZOOM}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={REACT_FLOW.BACKGROUND_GAP}
                size={REACT_FLOW.BACKGROUND_SIZE}
                color="#e5e7eb"
              />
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

      {/* Confirmation Dialog */}
      <ConfirmDialog {...confirmDialog.props} />
    </>
  );
}

function getEdgeColor(type: string): string {
  return COLORS.EDGES[type.toUpperCase() as keyof typeof COLORS.EDGES] || COLORS.EDGES.DEFAULT;
}
