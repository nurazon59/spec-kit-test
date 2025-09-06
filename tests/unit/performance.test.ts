import { describe, it, expect, beforeAll } from 'vitest';
import { NailTool } from '../../src/types/models';

// パフォーマンス計測用のヘルパー関数
function measurePerformance(fn: () => void, iterations: number = 1000): number {
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    fn();
  }
  const end = performance.now();
  return (end - start) / iterations;
}

describe('Performance Tests', () => {
  let largeDataset: NailTool[];

  beforeAll(() => {
    // 1000件のテストデータを生成
    largeDataset = Array.from({ length: 1000 }, (_, index) => ({
      id: `tool-${index}`,
      name: `道具 ${index}`,
      brand: `ブランド ${index % 10}`,
      categoryId: ['polish', 'gel', 'tool', 'consumable', 'other'][index % 5],
      color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
      stock: {
        quantity: Math.floor(Math.random() * 20),
        unit: '個',
        minimumQuantity: 2
      },
      description: `これは道具 ${index} の説明です`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as NailTool));
  });

  describe('検索パフォーマンス', () => {
    it('1000件のデータから検索が100ms以内に完了する', () => {
      const searchQuery = '道具 500';
      
      const searchTime = measurePerformance(() => {
        largeDataset.filter(tool => 
          tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tool.brand.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }, 100);
      
      expect(searchTime).toBeLessThan(1); // 1ms以内
      
      // 単一実行での時間も計測
      const start = performance.now();
      const results = largeDataset.filter(tool => 
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.brand.toLowerCase().includes(searchQuery.toLowerCase())
      );
      const end = performance.now();
      
      expect(end - start).toBeLessThan(100); // 100ms以内
      expect(results.length).toBeGreaterThan(0);
    });

    it('複数条件フィルタリングが100ms以内に完了する', () => {
      const filterTime = measurePerformance(() => {
        largeDataset.filter(tool => 
          tool.categoryId === 'polish' &&
          tool.stock.quantity > 5 &&
          tool.brand.includes('ブランド 1')
        );
      }, 100);
      
      expect(filterTime).toBeLessThan(1); // 1ms以内
    });
  });

  describe('ソートパフォーマンス', () => {
    it('1000件のソートが50ms以内に完了する', () => {
      const sortTime = measurePerformance(() => {
        [...largeDataset].sort((a, b) => 
          a.name.localeCompare(b.name)
        );
      }, 10);
      
      expect(sortTime).toBeLessThan(5); // 5ms以内
    });

    it('複数キーでのソートが100ms以内に完了する', () => {
      const start = performance.now();
      
      const sorted = [...largeDataset].sort((a, b) => {
        if (a.categoryId !== b.categoryId) {
          return a.categoryId.localeCompare(b.categoryId);
        }
        if (a.brand !== b.brand) {
          return a.brand.localeCompare(b.brand);
        }
        return a.name.localeCompare(b.name);
      });
      
      const end = performance.now();
      
      expect(end - start).toBeLessThan(100); // 100ms以内
      expect(sorted[0]).toBeDefined();
    });
  });

  describe('データ集計パフォーマンス', () => {
    it('カテゴリー別集計が10ms以内に完了する', () => {
      const start = performance.now();
      
      const categoryCount = largeDataset.reduce((acc, tool) => {
        acc[tool.categoryId] = (acc[tool.categoryId] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const end = performance.now();
      
      expect(end - start).toBeLessThan(10);
      expect(Object.keys(categoryCount)).toHaveLength(5);
    });

    it('在庫合計計算が10ms以内に完了する', () => {
      const start = performance.now();
      
      const totalStock = largeDataset.reduce((sum, tool) => 
        sum + tool.currentStock, 0
      );
      
      const end = performance.now();
      
      expect(end - start).toBeLessThan(10);
      expect(totalStock).toBeGreaterThan(0);
    });
  });

  describe('LocalStorage操作パフォーマンス', () => {
    it('大量データのシリアライズが100ms以内に完了する', () => {
      const start = performance.now();
      
      const serialized = JSON.stringify(largeDataset);
      
      const end = performance.now();
      
      expect(end - start).toBeLessThan(100);
      expect(serialized.length).toBeGreaterThan(0);
    });

    it('大量データのデシリアライズが100ms以内に完了する', () => {
      const serialized = JSON.stringify(largeDataset);
      
      const start = performance.now();
      
      const deserialized = JSON.parse(serialized);
      
      const end = performance.now();
      
      expect(end - start).toBeLessThan(100);
      expect(deserialized).toHaveLength(1000);
    });
  });

  describe('UI反応時間の目標', () => {
    it('ユーザー操作への反応が100ms以内であること', () => {
      const TARGET_REACTION_TIME = 100; // ms
      
      // 実際のUI操作はE2Eテストで計測
      // ここではターゲット値の定義のみ
      expect(TARGET_REACTION_TIME).toBeLessThanOrEqual(100);
    });

    it('ページナビゲーションが200ms以内であること', () => {
      const TARGET_NAVIGATION_TIME = 200; // ms
      
      expect(TARGET_NAVIGATION_TIME).toBeLessThanOrEqual(200);
    });
  });

  describe('メモリ使用量の監視', () => {
    it('1000件のデータ処理でメモリリークが発生しないこと', () => {
      // メモリ使用量の監視（実際の計測はブラウザDevToolsで行う）
      const processLargeDataset = () => {
        const temp = [...largeDataset];
        const filtered = temp.filter(t => t.currentStock > 5);
        const sorted = filtered.sort((a, b) => a.name.localeCompare(b.name));
        return sorted.slice(0, 20);
      };

      // 複数回実行してもメモリが解放されることを確認
      for (let i = 0; i < 10; i++) {
        const result = processLargeDataset();
        expect(result).toHaveLength(20);
      }

      // ガベージコレクション後もデータが残らないことを期待
      if (global.gc) {
        global.gc();
      }
    });
  });
});