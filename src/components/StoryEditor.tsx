import { useState } from 'react';
import { useAppStore } from '../stores/appStore';
import { mindMapAgent } from '../agents/mindMapAgent';
import { writerAgent } from '../agents/writerAgent';
import { FileText, Wand2, Loader2, Download, Copy, Check } from 'lucide-react';

export function StoryEditor() {
  const {
    storyText,
    setStoryText,
    setFlowchart,
    flowchart,
    settings,
    addTask,
    updateTask,
  } = useAppStore();

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerateFlowchart = async () => {
    if (!storyText.trim()) {
      alert('Please enter a story first');
      return;
    }

    if (!settings.mindMapAgent.apiKey) {
      alert('Please configure Mind Map Agent API key in Settings');
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setProgressMessage('Analyzing story...');

    const taskId = `generate-${Date.now()}`;
    addTask({
      id: taskId,
      type: 'generate-flowchart',
      status: 'running',
      input: { story: storyText },
      progress: 0,
    });

    try {
      const newFlowchart = await mindMapAgent.generateFlowchart(
        storyText,
        settings.mindMapAgent,
        (prog) => {
          setProgress(prog);
          updateTask(taskId, { progress: prog });
        }
      );

      setFlowchart(newFlowchart);
      updateTask(taskId, { status: 'completed', output: newFlowchart, progress: 100 });
      setProgressMessage('Flowchart generated successfully!');

      // Switch to flowchart view
      useAppStore.getState().setActiveTab('flowchart');
    } catch (error) {
      console.error('Failed to generate flowchart:', error);
      updateTask(taskId, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      alert('Failed to generate flowchart. Please check your API key and try again.');
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        setProgress(0);
        setProgressMessage('');
      }, 2000);
    }
  };

  const handleRewriteStory = async () => {
    if (!storyText.trim()) {
      alert('Please enter an original story first');
      return;
    }

    if (flowchart.nodes.length === 0) {
      alert('Please generate a flowchart first');
      return;
    }

    if (!settings.writerAgent.apiKey) {
      alert('Please configure Writer Agent API key in Settings');
      return;
    }

    setIsRewriting(true);
    setProgress(0);
    setProgressMessage('Preparing to rewrite...');

    const taskId = `rewrite-${Date.now()}`;
    addTask({
      id: taskId,
      type: 'rewrite-story',
      status: 'running',
      input: { story: storyText, flowchart },
      progress: 0,
    });

    try {
      const rewritten = await writerAgent.rewriteStory(
        storyText,
        flowchart,
        settings.writerAgent,
        (prog, section) => {
          setProgress(prog);
          setProgressMessage(section || 'Rewriting...');
          updateTask(taskId, { progress: prog });
        }
      );

      setStoryText(rewritten);
      updateTask(taskId, { status: 'completed', output: rewritten, progress: 100 });
      setProgressMessage('Story rewritten successfully!');
    } catch (error) {
      console.error('Failed to rewrite story:', error);
      updateTask(taskId, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      alert('Failed to rewrite story. Please check your API key and try again.');
    } finally {
      setIsRewriting(false);
      setTimeout(() => {
        setProgress(0);
        setProgressMessage('');
      }, 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([storyText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'story.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(storyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = storyText.trim().split(/\s+/).filter((w) => w.length > 0).length;
  const charCount = storyText.length;

  return (
    <div className="h-full flex flex-col bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-purple-100/50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-purple-100/50 bg-gradient-to-r from-white to-purple-50/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-500 rounded-lg shadow-md">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Story</h2>
            <p className="text-xs text-gray-500">
              {wordCount} words · {charCount} characters
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            disabled={!storyText.trim()}
            className="p-2 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-30 group"
            title="Copy to clipboard"
          >
            {copied ? (
              <Check className="w-5 h-5 text-green-600" />
            ) : (
              <Copy className="w-5 h-5 text-gray-600 group-hover:text-purple-600" />
            )}
          </button>
          <button
            onClick={handleDownload}
            disabled={!storyText.trim()}
            className="p-2 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-30 group"
            title="Download story"
          >
            <Download className="w-5 h-5 text-gray-600 group-hover:text-purple-600" />
          </button>
          <button
            onClick={handleGenerateFlowchart}
            disabled={isGenerating || !storyText.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            <span className="text-sm font-medium">
              {isGenerating ? 'Generating...' : 'Generate Flowchart'}
            </span>
          </button>
          <button
            onClick={handleRewriteStory}
            disabled={isRewriting || !storyText.trim() || flowchart.nodes.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white rounded-xl hover:from-fuchsia-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
          >
            {isRewriting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            <span className="text-sm font-medium">
              {isRewriting ? 'Rewriting...' : 'Rewrite Story'}
            </span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {(isGenerating || isRewriting) && (
        <div className="px-6 py-3 bg-gradient-to-r from-violet-50 to-purple-50 border-b border-purple-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-purple-700 font-medium">{progressMessage}</span>
            <span className="text-sm font-semibold text-purple-700">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-purple-200/50 rounded-full h-2 overflow-hidden">
            <div
              className="h-2 rounded-full transition-all duration-300 bg-gradient-to-r from-violet-500 to-fuchsia-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Text Editor */}
      <textarea
        value={storyText}
        onChange={(e) => setStoryText(e.target.value)}
        placeholder="Paste your story here... It can be as long as you need. ✨"
        className="flex-1 w-full px-6 py-4 resize-none focus:outline-none text-gray-800 leading-relaxed font-serif bg-transparent placeholder:text-gray-400"
        style={{ fontSize: '16px', lineHeight: '1.8' }}
      />
    </div>
  );
}
