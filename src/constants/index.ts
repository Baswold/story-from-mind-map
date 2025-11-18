/**
 * Application-wide constants
 * Centralizes magic numbers and configuration values
 */

// Layout and UI Constants
export const LAYOUT = {
  SPLIT_VIEW_BREAKPOINT: 1024, // pixels
  NODE_SPACING: {
    HORIZONTAL: 300,
    VERTICAL: 200,
  },
  NODE_SIZE: {
    MIN_WIDTH: 180,
    MAX_WIDTH: 250,
  },
  POSITION_OFFSET: 100,
} as const;

// Story Processing Constants
export const STORY = {
  CHUNK_SIZE: 2000, // characters
  CHUNK_OVERLAP: 200, // characters
  MAX_CHUNKS_DIRECT_PROCESS: 3, // process directly without batching
  BATCH_SIZE: 3, // chunks per batch
  MAX_SECTIONS: 10, // maximum sections for rewriting
  SUMMARY_LENGTH: 1000, // characters
  STYLE_SAMPLE_LENGTH: 1000, // characters for style analysis
  PREVIOUS_SECTION_CONTEXT: 500, // characters from previous section
} as const;

// AI Configuration Constants
export const AI = {
  MAX_TOKENS: 8096,
  EMBEDDING_DIMENSIONS: 128,
  RAG_TOP_K: 5, // number of relevant chunks to retrieve
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // milliseconds
} as const;

// Progress Tracking Constants
export const PROGRESS = {
  FLOWCHART_INIT: 10,
  FLOWCHART_CHUNKED: 20,
  FLOWCHART_BATCH_START: 20,
  FLOWCHART_BATCH_WEIGHT: 70,
  FLOWCHART_MERGE: 90,
  FLOWCHART_COMPLETE: 100,

  REWRITE_INIT: 10,
  REWRITE_STYLE: 20,
  REWRITE_OUTLINE: 30,
  REWRITE_SECTIONS_START: 30,
  REWRITE_SECTIONS_WEIGHT: 60,
  REWRITE_MERGE: 95,
  REWRITE_COMPLETE: 100,

  UPDATE_INIT: 10,
  UPDATE_COMPLETE: 100,
} as const;

// Timeout Constants
export const TIMEOUT = {
  PROGRESS_RESET: 2000, // milliseconds
  AUTOSAVE_DELAY: 3000, // milliseconds
  DEBOUNCE_INPUT: 500, // milliseconds
  TOAST_DURATION: 3000, // milliseconds
  ERROR_TOAST_DURATION: 5000, // milliseconds
} as const;

// Edge and Node Type Constants
export const NODE_TYPES = {
  MOMENT: 'moment',
  CHARACTER: 'character',
  RELATIONSHIP: 'relationship',
  BACKSTORY: 'backstory',
  CONFLICT: 'conflict',
  THEME: 'theme',
} as const;

export const EDGE_TYPES = {
  LOVE: 'love',
  HATE: 'hate',
  FRIENDSHIP: 'friendship',
  RIVALRY: 'rivalry',
  CAUSES: 'causes',
  LEADS_TO: 'leads_to',
  PART_OF: 'part_of',
} as const;

// Color Scheme Constants
export const COLORS = {
  NODES: {
    CHARACTER: '#fef3c7',
    MOMENT: '#dbeafe',
    RELATIONSHIP: '#fce7f3',
    BACKSTORY: '#e0e7ff',
    CONFLICT: '#fee2e2',
    THEME: '#d1fae5',
    DEFAULT: '#f3f4f6',
  },
  EDGES: {
    LOVE: '#ec4899',
    HATE: '#ef4444',
    FRIENDSHIP: '#3b82f6',
    RIVALRY: '#f97316',
    CAUSES: '#8b5cf6',
    LEADS_TO: '#9ca3af',
    PART_OF: '#6b7280',
    DEFAULT: '#9ca3af',
  },
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  APP_STATE: 'story-flowchart-storage',
  UNDO_HISTORY: 'story-flowchart-undo-history',
  VERSION_HISTORY: 'story-flowchart-version-history',
} as const;

