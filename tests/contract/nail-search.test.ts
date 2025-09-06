import { describe, it, expect, beforeEach } from 'vitest';
import * as search from '../../src/lib/nail-search';
import * as storage from '../../src/lib/nail-storage';
import { NailTool, Category, StockUnit, SortField, SortOrder } from '../../src/types/models';

describe('nail-search契約テスト', () => {
  beforeEach(async () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.clear();
    }
    
    // テスト用カテゴリをセットアップ
    const categories: Category[] = [
      { id: 'polish', name: 'ポリッシュ', sortOrder: 0, createdAt: new Date() },
      { id: 'gel', name: 'ジェル', sortOrder: 1, createdAt: new Date() }
    ];
    
    for (const cat of categories) {
      await storage.saveCategory(cat);
    }
    
    // テスト用ツールをセットアップ
    const tools: NailTool[] = [
      {
        id: 'tool-1',
        name: 'OPIネイルポリッシュ',
        brand: 'OPI',
        categoryId: 'polish',
        color: 'レッド',
        currentStock: 5,
        minimumStock: 2,
        unit: StockUnit.PIECE,
        price: 1500,
        images: [],
        tags: ['ポリッシュ', 'レッド'],
        isArchived: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'tool-2',
        name: 'ジェルネイル',
        brand: 'SHEIN',
        categoryId: 'gel',
        color: 'ピンク',
        currentStock: 1,
        minimumStock: 3,
        unit: StockUnit.MILLILITER,
        price: 800,
        images: [],
        tags: ['ジェル', 'ピンク'],
        isArchived: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'tool-3',
        name: 'トップコート',
        brand: 'OPI',
        categoryId: 'polish',
        currentStock: 0,
        minimumStock: 1,
        unit: StockUnit.PIECE,
        price: 2000,
        expirationDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5日後
        images: [],
        tags: ['トップコート'],
        isArchived: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    for (const tool of tools) {
      await storage.saveTool(tool);
    }
  });

  describe('検索操作', () => {
    it('searchTools: テキスト検索ができる', async () => {
      const result = await search.searchTools({
        text: 'OPI',
        limit: 10,
        offset: 0
      });
      
      expect(result.total).toBe(2);
      expect(result.tools).toHaveLength(2);
      expect(result.tools.every(t => t.brand === 'OPI' || t.name.includes('OPI'))).toBe(true);
    });

    it('searchTools: カテゴリでフィルタリングできる', async () => {
      const result = await search.searchTools({
        categoryIds: ['gel'],
        limit: 10,
        offset: 0
      });
      
      expect(result.total).toBe(1);
      expect(result.tools[0].categoryId).toBe('gel');
    });

    it('searchTools: 価格範囲でフィルタリングできる', async () => {
      const result = await search.searchTools({
        priceRange: { min: 1000, max: 1600 },
        limit: 10,
        offset: 0
      });
      
      expect(result.total).toBe(1);
      expect(result.tools[0].price).toBeGreaterThanOrEqual(1000);
      expect(result.tools[0].price).toBeLessThanOrEqual(1600);
    });

    it('searchTools: ソート順を指定できる', async () => {
      const result = await search.searchTools({
        sortBy: SortField.PRICE,
        sortOrder: SortOrder.ASC,
        limit: 10,
        offset: 0
      });
      
      if (result.tools.length >= 2) {
        expect(result.tools[0].price).toBeLessThanOrEqual(result.tools[1].price!);
      }
    });
  });

  describe('フィルタ操作', () => {
    it('filterByCategory: カテゴリでフィルタできる', async () => {
      const tools = await search.filterByCategory('polish');
      expect(tools).toHaveLength(2);
      expect(tools.every(t => t.categoryId === 'polish')).toBe(true);
    });

    it('filterByBrand: ブランドでフィルタできる', async () => {
      const tools = await search.filterByBrand('OPI');
      expect(tools).toHaveLength(2);
      expect(tools.every(t => t.brand === 'OPI')).toBe(true);
    });

    it('filterByColor: 色でフィルタできる', async () => {
      const tools = await search.filterByColor('レッド');
      expect(tools).toHaveLength(1);
      expect(tools[0].color).toBe('レッド');
    });

    it('getLowStockTools: 在庫不足のツールを取得できる', async () => {
      const tools = await search.getLowStockTools();
      expect(tools).toHaveLength(2); // tool-2とtool-3
      expect(tools.every(t => t.isLowStock)).toBe(true);
    });

    it('getExpiringTools: 期限切れ間近のツールを取得できる', async () => {
      const tools = await search.getExpiringTools(7);
      expect(tools).toHaveLength(1); // tool-3
      expect(tools[0].isExpiring).toBe(true);
    });
  });

  describe('サジェスト操作', () => {
    it('getSuggestions: 検索候補を取得できる', async () => {
      const suggestions = await search.getSuggestions('OP', 5);
      expect(suggestions).toHaveLength(2);
      expect(suggestions.some(s => s.text === 'OPI')).toBe(true);
      expect(suggestions.some(s => s.text === 'OPIネイルポリッシュ')).toBe(true);
    });
  });

  describe('インデックス操作', () => {
    it('rebuildIndexes: インデックスを再構築できる', async () => {
      const result = await search.rebuildIndexes();
      expect(result.indexCount).toBeGreaterThan(0);
      expect(result.duration).toBeGreaterThanOrEqual(0);
    });
  });

  describe('統計操作', () => {
    it('getFacets: ファセット統計を取得できる', async () => {
      const facets = await search.getFacets();
      
      expect(facets.categories).toBeDefined();
      expect(facets.categories).toHaveLength(2);
      expect(facets.categories[0].count).toBeGreaterThan(0);
      
      expect(facets.brands).toBeDefined();
      expect(facets.brands.some(b => b.name === 'OPI' && b.count === 2)).toBe(true);
      
      expect(facets.colors).toBeDefined();
    });
  });
});