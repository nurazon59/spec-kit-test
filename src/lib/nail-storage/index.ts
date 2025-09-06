import { 
  NailTool, 
  Category, 
  UsageHistory, 
  StorageSchema,
  ViewType,
  SortField,
  SortOrder,
  LIMITS,
  AlertType,
  StockAlert
} from '../../types/models';

const STORAGE_KEY = 'nail-tool-manager';
const STORAGE_VERSION = '1.0.0';

type SerializedValue = string | number | boolean | null | SerializedValue[] | { [key: string]: SerializedValue };

export interface ExportData {
  version: string;
  exportedAt: string;
  data: StorageSchema;
}

export interface StorageOptions {
  autoCleanup?: boolean;
  maxAge?: number; // in days
  compressionQuality?: number;
}

const defaultOptions: StorageOptions = {
  autoCleanup: true,
  maxAge: 180, // 6 months
  compressionQuality: 0.7
};

function initializeStorage(): StorageSchema {
  return {
    version: STORAGE_VERSION,
    lastSync: new Date(),
    tools: {},
    categories: {},
    history: {},
    alerts: {},
    settings: {
      viewType: ViewType.GRID,
      sortField: SortField.NAME,
      sortOrder: SortOrder.ASC,
      alertSettings: {
        lowStockThreshold: 3,
        expirationWarningDays: 7,
        enableNotifications: true,
        notificationTime: '09:00'
      },
      displaySettings: {
        showArchived: false,
        itemsPerPage: 20,
        defaultCategory: null
      }
    },
    indexes: {
      byCategory: {},
      byBrand: {},
      byColor: {}
    }
  };
}

function serializeDates<T>(obj: T): SerializedValue {
  if (obj instanceof Date) {
    return obj.toISOString();
  }
  if (Array.isArray(obj)) {
    return obj.map(item => serializeDates(item));
  }
  if (obj !== null && typeof obj === 'object') {
    const result: { [key: string]: SerializedValue } = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = serializeDates(value);
    }
    return result;
  }
  return obj as SerializedValue;
}

function deserializeDates(obj: unknown, dateFields: string[] = ['createdAt', 'updatedAt', 'lastSync', 'purchaseDate', 'expirationDate', 'usedAt', 'triggeredAt', 'acknowledgedAt']): unknown {
  if (typeof obj === 'string' && dateFields.some(field => obj.includes(field))) {
    const date = new Date(obj);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }
  if (Array.isArray(obj)) {
    return obj.map(item => deserializeDates(item, dateFields));
  }
  if (obj !== null && typeof obj === 'object') {
    const result: { [key: string]: unknown } = {};
    for (const [key, value] of Object.entries(obj)) {
      if (dateFields.includes(key) && typeof value === 'string') {
        const date = new Date(value);
        result[key] = !isNaN(date.getTime()) ? date : value;
      } else {
        result[key] = deserializeDates(value, dateFields);
      }
    }
    return result;
  }
  return obj;
}

function updateIndexes(data: StorageSchema, tool: NailTool): void {
  // カテゴリインデックス
  if (!data.indexes.byCategory[tool.categoryId]) {
    data.indexes.byCategory[tool.categoryId] = [];
  }
  if (!data.indexes.byCategory[tool.categoryId].includes(tool.id)) {
    data.indexes.byCategory[tool.categoryId].push(tool.id);
  }
  
  // ブランドインデックス
  if (!data.indexes.byBrand[tool.brand]) {
    data.indexes.byBrand[tool.brand] = [];
  }
  if (!data.indexes.byBrand[tool.brand].includes(tool.id)) {
    data.indexes.byBrand[tool.brand].push(tool.id);
  }
  
  if (tool.color) {
    if (!data.indexes.byColor[tool.color]) {
      data.indexes.byColor[tool.color] = [];
    }
    if (!data.indexes.byColor[tool.color].includes(tool.id)) {
      data.indexes.byColor[tool.color].push(tool.id);
    }
  }
}

function removeFromIndexes(data: StorageSchema, tool: NailTool): void {
  if (data.indexes.byCategory[tool.categoryId]) {
    data.indexes.byCategory[tool.categoryId] = 
      data.indexes.byCategory[tool.categoryId].filter(id => id !== tool.id);
  }
  
  if (data.indexes.byBrand[tool.brand]) {
    data.indexes.byBrand[tool.brand] = 
      data.indexes.byBrand[tool.brand].filter(id => id !== tool.id);
  }
  
  if (tool.color && data.indexes.byColor[tool.color]) {
    data.indexes.byColor[tool.color] = 
      data.indexes.byColor[tool.color].filter(id => id !== tool.id);
  }
}

