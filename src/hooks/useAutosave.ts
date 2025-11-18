import { useEffect, useRef, useCallback } from 'react';
import { TIMEOUT } from '../constants';

export interface UseAutosaveOptions {
  /** Delay in milliseconds before saving */
  delay?: number;
  /** Callback when save is triggered */
  onSave: (data: any) => void | Promise<void>;
  /** Callback when save succeeds */
  onSuccess?: () => void;
  /** Callback when save fails */
  onError?: (error: Error) => void;
  /** Whether autosave is enabled */
  enabled?: boolean;
}

/**
 * Hook for automatic saving with debouncing
 * Saves data after the specified delay of inactivity
 *
 * @param data - Data to save
 * @param options - Autosave options
 *
 * @example
 * const { triggerSave, isSaving } = useAutosave(storyText, {
 *   delay: 3000,
 *   onSave: async (text) => {
 *     await saveToBackend(text);
 *   },
 *   onSuccess: () => showToast('Saved!'),
 * });
 */
export function useAutosave<T>(
  data: T,
  options: UseAutosaveOptions
): {
  /** Manually trigger a save */
  triggerSave: () => void;
  /** Whether a save is currently in progress */
  isSaving: boolean;
  /** Cancel pending save */
  cancelSave: () => void;
} {
  const { delay = TIMEOUT.AUTOSAVE_DELAY, onSave, onSuccess, onError, enabled = true } = options;

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isSavingRef = useRef(false);
  const lastSavedData = useRef<T>(data);

  const cancelSave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const triggerSave = useCallback(async () => {
    if (isSavingRef.current) return;

    try {
      isSavingRef.current = true;
      await onSave(data);
      lastSavedData.current = data;
      onSuccess?.();
    } catch (error) {
      onError?.(error instanceof Error ? error : new Error('Save failed'));
    } finally {
      isSavingRef.current = false;
    }
  }, [data, onSave, onSuccess, onError]);

  useEffect(() => {
    if (!enabled) {
      cancelSave();
      return;
    }

    // Don't save if data hasn't changed
    if (JSON.stringify(data) === JSON.stringify(lastSavedData.current)) {
      return;
    }

    // Clear existing timeout
    cancelSave();

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      triggerSave();
    }, delay);

    return () => {
      cancelSave();
    };
  }, [data, enabled, delay, triggerSave, cancelSave]);

  return {
    triggerSave,
    isSaving: isSavingRef.current,
    cancelSave,
  };
}
