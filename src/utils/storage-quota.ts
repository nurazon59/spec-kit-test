/**
 * LocalStorage容量チェックユーティリティ
 * ストレージの使用状況を監視し、容量超過を防ぐ
 */

import { NailTool } from '../types/models';
import { getStorageData, setStorageData } from '../lib/nail-storage';

export interface StorageQuota {
  used: number;
  total: number;
  available: number;
  percentage: number;
}

// interface StorageItem {
//   updatedAt?: string;
//   createdAt?: string;
// }

const LOCAL_STORAGE_LIMIT = 5 * 1024 * 1024; // 5MB
const WARNING_THRESHOLD = 0.8; // 80%使用時に警告
const CRITICAL_THRESHOLD = 0.95; // 95%使用時に危険

export async function checkStorageQuota(): Promise<StorageQuota> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate();
      const used = estimate.usage || 0;
      const total = estimate.quota || LOCAL_STORAGE_LIMIT;
      
      return {
        used,
        total,
        available: total - used,
        percentage: (used / total) * 100,
      };
    } catch (error) {
      console.error('Storage API使用不可:', error);
    }
  }

  const used = await calculateStorageSize();
  const total = LOCAL_STORAGE_LIMIT;
  
  return {
    used,
    total,
    available: total - used,
    percentage: (used / total) * 100,
  };
}

export async function calculateStorageSize(): Promise<number> {
  try {
    const data = await getStorageData();
    const jsonString = JSON.stringify(data);
    return jsonString.length * 2;
  } catch (error) {
    console.error('ストレージサイズ計算エラー:', error);
    return 0;
  }
}

export function getStorageStatus(quota: StorageQuota): 'ok' | 'warning' | 'critical' {
  const usageRatio = quota.used / quota.total;
  
  if (usageRatio >= CRITICAL_THRESHOLD) {
    return 'critical';
  } else if (usageRatio >= WARNING_THRESHOLD) {
    return 'warning';
  }
  
  return 'ok';
}

export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

export async function ensureStorageSpace(requiredBytes: number): Promise<boolean> {
  const quota = await checkStorageQuota();
  
  if (quota.available < requiredBytes) {
    const status = getStorageStatus(quota);
    
    if (status === 'critical') {
      throw new Error(
        `ストレージ容量が不足しています。利用可能: ${formatBytes(quota.available)}, 必要: ${formatBytes(requiredBytes)}`
      );
    }
    
    return false;
  }
  
  return true;
}

export async function cleanupOldData(maxAge: number = 6 * 30 * 24 * 60 * 60 * 1000): Promise<void> {
  try {
    const data = await getStorageData();
    const now = Date.now();
    const cutoffDate = now - maxAge;
    
    if (data.tools && typeof data.tools === 'object') {
      const filteredTools: Record<string, NailTool> = {};
      let deletedCount = 0;
      
      for (const [id, tool] of Object.entries(data.tools)) {
        const toolDate = new Date(tool.updatedAt || tool.createdAt).getTime();
        if (toolDate > cutoffDate) {
          const filteredHistory = tool.usageHistory.filter((history) => {
            const historyDate = new Date(history.date).getTime();
            return historyDate > cutoffDate;
          });
          filteredTools[id] = {
            ...tool,
            usageHistory: filteredHistory
          };
        } else {
          deletedCount++;
        }
      }
      
      if (deletedCount > 0) {
        await setStorageData({
          ...data,
          tools: filteredTools,
        });
        console.log(`古いデータを削除しました: ${deletedCount}件`);
      }
    }
  } catch (error) {
    console.error('データクリーンアップエラー:', error);
  }
}

export class QuotaExceededError extends Error {
  constructor(message?: string) {
    super(message || 'ストレージ容量が超過しました');
    this.name = 'QuotaExceededError';
  }
}

export function isQuotaExceededError(error: unknown): boolean {
  if (error instanceof DOMException) {
    return error.name === 'QuotaExceededError' || error.code === 22;
  }
  
  if (error instanceof Error) {
    return error.name === 'QuotaExceededError' ||
           error.message.toLowerCase().includes('quota');
  }
  
  return false;
}