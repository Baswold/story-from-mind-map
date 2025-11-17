import { useEffect, useRef } from 'react';
import { useAppStore } from '../stores/appStore';
import { useHistoryStore } from '../stores/historyStore';

/**
 * Custom hook to track changes and save to history
 * Debounces changes to avoid saving too frequently
 */
export function useHistoryTracking(debounceMs: number = 1000) {
  const { storyText, flowchart } = useAppStore();
  const { pushHistory } = useHistoryStore();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const previousStateRef = useRef({ storyText: '', flowchart: { nodes: [], edges: [] } });

  useEffect(() => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Check if state has actually changed
    const hasChanged =
      storyText !== previousStateRef.current.storyText ||
      JSON.stringify(flowchart) !== JSON.stringify(previousStateRef.current.flowchart);

    if (!hasChanged) {
      return;
    }

    // Debounce history push
    timeoutRef.current = setTimeout(() => {
      pushHistory({ storyText, flowchart });
      previousStateRef.current = { storyText, flowchart };
    }, debounceMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [storyText, flowchart, pushHistory, debounceMs]);

  // Save initial state
  useEffect(() => {
    if (previousStateRef.current.storyText === '' && storyText) {
      pushHistory({ storyText, flowchart });
      previousStateRef.current = { storyText, flowchart };
    }
  }, []);
}