function validateTool(tool: Partial<NailTool>): NailTool {
  const now = new Date().toISOString();
  
  const fullTool = {
    id: tool.id || crypto.randomUUID(),
    createdAt: tool.createdAt || now,
    updatedAt: tool.updatedAt || now,
    name: tool.name || '',
    brand: tool.brand || '',
    categoryId: tool.categoryId || 'other',
    stock: tool.stock || {
      quantity: 0,
      unit: '個',
      minimumQuantity: 1
    },
    images: tool.images || [],
    tags: tool.tags || [],
    isArchived: tool.isArchived || false,
    usageHistory: tool.usageHistory || [],
    ...tool
  } as NailTool;
  
  // バリデーション
  if (!fullTool.name) {
    throw new Error('Tool name is required for validation');
  }
  
  // カテゴリーの検証
  const validCategories = ['polish', 'gel', 'tool', 'consumable', 'other'];
  if (!validCategories.includes(fullTool.categoryId)) {
    throw new Error(`Invalid category: ${fullTool.categoryId}`);
  }
  
  return fullTool;
}

export async function getTool(id: string): Promise<{ tool: NailTool | null }> {
  const data = getStorageData();
  return { tool: data.tools[id] || null };
}

export async function listTools(includeArchived = false): Promise<NailTool[]> {
  const data = getStorageData();
  const tools = Object.values(data.tools);
  
  if (!includeArchived) {
    return tools.filter(tool => !tool.isArchived);
  }
  
  return tools;
}

export async function deleteTool(id: string): Promise<boolean> {
  const data = getStorageData();
  const tool = data.tools[id];
  
  if (!tool) {
    return false;
  }
  
  removeFromIndexes(data, tool);
  delete data.tools[id];
  
  setStorageData(data);
  return true;
}

export async function bulkUpdateTools(tools: Partial<NailTool>[]): Promise<{ success: number; failed: number }> {
  const data = getStorageData();
  let success = 0;
  let failed = 0;
  
  for (const toolUpdate of tools) {
    try {
      if (!toolUpdate.id) {
        failed++;
        continue;
      }
      
      const existingTool = data.tools[toolUpdate.id];
      if (!existingTool) {
        failed++;
        continue;
      }
      
      const updatedTool = {
        ...existingTool,
        ...toolUpdate,
        updatedAt: new Date().toISOString()
      };
      
      // インデックスの更新
      removeFromIndexes(data, existingTool);
      updateIndexes(data, updatedTool);
      
      data.tools[toolUpdate.id] = updatedTool;
      success++;
    } catch (error) {
      failed++;
    }
  }
  
  if (success > 0) {
    setStorageData(data);
  }
  
  return { success, failed };
}

// アラート生成（シンプル版）
function generateAlerts(tool: NailTool): StockAlert | null {
  // 在庫不足アラート
  if (tool.stock.quantity < tool.stock.minimumQuantity) {
    return {
      id: `alert-${tool.id}-${Date.now()}`,
      toolId: tool.id,
      type: AlertType.LOW_STOCK,
      message: `${tool.name}の在庫が不足しています（残り${tool.stock.quantity}${tool.stock.unit}）`,
      severity: 'warning',
      createdAt: new Date().toISOString(),
      acknowledged: false
    };
  }
  
  return null;
}

export async function saveCategory(category: Category): Promise<Category> {
  const data = getStorageData();
  const id = category.id || crypto.randomUUID();
  
  const fullCategory = {
    ...category,
    id,
    sortOrder: category.sortOrder ?? Object.keys(data.categories).length,
    createdAt: category.createdAt || new Date().toISOString()
  };
  
  data.categories[id] = fullCategory;
  setStorageData(data);
  
  return fullCategory;
}

