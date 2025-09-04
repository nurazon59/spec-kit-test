# Data Model: ネイル道具管理システム

**Date**: 2025-09-04  
**Version**: 1.0.0

## Core Entities

### NailTool
主要エンティティ：ネイル道具を表現

```typescript
interface NailTool {
  // Identification
  id: string;                    // UUID v4
  createdAt: Date;               // 作成日時
  updatedAt: Date;               // 更新日時
  
  // Basic Information (FR-001)
  name: string;                  // 道具名称（必須、最大100文字）
  brand: string;                 // ブランド名（必須、最大50文字）
  categoryId: string;            // カテゴリーID（必須）
  color?: string;                // 色（オプション、最大30文字）
  purchaseDate?: Date;           // 購入日（オプション）
  price?: number;                // 価格（オプション、0以上）
  
  // Stock Management (FR-002)
  currentStock: number;          // 現在庫数（必須、0以上）
  minimumStock: number;          // 最小在庫数（必須、0以上）
  unit: StockUnit;               // 単位（個、ml、g等）
  
  // Images (FR-005)
  images: ToolImage[];           // 画像配列（最大5枚）
  
  // Expiration (FR-008)
  expirationDate?: Date;         // 有効期限（オプション）
  
  // Metadata
  tags: string[];                // 検索用タグ（最大10個）
  notes?: string;                // 備考（最大500文字）
  isArchived: boolean;           // アーカイブフラグ
}
```

### Category
道具を分類するカテゴリー (FR-003)

```typescript
interface Category {
  id: string;                    // UUID v4
  name: string;                  // カテゴリー名（必須、最大30文字）
  icon?: string;                 // アイコン名（オプション）
  color?: string;                // 表示色（オプション、hex形式）
  sortOrder: number;             // 表示順序
  createdAt: Date;
  
  // Predefined categories
  static readonly DEFAULTS = [
    { name: "ポリッシュ", icon: "polish", color: "#FF69B4" },
    { name: "ジェル", icon: "gel", color: "#9370DB" },
    { name: "ツール", icon: "tool", color: "#4169E1" },
    { name: "消耗品", icon: "consumable", color: "#32CD32" },
    { name: "その他", icon: "other", color: "#808080" }
  ];
}
```

### UsageHistory
道具の使用履歴 (FR-007)

```typescript
interface UsageHistory {
  id: string;                    // UUID v4
  toolId: string;                // 道具ID（必須）
  usedAt: Date;                  // 使用日時（必須）
  quantity: number;              // 使用量（必須、0より大）
  purpose?: string;              // 使用目的（オプション、最大100文字）
  
  // Auto-cleanup: 6ヶ月以上前のレコードは定期削除
}
```

### StockAlert
在庫アラート設定と状態 (FR-006)

```typescript
interface StockAlert {
  id: string;                    // UUID v4
  toolId: string;                // 道具ID（必須）
  type: AlertType;               // アラート種類
  triggeredAt: Date;             // 発火日時
  acknowledgedAt?: Date;         // 確認日時
  message: string;               // メッセージ内容
}

enum AlertType {
  LOW_STOCK = "LOW_STOCK",       // 在庫不足
  EXPIRING_SOON = "EXPIRING_SOON", // 期限切れ間近
  EXPIRED = "EXPIRED"            // 期限切れ
}
```

### ToolImage
道具の画像データ (FR-005)

```typescript
interface ToolImage {
  id: string;                    // UUID v4
  toolId: string;                // 道具ID
  data: string;                  // Base64エンコード画像
  mimeType: ImageMimeType;      // MIME type
  size: number;                  // バイト数（10MB以下）
  width: number;                 // 画像幅
  height: number;                // 画像高さ
  uploadedAt: Date;              // アップロード日時
  sortOrder: number;             // 表示順序（0-4）
}

enum ImageMimeType {
  JPEG = "image/jpeg",
  PNG = "image/png"
}
```

### UserSettings
ユーザー設定（システム全体）

```typescript
interface UserSettings {
  // Alert Settings
  alertDaysBeforeExpiration: number; // 期限切れ警告日数（デフォルト: 7）
  enableStockAlerts: boolean;        // 在庫アラート有効化
  enableExpirationAlerts: boolean;   // 期限切れアラート有効化
  
  // Display Settings  
  defaultView: ViewType;              // デフォルト表示形式
  itemsPerPage: number;               // ページあたり表示件数
  defaultSortBy: SortField;           // デフォルトソート項目
  defaultSortOrder: SortOrder;        // デフォルトソート順
  
  // Storage Settings
  autoCleanupEnabled: boolean;        // 自動クリーンアップ有効化
  compressionQuality: number;         // 画像圧縮品質（0.1-1.0）
}

enum ViewType {
  GRID = "grid",
  LIST = "list",
  CARD = "card"
}
```

