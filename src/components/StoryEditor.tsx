import { useState, useRef } from 'react';
import { useAppStore } from '../stores/appStore';
import { useToast } from '../stores/toastStore';
import { mindMapAgent } from '../agents/mindMapAgent';
import { writerAgent } from '../agents/writerAgent';
import { exportService } from '../services/exportService';
import { TemplateSelector } from './TemplateSelector';
import type { StoryTemplate } from '../data/storyTemplates';
import { FileText, Wand2, Loader2, Download, Upload, ChevronDown, BookOpen } from 'lucide-react';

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
  const toast = useToast();

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerateFlowchart = async () => {
    if (!storyText.trim()) {
      toast.warning('Please enter a story first', 'The story text area is empty');
      return;
    }

    if (!settings.mindMapAgent.apiKey) {
      toast.error('Configuration Required', 'Please configure Mind Map Agent API key in Settings');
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
      toast.success('Flowchart Generated!', `Created ${newFlowchart.nodes.length} nodes and ${newFlowchart.edges.length} connections`);

      // Switch to flowchart view
      useAppStore.getState().setActiveTab('flowchart');
    } catch (error) {
      console.error('Failed to generate flowchart:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      updateTask(taskId, {
        status: 'failed',
        error: errorMessage,
      });
      toast.error('Failed to Generate Flowchart', errorMessage + ' - Please check your API key and try again');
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
      toast.warning('Original Story Required', 'Please enter an original story first');
      return;
    }

    if (flowchart.nodes.length === 0) {
      toast.warning('Flowchart Required', 'Please generate a flowchart before rewriting');
      return;
    }

    if (!settings.writerAgent.apiKey) {
      toast.error('Configuration Required', 'Please configure Writer Agent API key in Settings');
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
      const wordCount = rewritten.trim().split(/\s+/).length;
      toast.success('Story Rewritten!', `Generated ${wordCount} words based on your flowchart changes`);
    } catch (error) {
      console.error('Failed to rewrite story:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      updateTask(taskId, {
        status: 'failed',
        error: errorMessage,
      });
      toast.error('Failed to Rewrite Story', errorMessage + ' - Please check your API key and try again');
    } finally {
      setIsRewriting(false);
      setTimeout(() => {
        setProgress(0);
        setProgressMessage('');
      }, 2000);
    }
  };

  const handleExportText = () => {
    exportService.exportStoryAsText(storyText);
    toast.success('Story Exported!', 'Your story has been downloaded as a text file');
    setShowExportMenu(false);
  };

  const handleExportMarkdown = () => {
    exportService.exportStoryAsMarkdown(storyText, 'My Story');
    toast.success('Story Exported!', 'Your story has been downloaded as a markdown file');
    setShowExportMenu(false);
  };

  const handleImportStory = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await exportService.importStoryFromFile(file);
      setStoryText(content);
      toast.success('Story Imported!', `Loaded ${file.name} successfully`);
    } catch (error) {
      toast.error('Import Failed', error instanceof Error ? error.message : 'Unknown error');
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTemplateSelect = (template: StoryTemplate) => {
    if (storyText.trim() && !confirm('This will replace your current story. Continue?')) {
      return;
    }

    setStoryText(template.content);
    setShowTemplates(false);
    toast.success('Template Loaded!', `"${template.title}" has been loaded`);
  };

  const wordCount = storyText.trim().split(/\s+/).filter((w) => w.length > 0).length;
  const charCount = storyText.length;

  return (
    <>
      {showTemplates && (
        <TemplateSelector onSelect={handleTemplateSelect} onClose={() => setShowTemplates(false)} />
      )}
      <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-800">Story</h2>
          <span className="text-sm text-gray-500">
            {wordCount} words · {charCount} characters
          </span>
        </div>
        <div className="flex gap-2">
          {/* Templates Button */}
          <button
            onClick={() => setShowTemplates(true)}
            className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            title="Load story template"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Import Button */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md"
            onChange={handleImportStory}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            title="Import story from file"
          >
            <Upload className="w-4 h-4" />
          </button>

          {/* Export Button */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={!storyText.trim()}
              className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Export story"
            >
              <Download className="w-4 h-4" />
              <ChevronDown className="w-3 h-3" />
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                <button
                  onClick={handleExportText}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm rounded-t-lg"
                >
                  Export as Text
                </button>
                <button
                  onClick={handleExportMarkdown}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm rounded-b-lg"
                >
                  Export as Markdown
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleGenerateFlowchart}
            disabled={isGenerating || !storyText.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            {isGenerating ? 'Generating...' : 'Generate Flowchart'}
          </button>
          <button
            onClick={handleRewriteStory}
            disabled={isRewriting || !storyText.trim() || flowchart.nodes.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isRewriting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            {isRewriting ? 'Rewriting...' : 'Rewrite Story'}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {(isGenerating || isRewriting) && (
        <div className="px-6 py-3 bg-blue-50 border-b border-blue-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-blue-700">{progressMessage}</span>
            <span className="text-sm font-medium text-blue-700">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Text Editor */}
      <textarea
        value={storyText}
        onChange={(e) => setStoryText(e.target.value)}
        placeholder="Paste your story here... It can be as long as you need."
        className="flex-1 w-full px-6 py-4 resize-none focus:outline-none text-gray-800 leading-relaxed font-serif"
        style={{ fontSize: '16px', lineHeight: '1.8' }}
      />
    </div>
    </>
  );
}