export async function listCategories(): Promise<Category[]> {
  const data = getStorageData();
  return Object.values(data.categories)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export async function addHistory(history: UsageHistory): Promise<UsageHistory> {
  const data = getStorageData();
  const id = crypto.randomUUID();
  
  const fullHistory = {
    ...history,
    id,
    usedAt: new Date()
  };
  
  data.history[id] = fullHistory;
  setStorageData(data);
  
  return fullHistory;
}

export async function getToolHistory(toolId: string): Promise<UsageHistory[]> {
  const data = getStorageData();
  return Object.values(data.history)
    .filter(h => h.toolId === toolId)
    .sort((a, b) => {
      const dateA = a.usedAt instanceof Date ? a.usedAt : new Date(a.usedAt);
      const dateB = b.usedAt instanceof Date ? b.usedAt : new Date(b.usedAt);
      return dateB.getTime() - dateA.getTime();
    });
}

export async function getUsageStats(startDate: Date, endDate: Date): Promise<{ [toolId: string]: number }> {
  const data = getStorageData();
  const stats: { [toolId: string]: number } = {};
  
  for (const history of Object.values(data.history)) {
    const usedAt = history.usedAt instanceof Date ? history.usedAt : new Date(history.usedAt);
    
    if (usedAt >= startDate && usedAt <= endDate) {
      if (!stats[history.toolId]) {
        stats[history.toolId] = 0;
      }
      stats[history.toolId] += history.quantity;
    }
  }
  
  return stats;
}

export async function saveTool(tool: Partial<NailTool>): Promise<NailTool> {
  const data = getStorageData();
  
  // 容量チェック
  const storageSize = JSON.stringify(data).length;
  if (storageSize > LIMITS.LOCALSTORAGE_LIMIT_MB * 1024 * 1024 * 0.9) {
    throw new Error('ストレージ容量が不足しています');
  }
  
  const validatedTool = validateTool(tool);
  
  // 画像数の制限
  if (validatedTool.images.length > LIMITS.MAX_IMAGES_PER_TOOL) {
    throw new Error(`画像は最大${LIMITS.MAX_IMAGES_PER_TOOL}枚までです`);
  }
  
  // タグ数の制限
  if (validatedTool.tags.length > LIMITS.MAX_TAGS_PER_TOOL) {
    throw new Error(`タグは最大${LIMITS.MAX_TAGS_PER_TOOL}個までです`);
  }
  
  // 既存のツールの場合はインデックスを更新
  const existingTool = data.tools[validatedTool.id];
  if (existingTool) {
    removeFromIndexes(data, existingTool);
  }
  
  // 新しいツールを保存
  data.tools[validatedTool.id] = validatedTool;
  updateIndexes(data, validatedTool);
  
  // アラートチェック
  const alert = generateAlerts(validatedTool);
  if (alert) {
    data.alerts[alert.id] = alert;
  }
  
  data.lastSync = new Date();
  setStorageData(data);
  
  return validatedTool;
}

export function getStorageData(): StorageSchema {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return initializeStorage();
    }
    
    const parsed = JSON.parse(stored);
    const deserialized = deserializeDates(parsed) as StorageSchema;
    
    // バージョンチェック
    if (!deserialized.version || deserialized.version !== STORAGE_VERSION) {
      console.warn('Storage version mismatch, reinitializing...');
      return initializeStorage();
    }
    
    return deserialized;
  } catch (error) {
    console.error('Failed to load storage data:', error);
    return initializeStorage();
  }
}

export async function setStorageData(data: StorageSchema): Promise<void> {
  try {
    const serialized = serializeDates(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw new Error('ストレージ容量が不足しています。不要なデータを削除してください。');
    }
    throw error;
  }
}

export async function clearStorageData(): Promise<void> {
  localStorage.removeItem(STORAGE_KEY);
}

export async function exportData(): Promise<ExportData> {
  const data = getStorageData();
  return {
    version: STORAGE_VERSION,
    exportedAt: new Date().toISOString(),
    data: serializeDates(data) as StorageSchema
  };
}

export async function importData(importData: unknown): Promise<void> {
  if (!importData || typeof importData !== 'object') {
    throw new Error('Invalid import data');
  }
  
  const data = importData as ExportData;
  
  if (!data.version || !data.data) {
    throw new Error('Invalid import data format');
  }
  
  const deserialized = deserializeDates(data.data) as StorageSchema;
  await setStorageData(deserialized);
}

export async function getStorageSize(): Promise<{ used: number; limit: number; percentage: number }> {
  const data = getStorageData();
  const serialized = JSON.stringify(data);
  const used = serialized.length;
  const limit = LIMITS.LOCALSTORAGE_LIMIT_MB * 1024 * 1024;
  
  return {
    used,
    limit,
    percentage: (used / limit) * 100
  };
}

// CLI互換性のためのエイリアス
export const getStorageInfo = getStorageSize;

export async function clearStorage(force: boolean = false): Promise<void> {
  if (force) {
    await clearStorageData();
  } else {
    throw new Error('clearStorage requires force parameter to be true');
  }
}

export async function cleanupStorage(): Promise<{
  historyDeleted: number;
  alertsDeleted: number;
  bytesFreed: number;
}> {
  const data = getStorageData();
  const before = JSON.stringify(data).length;
  
  const now = Date.now();
  const sixMonthsAgo = now - (180 * 24 * 60 * 60 * 1000);
  
  let historyDeleted = 0;
  let alertsDeleted = 0;
  
  // 古い履歴を削除
  for (const [id, history] of Object.entries(data.history)) {
    const usedAt = history.usedAt instanceof Date ? history.usedAt.getTime() : new Date(history.usedAt).getTime();
    if (usedAt < sixMonthsAgo) {
      delete data.history[id];
      historyDeleted++;
    }
  }
  
  // 古いアラートを削除
  for (const [id, alert] of Object.entries(data.alerts)) {
    const createdAt = new Date(alert.createdAt).getTime();
    if (createdAt < sixMonthsAgo && alert.acknowledged) {
      delete data.alerts[id];
      alertsDeleted++;
    }
  }
  
  setStorageData(data);
  
  const after = JSON.stringify(data).length;
  const bytesFreed = before - after;
  
  return {
    historyDeleted,
    alertsDeleted,
    bytesFreed
  };
}