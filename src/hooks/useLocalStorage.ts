import { useState, useEffect, useCallback } from 'react';
import { StorageSchema } from '../types/models';
import { checkStorageQuota, ensureStorageSpace, isQuotaExceededError } from '../utils/storage-quota';
import { getStorageData, setStorageData } from '../lib/nail-storage';

interface UseLocalStorageOptions {
  autoSave?: boolean;
  saveDelay?: number;
  onQuotaExceeded?: () => void;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: UseLocalStorageOptions = {}
): [T, (value: T | ((prev: T) => T)) => Promise<void>, boolean, string | null] {
  const {
    autoSave = true,
    saveDelay = 500,
    onQuotaExceeded,
  } = options;

  const [value, setValue] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveTimer, setSaveTimer] = useState<NodeJS.Timeout | null>(null);

  // 初期読み込み
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const storageData = await getStorageData();
        const data = storageData[key];
        if (data !== undefined) {
          setValue(data as T);
        }
      } catch (err) {
        console.error('データの読み込みに失敗しました:', err);
        setError('データの読み込みに失敗しました');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [key]);

  // 保存関数
  const saveValue = useCallback(async (newValue: T) => {
    setIsLoading(true);
    setError(null);

    try {
      const dataSize = JSON.stringify(newValue).length * 2;
      const hasSpace = await ensureStorageSpace(dataSize);

      if (!hasSpace) {
        const quota = await checkStorageQuota();
        throw new Error(`ストレージ容量不足: ${Math.round(quota.percentage)}%使用中`);
      }

      const currentData = await getStorageData();
      await setStorageData({
        ...currentData,
        [key]: newValue,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'データの保存に失敗しました';
      setError(errorMessage);

      if (isQuotaExceededError(err)) {
        onQuotaExceeded?.();
      }

      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [key, onQuotaExceeded]);

  // 値更新と自動保存
  const updateValue = useCallback(async (
    newValue: T | ((prev: T) => T)
  ) => {
    const updatedValue = typeof newValue === 'function'
      ? (newValue as (prev: T) => T)(value)
      : newValue;

    setValue(updatedValue);

    if (autoSave) {
      if (saveTimer) {
        clearTimeout(saveTimer);
      }

      const timer = setTimeout(async () => {
        await saveValue(updatedValue);
      }, saveDelay);

      setSaveTimer(timer);
    }
  }, [value, autoSave, saveDelay, saveTimer, saveValue]);

  // クリーンアップ
  useEffect(() => {
    return () => {
      if (saveTimer) {
        clearTimeout(saveTimer);
      }
    };
  }, [saveTimer]);

  return [value, updateValue, isLoading, error];
}

// 複数キーの一括管理
export function useLocalStorageMultiple<T extends Record<string, unknown>>(
  keys: string[],
  initialValues: T,
  options: UseLocalStorageOptions = {}
): {
  values: T;
  updateValue: (key: keyof T, value: T[keyof T]) => Promise<void>;
  updateMultiple: (updates: Partial<T>) => Promise<void>;
  isLoading: boolean;
  errors: Record<string, string | null>;
} {
  const [values, setValues] = useState<T>(initialValues);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const {
    autoSave = true,
    saveDelay = 500,
    onQuotaExceeded,
  } = options;

  // 初期読み込み
  useEffect(() => {
    const loadAllData = async () => {
      setIsLoading(true);
      try {
        const storageData = await getStorageData();
        const loadedValues: Partial<T> = {};

        for (const key of keys) {
          const data = storageData[key as keyof StorageSchema];
          if (data !== undefined) {
            loadedValues[key as keyof T] = data as T[keyof T];
          }
        }

        setValues(prev => ({ ...prev, ...loadedValues }));
      } catch (err) {
        console.error('データの読み込みに失敗しました:', err);
        setErrors({ global: 'データの読み込みに失敗しました' });
      } finally {
        setIsLoading(false);
      }
    };

    loadAllData();
  }, [keys]);

  // 単一値更新
  const updateValue = useCallback(async (
    key: keyof T,
    value: T[keyof T]
  ) => {
    setValues(prev => ({ ...prev, [key]: value }));

    if (autoSave) {
      setTimeout(async () => {
        try {
          const currentData = await getStorageData();
          await setStorageData({
            ...currentData,
            [key as string]: value,
          });
          setErrors(prev => ({ ...prev, [key as string]: null }));
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'データの保存に失敗しました';
          setErrors(prev => ({ ...prev, [key as string]: errorMessage }));

          if (isQuotaExceededError(err)) {
            onQuotaExceeded?.();
          }
        }
      }, saveDelay);
    }
  }, [autoSave, saveDelay, onQuotaExceeded]);

  // 複数値一括更新
  const updateMultiple = useCallback(async (
    updates: Partial<T>
  ) => {
    setValues(prev => ({ ...prev, ...updates }));

    if (autoSave) {
      setTimeout(async () => {
        try {
          const currentData = await getStorageData();
          await setStorageData({
            ...currentData,
            ...updates,
          });
          
          const clearedErrors: Record<string, null> = {};
          Object.keys(updates).forEach(key => {
            clearedErrors[key] = null;
          });
          setErrors(prev => ({ ...prev, ...clearedErrors }));
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'データの保存に失敗しました';
          setErrors(prev => ({ ...prev, global: errorMessage }));

          if (isQuotaExceededError(err)) {
            onQuotaExceeded?.();
          }
        }
      }, saveDelay);
    }
  }, [autoSave, saveDelay, onQuotaExceeded]);

  return {
    values,
    updateValue,
    updateMultiple,
    isLoading,
    errors,
  };
}