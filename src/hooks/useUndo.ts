import { useState, useCallback, useRef } from 'react';
import { UNDO } from '../constants';

export interface UndoState<T> {
  /** Current state value */
  present: T;
  /** Array of past states */
  past: T[];
  /** Array of future states (for redo) */
  future: T[];
}

export interface UseUndoReturn<T> {
  /** Current state */
  state: T;
  /** Update the state */
  setState: (newState: T | ((prev: T) => T)) => void;
  /** Undo to previous state */
  undo: () => void;
  /** Redo to next state */
  redo: () => void;
  /** Check if undo is available */
  canUndo: boolean;
  /** Check if redo is available */
  canRedo: boolean;
  /** Clear all history */
  clearHistory: () => void;
  /** Reset to initial state */
  reset: (newState: T) => void;
}

/**
 * Hook for managing undo/redo functionality
 *
 * @param initialState - Initial state value
 * @param maxHistorySize - Maximum number of history items to keep
 * @returns Object with state management functions
 *
 * @example
 * const { state, setState, undo, redo, canUndo, canRedo } = useUndo({
 *   nodes: [],
 *   edges: [],
 * });
 *
 * // Update state
 * setState({ nodes: [...nodes, newNode], edges });
 *
 * // Undo/Redo
 * if (canUndo) undo();
 * if (canRedo) redo();
 */
export function useUndo<T>(
  initialState: T,
  maxHistorySize: number = UNDO.MAX_HISTORY_SIZE
): UseUndoReturn<T> {
  const [state, setInternalState] = useState<UndoState<T>>({
    present: initialState,
    past: [],
    future: [],
  });

  const setState = useCallback(
    (newState: T | ((prev: T) => T)) => {
      setInternalState((currentState) => {
        const resolvedState = newState instanceof Function ? newState(currentState.present) : newState;

        // Don't add to history if state hasn't changed
        if (JSON.stringify(resolvedState) === JSON.stringify(currentState.present)) {
          return currentState;
        }

        const newPast = [...currentState.past, currentState.present];

        // Trim history if it exceeds max size
        const trimmedPast =
          newPast.length > maxHistorySize ? newPast.slice(newPast.length - maxHistorySize) : newPast;

        return {
          present: resolvedState,
          past: trimmedPast,
          future: [], // Clear future when new state is set
        };
      });
    },
    [maxHistorySize]
  );

  const undo = useCallback(() => {
    setInternalState((currentState) => {
      if (currentState.past.length === 0) {
        return currentState;
      }

      const previous = currentState.past[currentState.past.length - 1];
      const newPast = currentState.past.slice(0, -1);

      return {
        present: previous,
        past: newPast,
        future: [currentState.present, ...currentState.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setInternalState((currentState) => {
      if (currentState.future.length === 0) {
        return currentState;
      }

      const next = currentState.future[0];
      const newFuture = currentState.future.slice(1);

      return {
        present: next,
        past: [...currentState.past, currentState.present],
        future: newFuture,
      };
    });
  }, []);

  const clearHistory = useCallback(() => {
    setInternalState((currentState) => ({
      present: currentState.present,
      past: [],
      future: [],
    }));
  }, []);

  const reset = useCallback((newState: T) => {
    setInternalState({
      present: newState,
      past: [],
      future: [],
    });
  }, []);

  return {
    state: state.present,
    setState,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    clearHistory,
    reset,
  };
}

/**
 * Hook for debounced undo functionality
 * Useful for text inputs where you don't want every keystroke to create a history entry
 *
 * @param initialState - Initial state value
 * @param delay - Debounce delay in milliseconds
 * @param maxHistorySize - Maximum number of history items to keep
 * @returns Object with state management functions
 *
 * @example
 * const { state, setState, undo, redo } = useDebouncedUndo('', 1000);
 */
export function useDebouncedUndo<T>(
  initialState: T,
  delay: number = UNDO.DEBOUNCE_DELAY,
  maxHistorySize: number = UNDO.MAX_HISTORY_SIZE
): UseUndoReturn<T> {
  const [currentState, setCurrentState] = useState<T>(initialState);
  const undoHook = useUndo<T>(initialState, maxHistorySize);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const setState = useCallback(
    (newState: T | ((prev: T) => T)) => {
      const resolvedState = newState instanceof Function ? newState(currentState) : newState;
      setCurrentState(resolvedState);

      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Set new timeout to update undo state
      timeoutRef.current = setTimeout(() => {
        undoHook.setState(resolvedState);
      }, delay);
    },
    [currentState, delay, undoHook]
  );

  const undo = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    undoHook.undo();
    setCurrentState(undoHook.state);
  }, [undoHook]);

  const redo = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    undoHook.redo();
    setCurrentState(undoHook.state);
  }, [undoHook]);

  return {
    state: currentState,
    setState,
    undo,
    redo,
    canUndo: undoHook.canUndo,
    canRedo: undoHook.canRedo,
    clearHistory: undoHook.clearHistory,
    reset: (newState: T) => {
      setCurrentState(newState);
      undoHook.reset(newState);
    },
  };
}
