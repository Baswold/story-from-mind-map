import { useState, useCallback, useEffect } from 'react';
import { useAppStore } from '../stores/appStore';
import { mindMapAgent } from '../agents/mindMapAgent';
import { writerAgent } from '../agents/writerAgent';
import { FileText, Wand2, Loader2, Save, Clock } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcut';
import { useAutosave } from '../hooks/useAutosave';
import { useDebounce } from '../hooks/useDebounce';
import { validateStory } from '../utils/validation';
import { logger } from '../services/logger';
import { ERROR_MESSAGES, SUCCESS_MESSAGES, SHORTCUTS, TIMEOUT } from '../constants';

/**
 * Enhanced Story Editor component with all improvements
 * - Autosave functionality
 * - Keyboard shortcuts
 * - Toast notifications instead of alerts
 * - Input validation
 * - Debounced updates
 * - Comprehensive logging
 */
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
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Debounced story text for autosave
  const debouncedStoryText = useDebounce(storyText, TIMEOUT.DEBOUNCE_INPUT);

  // Character and word count
  const wordCount = storyText.trim().split(/\s+/).filter((w) => w.length > 0).length;
  const charCount = storyText.length;

  // Autosave functionality
  const { isSaving } = useAutosave(debouncedStoryText, {
    delay: TIMEOUT.AUTOSAVE_DELAY,
    onSave: async (text) => {
      if (text.trim().length > 0) {
        logger.debug('Autosaving story', 'StoryEditor', { length: text.length });
        // Story is already saved in Zustand store which persists to localStorage
        // This is just for logging and notification
      }
    },
    onSuccess: () => {
      setLastSaved(new Date());
      logger.debug('Story autosaved', 'StoryEditor');
    },
    onError: (error) => {
      logger.error('Autosave failed', 'StoryEditor', error);
      toast.error('Failed to autosave story');
    },
    enabled: storyText.trim().length > 0,
  });

  const handleGenerateFlowchart = useCallback(async () => {
    logger.info('Generate flowchart requested', 'StoryEditor');

    // Validate story
    const validation = validateStory(storyText);
    if (!validation.valid) {
      toast.error(validation.error || ERROR_MESSAGES.NO_STORY);
      logger.warn('Story validation failed', 'StoryEditor', { error: validation.error });
      return;
    }

    if (!settings.mindMapAgent.apiKey) {
      toast.error(ERROR_MESSAGES.NO_API_KEY_MINDMAP);
      logger.warn('No API key configured for Mind Map Agent', 'StoryEditor');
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
      logger.info('Starting flowchart generation', 'StoryEditor', {
        storyLength: storyText.length,
        wordCount,
      });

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
      setProgressMessage(SUCCESS_MESSAGES.FLOWCHART_GENERATED);

      logger.info('Flowchart generated successfully', 'StoryEditor', {
        nodes: newFlowchart.nodes.length,
        edges: newFlowchart.edges.length,
      });

      toast.success(SUCCESS_MESSAGES.FLOWCHART_GENERATED);

      // Switch to flowchart view after a brief delay
      setTimeout(() => {
        useAppStore.getState().setActiveTab('flowchart');
      }, 500);
    } catch (error) {
      logger.error('Failed to generate flowchart', 'StoryEditor', error);
      updateTask(taskId, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      toast.error(ERROR_MESSAGES.GENERATE_FAILED);
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        setProgress(0);
        setProgressMessage('');
      }, TIMEOUT.PROGRESS_RESET);
    }
  }, [storyText, settings, toast, addTask, updateTask, setFlowchart, wordCount]);

  const handleRewriteStory = useCallback(async () => {
    logger.info('Rewrite story requested', 'StoryEditor');

    // Validate story
    const validation = validateStory(storyText);
    if (!validation.valid) {
      toast.error(validation.error || ERROR_MESSAGES.NO_STORY);
      logger.warn('Story validation failed', 'StoryEditor', { error: validation.error });
      return;
    }

    if (flowchart.nodes.length === 0) {
      toast.error(ERROR_MESSAGES.NO_FLOWCHART);
      logger.warn('No flowchart available for rewrite', 'StoryEditor');
      return;
    }

    if (!settings.writerAgent.apiKey) {
      toast.error(ERROR_MESSAGES.NO_API_KEY_WRITER);
      logger.warn('No API key configured for Writer Agent', 'StoryEditor');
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
      logger.info('Starting story rewrite', 'StoryEditor', {
        originalLength: storyText.length,
        nodes: flowchart.nodes.length,
        edges: flowchart.edges.length,
      });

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
      setProgressMessage(SUCCESS_MESSAGES.STORY_REWRITTEN);

      logger.info('Story rewritten successfully', 'StoryEditor', {
        newLength: rewritten.length,
        originalLength: storyText.length,
      });

      toast.success(SUCCESS_MESSAGES.STORY_REWRITTEN);
    } catch (error) {
      logger.error('Failed to rewrite story', 'StoryEditor', error);
      updateTask(taskId, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      toast.error(ERROR_MESSAGES.REWRITE_FAILED);
    } finally {
      setIsRewriting(false);
      setTimeout(() => {
        setProgress(0);
        setProgressMessage('');
      }, TIMEOUT.PROGRESS_RESET);
    }
  }, [storyText, flowchart, settings, toast, addTask, updateTask, setStoryText]);

  // Keyboard shortcuts
  useKeyboardShortcuts(
    {
      [SHORTCUTS.GENERATE_FLOWCHART]: (e) => {
        e.preventDefault();
        if (!isGenerating && !isRewriting) {
          handleGenerateFlowchart();
        }
      },
      [SHORTCUTS.REWRITE_STORY]: (e) => {
        e.preventDefault();
        if (!isGenerating && !isRewriting) {
          handleRewriteStory();
        }
      },
    },
    { enabled: true, preventDefault: true }
  );

  // Format last saved time
  const formatLastSaved = (): string => {
    if (!lastSaved) return '';
    const now = new Date();
    const diff = Math.floor((now.getTime() - lastSaved.getTime()) / 1000);

    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return lastSaved.toLocaleDateString();
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-800">Story</h2>
          <span className="text-sm text-gray-500">
            {wordCount} words · {charCount} characters
          </span>
          {(isSaving || lastSaved) && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              {isSaving ? (
                <>
                  <Save className="w-4 h-4 animate-pulse" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4" />
                  <span>Saved {formatLastSaved()}</span>
                </>
              )}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleGenerateFlowchart}
            disabled={isGenerating || !storyText.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title={`Generate Flowchart (${SHORTCUTS.GENERATE_FLOWCHART.replace('mod', '⌘/Ctrl')})`}
            aria-label="Generate flowchart from story"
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
            title={`Rewrite Story (${SHORTCUTS.REWRITE_STORY.replace('mod', '⌘/Ctrl')})`}
            aria-label="Rewrite story based on flowchart"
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
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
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
        aria-label="Story text editor"
      />
    </div>
  );
}
