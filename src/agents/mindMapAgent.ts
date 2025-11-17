/**
 * @fileoverview Mind Map Agent for analyzing stories and generating flowcharts
 * This agent uses AI to extract narrative elements and relationships from stories
 * and convert them into visual flowchart representations.
 */

import { aiService } from '../services/aiService';
import { ragService } from '../services/ragService';
import type { AIConfig, FlowchartData, StoryNode, StoryEdge } from '../types';

/**
 * System prompt that defines the AI's role and output format for flowchart generation
 */
const SYSTEM_PROMPT = `You are a Mind Map Agent specialized in analyzing stories and creating detailed flowcharts.

Your task is to extract and organize story elements into a structured flowchart with nodes and edges.

Node Types:
- moment: Key story events or plot points
- character: People or entities in the story
- relationship: Connections between characters
- backstory: Historical information or context
- conflict: Problems, challenges, or obstacles
- theme: Underlying themes or messages

Edge Types:
- love: Romantic relationship
- hate: Antagonistic relationship
- friendship: Platonic bond
- rivalry: Competition or conflict
- causes: One event causes another
- leads_to: Sequential connection
- part_of: Hierarchical relationship

Always respond with valid JSON in this format:
{
  "nodes": [
    {"id": "unique-id", "type": "character", "label": "Character Name", "description": "Brief description"}
  ],
  "edges": [
    {"id": "edge-id", "source": "node-id-1", "target": "node-id-2", "type": "love", "label": "falls in love with"}
  ]
}`;

/**
 * Agent responsible for generating and updating story flowcharts using AI
 * Handles both short stories (processed directly) and long stories (using RAG)
 */
class MindMapAgent {
  /**
   * Generates an initial flowchart from a story
   * For short stories (<= 3 chunks), processes directly
   * For longer stories, uses RAG to process in batches and merges results
   *
   * @param story - The story text to analyze
   * @param config - AI provider configuration
   * @param onProgress - Optional callback for progress updates (0-100)
   * @returns Promise resolving to the generated flowchart data
   */
  async generateFlowchart(
    story: string,
    config: AIConfig,
    onProgress?: (progress: number) => void
  ): Promise<FlowchartData> {
    onProgress?.(10);

    // Chunk the story if it's long
    const chunks = ragService.chunkStory(story, 2000, 200);
    onProgress?.(20);

    // If story is short, process directly
    if (chunks.length <= 3) {
      const response = await aiService.sendMessage(
        config,
        [
          {
            role: 'user',
            content: `Analyze this story and create a comprehensive flowchart:\n\n${story}`,
          },
        ],
        SYSTEM_PROMPT
      );

      onProgress?.(100);
      return this.parseFlowchartResponse(response.content);
    }

    // For longer stories, process in batches and merge
    const flowcharts: FlowchartData[] = [];

    for (let i = 0; i < chunks.length; i += 3) {
      const batch = chunks.slice(i, i + 3);
      const context = ragService.createContextWindow(batch);

      const response = await aiService.sendMessage(
        config,
        [
          {
            role: 'user',
            content: `Analyze this part of the story and extract story elements:\n\n${context}`,
          },
        ],
        SYSTEM_PROMPT
      );

      flowcharts.push(this.parseFlowchartResponse(response.content));
      onProgress?.(20 + ((i / chunks.length) * 70));
    }

    onProgress?.(90);
    const merged = this.mergeFlowcharts(flowcharts);
    onProgress?.(100);

    return merged;
  }

