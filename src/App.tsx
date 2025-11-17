import { useEffect } from 'react';
import { useAppStore } from './stores/appStore';
import { useHistoryStore } from './stores/historyStore';
import { useToast } from './stores/toastStore';
import { useHistoryTracking } from './hooks/useHistoryTracking';
import { useKeyboardShortcuts } from './components/KeyboardShortcuts';
import { StoryEditor } from './components/StoryEditor';
import { FlowchartView } from './components/FlowchartView';
import { Settings } from './components/Settings';
import { ToastContainer } from './components/Toast';
import { FileText, Network, Settings as SettingsIcon, Layout, Columns2, Undo, Redo, Keyboard } from 'lucide-react';

function App() {
  const { activeTab, setActiveTab, isSplitView, toggleSplitView, setStoryText, setFlowchart } = useAppStore();
  const { undo, redo, canUndo, canRedo } = useHistoryStore();
  const toast = useToast();
  const { showShortcuts, setShowShortcuts, ShortcutsModal } = useKeyboardShortcuts();

  // Track changes for undo/redo
  useHistoryTracking();

  useEffect(() => {
    const handleResize = () => {
      const shouldBeSplit = window.innerWidth >= 1024;
      if (shouldBeSplit !== isSplitView) {
        useAppStore.getState().toggleSplitView();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSplitView]);

  // Comprehensive keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input or textarea
      const target = e.target as HTMLElement;
      const isInput = ['INPUT', 'TEXTAREA'].includes(target.tagName);

      // ? - Show keyboard shortcuts (works even in inputs)
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setShowShortcuts(true);
        return;
      }

      // Skip other shortcuts if typing in input
      if (isInput && !e.ctrlKey && !e.metaKey) {
        return;
      }

      // Ctrl+Z or Cmd+Z for undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      // Ctrl+Y or Ctrl+Shift+Z or Cmd+Shift+Z for redo
      else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault();
        handleRedo();
      }
      // Ctrl+B for toggle split view
      else if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        toggleSplitView();
        toast.info('View Changed', isSplitView ? 'Switched to tab view' : 'Switched to split view');
      }
      // Number keys for tab switching (when not in split view)
      else if (!isSplitView && !e.ctrlKey && !e.metaKey) {
        if (e.key === '1') {
          e.preventDefault();
          setActiveTab('story');
        } else if (e.key === '2') {
          e.preventDefault();
          setActiveTab('flowchart');
        } else if (e.key === '3') {
          e.preventDefault();
          setActiveTab('settings');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSplitView, setActiveTab, toggleSplitView, setShowShortcuts, toast]);

  const handleUndo = () => {
    const entry = undo();
    if (entry) {
      setStoryText(entry.storyText);
      setFlowchart(entry.flowchart);
      toast.info('Undo', 'Reverted to previous state');
    }
  };

  const handleRedo = () => {
    const entry = redo();
    if (entry) {
      setStoryText(entry.storyText);
      setFlowchart(entry.flowchart);
      toast.info('Redo', 'Restored next state');
    }
  };

  return (
    <>
      <ToastContainer />
      {ShortcutsModal}
      <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Story Flowchart</h1>
            <p className="text-sm text-gray-600 mt-1">
              Transform your story with AI-powered flowchart editing
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Undo/Redo Buttons */}
            <div className="flex items-center gap-1 mr-2">
              <button
                onClick={handleUndo}
                disabled={!canUndo()}
                className="flex items-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Undo (Ctrl+Z)"
              >
                <Undo className="w-4 h-4" />
                <span className="hidden lg:inline text-sm">Undo</span>
              </button>
              <button
                onClick={handleRedo}
                disabled={!canRedo()}
                className="flex items-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Redo (Ctrl+Y)"
              >
                <Redo className="w-4 h-4" />
                <span className="hidden lg:inline text-sm">Redo</span>
              </button>
            </div>

            <button
              onClick={() => setShowShortcuts(true)}
              className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              title="Keyboard shortcuts (?)"
            >
              <Keyboard className="w-4 h-4" />
              <span className="hidden xl:inline text-sm">Shortcuts</span>
            </button>

            <button
              onClick={toggleSplitView}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {isSplitView ? (
                <>
                  <Layout className="w-4 h-4" />
                  <span className="hidden md:inline">Tab View</span>
                </>
              ) : (
                <>
                  <Columns2 className="w-4 h-4" />
                  <span className="hidden md:inline">Split View</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {isSplitView ? (
          // Split View Layout
          <div className="h-full flex gap-4 p-4">
            <div className="flex-1 min-w-0">
              <StoryEditor />
            </div>
            <div className="flex-1 min-w-0">
              <FlowchartView />
            </div>
          </div>
        ) : (
          // Tabbed Layout
          <div className="h-full flex flex-col">
            {/* Tabs */}
            <div className="bg-white border-b border-gray-200 px-4">
              <div className="flex gap-1">
                <button
                  onClick={() => setActiveTab('story')}
                  className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors relative ${
                    activeTab === 'story'
                      ? 'text-gray-900 border-b-2 border-gray-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Story</span>
                </button>
                <button
                  onClick={() => setActiveTab('flowchart')}
                  className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors relative ${
                    activeTab === 'flowchart'
                      ? 'text-gray-900 border-b-2 border-gray-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Network className="w-4 h-4" />
                  <span>Flowchart</span>
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors relative ${
                    activeTab === 'settings'
                      ? 'text-gray-900 border-b-2 border-gray-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <SettingsIcon className="w-4 h-4" />
                  <span>Settings</span>
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden p-4">
              {activeTab === 'story' && <StoryEditor />}
              {activeTab === 'flowchart' && <FlowchartView />}
              {activeTab === 'settings' && <Settings />}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 px-6 py-3">
        <p className="text-xs text-gray-500 text-center">
          Tip: Paste your story, generate a flowchart, edit connections, then rewrite to see your
          changes reflected in the narrative!
        </p>
      </footer>
    </div>
    </>
  );
}

export default App;
