import { useState } from 'react';
import { X, Keyboard } from 'lucide-react';

interface Shortcut {
  keys: string[];
  description: string;
  category: string;
}

const shortcuts: Shortcut[] = [
  // General
  { keys: ['?'], description: 'Show keyboard shortcuts', category: 'General' },
  { keys: ['Ctrl', 'S'], description: 'Save layout', category: 'General' },
  { keys: ['Ctrl', 'Z'], description: 'Undo', category: 'General' },
  { keys: ['Ctrl', 'Y'], description: 'Redo', category: 'General' },
  { keys: ['Ctrl', 'Shift', 'Z'], description: 'Redo (alternative)', category: 'General' },

  // Navigation
  { keys: ['1'], description: 'Switch to Story tab', category: 'Navigation' },
  { keys: ['2'], description: 'Switch to Flowchart tab', category: 'Navigation' },
  { keys: ['3'], description: 'Switch to Settings tab', category: 'Navigation' },
  { keys: ['Ctrl', 'B'], description: 'Toggle split view', category: 'Navigation' },

  // Actions
  { keys: ['Ctrl', 'G'], description: 'Generate flowchart', category: 'Actions' },
  { keys: ['Ctrl', 'R'], description: 'Rewrite story', category: 'Actions' },
  { keys: ['Ctrl', 'E'], description: 'Export story', category: 'Actions' },
  { keys: ['Ctrl', 'I'], description: 'Import story', category: 'Actions' },

  // Flowchart
  { keys: ['F'], description: 'Fit flowchart to view', category: 'Flowchart' },
  { keys: ['+'], description: 'Zoom in flowchart', category: 'Flowchart' },
  { keys: ['-'], description: 'Zoom out flowchart', category: 'Flowchart' },
];

export function KeyboardShortcutsModal({ onClose }: { onClose: () => void }) {
  const categories = Array.from(new Set(shortcuts.map((s) => s.category)));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-800">Keyboard Shortcuts</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close shortcuts modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {categories.map((category) => (
            <div key={category} className="mb-6 last:mb-0">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">{category}</h3>
              <div className="space-y-2">
                {shortcuts
                  .filter((s) => s.category === category)
                  .map((shortcut, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{shortcut.description}</span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key, keyIdx) => (
                          <span key={keyIdx}>
                            <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-300 rounded">
                              {key}
                            </kbd>
                            {keyIdx < shortcut.keys.length - 1 && (
                              <span className="text-gray-400 mx-1">+</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Press <kbd className="px-1 py-0.5 text-xs bg-gray-200 rounded">?</kbd> anytime to show
            this dialog
          </p>
        </div>
      </div>
    </div>
  );
}

export function useKeyboardShortcuts() {
  const [showShortcuts, setShowShortcuts] = useState(false);

  return {
    showShortcuts,
    setShowShortcuts,
    ShortcutsModal: showShortcuts ? (
      <KeyboardShortcutsModal onClose={() => setShowShortcuts(false)} />
    ) : null,
  };
}
