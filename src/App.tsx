import { useEffect } from 'react';
import { useAppStore } from './stores/appStore';
import { StoryEditor } from './components/StoryEditor';
import { FlowchartView } from './components/FlowchartView';
import { Settings } from './components/Settings';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './contexts/ToastContext';
import { FileText, Network, Settings as SettingsIcon, Layout, Columns2 } from 'lucide-react';
import { LAYOUT } from './constants';
import { logger } from './services/logger';

function AppContent() {
  const { activeTab, setActiveTab, isSplitView, toggleSplitView } = useAppStore();

  useEffect(() => {
    const handleResize = () => {
      const shouldBeSplit = window.innerWidth >= LAYOUT.SPLIT_VIEW_BREAKPOINT;
      if (shouldBeSplit !== isSplitView) {
        useAppStore.getState().toggleSplitView();
        logger.debug('View mode changed', 'App', { isSplitView: shouldBeSplit });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSplitView]);

  useEffect(() => {
    logger.info('Application started', 'App');
  }, []);

  return (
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
  );
}

/**
 * Main App component wrapped with providers
 */
function App() {
  return (
    <ErrorBoundary
      showDetails={import.meta.env.DEV}
      onError={(error, errorInfo) => {
        logger.error('Application error caught by boundary', 'ErrorBoundary', error);
        logger.debug('Error info', 'ErrorBoundary', { errorInfo });
      }}
    >
      <ToastProvider position="top-right">
        <AppContent />
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