## Type Definitions

### Enums and Constants

```typescript
enum StockUnit {
  PIECE = "個",
  MILLILITER = "ml",
  GRAM = "g",
  SHEET = "枚",
  SET = "セット"
}

enum SortField {
  NAME = "name",
  BRAND = "brand", 
  CATEGORY = "category",
  STOCK = "stock",
  EXPIRATION = "expiration",
  CREATED = "created",
  UPDATED = "updated"
}

enum SortOrder {
  ASC = "asc",
  DESC = "desc"
}

// Validation Constants
const LIMITS = {
  MAX_TOOLS: 1000,
  MAX_IMAGES_PER_TOOL: 5,
  MAX_IMAGE_SIZE_MB: 10,
  MAX_TAGS_PER_TOOL: 10,
  HISTORY_RETENTION_MONTHS: 6,
  LOCALSTORAGE_LIMIT_MB: 5
} as const;
```

## State Transitions

### Tool Lifecycle

```
Created → Active → Low Stock → Out of Stock → Archived
           ↓         ↓            ↓
        Expiring → Expired → Archived
```

### Alert Lifecycle

```
Triggered → Notified → Acknowledged → Resolved
              ↓
           Snoozed → Retriggered
```

## Validation Rules

### NailTool Validation

```typescript
const nailToolSchema = z.object({
  name: z.string().min(1).max(100),
  brand: z.string().min(1).max(50),
  categoryId: z.string().uuid(),
  color: z.string().max(30).optional(),
  purchaseDate: z.date().max(new Date()).optional(),
  price: z.number().nonnegative().optional(),
  currentStock: z.number().nonnegative().int(),
  minimumStock: z.number().nonnegative().int(),
  unit: z.nativeEnum(StockUnit),
  images: z.array(toolImageSchema).max(5),
  expirationDate: z.date().optional(),
  tags: z.array(z.string().max(20)).max(10),
  notes: z.string().max(500).optional(),
  isArchived: z.boolean()
});
```

### Business Rules

1. **在庫管理**:
   - currentStock < minimumStock → LOW_STOCK alert
   - currentStock = 0 → グレーアウト表示
   - 使用記録時: currentStock -= quantity

2. **期限管理**:
   - expirationDate - 7 days <= today → EXPIRING_SOON alert  
   - expirationDate < today → EXPIRED alert

3. **画像管理**:
   - 各画像 <= 10MB
   - 合計5枚まで
   - JPEG/PNG形式のみ
   - 自動圧縮（quality: 0.7）

4. **データ保持**:
   - UsageHistory: 6ヶ月以上前は自動削除
   - StockAlert: 確認済み30日後に削除
   - ToolImage: 道具削除時に同時削除

## Storage Schema

### LocalStorage Structure

```typescript
interface StorageSchema {
  version: string;              // Schema version for migration
  lastSync: Date;               // Last data update timestamp
  
  // Data collections
  tools: Record<string, NailTool>;
  categories: Record<string, Category>;
  history: Record<string, UsageHistory>;
  alerts: Record<string, StockAlert>;
  settings: UserSettings;
  
  // Indexes for search performance
  indexes: {
    byCategory: Record<string, string[]>;  // categoryId → toolIds
    byBrand: Record<string, string[]>;     // brand → toolIds
    byColor: Record<string, string[]>;     // color → toolIds
  };
}
```

### Migration Strategy

```typescript
interface Migration {
  fromVersion: string;
  toVersion: string;
  migrate: (oldData: any) => StorageSchema;
}

// Example migration
const migration_1_0_to_1_1: Migration = {
  fromVersion: "1.0.0",
  toVersion: "1.1.0",
  migrate: (oldData) => {
    // Add new fields with defaults
    return {
      ...oldData,
      settings: {
        ...oldData.settings,
        compressionQuality: 0.7  // New field
      }
    };
  }
};
```

## Query Patterns

### Search Operations (FR-004)

```typescript
interface SearchQuery {
  text?: string;           // Free text search
  categoryIds?: string[];  // Filter by categories
  brands?: string[];       // Filter by brands
  colors?: string[];       // Filter by colors
  hasLowStock?: boolean;   // Show only low stock items
  isExpiring?: boolean;    // Show expiring items
  sortBy?: SortField;
  sortOrder?: SortOrder;
  limit?: number;
  offset?: number;
}

// Search implementation uses indexes for performance
```

### Aggregations

```typescript
interface DashboardStats {
  totalTools: number;
  totalValue: number;
  lowStockCount: number;
  expiringCount: number;
  categoryCounts: Record<string, number>;
  recentUsage: UsageHistory[];
}
```