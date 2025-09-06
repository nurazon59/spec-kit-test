import { describe, it, expect, beforeEach } from 'vitest';
import { NailTool } from '../../src/types/models';

// 検索アルゴリズムのテスト用モック関数
function calculateSearchScore(tool: NailTool, query: string): number {
  const lowerQuery = query.toLowerCase();
  const name = tool.name.toLowerCase();
  const brand = tool.brand.toLowerCase();
  const description = tool.description?.toLowerCase() || '';
  
  let score = 0;
  
  // 完全一致
  if (name === lowerQuery) score += 100;
  if (brand === lowerQuery) score += 80;
  
  // 部分一致
  if (name.includes(lowerQuery)) score += 50;
  if (brand.includes(lowerQuery)) score += 40;
  if (description.includes(lowerQuery)) score += 30;
  
  // 単語の開始位置での一致
  if (name.startsWith(lowerQuery)) score += 20;
  if (brand.startsWith(lowerQuery)) score += 15;
  
  return score;
}

function filterByMultipleCriteria(
  tools: NailTool[],
  criteria: {
    categories?: string[];
    brands?: string[];
    colors?: string[];
    minStock?: number;
    maxStock?: number;
  }
): NailTool[] {
  return tools.filter(tool => {
    if (criteria.categories?.length && !criteria.categories.includes(tool.categoryId)) {
      return false;
    }
    
    if (criteria.brands?.length && !criteria.brands.includes(tool.brand)) {
      return false;
    }
    
    if (criteria.colors?.length && tool.color && !criteria.colors.includes(tool.color)) {
      return false;
    }
    
    if (criteria.minStock !== undefined && tool.currentStock < criteria.minStock) {
      return false;
    }
    
    if (criteria.maxStock !== undefined && tool.currentStock > criteria.maxStock) {
      return false;
    }
    
    return true;
  });
}

describe('Search Algorithm', () => {
  let testTools: NailTool[];

  beforeEach(() => {
    testTools = [
      {
        id: '1',
        name: 'OPI ネイルラッカー',
        brand: 'OPI',
        categoryId: 'polish',
        description: '発色の良いネイルポリッシュ',
        color: '#FF0000',
        currentStock: 5,
        minimumStock: 2,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
      {
        id: '2',
        name: 'ジェルネイル トップコート',
        brand: 'ネイルズインク',
        categoryId: 'gel',
        description: '長持ちするトップコート',
        color: '',
        currentStock: 10,
        minimumStock: 3,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
      {
        id: '3',
        name: 'キューティクルオイル',
        brand: 'OPI',
        categoryId: 'tool',
        description: '爪と甘皮のケア用オイル',
        currentStock: 2,
        minimumStock: 1,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
    ] as NailTool[];
  });

  describe('calculateSearchScore', () => {
    it('完全一致で最高スコアを返す', () => {
      const score = calculateSearchScore(testTools[0], 'OPI ネイルラッカー');
      expect(score).toBeGreaterThanOrEqual(100);
    });

    it('ブランド名の一致で高スコアを返す', () => {
      const score = calculateSearchScore(testTools[0], 'OPI');
      expect(score).toBeGreaterThan(50);
    });

    it('部分一致でスコアを返す', () => {
      const score = calculateSearchScore(testTools[1], 'トップ');
      expect(score).toBeGreaterThan(0);
    });

    it('一致しない場合は0を返す', () => {
      const score = calculateSearchScore(testTools[0], 'マニキュア');
      expect(score).toBe(0);
    });

    it('大文字小文字を区別しない', () => {
      const score1 = calculateSearchScore(testTools[0], 'opi');
      const score2 = calculateSearchScore(testTools[0], 'OPI');
      expect(score1).toBe(score2);
    });
  });

  describe('filterByMultipleCriteria', () => {
    it('カテゴリーでフィルタリングできる', () => {
      const filtered = filterByMultipleCriteria(testTools, {
        categories: ['polish', 'gel'],
      });
      
      expect(filtered).toHaveLength(2);
      expect(filtered.map(t => t.id)).toContain('1');
      expect(filtered.map(t => t.id)).toContain('2');
    });

    it('ブランドでフィルタリングできる', () => {
      const filtered = filterByMultipleCriteria(testTools, {
        brands: ['OPI'],
      });
      
      expect(filtered).toHaveLength(2);
      expect(filtered.every(t => t.brand === 'OPI')).toBe(true);
    });

    it('在庫数の範囲でフィルタリングできる', () => {
      const filtered = filterByMultipleCriteria(testTools, {
        minStock: 3,
        maxStock: 10,
      });
      
      expect(filtered).toHaveLength(2);
      expect(filtered.map(t => t.id)).toContain('1');
      expect(filtered.map(t => t.id)).toContain('2');
    });

    it('複数条件を組み合わせてフィルタリングできる', () => {
      const filtered = filterByMultipleCriteria(testTools, {
        categories: ['polish'],
        brands: ['OPI'],
        minStock: 3,
      });
      
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('1');
    });

    it('条件に一致しない場合は空配列を返す', () => {
      const filtered = filterByMultipleCriteria(testTools, {
        categories: ['nonexistent'],
      });
      
      expect(filtered).toHaveLength(0);
    });
  });

  describe('検索結果のソート', () => {
    it('スコアの高い順にソートできる', () => {
      const scores = testTools.map(tool => ({
        tool,
        score: calculateSearchScore(tool, 'OPI'),
      }));
      
      scores.sort((a, b) => b.score - a.score);
      
      expect(scores[0].score).toBeGreaterThanOrEqual(scores[1].score);
      expect(scores[1].score).toBeGreaterThanOrEqual(scores[2].score);
    });
  });

  describe('ページネーション', () => {
    it('指定したページサイズで結果を分割できる', () => {
      const pageSize = 2;
      const page = 1;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      
      const paginated = testTools.slice(start, end);
      
      expect(paginated).toHaveLength(2);
      expect(paginated[0].id).toBe('1');
      expect(paginated[1].id).toBe('2');
    });

    it('最終ページで正しい件数を返す', () => {
      const pageSize = 2;
      const page = 2;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      
      const paginated = testTools.slice(start, end);
      
      expect(paginated).toHaveLength(1);
      expect(paginated[0].id).toBe('3');
    });
  });
});