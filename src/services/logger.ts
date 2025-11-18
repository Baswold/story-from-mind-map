/**
 * Logging service for the application
 * Provides structured logging with different levels and optional persistence
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4,
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
  stack?: string;
}

class Logger {
  private minLevel: LogLevel = LogLevel.INFO;
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;
  private persistLogs: boolean = false;
  private storageKey: string = 'app-logs';

  /**
   * Set the minimum log level
   */
  setLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  /**
   * Enable or disable log persistence in localStorage
   */
  setPersistence(enabled: boolean, storageKey?: string): void {
    this.persistLogs = enabled;
    if (storageKey) {
      this.storageKey = storageKey;
    }

    if (enabled) {
      this.loadPersistedLogs();
    }
  }

  /**
   * Set maximum number of logs to keep in memory
   */
  setMaxLogs(max: number): void {
    this.maxLogs = max;
    this.trimLogs();
  }

  /**
   * Log a debug message
   */
  debug(message: string, context?: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, context, data);
  }

  /**
   * Log an info message
   */
  info(message: string, context?: string, data?: any): void {
    this.log(LogLevel.INFO, message, context, data);
  }

  /**
   * Log a warning message
   */
  warn(message: string, context?: string, data?: any): void {
    this.log(LogLevel.WARN, message, context, data);
  }

  /**
   * Log an error message
   */
  error(message: string, context?: string, error?: Error | any): void {
    const data = error instanceof Error ? { error: error.message } : error;
    const stack = error instanceof Error ? error.stack : undefined;
    this.log(LogLevel.ERROR, message, context, data, stack);
  }

  /**
   * Core logging function
   */
  private log(
    level: LogLevel,
    message: string,
    context?: string,
    data?: any,
    stack?: string
  ): void {
    // Skip if below minimum level
    if (level < this.minLevel) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      data,
      stack,
    };

    // Add to memory
    this.logs.push(entry);
    this.trimLogs();

    // Persist if enabled
    if (this.persistLogs) {
      this.persistLog(entry);
    }

    // Output to console
    this.outputToConsole(entry);
  }

  /**
   * Output log entry to console
   */
  private outputToConsole(entry: LogEntry): void {
    const prefix = entry.context ? `[${entry.context}]` : '';
    const timestamp = new Date(entry.timestamp).toLocaleTimeString();
    const logMessage = `${timestamp} ${prefix} ${entry.message}`;

    switch (entry.level) {
      case LogLevel.DEBUG:
        console.debug(logMessage, entry.data || '');
        break;
      case LogLevel.INFO:
        console.info(logMessage, entry.data || '');
        break;
      case LogLevel.WARN:
        console.warn(logMessage, entry.data || '');
        break;
      case LogLevel.ERROR:
        console.error(logMessage, entry.data || '', entry.stack || '');
        break;
    }
  }

  /**
   * Trim logs to max size
   */
  private trimLogs(): void {
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }

  /**
   * Persist log entry to localStorage
   */
  private persistLog(entry: LogEntry): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      const logs: LogEntry[] = stored ? JSON.parse(stored) : [];
      logs.push(entry);

      // Keep only last maxLogs
      const trimmedLogs = logs.slice(-this.maxLogs);

      localStorage.setItem(this.storageKey, JSON.stringify(trimmedLogs));
    } catch (error) {
      console.error('Failed to persist log:', error);
    }
  }

  /**
   * Load persisted logs from localStorage
   */
  private loadPersistedLogs(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.logs = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load persisted logs:', error);
    }
  }

  /**
   * Get all logs in memory
   */
  getLogs(level?: LogLevel): LogEntry[] {
    if (level !== undefined) {
      return this.logs.filter((log) => log.level === level);
    }
    return [...this.logs];
  }

  /**
   * Clear all logs
   */
  clearLogs(): void {
    this.logs = [];
    if (this.persistLogs) {
      try {
        localStorage.removeItem(this.storageKey);
      } catch (error) {
        console.error('Failed to clear persisted logs:', error);
      }
    }
  }

  /**
   * Export logs as JSON string
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * Download logs as a file
   */
  downloadLogs(): void {
    const logsJson = this.exportLogs();
    const blob = new Blob([logsJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Get log statistics
   */
  getStats(): {
    total: number;
    debug: number;
    info: number;
    warn: number;
    error: number;
  } {
    return {
      total: this.logs.length,
      debug: this.logs.filter((l) => l.level === LogLevel.DEBUG).length,
      info: this.logs.filter((l) => l.level === LogLevel.INFO).length,
      warn: this.logs.filter((l) => l.level === LogLevel.WARN).length,
      error: this.logs.filter((l) => l.level === LogLevel.ERROR).length,
    };
  }

  /**
   * Create a child logger with a specific context
   */
  createContextLogger(context: string): ContextLogger {
    return new ContextLogger(this, context);
  }
}

/**
 * Context logger that automatically adds context to all log calls
 */
class ContextLogger {
  constructor(
    private logger: Logger,
    private context: string
  ) {}

  debug(message: string, data?: any): void {
    this.logger.debug(message, this.context, data);
  }

  info(message: string, data?: any): void {
    this.logger.info(message, this.context, data);
  }

  warn(message: string, data?: any): void {
    this.logger.warn(message, this.context, data);
  }

  error(message: string, error?: Error | any): void {
    this.logger.error(message, this.context, error);
  }
}

// Create and export singleton instance
export const logger = new Logger();

// Configure based on environment
if (import.meta.env.DEV) {
  logger.setLevel(LogLevel.DEBUG);
} else {
  logger.setLevel(LogLevel.WARN);
}

// Export for use in other modules
export default logger;