  /**
   * Updates an existing flowchart based on user changes
   * Uses AI to determine cascading effects of changes and maintain consistency
   *
   * @param currentFlowchart - The current state of the flowchart
   * @param change - Description of the change made by the user
   * @param _story - The original story (currently unused but available for context)
   * @param config - AI provider configuration
   * @param onProgress - Optional callback for progress updates (0-100)
   * @returns Promise resolving to the updated flowchart with cascading changes applied
   */
  async updateFlowchart(
    currentFlowchart: FlowchartData,
    change: {
      type: 'edge-update' | 'node-update' | 'edge-delete' | 'node-delete';
      data: any;
    },
    _story: string,
    config: AIConfig,
    onProgress?: (progress: number) => void
  ): Promise<FlowchartData> {
    onProgress?.(10);

    const changeDescription = this.describeChange(change, currentFlowchart);

    const prompt = `Current flowchart state:
${JSON.stringify(currentFlowchart, null, 2)}

User made this change: ${changeDescription}

Analyze the cascading effects of this change and update the flowchart accordingly.
For example:
- If character A's love interest changed from B to C, update B's relationships
- If a key moment was removed, adjust dependent events
- Maintain consistency and logical story flow

Return the COMPLETE updated flowchart with all cascading changes applied.`;

    const response = await aiService.sendMessage(
      config,
      [{ role: 'user', content: prompt }],
      SYSTEM_PROMPT
    );

    onProgress?.(100);
    return this.parseFlowchartResponse(response.content);
  }

  /**
   * Parse AI response into flowchart data
   */
  private parseFlowchartResponse(response: string): FlowchartData {
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = response.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/) || [null, response];
      const jsonStr = jsonMatch[1] || response;
      const data = JSON.parse(jsonStr.trim());

      // Validate and add positions
      const nodes: StoryNode[] = (data.nodes || []).map((node: any, idx: number) => ({
        id: node.id || `node-${idx}`,
        type: node.type || 'moment',
        label: node.label || 'Untitled',
        description: node.description || '',
        position: node.position || this.calculatePosition(idx, data.nodes.length),
        collapsed: node.collapsed || false,
        metadata: node.metadata || {},
      }));

      const edges: StoryEdge[] = (data.edges || []).map((edge: any, idx: number) => ({
        id: edge.id || `edge-${idx}`,
        source: edge.source,
        target: edge.target,
        type: edge.type || 'leads_to',
        label: edge.label,
      }));

      return { nodes, edges };
    } catch (error) {
      console.error('Failed to parse flowchart response:', error);
      return { nodes: [], edges: [] };
    }
  }

  /**
   * Calculate node position for layout
   */
  private calculatePosition(index: number, total: number): { x: number; y: number } {
    const cols = Math.ceil(Math.sqrt(total));
    const row = Math.floor(index / cols);
    const col = index % cols;

    return {
      x: col * 300 + 100,
      y: row * 200 + 100,
    };
  }

  /**
   * Merge multiple flowcharts into one
   */
  private mergeFlowcharts(flowcharts: FlowchartData[]): FlowchartData {
    const nodeMap = new Map<string, StoryNode>();
    const edgeMap = new Map<string, StoryEdge>();

    for (const flowchart of flowcharts) {
      for (const node of flowchart.nodes) {
        // Merge nodes with same label
        const existing = Array.from(nodeMap.values()).find(
          (n) => n.label.toLowerCase() === node.label.toLowerCase() && n.type === node.type
        );

        if (existing) {
          // Merge metadata
          existing.metadata = { ...existing.metadata, ...node.metadata };
        } else {
          nodeMap.set(node.id, node);
        }
      }

      for (const edge of flowchart.edges) {
        edgeMap.set(edge.id, edge);
      }
    }

    // Recalculate positions
    const nodes = Array.from(nodeMap.values()).map((node, idx) => ({
      ...node,
      position: this.calculatePosition(idx, nodeMap.size),
    }));

    return {
      nodes,
      edges: Array.from(edgeMap.values()),
    };
  }

  /**
   * Describe a change in natural language
   */
  private describeChange(change: any, flowchart: FlowchartData): string {
    switch (change.type) {
      case 'edge-update':
        const edge = change.data as StoryEdge;
        const sourceNode = flowchart.nodes.find((n) => n.id === edge.source);
        const targetNode = flowchart.nodes.find((n) => n.id === edge.target);
        return `Changed ${edge.type} relationship from "${sourceNode?.label}" to "${targetNode?.label}"`;

      case 'node-update':
        const node = change.data as StoryNode;
        return `Updated ${node.type} node: "${node.label}"`;

      case 'edge-delete':
        return `Deleted edge: ${change.data.id}`;

      case 'node-delete':
        return `Deleted node: ${change.data.id}`;

      default:
        return 'Unknown change';
    }
  }
}

export const mindMapAgent = new MindMapAgent();
