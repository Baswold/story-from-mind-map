import { useEffect, useState } from 'react';
import { useAppStore } from './stores/appStore';
import { StoryEditor } from './components/StoryEditor';
import { FlowchartView } from './components/FlowchartView';
import { Settings } from './components/Settings';
import { WelcomeScreen } from './components/WelcomeScreen';
import { FileText, Network, Settings as SettingsIcon, Columns2, Sparkles } from 'lucide-react';

function App() {
  const { activeTab, setActiveTab, isSplitView, toggleSplitView, storyText } = useAppStore();
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    // Show welcome screen on first visit
    if (!storyText && !localStorage.getItem('welcomed')) {
      setShowWelcome(true);
      localStorage.setItem('welcomed', 'true');
    }
  }, [storyText]);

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

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50">
      {/* Welcome Screen */}
      {showWelcome && <WelcomeScreen onClose={() => setShowWelcome(false)} />}

      {/* Header */}
      <header className="relative bg-white/80 backdrop-blur-lg border-b border-purple-100/50 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 via-purple-900 to-gray-900 bg-clip-text text-transparent">
                Story Flowchart
              </h1>
              <p className="text-xs text-gray-600">
                AI-powered narrative visualization
              </p>
            </div>
          </div>
          <button
            onClick={toggleSplitView}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-purple-200 text-gray-700 rounded-xl hover:bg-purple-50 hover:border-purple-300 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <Columns2 className="w-4 h-4" />
            <span className="hidden md:inline text-sm font-medium">
              {isSplitView ? 'Tab View' : 'Split View'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {isSplitView ? (
          // Split View Layout
          <div className="h-full flex gap-6 p-6">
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
            <div className="bg-white/80 backdrop-blur-lg border-b border-purple-100/50 px-6">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('story')}
                  className={`flex items-center gap-2 px-5 py-3.5 font-medium transition-all relative ${
                    activeTab === 'story'
                      ? 'text-purple-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span className="text-sm">Story</span>
                  {activeTab === 'story' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('flowchart')}
                  className={`flex items-center gap-2 px-5 py-3.5 font-medium transition-all relative ${
                    activeTab === 'flowchart'
                      ? 'text-purple-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Network className="w-4 h-4" />
                  <span className="text-sm">Flowchart</span>
                  {activeTab === 'flowchart' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`flex items-center gap-2 px-5 py-3.5 font-medium transition-all relative ${
                    activeTab === 'settings'
                      ? 'text-purple-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <SettingsIcon className="w-4 h-4" />
                  <span className="text-sm">Settings</span>
                  {activeTab === 'settings' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full" />
                  )}
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden p-6">
              {activeTab === 'story' && <StoryEditor />}
              {activeTab === 'flowchart' && <FlowchartView />}
              {activeTab === 'settings' && <Settings />}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
