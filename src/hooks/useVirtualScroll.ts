import { useCallback, useRef, useState, useEffect } from 'react';

interface UseVirtualScrollOptions<T> {
  items: T[];
  itemHeight?: number | ((index: number) => number);
  overscan?: number;
  hasMore?: boolean;
}

interface VirtualScrollResult<T> {
  containerRef: React.RefObject<HTMLDivElement>;
  virtualItems: T[];
  totalHeight: number;
  scrollToItem: (index: number, align?: 'start' | 'center' | 'end') => void;
  scrollToTop: () => void;
  scrollToBottom: () => void;
  isScrolling: boolean;
}


export function useVirtualScroll<T>({
  items,
  itemHeight = 50,
}: UseVirtualScrollOptions<T>): VirtualScrollResult<T> {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerHeight] = useState(600);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);


  // 特定のアイテムまでスクロール
  const scrollToItem = useCallback((
    index: number, 
    align: 'start' | 'center' | 'end' = 'start'
  ) => {
    if (!containerRef.current) return;
    
    const itemTop = typeof itemHeight === 'number' 
      ? index * itemHeight 
      : 0; // 可変高さの場合は別途計算が必要
      
    let scrollTop = itemTop;
    
    if (align === 'center') {
      scrollTop = itemTop - containerHeight / 2 + (typeof itemHeight === 'number' ? itemHeight / 2 : 25);
    } else if (align === 'end') {
      scrollTop = itemTop - containerHeight + (typeof itemHeight === 'number' ? itemHeight : 50);
    }
    
    containerRef.current.scrollTop = Math.max(0, scrollTop);
  }, [itemHeight, containerHeight]);

  // 先頭へスクロール
  const scrollToTop = useCallback(() => {
    scrollToItem(0, 'start');
  }, [scrollToItem]);

  // 末尾へスクロール
  const scrollToBottom = useCallback(() => {
    scrollToItem(items.length - 1, 'end');
  }, [scrollToItem, items.length]);

  // スクロール状態の管理
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      setIsScrolling(true);
      
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      
      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 150);
    };

    container.addEventListener('scroll', handleScroll);
    
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  // 仮想化されたアイテムの計算（簡略版）
  const virtualItems = items;
  const totalHeight = typeof itemHeight === 'number' 
    ? items.length * itemHeight 
    : items.length * 50;

  return {
    containerRef,
    virtualItems,
    totalHeight,
    scrollToItem,
    scrollToTop,
    scrollToBottom,
    isScrolling,
  };
}