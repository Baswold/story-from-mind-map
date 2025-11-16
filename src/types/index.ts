export interface StoryNode {
  id: string;
  type: 'moment' | 'character' | 'relationship' | 'backstory' | 'conflict' | 'theme';
  label: string;
  description: string;
  position: { x: number; y: number };
  collapsed?: boolean;
  metadata?: Record<string, any>;
}

export interface StoryEdge {
  id: string;
  source: string;
  target: string;
  type: 'love' | 'hate' | 'friendship' | 'rivalry' | 'causes' | 'leads_to' | 'part_of';
  label?: string;
}

export interface FlowchartData {
  nodes: StoryNode[];
  edges: StoryEdge[];
}

export type AIProvider =
  | 'anthropic'
  | 'openai'
  | 'openrouter'
  | 'vertex-ai'
  | 'google-ai-studio'
  | 'deepseek'
  | 'zhipu'
  | 'qwen';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model?: string;
  endpoint?: string;
}

export interface AppSettings {
  writerAgent: AIConfig;
  mindMapAgent: AIConfig;
}

export interface StoryChunk {
  id: string;
  content: string;
  embedding?: number[];
  metadata: {
    chapterNumber?: number;
    paragraphNumber?: number;
    characters?: string[];
  };
}

export interface AgentTask {
  id: string;
  type: 'generate-flowchart' | 'update-flowchart' | 'rewrite-story';
  status: 'pending' | 'running' | 'completed' | 'failed';
  input: any;
  output?: any;
  error?: string;
  progress?: number;
}
