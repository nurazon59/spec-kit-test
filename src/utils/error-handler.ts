/**
 * エラーハンドリングユーティリティ
 * ユーザーフレンドリーなエラーメッセージと詳細なログ記録
 */

import { ZodError } from 'zod';
import { isQuotaExceededError } from './storage-quota';

export type ErrorLevel = 'info' | 'warning' | 'error' | 'critical';

export interface AppError {
  code: string;
  message: string;
  level: ErrorLevel;
  details?: unknown;
  timestamp: string;
  context?: Record<string, unknown>;
}

// エラーコード定義
export const ERROR_CODES = {
  // ストレージ関連
  STORAGE_QUOTA_EXCEEDED: 'STORAGE_QUOTA_EXCEEDED',
  STORAGE_READ_ERROR: 'STORAGE_READ_ERROR',
  STORAGE_WRITE_ERROR: 'STORAGE_WRITE_ERROR',
  
  // バリデーション関連
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  
  // ネットワーク関連
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  
  // 認証関連
  AUTH_ERROR: 'AUTH_ERROR',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  
  // アプリケーション関連
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

// エラーメッセージマップ
const ERROR_MESSAGES: Record<string, string> = {
  [ERROR_CODES.STORAGE_QUOTA_EXCEEDED]: 'ストレージ容量が不足しています。不要なデータを削除してください。',
  [ERROR_CODES.STORAGE_READ_ERROR]: 'データの読み込みに失敗しました。',
  [ERROR_CODES.STORAGE_WRITE_ERROR]: 'データの保存に失敗しました。',
  [ERROR_CODES.VALIDATION_ERROR]: '入力内容に誤りがあります。',
  [ERROR_CODES.INVALID_INPUT]: '無効な入力です。',
  [ERROR_CODES.NETWORK_ERROR]: 'ネットワークエラーが発生しました。',
  [ERROR_CODES.TIMEOUT_ERROR]: '処理がタイムアウトしました。',
  [ERROR_CODES.AUTH_ERROR]: '認証エラーが発生しました。',
  [ERROR_CODES.PERMISSION_DENIED]: 'アクセス権限がありません。',
  [ERROR_CODES.NOT_FOUND]: '指定されたデータが見つかりません。',
  [ERROR_CODES.CONFLICT]: 'データの競合が発生しました。',
  [ERROR_CODES.UNKNOWN_ERROR]: '予期しないエラーが発生しました。',
};

/**
 * エラーをAppError形式に変換
 */
export function createAppError(
  error: unknown,
  context?: Record<string, unknown>
): AppError {
  const timestamp = new Date().toISOString();

  // QuotaExceededError
  if (isQuotaExceededError(error)) {
    return {
      code: ERROR_CODES.STORAGE_QUOTA_EXCEEDED,
      message: ERROR_MESSAGES[ERROR_CODES.STORAGE_QUOTA_EXCEEDED],
      level: 'critical',
      details: error,
      timestamp,
      context,
    };
  }

  // ZodError (バリデーションエラー)
  if (error instanceof ZodError) {
    const messages = error.issues.map(err => {
      const field = err.path.join('.');
      return field ? `${field}: ${err.message}` : err.message;
    });

    return {
      code: ERROR_CODES.VALIDATION_ERROR,
      message: messages.join(', '),
      level: 'warning',
      details: error.issues,
      timestamp,
      context,
    };
  }

  // DOMException
  if (error instanceof DOMException) {
    let code: string = ERROR_CODES.UNKNOWN_ERROR;
    let level: ErrorLevel = 'error';

    if (error.name === 'QuotaExceededError') {
      code = ERROR_CODES.STORAGE_QUOTA_EXCEEDED;
      level = 'critical';
    } else if (error.name === 'NetworkError') {
      code = ERROR_CODES.NETWORK_ERROR;
    } else if (error.name === 'TimeoutError') {
      code = ERROR_CODES.TIMEOUT_ERROR;
    }

    return {
      code,
      message: ERROR_MESSAGES[code] || error.message,
      level,
      details: error,
      timestamp,
      context,
    };
  }

  // 標準Error
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    let code = ERROR_CODES.UNKNOWN_ERROR;
    let level: ErrorLevel = 'error';

    if (message.includes('not found') || message.includes('見つかりません')) {
      code = ERROR_CODES.NOT_FOUND as typeof ERROR_CODES.UNKNOWN_ERROR;
      level = 'warning';
    } else if (message.includes('network') || message.includes('ネットワーク')) {
      code = ERROR_CODES.NETWORK_ERROR as typeof ERROR_CODES.UNKNOWN_ERROR;
    } else if (message.includes('timeout') || message.includes('タイムアウト')) {
      code = ERROR_CODES.TIMEOUT_ERROR as typeof ERROR_CODES.UNKNOWN_ERROR;
    } else if (message.includes('permission') || message.includes('権限')) {
      code = ERROR_CODES.PERMISSION_DENIED as typeof ERROR_CODES.UNKNOWN_ERROR;
      level = 'critical';
    }

    return {
      code,
      message: ERROR_MESSAGES[code] || error.message,
      level,
      details: error,
      timestamp,
      context,
    };
  }

  // その他のエラー
  return {
    code: ERROR_CODES.UNKNOWN_ERROR,
    message: ERROR_MESSAGES[ERROR_CODES.UNKNOWN_ERROR],
    level: 'error',
    details: error,
    timestamp,
    context,
  };
}

