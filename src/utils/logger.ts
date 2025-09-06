/**
 * ログ収集システム
 * 構造化ログとデバッグ情報の管理
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  category?: string;
  data?: unknown;
  context?: Record<string, unknown>;
  stackTrace?: string;
}

export interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableStorage: boolean;
  maxStoredLogs: number;
  categories?: string[];
}

class Logger {
  private config: LoggerConfig;
  private logs: LogEntry[] = [];
  private readonly LOG_STORAGE_KEY = 'nail-app-logs';

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: config.level || 'info',
      enableConsole: config.enableConsole !== false,
      enableStorage: config.enableStorage !== false,
      maxStoredLogs: config.maxStoredLogs || 100,
      categories: config.categories,
    };

    this.loadStoredLogs();
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const configLevelIndex = levels.indexOf(this.config.level);
    const messageLevelIndex = levels.indexOf(level);
    return messageLevelIndex >= configLevelIndex;
  }

  private shouldLogCategory(category?: string): boolean {
    if (!this.config.categories || this.config.categories.length === 0) {
      return true;
    }
    return category ? this.config.categories.includes(category) : false;
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    category?: string,
    data?: unknown,
    context?: Record<string, unknown>
  ): LogEntry {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      category,
      data,
      context: {
        ...context,
        userAgent: navigator.userAgent,
        url: window.location.href,
      },
    };

    if (level === 'error') {
      entry.stackTrace = new Error().stack;
    }

    return entry;
  }

  private formatConsoleMessage(entry: LogEntry): string {
    const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}]`;
    const category = entry.category ? ` [${entry.category}]` : '';
    return `${prefix}${category} ${entry.message}`;
  }

  private logToConsole(entry: LogEntry): void {
    if (!this.config.enableConsole) return;

    const message = this.formatConsoleMessage(entry);
    const args: unknown[] = [message];

    if (entry.data !== undefined) {
      args.push('\nData:', entry.data);
    }

    if (entry.context && Object.keys(entry.context).length > 0) {
      args.push('\nContext:', entry.context);
    }

    switch (entry.level) {
      case 'debug':
        console.debug(...args);
        break;
      case 'info':
        console.info(...args);
        break;
      case 'warn':
        console.warn(...args);
        break;
      case 'error':
        console.error(...args);
        if (entry.stackTrace) {
          console.error('Stack trace:', entry.stackTrace);
        }
        break;
    }
  }

  private storeLogs(): void {
    if (!this.config.enableStorage) return;

    try {
      const logsToStore = this.logs.slice(-this.config.maxStoredLogs);
      sessionStorage.setItem(this.LOG_STORAGE_KEY, JSON.stringify(logsToStore));
    } catch (error) {
      console.error('Failed to store logs:', error);
    }
  }

  private loadStoredLogs(): void {
    if (!this.config.enableStorage) return;

    try {
      const stored = sessionStorage.getItem(this.LOG_STORAGE_KEY);
      if (stored) {
        this.logs = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load stored logs:', error);
    }
  }

  private log(
    level: LogLevel,
    message: string,
    category?: string,
    data?: unknown,
    context?: Record<string, unknown>
  ): void {
    if (!this.shouldLog(level) || !this.shouldLogCategory(category)) {
      return;
    }

    const entry = this.createLogEntry(level, message, category, data, context);
    
    this.logs.push(entry);
    
    if (this.logs.length > this.config.maxStoredLogs * 2) {
      this.logs = this.logs.slice(-this.config.maxStoredLogs);
    }

    this.logToConsole(entry);
    this.storeLogs();
  }

  debug(message: string, data?: unknown, category?: string): void {
    this.log('debug', message, category, data);
  }

  info(message: string, data?: unknown, category?: string): void {
    this.log('info', message, category, data);
  }

  warn(message: string, data?: unknown, category?: string): void {
    this.log('warn', message, category, data);
  }

  error(message: string, error?: unknown, category?: string): void {
    let data: unknown = error;
    const context: Record<string, unknown> = {};

    if (error instanceof Error) {
      data = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }

    this.log('error', message, category, data, context);
  }

  group(label: string): void {
    if (this.config.enableConsole) {
      console.group(label);
    }
  }

  groupEnd(): void {
    if (this.config.enableConsole) {
      console.groupEnd();
    }
  }

  time(label: string): void {
    if (this.config.enableConsole) {
      console.time(label);
    }
  }

  timeEnd(label: string): void {
    if (this.config.enableConsole) {
      console.timeEnd(label);
    }
  }

  clear(): void {
    this.logs = [];
    this.storeLogs();
    
    if (this.config.enableConsole) {
      console.clear();
    }
  }

  getLogs(filter?: {
    level?: LogLevel;
    category?: string;
    since?: Date;
  }): LogEntry[] {
    let filtered = [...this.logs];

    if (filter?.level) {
      filtered = filtered.filter(log => log.level === filter.level);
    }

    if (filter?.category) {
      filtered = filtered.filter(log => log.category === filter.category);
    }

    if (filter?.since) {
      const sinceTime = filter.since.getTime();
      filtered = filtered.filter(log => 
        new Date(log.timestamp).getTime() >= sinceTime
      );
    }

    return filtered;
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  enableCategory(category: string): void {
    if (!this.config.categories) {
      this.config.categories = [];
    }
    
    if (!this.config.categories.includes(category)) {
      this.config.categories.push(category);
    }
  }

  disableCategory(category: string): void {
    if (this.config.categories) {
      this.config.categories = this.config.categories.filter(c => c !== category);
    }
  }
}

// シングルトンインスタンス
const logger = new Logger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  enableConsole: true,
  enableStorage: true,
  maxStoredLogs: 100,
});

export default logger;

// カテゴリ別ロガー生成
export function createCategoryLogger(category: string) {
  return {
    debug: (message: string, data?: unknown) => logger.debug(message, data, category),
    info: (message: string, data?: unknown) => logger.info(message, data, category),
    warn: (message: string, data?: unknown) => logger.warn(message, data, category),
    error: (message: string, error?: unknown) => logger.error(message, error, category),
  };
}

// パフォーマンス計測用ユーティリティ
export class PerformanceLogger {
  private marks: Map<string, number> = new Map();

  mark(label: string): void {
    this.marks.set(label, performance.now());
    logger.debug(`Performance mark: ${label}`);
  }

  measure(label: string, startMark: string, endMark?: string): number {
    const start = this.marks.get(startMark);
    const end = endMark ? this.marks.get(endMark) : performance.now();

    if (!start) {
      logger.warn(`Start mark not found: ${startMark}`);
      return 0;
    }

    const duration = (end || performance.now()) - start;
    logger.info(`Performance measure: ${label}`, { duration: `${duration.toFixed(2)}ms` });
    
    return duration;
  }

  clear(): void {
    this.marks.clear();
  }
}