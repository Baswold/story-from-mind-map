import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import type { AIConfig } from '../types';

/**
 * Represents a message in an AI conversation
 */
export interface AIMessage {
  /** The role of the message sender */
  role: 'user' | 'assistant' | 'system';
  /** The content of the message */
  content: string;
}

/**
 * Represents a response from an AI provider
 */
export interface AIResponse {
  /** The AI-generated content */
  content: string;
  /** Token usage statistics if available */
  usage?: {
    /** Number of input tokens consumed */
    inputTokens: number;
    /** Number of output tokens generated */
    outputTokens: number;
  };
}

/**
 * Service for interacting with various AI providers
 * Supports Anthropic, OpenAI, OpenRouter, Google AI, Vertex AI, and Chinese models
 */
class AIService {
  /**
   * Sends a message to an AI provider and gets a response
   * @param config - The AI provider configuration (API key, model, etc.)
   * @param messages - Array of conversation messages
   * @param systemPrompt - Optional system prompt to guide the AI's behavior
   * @returns Promise resolving to the AI's response
   * @throws Error if the provider is unsupported or if the API call fails
   */
  async sendMessage(
    config: AIConfig,
    messages: AIMessage[],
    systemPrompt?: string
  ): Promise<AIResponse> {
    switch (config.provider) {
      case 'anthropic':
        return this.sendAnthropicMessage(config, messages, systemPrompt);
      case 'openai':
        return this.sendOpenAIMessage(config, messages, systemPrompt);
      case 'openrouter':
        return this.sendOpenRouterMessage(config, messages, systemPrompt);
      case 'google-ai-studio':
        return this.sendGoogleAIMessage(config, messages, systemPrompt);
      case 'vertex-ai':
        return this.sendVertexAIMessage(config, messages, systemPrompt);
      case 'deepseek':
      case 'zhipu':
      case 'qwen':
        return this.sendChineseModelMessage(config, messages, systemPrompt);
      default:
        throw new Error(`Unsupported AI provider: ${config.provider}`);
    }
  }

  private async sendAnthropicMessage(
    config: AIConfig,
    messages: AIMessage[],
    systemPrompt?: string
  ): Promise<AIResponse> {
    const client = new Anthropic({
      apiKey: config.apiKey,
      dangerouslyAllowBrowser: true,
    });

    const response = await client.messages.create({
      model: config.model || 'claude-3-5-sonnet-20241022',
      max_tokens: 8096,
      system: systemPrompt,
      messages: messages.map((msg) => ({
        role: msg.role === 'system' ? 'user' : msg.role,
        content: msg.content,
      })),
    });

    const content = response.content[0];
    return {
      content: content.type === 'text' ? content.text : '',
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  }

  private async sendOpenAIMessage(
    config: AIConfig,
    messages: AIMessage[],
    systemPrompt?: string
  ): Promise<AIResponse> {
    const client = new OpenAI({
      apiKey: config.apiKey,
      dangerouslyAllowBrowser: true,
    });

    const allMessages = systemPrompt
      ? [{ role: 'system' as const, content: systemPrompt }, ...messages]
      : messages;

    const response = await client.chat.completions.create({
      model: config.model || 'gpt-4-turbo-preview',
      messages: allMessages,
      max_tokens: 8096,
    });

    return {
      content: response.choices[0]?.message?.content || '',
      usage: {
        inputTokens: response.usage?.prompt_tokens || 0,
        outputTokens: response.usage?.completion_tokens || 0,
      },
    };
  }

  private async sendOpenRouterMessage(
    config: AIConfig,
    messages: AIMessage[],
    systemPrompt?: string
  ): Promise<AIResponse> {
    const client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      dangerouslyAllowBrowser: true,
    });

    const allMessages = systemPrompt
      ? [{ role: 'system' as const, content: systemPrompt }, ...messages]
      : messages;

    const response = await client.chat.completions.create({
      model: config.model || 'anthropic/claude-3-5-sonnet',
      messages: allMessages,
    });

    return {
      content: response.choices[0]?.message?.content || '',
      usage: {
        inputTokens: response.usage?.prompt_tokens || 0,
        outputTokens: response.usage?.completion_tokens || 0,
      },
    };
  }

  private async sendGoogleAIMessage(
    config: AIConfig,
    messages: AIMessage[],
    systemPrompt?: string
  ): Promise<AIResponse> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${
      config.model || 'gemini-pro'
    }:generateContent?key=${config.apiKey}`;

    const prompt = [
      systemPrompt,
      ...messages.map((m) => `${m.role}: ${m.content}`),
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    const data = await response.json();
    return {
      content: data.candidates?.[0]?.content?.parts?.[0]?.text || '',
    };
  }

  private async sendVertexAIMessage(
    config: AIConfig,
    messages: AIMessage[],
    systemPrompt?: string
  ): Promise<AIResponse> {
    // Vertex AI requires server-side implementation with service account
    // For now, we'll use the endpoint if provided
    if (!config.endpoint) {
      throw new Error('Vertex AI endpoint is required');
    }

    const prompt = [
      systemPrompt,
      ...messages.map((m) => `${m.role}: ${m.content}`),
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        instances: [{ prompt }],
      }),
    });

    const data = await response.json();
    return {
      content: data.predictions?.[0] || '',
    };
  }

  private async sendChineseModelMessage(
    config: AIConfig,
    messages: AIMessage[],
    systemPrompt?: string
  ): Promise<AIResponse> {
    // Use OpenAI-compatible API for Chinese models
    const endpoints: Record<string, string> = {
      deepseek: 'https://api.deepseek.com/v1',
      zhipu: 'https://open.bigmodel.cn/api/paas/v4',
      qwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    };

    const client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.endpoint || endpoints[config.provider],
      dangerouslyAllowBrowser: true,
    });

    const allMessages = systemPrompt
      ? [{ role: 'system' as const, content: systemPrompt }, ...messages]
      : messages;

    const response = await client.chat.completions.create({
      model: config.model || 'deepseek-chat',
      messages: allMessages,
    });

    return {
      content: response.choices[0]?.message?.content || '',
      usage: {
        inputTokens: response.usage?.prompt_tokens || 0,
        outputTokens: response.usage?.completion_tokens || 0,
      },
    };
  }
}

export const aiService = new AIService();
