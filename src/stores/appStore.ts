import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FlowchartData, AppSettings, AgentTask, StoryChunk } from '../types';

interface AppState {
  // Story state
  storyText: string;
  storyChunks: StoryChunk[];

  // Flowchart state
  flowchart: FlowchartData;

  // Settings
  settings: AppSettings;

  // Agent tasks
  tasks: AgentTask[];

  // UI state
  activeTab: 'story' | 'flowchart' | 'settings';
  isSplitView: boolean;

  // Actions
  setStoryText: (text: string) => void;
  setFlowchart: (flowchart: FlowchartData) => void;
  updateFlowchart: (updates: Partial<FlowchartData>) => void;
  setSettings: (settings: AppSettings) => void;
  setActiveTab: (tab: 'story' | 'flowchart' | 'settings') => void;
  toggleSplitView: () => void;
  addTask: (task: AgentTask) => void;
  updateTask: (id: string, updates: Partial<AgentTask>) => void;
  removeTask: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial state
      storyText: '',
      storyChunks: [],
      flowchart: { nodes: [], edges: [] },
      settings: {
        writerAgent: {
          provider: 'anthropic',
          apiKey: '',
          model: 'claude-3-5-sonnet-20241022',
        },
        mindMapAgent: {
          provider: 'anthropic',
          apiKey: '',
          model: 'claude-3-5-sonnet-20241022',
        },
      },
      tasks: [],
      activeTab: 'story',
      isSplitView: window.innerWidth >= 1024,

      // Actions
      setStoryText: (text) => set({ storyText: text }),

      setFlowchart: (flowchart) => set({ flowchart }),

      updateFlowchart: (updates) =>
        set((state) => ({
          flowchart: {
            nodes: updates.nodes ?? state.flowchart.nodes,
            edges: updates.edges ?? state.flowchart.edges,
          },
        })),

      setSettings: (settings) => set({ settings }),

      setActiveTab: (tab) => set({ activeTab: tab }),

      toggleSplitView: () => set((state) => ({ isSplitView: !state.isSplitView })),

      addTask: (task) =>
        set((state) => ({ tasks: [...state.tasks, task] })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          ),
        })),

      removeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),
    }),
    {
      name: 'story-flowchart-storage',
      partialize: (state) => ({
        storyText: state.storyText,
        flowchart: state.flowchart,
        settings: state.settings,
        isSplitView: state.isSplitView,
      }),
    }
  )
);
