import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as storage from '../../src/lib/nail-storage';
import { 
  NailTool, 
  Category, 
  UsageHistory, 
  StorageSchema,
  ViewType,
  SortField,
  SortOrder 
} from '../../src/types/models';

describe('nail-storage契約テスト', () => {
  beforeEach(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.clear();
    }
    vi.clearAllMocks();
  });

  describe('ツール操作', () => {
    it('saveTool: ツールを保存または更新できる', async () => {
      const tool: NailTool = {
        id: 'tool-1',
        name: 'OPIネイルポリッシュ',
        brand: 'OPI',
        categoryId: 'polish',
        stock: {
          quantity: 5,
          unit: '個',
          minimumQuantity: 2
        },
        usageHistory: [],
        images: [],
        tags: [],
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const saved = await storage.saveTool(tool);
      expect(saved.tool).toEqual(tool);
      expect(saved.tool.id).toBe('tool-1');
    });

    it('getTool: IDでツールを取得できる', async () => {
      const tool: NailTool = {
        id: 'tool-2',
        name: 'ジェルネイル',
        brand: 'SHEIN',
        categoryId: 'gel',
        currentStock: 3,
        minimumStock: 1,
        unit: StockUnit.PIECE,
        images: [],
        tags: [],
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await storage.saveTool(tool);
      const retrieved = await storage.getTool('tool-2');
      expect(retrieved.tool).toEqual(tool);
    });

    it('getTool: 存在しないツールの場合nullを返す', async () => {
      const retrieved = await storage.getTool('non-existent');
      expect(retrieved.tool).toBeNull();
    });

    it('listTools: すべてのツールをリスト表示できる', async () => {
      const tool1: NailTool = {
        id: 'tool-3',
        name: 'ツール1',
        brand: 'ブランド1',
        categoryId: 'polish',
        stock: {
          quantity: 5,
          unit: '個',
          minimumQuantity: 2
        },
        usageHistory: [],
        images: [],
        tags: [],
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const tool2: NailTool = {
        id: 'tool-4',
        name: 'ツール2',
        brand: 'ブランド2',
        categoryId: 'gel',
        currentStock: 3,
        minimumStock: 1,
        unit: StockUnit.PIECE,
        images: [],
        tags: [],
        isArchived: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await storage.saveTool(tool1);
      await storage.saveTool(tool2);

      const result = await storage.listTools(false);
      expect(result.tools).toHaveLength(1);
      expect(result.tools[0]).toEqual(tool1);

      const allResult = await storage.listTools(true);
      expect(allResult.tools).toHaveLength(2);
    });

    it('deleteTool: ツールを削除できる', async () => {
      const tool: NailTool = {
        id: 'tool-5',
        name: '削除するツール',
        brand: 'ブランド',
        categoryId: 'polish',
        currentStock: 1,
        minimumStock: 0,
        unit: StockUnit.PIECE,
        images: [],
        tags: [],
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await storage.saveTool(tool);
      const deleted = await storage.deleteTool('tool-5');
      expect(deleted).toBe(true);

      const retrieved = await storage.getTool('tool-5');
      expect(retrieved.tool).toBeNull();
    });

    it('bulkUpdateTools: 複数のツールを一度に更新できる', async () => {
      const tools: NailTool[] = [
        {
          id: 'tool-6',
          name: 'ツール6',
          brand: 'ブランド',
          categoryId: 'polish',
          currentStock: 5,
          minimumStock: 2,
          unit: StockUnit.PIECE,
          images: [],
          tags: [],
          isArchived: false,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'tool-7',
          name: 'ツール7',
          brand: 'ブランド',
          categoryId: 'gel',
          currentStock: 3,
          minimumStock: 1,
          unit: StockUnit.PIECE,
          images: [],
          tags: [],
          isArchived: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      const result = await storage.bulkUpdateTools(tools);
      expect(result.updated).toBe(2);
      expect(result.failed).toBe(0);
    });
  });

  describe('カテゴリ操作', () => {
    it('saveCategory: カテゴリを保存できる', async () => {
      const category: Category = {
        id: 'cat-1',
        name: 'ポリッシュ',
        icon: 'polish',
        color: '#FF69B4',
        sortOrder: 0,
        createdAt: new Date()
      };

      const saved = await storage.saveCategory(category);
      expect(saved).toEqual(category);
    });

    it('listCategories: すべてのカテゴリをリスト表示できる', async () => {
      const cat1: Category = {
        id: 'cat-1',
        name: 'ポリッシュ',
        sortOrder: 0,
        createdAt: new Date()
      };

      const cat2: Category = {
        id: 'cat-2',
        name: 'ジェル',
        sortOrder: 1,
        createdAt: new Date()
      };

      await storage.saveCategory(cat1);
      await storage.saveCategory(cat2);

      const categories = await storage.listCategories();
      expect(categories).toHaveLength(2);
      expect(categories).toEqual(expect.arrayContaining([cat1, cat2]));
    });
  });

  describe('使用履歴操作', () => {
    it('addHistory: 使用履歴を追加できる', async () => {
      const history: UsageHistory = {
        id: 'hist-1',
        toolId: 'tool-1',
        usedAt: new Date(),
        quantity: 1,
        purpose: 'ネイルアート'
      };

      const added = await storage.addHistory(history);
      expect(added).toEqual(history);
    });

    it('getToolHistory: ツールの履歴を取得できる', async () => {
      const history1: UsageHistory = {
        id: 'hist-1',
        toolId: 'tool-1',
        usedAt: new Date(),
        quantity: 1
      };

      const history2: UsageHistory = {
        id: 'hist-2',
        toolId: 'tool-1',
        usedAt: new Date(),
        quantity: 2
      };

      await storage.addHistory(history1);
      await storage.addHistory(history2);

      const histories = await storage.getToolHistory('tool-1', 50);
      expect(histories).toHaveLength(2);
    });
  });

  describe('ストレージ管理', () => {
    it('getStorageInfo: ストレージ使用状況を取得できる', async () => {
      const info = await storage.getStorageInfo();
      expect(info).toHaveProperty('used');
      expect(info).toHaveProperty('limit');
      expect(info).toHaveProperty('percentage');
      expect(info.limit).toBe(5 * 1024 * 1024); // 5MB
    });

    it('cleanupStorage: 古いデータをクリーンアップできる', async () => {
      const result = await storage.cleanupStorage();
      expect(result).toHaveProperty('historyDeleted');
      expect(result).toHaveProperty('alertsDeleted');
      expect(result).toHaveProperty('bytesFreed');
    });

    it('exportData: すべてのデータをエクスポートできる', async () => {
      const tool: NailTool = {
        id: 'tool-export',
        name: 'エクスポートテスト',
        brand: 'テスト',
        categoryId: 'polish',
        currentStock: 1,
        minimumStock: 0,
        unit: StockUnit.PIECE,
        images: [],
        tags: [],
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await storage.saveTool(tool);
      const exported = await storage.exportData();
      expect(exported).toHaveProperty('version');
      expect(exported).toHaveProperty('tools');
      expect(exported.tools['tool-export']).toBeDefined();
    });

    it('importData: データをインポートできる', async () => {
      const data: StorageSchema = {
        version: '1.0.0',
        lastSync: new Date(),
        tools: {
          'tool-import': {
            id: 'tool-import',
            name: 'インポートテスト',
            brand: 'テスト',
            categoryId: 'polish',
            currentStock: 1,
            minimumStock: 0,
            unit: StockUnit.PIECE,
            images: [],
            tags: [],
            isArchived: false,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        },
        categories: {},
        history: {},
        alerts: {},
        settings: {
          alertDaysBeforeExpiration: 7,
          enableStockAlerts: true,
          enableExpirationAlerts: true,
          defaultView: ViewType.GRID,
          itemsPerPage: 20,
          defaultSortBy: SortField.NAME,
          defaultSortOrder: SortOrder.ASC,
          autoCleanupEnabled: true,
          compressionQuality: 0.7
        },
        indexes: {
          byCategory: {},
          byBrand: {},
          byColor: {}
        }
      };

      await storage.importData(data);
      const result = await storage.getTool('tool-import');
      expect(result.tool).toBeDefined();
      expect(result.tool?.name).toBe('インポートテスト');
    });

    it('clearStorage: すべてのデータをクリアできる', async () => {
      const tool: NailTool = {
        id: 'tool-clear',
        name: 'クリアテスト',
        brand: 'テスト',
        categoryId: 'polish',
        currentStock: 1,
        minimumStock: 0,
        unit: StockUnit.PIECE,
        images: [],
        tags: [],
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await storage.saveTool(tool);
      await storage.clearStorage(true);
      const retrieved = await storage.getTool('tool-clear');
      expect(retrieved.tool).toBeNull();
    });
  });
});