import { create } from 'zustand';
import type { FlowchartData } from '../types';

interface HistoryEntry {
  storyText: string;
  flowchart: FlowchartData;
  timestamp: number;
}

interface HistoryState {
  history: HistoryEntry[];
  currentIndex: number;
  maxHistory: number;

  // Actions
  pushHistory: (entry: Omit<HistoryEntry, 'timestamp'>) => void;
  undo: () => HistoryEntry | null;
  redo: () => HistoryEntry | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  history: [],
  currentIndex: -1,
  maxHistory: 50, // Keep last 50 states

  pushHistory: (entry) => {
    const { history, currentIndex, maxHistory } = get();

    // Remove any entries after current index (when user made changes after undo)
    const newHistory = history.slice(0, currentIndex + 1);

    // Add new entry
    newHistory.push({
      ...entry,
      timestamp: Date.now(),
    });

    // Trim history if it exceeds max
    const trimmedHistory = newHistory.slice(-maxHistory);

    set({
      history: trimmedHistory,
      currentIndex: trimmedHistory.length - 1,
    });
  },

  undo: () => {
    const { history, currentIndex } = get();

    if (currentIndex <= 0) {
      return null;
    }

    const newIndex = currentIndex - 1;
    set({ currentIndex: newIndex });
    return history[newIndex];
  },

  redo: () => {
    const { history, currentIndex } = get();

    if (currentIndex >= history.length - 1) {
      return null;
    }

    const newIndex = currentIndex + 1;
    set({ currentIndex: newIndex });
    return history[newIndex];
  },

  canUndo: () => {
    const { currentIndex } = get();
    return currentIndex > 0;
  },

  canRedo: () => {
    const { history, currentIndex } = get();
    return currentIndex < history.length - 1;
  },

  clearHistory: () => {
    set({ history: [], currentIndex: -1 });
  },
}));
