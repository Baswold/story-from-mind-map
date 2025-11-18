import { useEffect, useCallback } from 'react';

/**
 * Keyboard modifier key mapping for cross-platform support
 */
const MODIFIERS = {
  mod: navigator.platform.toLowerCase().includes('mac') ? 'metaKey' : 'ctrlKey',
  ctrl: 'ctrlKey',
  shift: 'shiftKey',
  alt: 'altKey',
  meta: 'metaKey',
} as const;

/**
 * Parse a shortcut string like "mod+s" or "ctrl+shift+k"
 */
function parseShortcut(shortcut: string): {
  key: string;
  modifiers: Set<keyof typeof MODIFIERS>;
} {
  const parts = shortcut.toLowerCase().split('+');
  const key = parts[parts.length - 1];
  const modifiers = new Set(parts.slice(0, -1) as (keyof typeof MODIFIERS)[]);

  return { key, modifiers };
}

/**
 * Check if the keyboard event matches the parsed shortcut
 */
function matchesShortcut(
  event: KeyboardEvent,
  parsedShortcut: ReturnType<typeof parseShortcut>
): boolean {
  const { key, modifiers } = parsedShortcut;

  // Check if the key matches
  if (event.key.toLowerCase() !== key) {
    return false;
  }

  // Check if all required modifiers are pressed
  for (const modifier of modifiers) {
    const eventKey = MODIFIERS[modifier];
    if (!event[eventKey as keyof KeyboardEvent]) {
      return false;
    }
  }

  // Check if any extra modifiers are pressed
  const requiredModifiers = new Set(Array.from(modifiers).map((m) => MODIFIERS[m]));
  const pressedModifiers = ['ctrlKey', 'shiftKey', 'altKey', 'metaKey'].filter(
    (m) => event[m as keyof KeyboardEvent]
  );

  return pressedModifiers.every((m) => requiredModifiers.has(m as any));
}

export interface KeyboardShortcutOptions {
  /** Whether the shortcut is enabled */
  enabled?: boolean;
  /** Whether to prevent default browser behavior */
  preventDefault?: boolean;
  /** Whether to stop event propagation */
  stopPropagation?: boolean;
  /** Elements to exclude from triggering (e.g., 'input', 'textarea') */
  excludeElements?: string[];
}

/**
 * Hook for handling keyboard shortcuts
 *
 * @param shortcut - Shortcut string like "mod+s", "ctrl+shift+k", etc.
 * @param callback - Function to call when shortcut is pressed
 * @param options - Additional options
 *
 * @example
 * useKeyboardShortcut('mod+s', () => {
 *   console.log('Save triggered!');
 * }, { preventDefault: true });
 *
 * @example
 * useKeyboardShortcut('ctrl+shift+d', () => {
 *   console.log('Debug mode!');
 * }, { excludeElements: ['input', 'textarea'] });
 */
export function useKeyboardShortcut(
  shortcut: string,
  callback: (event: KeyboardEvent) => void,
  options: KeyboardShortcutOptions = {}
): void {
  const {
    enabled = true,
    preventDefault = true,
    stopPropagation = false,
    excludeElements = [],
  } = options;

  const parsedShortcut = parseShortcut(shortcut);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Check if we should exclude this element
      const target = event.target as HTMLElement;
      const tagName = target.tagName.toLowerCase();
      if (excludeElements.includes(tagName)) {
        return;
      }

      // Check if the shortcut matches
      if (matchesShortcut(event, parsedShortcut)) {
        if (preventDefault) {
          event.preventDefault();
        }
        if (stopPropagation) {
          event.stopPropagation();
        }
        callback(event);
      }
    },
    [enabled, preventDefault, stopPropagation, excludeElements, parsedShortcut, callback]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, handleKeyDown]);
}

/**
 * Hook for handling multiple keyboard shortcuts
 *
 * @param shortcuts - Object mapping shortcuts to callbacks
 * @param options - Options applied to all shortcuts
 *
 * @example
 * useKeyboardShortcuts({
 *   'mod+s': handleSave,
 *   'mod+z': handleUndo,
 *   'mod+shift+z': handleRedo,
 * }, { preventDefault: true });
 */
export function useKeyboardShortcuts(
  shortcuts: Record<string, (event: KeyboardEvent) => void>,
  options: KeyboardShortcutOptions = {}
): void {
  const { enabled = true, preventDefault = true, stopPropagation = false, excludeElements = [] } = options;

  const parsedShortcuts = Object.entries(shortcuts).map(([shortcut, callback]) => ({
    parsed: parseShortcut(shortcut),
    callback,
  }));

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Check if we should exclude this element
      const target = event.target as HTMLElement;
      const tagName = target.tagName.toLowerCase();
      if (excludeElements.includes(tagName)) {
        return;
      }

      // Check each shortcut
      for (const { parsed, callback } of parsedShortcuts) {
        if (matchesShortcut(event, parsed)) {
          if (preventDefault) {
            event.preventDefault();
          }
          if (stopPropagation) {
            event.stopPropagation();
          }
          callback(event);
          break; // Only trigger one shortcut
        }
      }
    },
    [enabled, preventDefault, stopPropagation, excludeElements, parsedShortcuts]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, handleKeyDown]);
}
