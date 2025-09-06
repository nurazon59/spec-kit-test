import { useEffect, useState, useCallback, useRef } from 'react';

/**
 * 値の変更を遅延させるフック
 * @param value 遅延させたい値
 * @param delay 遅延時間（ミリ秒）
 * @returns 遅延された値
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * デバウンス機能付きのコールバック関数を作成
 * @param callback 実行したい関数
 * @param delay 遅延時間（ミリ秒）
 * @returns デバウンス機能付きの関数
 */
export function useDebouncedCallback<T extends (...args: Parameters<T>) => void>(
  callback: T,
  delay: number = 300
): (...args: Parameters<T>) => void {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const callbackRef = useRef(callback);

  // コールバックを最新に保つ
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  );

  // クリーンアップ
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
}

/**
 * 検索用のデバウンスフック
 * @param onSearch 検索実行関数
 * @param delay 遅延時間（ミリ秒）
 */
export function useSearchDebounce(
  onSearch: (query: string) => void | Promise<void>,
  delay: number = 300
) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const debouncedQuery = useDebounce(query, delay);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (debouncedQuery === '') {
      setIsSearching(false);
      return;
    }

    const performSearch = async () => {
      // 前回の検索をキャンセル
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // 新しいAbortControllerを作成
      abortControllerRef.current = new AbortController();

      setIsSearching(true);
      
      try {
        await onSearch(debouncedQuery);
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('検索エラー:', error);
        }
      } finally {
        setIsSearching(false);
      }
    };

    performSearch();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [debouncedQuery, onSearch]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setIsSearching(false);
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return {
    query,
    setQuery,
    isSearching,
    clearSearch,
  };
}

/**
 * 入力フィールド用のデバウンスフック
 * @param initialValue 初期値
 * @param onChange 値変更時のコールバック
 * @param delay 遅延時間（ミリ秒）
 */
export function useDebouncedInput(
  initialValue: string = '',
  onChange?: (value: string) => void,
  delay: number = 300
) {
  const [value, setValue] = useState(initialValue);
  const [isPending, setIsPending] = useState(false);
  const debouncedValue = useDebounce(value, delay);

  useEffect(() => {
    if (value !== debouncedValue) {
      setIsPending(true);
    } else {
      setIsPending(false);
      
      if (onChange && debouncedValue !== initialValue) {
        onChange(debouncedValue);
      }
    }
  }, [value, debouncedValue, onChange, initialValue]);

  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setValue(e.target.value);
  }, []);

  const reset = useCallback(() => {
    setValue(initialValue);
    setIsPending(false);
  }, [initialValue]);

  return {
    value,
    debouncedValue,
    isPending,
    onChange: handleChange,
    setValue,
    reset,
  };
}