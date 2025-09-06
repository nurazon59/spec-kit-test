export enum StockUnit {
  PIECE = "個",
  MILLILITER = "ml",
  GRAM = "g",
  SHEET = "枚",
  SET = "セット"
}

export enum AlertType {
  LOW_STOCK = "LOW_STOCK",
  EXPIRING_SOON = "EXPIRING_SOON",
  EXPIRED = "EXPIRED"
}

export enum ImageMimeType {
  JPEG = "image/jpeg",
  PNG = "image/png"
}

export enum ViewType {
  GRID = "grid",
  LIST = "list",
  CARD = "card"
}

export enum SortField {
  NAME = "name",
  BRAND = "brand",
  CATEGORY = "category",
  STOCK = "stock",
  EXPIRATION = "expiration",
  CREATED = "created",
  UPDATED = "updated",
  PRICE = "price"
}

export enum SortOrder {
  ASC = "asc",
  DESC = "desc"
}

export interface ToolImage {
  id: string;
  url: string;
  thumbnail?: string;
  createdAt: string;
}

export interface StockInfo {
  quantity: number;
  unit: string;
  minimumQuantity: number;
  lastUsed?: string;
}

export interface UsageHistoryEntry {
  id: string;
  date: string;
  quantity: number;
  purpose?: string;
}

export interface NailTool {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  description?: string;
  color?: string;
  colorCode?: string;
  purchaseDate?: string;
  expirationDate?: string;
  stock: StockInfo;
  images: ToolImage[];
  tags: string[];
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  usageHistory: UsageHistoryEntry[];
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  sortOrder: number;
  createdAt: string;
}

export const DEFAULT_CATEGORIES = [
  { name: "ポリッシュ", icon: "polish", color: "#FF69B4" },
  { name: "ジェル", icon: "gel", color: "#9370DB" },
  { name: "ツール", icon: "tool", color: "#4169E1" },
  { name: "消耗品", icon: "consumable", color: "#32CD32" },
  { name: "その他", icon: "other", color: "#808080" }
];

export interface UsageHistory {
  id: string;
  toolId: string;
  usedAt: Date;
  quantity: number;
  purpose?: string;
}

export interface StockAlert {
  id: string;
  toolId: string;
  type: AlertType;
  message: string;
  severity: 'info' | 'warning' | 'error';
  createdAt: string;
  acknowledged: boolean;
  acknowledgedAt?: string;
}

export interface UserSettings {
  viewType: ViewType;
  sortField: SortField;
  sortOrder: SortOrder;
  alertSettings: {
    lowStockThreshold: number;
    expirationWarningDays: number;
    enableNotifications: boolean;
    notificationTime: string;
  };
  displaySettings: {
    showArchived: boolean;
    itemsPerPage: number;
    defaultCategory: string | null;
  };
}

export interface StorageSchema {
  version: string;
  lastSync: Date;
  
  tools: Record<string, NailTool>;
  categories: Record<string, Category>;
  history: Record<string, UsageHistory>;
  alerts: Record<string, StockAlert>;
  settings: UserSettings;
  
  indexes: {
    byCategory: Record<string, string[]>;
    byBrand: Record<string, string[]>;
    byColor: Record<string, string[]>;
  };
  
  [key: string]: unknown;
}

export interface SearchQuery {
  query: string;
  filters?: {
    categories: string[];
    brands: string[];
    colors: string[];
    tags: string[];
    includeArchived: boolean;
  };
  pagination?: {
    page: number;
    limit: number;
  };
}

export interface SearchResult {
  items: NailTool[];
  total: number;
  page: number;
  pages: number;
  query: SearchQuery;
}

export interface NailToolSummary {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  stock: number;
  thumbnail?: string;
}

export interface AlertCheckResult {
  newAlerts: StockAlert[];
  updatedCount: number;
}

export interface DashboardStats {
  totalTools: number;
  totalValue: number;
  lowStockCount: number;
  expiringCount: number;
  categoryCounts: Record<string, number>;
  recentUsage: UsageHistory[];
}

export const LIMITS = {
  MAX_TOOLS: 1000,
  MAX_IMAGES_PER_TOOL: 5,
  MAX_IMAGE_SIZE_MB: 10,
  MAX_TAGS_PER_TOOL: 10,
  HISTORY_RETENTION_MONTHS: 6,
  LOCALSTORAGE_LIMIT_MB: 5
} as const;