/**
 * ユーザーフレンドリーなエラーメッセージを取得
 */
export function getUserFriendlyMessage(error: AppError): string {
  switch (error.level) {
    case 'info':
      return `ℹ️ ${error.message}`;
    case 'warning':
      return `⚠️ ${error.message}`;
    case 'error':
      return `❌ ${error.message}`;
    case 'critical':
      return `🚨 ${error.message}`;
    default:
      return error.message;
  }
}

/**
 * エラーをコンソールに記録
 */
export function logError(error: AppError): void {
  const logData = {
    ...error,
    userAgent: navigator.userAgent,
    url: window.location.href,
  };

  switch (error.level) {
    case 'info':
      console.info('[INFO]', logData);
      break;
    case 'warning':
      console.warn('[WARNING]', logData);
      break;
    case 'error':
      console.error('[ERROR]', logData);
      break;
    case 'critical':
      console.error('[CRITICAL]', logData);
      break;
  }
}

/**
 * エラーハンドラー
 */
export function handleError(
  error: unknown,
  context?: Record<string, unknown>,
  options: {
    log?: boolean;
    notify?: boolean;
    throw?: boolean;
  } = {}
): AppError {
  const { log = true, notify = false, throw: shouldThrow = false } = options;

  const appError = createAppError(error, context);

  if (log) {
    logError(appError);
  }

  if (notify) {
    // 通知システムと統合する場合はここに実装
    // notificationService.show(getUserFriendlyMessage(appError));
  }

  if (shouldThrow) {
    throw appError;
  }

  return appError;
}

/**
 * Promise用エラーハンドラー
 */
export async function withErrorHandling<T>(
  promise: Promise<T>,
  context?: Record<string, unknown>
): Promise<[T, null] | [null, AppError]> {
  try {
    const result = await promise;
    return [result, null];
  } catch (error) {
    const appError = handleError(error, context);
    return [null, appError];
  }
}

/**
 * リトライ機能付きエラーハンドラー
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    initialDelay?: number;
    maxDelay?: number;
    backoffFactor?: number;
    shouldRetry?: (error: AppError) => boolean;
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 30000,
    backoffFactor = 2,
    shouldRetry = (error) => error.code === ERROR_CODES.NETWORK_ERROR || 
                              error.code === ERROR_CODES.TIMEOUT_ERROR,
  } = options;

  let lastError: AppError | null = null;
  let delay = initialDelay;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = createAppError(error, { attempt });

      if (attempt === maxRetries || !shouldRetry(lastError)) {
        throw lastError;
      }

      await new Promise(resolve => setTimeout(resolve, delay));
      delay = Math.min(delay * backoffFactor, maxDelay);
    }
  }

  throw lastError;
}