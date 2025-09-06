# ネイル道具管理システム API ドキュメント

## 概要
ネイル道具管理システムの3つのコアライブラリのAPIリファレンスです。

## nail-storage ライブラリ

### `saveTool(tool: Partial<NailTool>): Promise<{ tool: NailTool }>`
道具を保存または更新します。

```typescript
const result = await saveTool({
  name: 'OPI ネイルラッカー',
  brand: 'OPI',
  categoryId: 'polish',
  currentStock: 5,
  minimumStock: 2
});
```

### `getTool(id: string): Promise<{ tool: NailTool | null }>`
IDで道具を取得します。

```typescript
const { tool } = await getTool('tool-123');
if (tool) {
  console.log(tool.name);
}
```

### `listTools(includeArchived?: boolean): Promise<{ tools: NailTool[] }>`
すべての道具をリスト表示します。

```typescript
const { tools } = await listTools(false); // アーカイブ済みを除外
```

### `deleteTool(id: string): Promise<boolean>`
道具を削除します。

```typescript
const success = await deleteTool('tool-123');
```

### `recordUsage(toolId: string, usage: UsageInfo): Promise<{ success: boolean }>`
使用履歴を記録します。

```typescript
await recordUsage('tool-123', {
  quantity: 1,
  purpose: 'セルフネイル',
  date: '2024-01-15'
});
```

## nail-search ライブラリ

### `searchTools(query: SearchQuery): Promise<SearchResult>`
道具を検索します。

```typescript
const results = await searchTools({
  query: 'OPI',
  filters: {
    categories: ['polish'],
    includeArchived: false
  }
});
```

### `filterByCategory(categoryIds: string[]): Promise<NailToolSummary[]>`
カテゴリーでフィルタリングします。

```typescript
const tools = await filterByCategory(['polish', 'gel']);
```

### `filterByColor(colors: string[]): Promise<NailToolSummary[]>`
色でフィルタリングします。

```typescript
const tools = await filterByColor(['#FF0000', '#00FF00']);
```

## nail-alerts ライブラリ

### `checkAlerts(): Promise<StockAlert[]>`
すべてのアラートをチェックします。

```typescript
const alerts = await checkAlerts();
alerts.forEach(alert => {
  console.log(alert.message);
});
```

### `getActiveAlerts(): Promise<StockAlert[]>`
アクティブなアラートを取得します。

```typescript
const activeAlerts = await getActiveAlerts();
```

### `acknowledgeAlert(id: string): Promise<void>`
アラートを確認済みにします。

```typescript
await acknowledgeAlert('alert-123');
```

## データ型

### NailTool
```typescript
interface NailTool {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  color?: string;
  purchaseDate?: string;
  expirationDate?: string;
  currentStock: number;
  minimumStock: number;
  description?: string;
  images?: ToolImage[];
  tags?: string[];
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### StockAlert
```typescript
interface StockAlert {
  id: string;
  toolId: string;
  type: 'LOW_STOCK' | 'EXPIRING_SOON' | 'EXPIRED';
  message: string;
  severity: 'info' | 'warning' | 'error';
  createdAt: string;
  acknowledged: boolean;
  acknowledgedAt?: string;
}
```

### SearchQuery
```typescript
interface SearchQuery {
  query: string;
  filters?: {
    categories?: string[];
    brands?: string[];
    colors?: string[];
    tags?: string[];
  };
  pagination?: {
    page: number;
    limit: number;
  };
}
```

## CLI コマンド

各ライブラリはCLIコマンドとしても使用可能です。

```bash
# nail-storage CLI
npm run nail-storage -- --list
npm run nail-storage -- --get <id>
npm run nail-storage -- --save <json>
npm run nail-storage -- --delete <id>

# nail-search CLI  
npm run nail-search -- --search "OPI"
npm run nail-search -- --filter-category polish

# nail-alerts CLI
npm run nail-alerts -- --check
npm run nail-alerts -- --list-active
npm run nail-alerts -- --acknowledge <id>
```

## エラーハンドリング

すべてのAPI呼び出しはエラーをスローする可能性があります。適切にキャッチしてください。

```typescript
try {
  const { tool } = await saveTool(toolData);
} catch (error) {
  if (error.code === 'STORAGE_QUOTA_EXCEEDED') {
    // ストレージ容量超過
  } else {
    // その他のエラー
  }
}
```