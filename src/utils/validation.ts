import { VALIDATION } from '../constants';

/**
 * Validation utilities for user input
 */

/**
 * Validate story text
 * @param story - Story text to validate
 * @returns Validation result with error message if invalid
 */
export function validateStory(story: string): { valid: boolean; error?: string } {
  if (!story || story.trim().length === 0) {
    return { valid: false, error: 'Story cannot be empty' };
  }

  if (story.length < VALIDATION.MIN_STORY_LENGTH) {
    return {
      valid: false,
      error: `Story must be at least ${VALIDATION.MIN_STORY_LENGTH} characters`,
    };
  }

  if (story.length > VALIDATION.MAX_STORY_LENGTH) {
    return {
      valid: false,
      error: `Story cannot exceed ${VALIDATION.MAX_STORY_LENGTH} characters`,
    };
  }

  return { valid: true };
}

/**
 * Validate API key
 * @param apiKey - API key to validate
 * @returns Validation result with error message if invalid
 */
export function validateApiKey(apiKey: string): { valid: boolean; error?: string } {
  if (!apiKey || apiKey.trim().length === 0) {
    return { valid: false, error: 'API key cannot be empty' };
  }

  if (apiKey.length < VALIDATION.MIN_API_KEY_LENGTH) {
    return {
      valid: false,
      error: `API key must be at least ${VALIDATION.MIN_API_KEY_LENGTH} characters`,
    };
  }

  return { valid: true };
}

/**
 * Validate node label
 * @param label - Node label to validate
 * @returns Validation result with error message if invalid
 */
export function validateNodeLabel(label: string): { valid: boolean; error?: string } {
  if (!label || label.trim().length === 0) {
    return { valid: false, error: 'Label cannot be empty' };
  }

  if (label.length > VALIDATION.MAX_NODE_LABEL_LENGTH) {
    return {
      valid: false,
      error: `Label cannot exceed ${VALIDATION.MAX_NODE_LABEL_LENGTH} characters`,
    };
  }

  return { valid: true };
}

/**
 * Validate node description
 * @param description - Node description to validate
 * @returns Validation result with error message if invalid
 */
export function validateNodeDescription(description: string): { valid: boolean; error?: string } {
  if (description.length > VALIDATION.MAX_NODE_DESCRIPTION_LENGTH) {
    return {
      valid: false,
      error: `Description cannot exceed ${VALIDATION.MAX_NODE_DESCRIPTION_LENGTH} characters`,
    };
  }

  return { valid: true };
}

/**
 * Sanitize HTML to prevent XSS attacks
 * @param html - HTML string to sanitize
 * @returns Sanitized string
 */
export function sanitizeHtml(html: string): string {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
}

/**
 * Sanitize user input by removing potentially dangerous characters
 * @param input - Input string to sanitize
 * @returns Sanitized string
 */
export function sanitizeInput(input: string): string {
  // Remove null bytes
  let sanitized = input.replace(/\0/g, '');

  // Remove control characters except newlines and tabs
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  return sanitized;
}

/**
 * Validate and sanitize a URL
 * @param url - URL string to validate
 * @param allowedProtocols - Allowed URL protocols (default: http, https)
 * @returns Validation result with sanitized URL if valid
 */
export function validateUrl(
  url: string,
  allowedProtocols: string[] = ['http:', 'https:']
): { valid: boolean; url?: string; error?: string } {
  if (!url || url.trim().length === 0) {
    return { valid: false, error: 'URL cannot be empty' };
  }

  try {
    const parsed = new URL(url);

    if (!allowedProtocols.includes(parsed.protocol)) {
      return {
        valid: false,
        error: `URL protocol must be one of: ${allowedProtocols.join(', ')}`,
      };
    }

    return { valid: true, url: parsed.toString() };
  } catch (error) {
    return { valid: false, error: 'Invalid URL format' };
  }
}

/**
 * Validate JSON string
 * @param json - JSON string to validate
 * @returns Validation result with parsed object if valid
 */
export function validateJson(json: string): { valid: boolean; data?: any; error?: string } {
  try {
    const data = JSON.parse(json);
    return { valid: true, data };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Invalid JSON',
    };
  }
}

/**
 * Validate email address
 * @param email - Email address to validate
 * @returns Validation result
 */
export function validateEmail(email: string): { valid: boolean; error?: string } {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || email.trim().length === 0) {
    return { valid: false, error: 'Email cannot be empty' };
  }

  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }

  return { valid: true };
}

/**
 * Validate that a number is within a range
 * @param value - Number to validate
 * @param min - Minimum value (inclusive)
 * @param max - Maximum value (inclusive)
 * @returns Validation result
 */
export function validateNumberRange(
  value: number,
  min: number,
  max: number
): { valid: boolean; error?: string } {
  if (isNaN(value)) {
    return { valid: false, error: 'Value must be a number' };
  }

  if (value < min || value > max) {
    return { valid: false, error: `Value must be between ${min} and ${max}` };
  }

  return { valid: true };
}