// Validation Constants
export const VALIDATION = {
  MIN_STORY_LENGTH: 10, // characters
  MAX_STORY_LENGTH: 1000000, // characters (1MB)
  MIN_API_KEY_LENGTH: 10,
  MAX_NODE_LABEL_LENGTH: 100,
  MAX_NODE_DESCRIPTION_LENGTH: 500,
} as const;

// Keyboard Shortcuts
export const SHORTCUTS = {
  SAVE: 'mod+s',
  UNDO: 'mod+z',
  REDO: 'mod+shift+z',
  GENERATE_FLOWCHART: 'mod+g',
  REWRITE_STORY: 'mod+r',
  EXPORT: 'mod+e',
  IMPORT: 'mod+i',
  SEARCH: 'mod+f',
  TOGGLE_VIEW: 'mod+\\',
} as const;

// Undo/Redo Constants
export const UNDO = {
  MAX_HISTORY_SIZE: 50,
  DEBOUNCE_DELAY: 1000, // milliseconds
} as const;

// React Flow Constants
export const REACT_FLOW = {
  MIN_ZOOM: 0.1,
  MAX_ZOOM: 2,
  DEFAULT_EDGE_TYPE: 'smoothstep',
  EDGE_STROKE_WIDTH: 2,
  HANDLE_SIZE: 3,
  BACKGROUND_GAP: 16,
  BACKGROUND_SIZE: 1,
} as const;

// Default Models
export const DEFAULT_MODELS = {
  ANTHROPIC: 'claude-3-5-sonnet-20241022',
  OPENAI: 'gpt-4-turbo-preview',
  OPENROUTER: 'anthropic/claude-3-5-sonnet',
  GOOGLE_AI_STUDIO: 'gemini-pro',
  VERTEX_AI: 'gemini-pro',
  DEEPSEEK: 'deepseek-chat',
  ZHIPU: 'glm-4',
  QWEN: 'qwen-turbo',
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  DEEPSEEK: 'https://api.deepseek.com/v1',
  ZHIPU: 'https://open.bigmodel.cn/api/paas/v4',
  QWEN: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  OPENROUTER: 'https://openrouter.ai/api/v1',
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NO_STORY: 'Please enter a story first',
  NO_API_KEY_MINDMAP: 'Please configure Mind Map Agent API key in Settings',
  NO_API_KEY_WRITER: 'Please configure Writer Agent API key in Settings',
  NO_FLOWCHART: 'Please generate a flowchart first',
  GENERATE_FAILED: 'Failed to generate flowchart. Please check your API key and try again.',
  REWRITE_FAILED: 'Failed to rewrite story. Please check your API key and try again.',
  UPDATE_FAILED: 'Failed to update flowchart.',
  UNSUPPORTED_PROVIDER: 'Unsupported AI provider',
  VERTEX_NO_ENDPOINT: 'Vertex AI endpoint is required',
  INVALID_JSON: 'Failed to parse flowchart response',
  INVALID_STORY_LENGTH: 'Story must be between 10 and 1,000,000 characters',
  INVALID_API_KEY: 'API key must be at least 10 characters',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  FLOWCHART_GENERATED: 'Flowchart generated successfully!',
  STORY_REWRITTEN: 'Story rewritten successfully!',
  SETTINGS_SAVED: 'Settings saved successfully!',
  LAYOUT_SAVED: 'Layout saved successfully!',
  EXPORT_SUCCESS: 'Flowchart exported successfully!',
  IMPORT_SUCCESS: 'Flowchart imported successfully!',
  AUTOSAVE_SUCCESS: 'Story autosaved',
} as const;

// Icons for node types (emoji)
export const NODE_ICONS = {
  CHARACTER: '👤',
  MOMENT: '⭐',
  RELATIONSHIP: '💫',
  BACKSTORY: '📖',
  CONFLICT: '⚔️',
  THEME: '💡',
  DEFAULT: '📍',
} as const;
