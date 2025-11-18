import { useState } from 'react';
import { useAppStore } from '../stores/appStore';
import { Settings as SettingsIcon, Save, Eye, EyeOff } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { validateApiKey } from '../utils/validation';
import { logger } from '../services/logger';
import { SUCCESS_MESSAGES } from '../constants';
import type { AIProvider, AIConfig } from '../types';

const AI_PROVIDERS: { value: AIProvider; label: string }[] = [
  { value: 'anthropic', label: 'Anthropic (Claude)' },
  { value: 'openai', label: 'OpenAI (GPT)' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'google-ai-studio', label: 'Google AI Studio (Gemini)' },
  { value: 'vertex-ai', label: 'Vertex AI' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'zhipu', label: 'Zhipu AI (智谱)' },
  { value: 'qwen', label: 'Qwen (通义千问)' },
];

const DEFAULT_MODELS: Record<AIProvider, string> = {
  anthropic: 'claude-3-5-sonnet-20241022',
  openai: 'gpt-4-turbo-preview',
  openrouter: 'anthropic/claude-3-5-sonnet',
  'google-ai-studio': 'gemini-pro',
  'vertex-ai': 'gemini-pro',
  deepseek: 'deepseek-chat',
  zhipu: 'glm-4',
  qwen: 'qwen-turbo',
};

export function Settings() {
  const { settings, setSettings } = useAppStore();
  const toast = useToast();
  const [showWriterKey, setShowWriterKey] = useState(false);
  const [showMindMapKey, setShowMindMapKey] = useState(false);

  const [writerConfig, setWriterConfig] = useState<AIConfig>(settings.writerAgent);
  const [mindMapConfig, setMindMapConfig] = useState<AIConfig>(settings.mindMapAgent);

  const handleSave = () => {
    logger.info('Saving settings', 'Settings');

    // Validate writer API key if provided
    if (writerConfig.apiKey) {
      const writerValidation = validateApiKey(writerConfig.apiKey);
      if (!writerValidation.valid) {
        toast.error(`Writer Agent: ${writerValidation.error}`);
        logger.warn('Writer API key validation failed', 'Settings', {
          error: writerValidation.error,
        });
        return;
      }
    }

    // Validate mind map API key if provided
    if (mindMapConfig.apiKey) {
      const mindMapValidation = validateApiKey(mindMapConfig.apiKey);
      if (!mindMapValidation.valid) {
        toast.error(`Mind Map Agent: ${mindMapValidation.error}`);
        logger.warn('Mind Map API key validation failed', 'Settings', {
          error: mindMapValidation.error,
        });
        return;
      }
    }

    setSettings({
      writerAgent: writerConfig,
      mindMapAgent: mindMapConfig,
    });

    logger.info('Settings saved successfully', 'Settings', {
      writerProvider: writerConfig.provider,
      mindMapProvider: mindMapConfig.provider,
    });

    toast.success(SUCCESS_MESSAGES.SETTINGS_SAVED);
  };

  const updateWriterConfig = (updates: Partial<AIConfig>) => {
    const newConfig = { ...writerConfig, ...updates };
    if (updates.provider) {
      newConfig.model = DEFAULT_MODELS[updates.provider];
    }
    setWriterConfig(newConfig);
  };

  const updateMindMapConfig = (updates: Partial<AIConfig>) => {
    const newConfig = { ...mindMapConfig, ...updates };
    if (updates.provider) {
      newConfig.model = DEFAULT_MODELS[updates.provider];
    }
    setMindMapConfig(newConfig);
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <SettingsIcon className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-800">Settings</h2>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Writer Agent */}
        <div className="space-y-4">
          <h3 className="text-md font-semibold text-gray-800 border-b pb-2">
            Writer Agent Configuration
          </h3>
          <p className="text-sm text-gray-600">
            This agent rewrites your story based on flowchart changes.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AI Provider
              </label>
              <select
                value={writerConfig.provider}
                onChange={(e) =>
                  updateWriterConfig({ provider: e.target.value as AIProvider })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {AI_PROVIDERS.map((provider) => (
                  <option key={provider.value} value={provider.value}>
                    {provider.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                API Key
              </label>
              <div className="relative">
                <input
                  type={showWriterKey ? 'text' : 'password'}
                  value={writerConfig.apiKey}
                  onChange={(e) => updateWriterConfig({ apiKey: e.target.value })}
                  placeholder="Enter your API key"
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowWriterKey(!showWriterKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showWriterKey ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model
              </label>
              <input
                type="text"
                value={writerConfig.model}
                onChange={(e) => updateWriterConfig({ model: e.target.value })}
                placeholder="Model name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {(writerConfig.provider === 'vertex-ai' || writerConfig.provider === 'openrouter') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Endpoint (Optional)
                </label>
                <input
                  type="text"
                  value={writerConfig.endpoint || ''}
                  onChange={(e) => updateWriterConfig({ endpoint: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
          </div>
        </div>

        {/* Mind Map Agent */}
        <div className="space-y-4">
          <h3 className="text-md font-semibold text-gray-800 border-b pb-2">
            Mind Map Agent Configuration
          </h3>
          <p className="text-sm text-gray-600">
            This agent generates and updates your story flowchart.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AI Provider
              </label>
              <select
                value={mindMapConfig.provider}
                onChange={(e) =>
                  updateMindMapConfig({ provider: e.target.value as AIProvider })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {AI_PROVIDERS.map((provider) => (
                  <option key={provider.value} value={provider.value}>
                    {provider.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                API Key
              </label>
              <div className="relative">
                <input
                  type={showMindMapKey ? 'text' : 'password'}
                  value={mindMapConfig.apiKey}
                  onChange={(e) => updateMindMapConfig({ apiKey: e.target.value })}
                  placeholder="Enter your API key"
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowMindMapKey(!showMindMapKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showMindMapKey ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model
              </label>
              <input
                type="text"
                value={mindMapConfig.model}
                onChange={(e) => updateMindMapConfig({ model: e.target.value })}
                placeholder="Model name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {(mindMapConfig.provider === 'vertex-ai' || mindMapConfig.provider === 'openrouter') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Endpoint (Optional)
                </label>
                <input
                  type="text"
                  value={mindMapConfig.endpoint || ''}
                  onChange={(e) => updateMindMapConfig({ endpoint: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">How to get API keys:</h4>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>
              <strong>Anthropic:</strong> Visit{' '}
              <a
                href="https://console.anthropic.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                console.anthropic.com
              </a>
            </li>
            <li>
              <strong>OpenAI:</strong> Visit{' '}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                platform.openai.com
              </a>
            </li>
            <li>
              <strong>OpenRouter:</strong> Visit{' '}
              <a
                href="https://openrouter.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                openrouter.ai
              </a>
            </li>
            <li>
              <strong>Google AI Studio:</strong> Visit{' '}
              <a
                href="https://makersuite.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                makersuite.google.com
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
